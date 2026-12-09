// Sinh supabase/seed-hanoi-cafes.sql từ list quán (hanoi-cafes.csv) và toạ độ (hanoi-cafes-geo.csv).
//   node scripts/cafes/build-seed.mjs
// Chỉ đưa vào quán đã có toạ độ mức poi, house hoặc street. Không lấy điểm, review hay link Google Maps.
import { existsSync, writeFileSync } from 'node:fs';
import { readCsv, splitChainName, slugify, fullAddress } from './lib.mjs';

const SRC = 'supabase/data/hanoi-cafes.csv';
const GEO = 'supabase/data/hanoi-cafes-geo.csv';
const OUT = 'supabase/seed-hanoi-cafes.sql';
const USABLE = new Set(['poi', 'house', 'street', 'manual']);

const rows = readCsv(SRC);
const geo = existsSync(GEO) ? new Map(readCsv(GEO).map((g) => [g.id, g])) : new Map();

// Nhãn rút từ các cột của list. confirmed = hiện ngay; chưa xác nhận = gợi ý để người dùng bỏ phiếu.
export function labelsFor(row) {
  const out = [];
  const add = (key, confirmed) => out.push({ key, confirmed });
  const menu = row.menu.toLowerCase();
  if (row.menu_type === 'Specialty') add('specialty', true);
  if (row.menu_type === 'Truyền thống') add('phin', true);
  if (/trứng|eggpresso|egg coffee/.test(menu)) add('egg_coffee', true);
  if (/muối|salt/.test(menu)) add('salt_coffee', true);
  if (row.work === 'Có') add('work', true);
  else if (row.work === 'Có dấu hiệu') add('work', false);
  if (row.outdoor === 'Có') add('outdoor', true);
  else if (row.outdoor === 'Có dấu hiệu' || row.outdoor === 'Hạn chế') add('outdoor', false);
  if (row.hidden === 'Có' || row.hidden === 'Kín lối, nổi tiếng') add('in_alley', true);
  return out;
}

const q = (s) => (s == null || s === '' ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
const places = [];
const labels = [];
const skipped = [];
const seen = new Set();
// Nhiều quán cùng lấy toạ độ giữa phố thì trùng một điểm, ghim chồng lên nhau không bấm được.
// Toả các điểm trùng ra quanh điểm gốc, mỗi điểm cách nhau khoảng 20 m.
const stacked = new Map();
function spread(lat, lng) {
  const key = `${lat},${lng}`;
  const k = stacked.get(key) ?? 0;
  stacked.set(key, k + 1);
  if (k === 0) return [lat, lng];
  const r = 20 * Math.sqrt(k);
  const a = k * 2.39996;
  return [lat + (r * Math.cos(a)) / 111320, lng + (r * Math.sin(a)) / (111320 * Math.cos((lat * Math.PI) / 180))];
}

for (const row of rows) {
  const g = geo.get(row.id);
  if (!g || !USABLE.has(g.precision) || !g.lat || !g.lng) { skipped.push(row); continue; }
  const { brand } = splitChainName(row.name);
  const isChain = row.category === 'Chuỗi';
  const name = isChain ? brand : row.name;
  const address = fullAddress(row);
  let slug = `hn-${slugify(`${brand} ${row.address}`, 96)}`;
  while (seen.has(slug)) slug = `${slug.slice(0, 96)}-${row.id}`;
  seen.add(slug);
  const menu = row.menu && row.menu.toLowerCase() !== 'chưa rõ' ? row.menu : '';
  const description = menu ? `Đồ uống, món: ${menu}.` : null;
  const [lat, lng] = spread(Number(g.lat), Number(g.lng));
  places.push(`  (${q(slug)}, ${q(name)}, ${q(address)}, ${q(description)}, ${lat.toFixed(6)}, ${lng.toFixed(6)}, ${q(g.precision)})`);
  for (const l of labelsFor(row)) {
    labels.push(`  (${q(slug)}, ${q(l.key)}, ${l.confirmed}, ${l.confirmed ? 5 : 2}, ${l.confirmed ? 5 : 2})`);
  }
}

const sql = `-- SINH TỰ ĐỘNG bởi scripts/cafes/build-seed.mjs, đừng sửa tay.
-- Nguồn: supabase/data/hanoi-cafes.csv (list quán tổng hợp) + hanoi-cafes-geo.csv (toạ độ OpenStreetMap).
-- ${places.length} quán có toạ độ, ${skipped.length} quán chưa tìm được toạ độ nên chưa đưa vào.
-- Toạ độ mức "street" là giữa phố, có thể lệch vài trăm mét. Sửa trong hanoi-cafes-geo.csv
-- (precision = manual) rồi chạy lại script. Quán đã được duyệt trong CMS (last_verified_at) giữ toạ độ cũ.

with v(slug, name, address, description, lat, lng, precision) as (
  values
${places.join(',\n')}
)
insert into public.places (slug, name, kind, status, location, address, city, description, source)
select slug, name, 'cafe', 'published',
  extensions.st_setsrid(extensions.st_makepoint(lng, lat), 4326)::extensions.geography,
  address, 'Hà Nội', description, 'import'
from v
on conflict (slug) do update set
  name = excluded.name,
  address = excluded.address,
  description = excluded.description,
  location = case when public.places.last_verified_at is null then excluded.location else public.places.location end
where public.places.source = 'import';

-- Nhãn ban đầu. Có sẵn thì giữ nguyên (đã có phiếu của người dùng).
insert into public.place_labels (place_id, label_id, confirmed, agree_weight, total_weight)
select p.id, l.id, x.confirmed, x.agree, x.total
from (values
${labels.join(',\n')}
) as x(slug, key, confirmed, agree, total)
join public.places p on p.slug = x.slug
join public.labels l on l.key = x.key
on conflict (place_id, label_id) do nothing;
`;

const empty = `-- SINH TỰ ĐỘNG bởi scripts/cafes/build-seed.mjs, đừng sửa tay.
-- Chưa có quán nào có toạ độ. Chạy workflow "Tìm toạ độ quán" (scripts/cafes/geocode.mjs) trước.
select 1;
`;
writeFileSync(OUT, places.length ? sql : empty);
console.log(`${OUT}: ${places.length} quán, ${labels.length} nhãn, bỏ qua ${skipped.length}.`);
if (skipped.length) {
  const list = skipped.slice(0, 30).map((r) => `${r.id} ${r.name}`).join('; ');
  console.log(`Chưa có toạ độ: ${list}${skipped.length > 30 ? `; … và ${skipped.length - 30} quán nữa` : ''}`);
}
