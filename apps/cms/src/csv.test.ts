import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTable, toImportRows } from './csv.ts';

test('đọc CSV có ngoặc kép và dấu phẩy trong ô', () => {
  const t = parseTable('name,kind,city,lat,lng,address\n"Cà phê, Đinh",cafe,Hà Nội,21.033,105.853,"13 Đinh Tiên Hoàng"');
  assert.deepEqual(t[1], ['Cà phê, Đinh', 'cafe', 'Hà Nội', '21.033', '105.853', '13 Đinh Tiên Hoàng']);
});

test('đọc TSV dán từ Google Sheet', () => {
  const t = parseTable('name\tkind\tcity\tlat\tlng\nPhở Xa\teatery\tHà Nội\t21,04\t105,87\n');
  const { rows, errors } = toImportRows(t);
  assert.equal(errors.length, 0);
  assert.equal(rows[0].lat, 21.04);
  assert.equal(rows[0].slug, 'pho-xa-ha-noi');
});

test('báo lỗi dòng sai loại hoặc toạ độ', () => {
  const t = parseTable('name,kind,city,lat,lng\nA,shop,HN,21,105\nB,cafe,HN,48.8,2.3\nC,cafe,HN,10.77,106.7');
  const { rows, errors } = toImportRows(t);
  assert.equal(rows.length, 1);
  assert.deepEqual(errors.map((e) => e.line), [2, 3]);
});

test('báo thiếu cột bắt buộc', () => {
  const { errors } = toImportRows(parseTable('name,city\nA,HN'));
  assert.match(errors[0].message, /kind/);
});
