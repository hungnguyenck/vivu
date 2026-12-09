// Tìm toạ độ cho supabase/data/hanoi-cafes.csv bằng Nominatim (OpenStreetMap).
// Chạy trên GitHub Actions (.github/workflows/geocode-cafes.yml), 1 yêu cầu/giây theo quy định của Nominatim.
// Kết quả ghi vào supabase/data/hanoi-cafes-geo.csv. Dòng đã có kết quả thì bỏ qua, trừ khi tên/địa chỉ đổi.
//   node scripts/cafes/geocode.mjs [--force] [--limit N]
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import {
  readCsv, writeCsv, splitChainName, guessStreet, unaccent, distanceM, inHanoi, inDistrict, HANOI_BOX,
} from './lib.mjs';

const SRC = 'supabase/data/hanoi-cafes.csv';
const OUT = 'supabase/data/hanoi-cafes-geo.csv';
const COLUMNS = ['id', 'lat', 'lng', 'precision', 'matched', 'hash'];
// Tăng số này khi đổi cách tìm để tìm lại toàn bộ (trừ dòng sửa tay, precision = manual).
const VERSION = 2;
const USER_AGENT = process.env.GEOCODE_USER_AGENT || 'cafe-seed-geocoder/1.0';
const ENDPOINT = process.env.GEOCODE_ENDPOINT || 'https://nominatim.openstreetmap.org/search';

const args = process.argv.slice(2);
const force = args.includes('--force');
const limitIdx = args.indexOf('--limit');
const limit = limitIdx >= 0 ? Number(args[limitIdx + 1]) : Infinity;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let last = 0;
let calls = 0;

async function search(q) {
  const wait = last + 1100 - Date.now();
  if (wait > 0) await sleep(wait);
  last = Date.now();
  calls++;
  const url = new URL(ENDPOINT);
  url.search = new URLSearchParams({
    q, format: 'jsonv2', addressdetails: '1', limit: '10', countrycodes: 'vn', 'accept-language': 'vi',
    viewbox: `${HANOI_BOX.minLng},${HANOI_BOX.maxLat},${HANOI_BOX.maxLng},${HANOI_BOX.minLat}`, bounded: '1',
  }).toString();
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } });
      if (res.status === 429 || res.status >= 500) { await sleep(5000 * (attempt + 1)); continue; }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      return json
        .map((r) => ({ ...r, lat: Number(r.lat), lng: Number(r.lon) }))
        .filter((r) => inHanoi(r));
    } catch (e) {
      if (attempt === 3) { console.warn(`  ! ${q}: ${e.message}`); return []; }
      await sleep(3000 * (attempt + 1));
    }
  }
  return [];
}

const norm = (s) => unaccent(s).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const GENERIC = new Set(['cafe', 'coffee', 'ca', 'phe', 'caphe', 'the', 'and', 'shop', 'house', 'roasters', 'roastery',
  'roaster', 'tea', 'tra', 'quan', 'va', 'bar', 'co', 'by', 'hanoi', 'ha', 'noi', 'specialty', 'space', 'brunch', 'bistro',
  'bakery', 'restaurant', 'lab', 'garden', 'kitchen', 'store', 'stand', 'takeaway', 'books', 'book', 'kafe', 'saigon']);
const distinct = (s) => norm(s).split(' ').filter((w) => w.length >= 2 && !GENERIC.has(w));

// Tên trên OSM có khớp tên quán không. Mọi chữ riêng của tên OSM phải có trong tên quán,
// và tên quán phải có chữ riêng: "Minh Café" không khớp "Coffee Bình Minh", "Cafe Nhân" không khớp "Cà Phê Hồ Thanh Nhàn".
function nameMatches(placeName, osmName) {
  if (!osmName) return false;
  const ours = new Set(distinct(placeName));
  const theirs = distinct(osmName);
  if (!ours.size || !theirs.length) return norm(placeName) === norm(osmName);
  if (!theirs.every((w) => ours.has(w))) return false;
  return theirs.length >= Math.min(2, ours.size) || norm(osmName) === norm(placeName);
}
const POI_CATEGORIES = new Set(['amenity', 'shop', 'tourism', 'leisure', 'building']);
const short = (r) => (r.display_name || '').split(',').slice(0, 3).join(',').trim();

