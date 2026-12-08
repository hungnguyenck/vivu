import { slugify } from '@vivu/shared/text';
import { PLACE_KINDS, type PlaceKind } from '@vivu/shared/domain';

/** Tách CSV hoặc TSV (dán thẳng từ Google Sheet), hỗ trợ ô có ngoặc kép. */
export function parseTable(input: string): string[][] {
  const text = input.replace(/\r\n?/g, '\n').trim();
  if (!text) return [];
  const firstLine = text.split('\n', 1)[0];
  const sep = firstLine.includes('\t') ? '\t' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"' && cell === '') {
      quoted = true;
    } else if (ch === sep) {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  rows.push(row);
  return rows.filter((r) => r.some((c) => c !== ''));
}

export interface ImportRow {
  line: number;
  name: string;
  kind: PlaceKind;
  address: string;
  city: string;
  lat: number;
  lng: number;
  phone: string | null;
  website: string | null;
  slug: string;
}

export interface ImportError {
  line: number;
  message: string;
}

const REQUIRED = ['name', 'kind', 'city', 'lat', 'lng'] as const;

/** Đọc bảng có dòng tiêu đề: name, kind, address, city, lat, lng, phone, website. */
export function toImportRows(table: string[][]): { rows: ImportRow[]; errors: ImportError[] } {
  const [header, ...body] = table;
  const errors: ImportError[] = [];
  const rows: ImportRow[] = [];
  if (!header) return { rows, errors: [{ line: 1, message: 'Bảng trống' }] };
  const cols = header.map((h) => h.toLowerCase().trim());
  const missing = REQUIRED.filter((c) => !cols.includes(c));
  if (missing.length) return { rows, errors: [{ line: 1, message: `Thiếu cột: ${missing.join(', ')}` }] };
  const get = (r: string[], key: string) => r[cols.indexOf(key)]?.trim() ?? '';

  body.forEach((r, i) => {
    const line = i + 2;
    const name = get(r, 'name');
    const kind = get(r, 'kind') as PlaceKind;
    const lat = Number(get(r, 'lat').replace(',', '.'));
    const lng = Number(get(r, 'lng').replace(',', '.'));
    if (!name) return errors.push({ line, message: 'Thiếu tên' });
    if (!PLACE_KINDS.includes(kind)) return errors.push({ line, message: `Loại "${kind}" không hợp lệ` });
    // Khung toạ độ Việt Nam, gồm cả Hoàng Sa, Trường Sa.
    if (!(lat >= 8 && lat <= 24 && lng >= 102 && lng <= 118)) {
      return errors.push({ line, message: 'Toạ độ ngoài Việt Nam hoặc sai định dạng' });
    }
    rows.push({
      line,
      name,
      kind,
      address: get(r, 'address'),
      city: get(r, 'city'),
      lat,
      lng,
      phone: get(r, 'phone') || null,
      website: get(r, 'website') || null,
      slug: slugify(`${name} ${get(r, 'city')}`),
    });
  });
  return { rows, errors };
}
