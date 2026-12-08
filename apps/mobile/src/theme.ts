/**
 * Bộ màu phương án A: xanh dương nhạt và trắng, tông sáng.
 * Vàng chỉ dùng cho hạng, phần thưởng và list khoá. Xanh lá "đang mở", đỏ "đã đóng".
 */
export const colors = {
  primary: '#2F80ED',
  primarySoft: '#EAF3FF',
  primaryStrong: '#1A5FC2',
  background: '#FFFFFF',
  surface: '#F5F9FF',
  border: '#DCE7F5',
  text: '#13233A',
  textMuted: '#5B6B80',
  reward: '#F2B705',
  open: '#1E9E5A',
  closed: '#D64545',
  verified: '#2F80ED',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

export const font = {
  title: { fontSize: 22, fontWeight: '700' as const },
  heading: { fontSize: 17, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  small: { fontSize: 13, fontWeight: '500' as const },
  tiny: { fontSize: 11, fontWeight: '600' as const },
};

/** Khung thiết kế 393 x 852 pt (iPhone 14 Pro đến 16). Web máy tính giới hạn bề rộng cột nội dung. */
export const layout = { designWidth: 393, maxContentWidth: 1200, desktopBreakpoint: 900 } as const;
