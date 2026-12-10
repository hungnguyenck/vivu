/**
 * Bộ màu và chữ theo mockup phương án A: xanh dương nhạt và trắng, bento bo tròn.
 * Vàng chỉ dùng cho hạng, phần thưởng và list khoá. Xanh lá "đang mở", đỏ "đã đóng".
 */
export const colors = {
  page: '#EAF2FD',
  bg: '#F5F9FF',
  card: '#FFFFFF',
  ink: '#0F2742',
  muted: '#62748A',
  blue: '#3D8BFD',
  blueSoft: '#E3EEFF',
  blueDeep: '#1C5FD4',
  open: '#14A44D',
  openSoft: '#E3F6EA',
  closed: '#D64545',
  closedSoft: '#FBE6E6',
  coral: '#FF6B5A',
  coralSoft: '#FFE9E5',
  coralInk: '#C23A28',
  gold: '#F2B33D',
  goldInk: '#3A2600',
  goldSoft: '#FFF4DA',
  goldText: '#8A5A00',
  line: '#DCE6F3',
  // Tên cũ, giữ để màn chưa đổi vẫn chạy.
  primary: '#3D8BFD',
  primarySoft: '#E3EEFF',
  primaryStrong: '#1C5FD4',
  background: '#F5F9FF',
  surface: '#FFFFFF',
  border: '#DCE6F3',
  text: '#0F2742',
  textMuted: '#62748A',
  reward: '#F2B33D',
  verified: '#3D8BFD',
} as const;

/** Nền chuyển màu cho ảnh giả và bìa list, giống .g1 đến .g7 trong mockup. */
export const gradients = {
  g1: ['#6B4E37', '#D2A877'],
  g2: ['#2D7A8C', '#9FD8E0'],
  g3: ['#C2553B', '#F4B26A'],
  g4: ['#2E3D70', '#8FA4DA'],
  g5: ['#7A4D8C', '#E6B1D0'],
  g6: ['#3E7B4F', '#B6DFA6'],
  g7: ['#1C5FD4', '#9CC5FF'],
  quest: ['#3D8BFD', '#1C5FD4'],
  sunset: ['#FF8A5B', '#FFC27A'],
  g8: ['#F58A4B', '#6A5ACD'],
  t1: ['#3D8BFD', '#1C5FD4'],
  t3: ['#FF8A6B', '#FF5E62'],
  dark: ['#0B1B2E', '#0B1B2E'],
} as const satisfies Record<string, readonly [string, string]>;
export type GradientKey = keyof typeof gradients;

/** Màu đại diện cho người dùng mẫu (.a1 đến .a5). */
export const avatarGradients = [
  ['#FFC9A3', '#F08A5D'],
  ['#B8E0C8', '#3E9E6A'],
  ['#C9C1FF', '#6D5BD0'],
  ['#9CC5FF', '#3D8BFD'],
  ['#FFE08A', '#E0A526'],
  ['#FFB3C1', '#E05780'],
] as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 14, lg: 20, xl: 26, pill: 999 } as const;

/** Font: Be Vietnam Pro cho chữ thường, Bricolage Grotesque cho tiêu đề. */
export const fonts = {
  400: 'BeVietnamPro_400Regular',
  500: 'BeVietnamPro_500Medium',
  600: 'BeVietnamPro_600SemiBold',
  700: 'BeVietnamPro_700Bold',
  display: 'BricolageGrotesque_700Bold',
} as const;

export const font = {
  title: { fontSize: 22, fontFamily: fonts.display },
  heading: { fontSize: 17, fontFamily: fonts.display },
  body: { fontSize: 14, fontFamily: fonts[400] },
  small: { fontSize: 12, fontFamily: fonts[500] },
  tiny: { fontSize: 11, fontFamily: fonts[600] },
};

/** Khung thiết kế 393 x 852 pt. Web máy tính giới hạn bề rộng cột nội dung. */
export const layout = { designWidth: 393, maxContentWidth: 520, desktopBreakpoint: 900 } as const;

export const shadow = {
  shadowColor: '#0F2742',
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;
