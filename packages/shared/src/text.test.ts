import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatDistance, removeDiacritics, slugify } from './text.ts';

test('removeDiacritics bỏ dấu và đổi đ', () => {
  assert.equal(removeDiacritics('Phở bò Đường Thành'), 'Pho bo Duong Thanh');
  assert.equal(removeDiacritics('cà phê trứng'), 'ca phe trung');
});

test('slugify tạo đường dẫn gọn', () => {
  assert.equal(slugify('Cà phê Giảng — 39 Nguyễn Hữu Huân'), 'ca-phe-giang-39-nguyen-huu-huan');
  assert.equal(slugify('  Bún chả!!  '), 'bun-cha');
});

test('formatDistance', () => {
  assert.equal(formatDistance(847), '850 m');
  assert.equal(formatDistance(1234), '1,2 km');
  assert.equal(formatDistance(1234, 'en'), '1.2 km');
  assert.equal(formatDistance(1000), '1 km');
});