async function geocode(row) {
  const { brand } = splitChainName(row.name);
  const isChain = row.category === 'Chuỗi';
  const street = guessStreet(row.address, row.district);
  const addr = row.address.replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim();
  const inArea = (r) => inDistrict(r, row.district);

  // 1. Phố trong đúng quận cũ: dùng để kiểm tra các kết quả còn lại không lạc chỗ.
  let streetHit = null;
  if (street) {
    const res = await search(`${street}, Hà Nội`);
    streetHit = res.find((r) => (r.category === 'highway' || r.addresstype === 'road') && inArea(r)) || null;
  }
  const near = (p, m) => (streetHit ? distanceM(p, streetHit) <= m : inArea(p));

  // 2. Tên quán trên OSM. Quán chuỗi phải có phố để không nhầm sang chi nhánh khác.
  const nameQueries = isChain
    ? (street ? [`${brand}, ${street}, Hà Nội`] : [`${brand}, ${addr}, Hà Nội`])
    : [`${row.name}, Hà Nội`, ...(street ? [`${brand}, ${street}, Hà Nội`] : [])];
  for (const q of [...new Set(nameQueries)]) {
    const res = await search(q);
    const hit = res.find((r) => POI_CATEGORIES.has(r.category) && nameMatches(brand, r.name)
      && inArea(r) && (streetHit ? near(r, 600) : !isChain));
    if (hit) return { ...hit, precision: 'poi' };
  }

  // 3. Số nhà, phải nằm trên đúng phố.
  const res = await search(`${addr}, Hà Nội`);
  const house = res.find((r) => r.address?.house_number && inArea(r) && near(r, 800)
    && (!street || norm(r.address.road || '').includes(norm(street).replace(/^ngo /, ''))));
  if (house) return { ...house, precision: 'house' };
  if (streetHit) return { ...streetHit, precision: 'street' };

  const road = res.find((r) => r.category === 'highway' && inArea(r));
  if (road) return { ...road, precision: 'street' };
  const any = res.find(inArea);
  if (any) return { ...any, precision: 'area' };
  return null;
}

const rows = readCsv(SRC);
const prev = existsSync(OUT) ? new Map(readCsv(OUT).map((r) => [r.id, r])) : new Map();
const hashOf = (r) => createHash('sha1').update(`${VERSION}|${r.name}|${r.address}|${r.district}`).digest('hex').slice(0, 10);

let done = 0;
const out = [];
for (const row of rows) {
  const hash = hashOf(row);
  const old = prev.get(row.id);
  if (old?.precision === 'manual') { out.push(old); continue; }
  if (!force && old && old.hash === hash && (old.precision !== 'none' || done >= limit)) { out.push(old); continue; }
  if (done >= limit) { if (old) out.push(old); continue; }
  done++;
  const hit = await geocode(row);
  const rec = hit
    ? { id: row.id, lat: hit.lat.toFixed(6), lng: hit.lng.toFixed(6), precision: hit.precision, matched: short(hit), hash }
    : { id: row.id, lat: '', lng: '', precision: 'none', matched: '', hash };
  console.log(`${row.id}\t${rec.precision}\t${row.name} → ${rec.matched}`);
  out.push(rec);
  // Ghi dần để lỡ dừng giữa chừng vẫn giữ được kết quả.
  if (done % 20 === 0) writeCsv(OUT, out.concat(rows.slice(out.length).map((r) => prev.get(r.id)).filter(Boolean)), COLUMNS);
}
writeCsv(OUT, out, COLUMNS);

const count = (p) => out.filter((r) => r.precision === p).length;
console.log(`\nXong ${done} dòng mới, ${calls} lần gọi. poi=${count('poi')} house=${count('house')} street=${count('street')} area=${count('area')} none=${count('none')}`);
