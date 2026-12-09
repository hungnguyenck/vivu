// Tiện ích chung cho dữ liệu quán Hà Nội: đọc/ghi CSV, tách tên chuỗi, slug.
import { readFileSync, writeFileSync } from 'node:fs';

export function readCsv(path) {
  const text = readFileSync(path, 'utf8').replace(/^﻿/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  const [header, ...body] = rows.filter((r) => r.some((c) => c !== ''));
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

export function writeCsv(path, rows, columns) {
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [columns.join(','), ...rows.map((r) => columns.map((c) => esc(r[c])).join(','))];
  writeFileSync(path, lines.join('\n') + '\n');
}

// "Highlands Coffee – 01 Lê Duẩn" → { brand: "Highlands Coffee", branch: "01 Lê Duẩn" }
export function splitChainName(name) {
  const m = name.match(/^(.+?)\s+[–-]\s+(.+)$/);
  return m ? { brand: m[1].trim(), branch: m[2].trim() } : { brand: name.trim(), branch: '' };
}

export function unaccent(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}

export function slugify(s, max = 100) {
  return unaccent(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max).replace(/-+$/, '');
}

// Địa chỉ đầy đủ để hiện trong app: thêm quận cũ nếu thiếu, và "Hà Nội".
export function fullAddress(row) {
  let a = row.address.trim();
  if (row.district && !unaccent(a).toLowerCase().includes(unaccent(row.district).toLowerCase())) {
    a = `${a}, ${row.district}`;
  }
  return `${a}, Hà Nội`;
}

const NOISE = /^(số|ngõ|ngách|hẻm|kiot|kiốt|ki-ốt|tầng|toà|tòa|lô|phòng|sảnh|vincom|tt|t\d+|\(.*)$/i;
const NOISE2 = /^(tập thể|đối diện|cuối ngõ|trong ngõ|đầu ngõ)$/i;

function streetOf(part) {
  const words = part.replace(/\(.*?\)/g, ' ').split(/\s+/).filter(Boolean);
  let i = 0;
  let lastNoise = '';
  while (i < words.length) {
    const two = `${words[i]} ${words[i + 1] ?? ''}`;
    if (NOISE2.test(two)) { lastNoise = two; i += 2; continue; }
    if (/\d/.test(words[i]) || NOISE.test(words[i])) { lastNoise = words[i]; i++; continue; }
    break;
  }
  const rest = words.slice(i);
  if (rest.length >= 2) return rest.join(' ');
  // "Ngõ Giếng": ngõ có tên riêng một chữ.
  if (rest.length === 1 && /^ngõ$/i.test(lastNoise)) return `Ngõ ${rest[0]}`;
  return '';
}

// Tên phố đoán từ địa chỉ: bỏ số nhà, ngõ, ngách, tầng... Ưu tiên đoạn có số nhà
// ("VCCI Tower, 9 Đào Duy Anh" → "Đào Duy Anh"), không có thì lấy đoạn đầu còn chữ.
export function guessStreet(address, district) {
  const d = district ? unaccent(district).toLowerCase() : '';
  const parts = address.split(',').map((p) => p.trim()).filter((p) => p && unaccent(p).toLowerCase() !== d);
  const numbered = parts.filter((p) => /\d/.test(p.split(/\s+/)[0]) || /^(tầng|ngõ|ngách|số|vincom)/i.test(p));
  for (const part of [...numbered, ...parts]) {
    const s = streetOf(part);
    if (s && !/^(times city|royal city|park hill|du thuyền)/i.test(s)) return s;
  }
  return '';
}

export function distanceM(a, b) {
  const R = 6371000;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Khung Hà Nội (nội thành và vùng ven gần), lọc kết quả lạc tỉnh.
export const HANOI_BOX = { minLat: 20.85, maxLat: 21.2, minLng: 105.65, maxLng: 106.0 };
export function inHanoi(p) {
  return p.lat >= HANOI_BOX.minLat && p.lat <= HANOI_BOX.maxLat && p.lng >= HANOI_BOX.minLng && p.lng <= HANOI_BOX.maxLng;
}

// Tâm gần đúng của quận cũ và bán kính chấp nhận (mét, đã cộng dư). Dùng để loại kết quả
// trùng tên phố ở quận khác, ví dụ "Trần Phú" ở Ba Đình với "Trần Phú" ở Hà Đông.
export const DISTRICTS = {
  'Hoàn Kiếm': { lat: 21.0285, lng: 105.852, r: 3500 },
  'Ba Đình': { lat: 21.035, lng: 105.827, r: 4500 },
  'Đống Đa': { lat: 21.013, lng: 105.825, r: 4500 },
  'Hai Bà Trưng': { lat: 21.006, lng: 105.858, r: 4500 },
  'Tây Hồ': { lat: 21.068, lng: 105.818, r: 5500 },
  'Cầu Giấy': { lat: 21.031, lng: 105.795, r: 4500 },
  'Long Biên': { lat: 21.045, lng: 105.89, r: 7000 },
  'Bắc Từ Liêm': { lat: 21.07, lng: 105.76, r: 7000 },
  'Hà Đông': { lat: 20.97, lng: 105.775, r: 6000 },
};
export function inDistrict(p, district) {
  const d = DISTRICTS[district];
  return !d || distanceM(p, d) <= d.r;
}
