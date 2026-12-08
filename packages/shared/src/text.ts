/**
 * Bỏ dấu tiếng Việt để tìm kiếm và tạo đường dẫn.
 * "Phở Bò Gia Truyền" -> "pho bo gia truyen". Chữ "đ" được đổi thành "d".
 */
export function removeDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

/** Đường dẫn trang quán: "Cà phê Giảng" -> "ca-phe-giang". */
export function slugify(input: string): string {
  return removeDiacritics(input)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Khoảng cách hiển thị: 850 -> "850 m", 1234 -> "1,2 km" (vi) hoặc "1.2 km" (en). */
export function formatDistance(meters: number, locale: 'vi' | 'en' = 'vi'): string {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
  const km = (meters / 1000).toFixed(1).replace(/\.0$/, '');
  return `${locale === 'vi' ? km.replace('.', ',') : km} km`;
}
