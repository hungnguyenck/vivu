/**
 * Nội dung MẪU cho phần chưa có API: kèo, ghép bạn, tin nhắn, phòng chat quán, gu, xếp hạng bạn bè.
 * Chỉ để thử giao diện theo mockup v9. Quán, label, bản đồ và tìm kiếm là dữ liệu thật từ Supabase.
 */
import type { GradientKey } from '@/theme';

export interface Person {
  id: string;
  name: string;
  handle?: string;
  kind?: string;
  followers?: string;
  taste?: string;
  rated?: number;
  rank?: number;
  /** Chỉ số màu avatar (0 đến 5). */
  av: number;
  age?: number;
  bio?: string;
  match?: number;
  verified?: boolean;
}

export const PEOPLE: Record<string, Person> = {
  me: { id: 'me', name: 'Minh Châu', av: 3, verified: true },
  linh: { id: 'linh', name: 'Linh', av: 0, match: 88 },
  huy: { id: 'huy', name: 'Huy', av: 2, match: 74 },
  thao: { id: 'thao', name: 'Thảo', av: 4, match: 69 },
  minhan: { id: 'minhan', name: 'Minh An', av: 1, match: 81 },
  trang: { id: 'trang', name: 'Trang', handle: 'trang.reads', kind: 'Explorer', followers: '1,2k', taste: 'Cafe sách, rooftop hoàng hôn', rated: 142, rank: 12, av: 5, age: 26, bio: 'Thiết kế · sống ở Hà Nội · 42 quán đã chấm', match: 91, verified: true },
  tom: { id: 'tom', name: 'Tom', av: 1, age: 29, bio: 'Expat từ Úc · thích bún chả, bia thủ công · 18 quán đã chấm', match: 84, verified: true },
  sarah: { id: 'sarah', name: 'Sarah', av: 5 },
  bactu: { id: 'bactu', name: 'Bác Tư', av: 4 },
  quan: { id: 'quan', name: 'Quân', av: 3, age: 27, bio: 'Dân IT · mê specialty, đang tập pha V60', match: 79, verified: true },
};

export const ME = {
  name: 'Minh Châu',
  followers: 132,
  handle: 'minhchau',
  kind: 'Local',
  area: 'Hoàn Kiếm',
  taste: 'Cafe yên tĩnh, phở gia truyền',
  rated: 86,
  friends: 24,
  rank: 38,
};

/** Kèo với bạn bè. */
export interface Meetup {
  id: string;
  title: string;
  day: string;
  date: string;
  time: string;
  place: string;
  group?: string;
  going: string[];
  pending: string[];
  status: 'going' | 'voting' | 'invite' | 'done';
  votes?: { place: string; n: number; g: GradientKey }[];
  chatId?: string;
  note?: string;
}

export const MEETUPS: Meetup[] = [
  {
    id: 'pho-sang',
    title: 'Kèo phở sáng',
    day: 'T7',
    date: '13',
    time: '7:00',
    place: 'Phở Ngõ Nhỏ',
    group: 'nhóm Đi Ăn T7',
    going: ['me', 'linh', 'huy'],
    pending: ['minhan'],
    status: 'going',
    chatId: 'di-an-t7',
  },
  {
    id: 'cafe-cn',
    title: 'Cafe làm việc chiều CN',
    day: 'CN',
    date: '14',
    time: '15:00',
    place: '',
    going: ['me', 'linh', 'huy'],
    pending: ['thao'],
    status: 'voting',
    votes: [
      { place: 'Hẹm Cà Phê', n: 3, g: 'g1' },
      { place: 'Tiệm Sách Gác', n: 1, g: 'g7' },
      { place: 'Nhà Ga 1990', n: 0, g: 'g2' },
    ],
    chatId: 'di-an-t7',
    note: 'Bình chọn đóng lúc 12:00 CN',
  },
];

export const INVITE = { id: 'bia-hoi', from: 'Quán mời bạn', title: 'Bia hơi tối T6', place: 'Bia Hơi Tạ Hiện', time: '19:30', people: 5 };
export const DONE = { id: 'gac-xep', title: 'Gác Xép Bar · T6 tuần trước', note: 'Bạn chưa chấm điểm quán này' };

/** "Kèo mở" của người mới, để lướt như Bumble BFF. */
export interface Intent {
  who: string;
  /** Số điểm chung (quán, vibe) thay cho % hợp gu: v10 bỏ % trên thẻ ghép. */
  common: number;
  g: GradientKey;
  tags: string[];
  both: string;
  want: string;
  where: string;
}

export const INTENTS: Intent[] = [
  { who: 'trang', common: 3, g: 'g5', tags: ['Cafe sách', 'Yên tĩnh', 'Specialty'], both: 'Cả hai thích Hẹm Cà Phê', want: 'Cafe sách tối nay, 19:30', where: 'Tiệm Sách Gác · Hoàn Kiếm · tìm 1 đến 2 người' },
  { who: 'tom', common: 2, g: 'g3', tags: ['Bún chả', 'Bia thủ công', 'Đi nhóm'], both: 'Cả hai chấm Bún Chả Hàng Mành trên 8', want: 'Bún chả trưa mai, 12:00', where: 'Bún Chả Hàng Mành · đang đi du lịch · tìm 2 người' },
  { who: 'quan', common: 4, g: 'g4', tags: ['Specialty', 'Làm việc', 'Pour-over'], both: 'Cả hai lưu Lửng Coffee', want: 'Ngồi làm việc sáng T7, 9:00', where: 'Lửng Coffee · Hoàn Kiếm · tìm 1 người' },
];

/** Danh sách tin nhắn (M24). */
export interface Chat {
  id: string;
  name: string;
  avs: number[];
  last: string;
  time: string;
  unread?: number;
  verified?: boolean;
  tag?: { text: string; tone: 'ink' | 'coral' | 'green' | 'blue' };
  type: 'place' | 'match' | 'group' | 'room' | 'friend';
  g?: GradientKey;
}

export const CHATS: Chat[] = [
  { id: 'quan-hem-ca-phe', name: 'Hẹm Cà Phê', avs: [], g: 'g1', last: 'Đã giữ bàn 6 người lúc 19:00 nhé!', time: '14:50', verified: true, tag: { text: 'Quán', tone: 'ink' }, type: 'place' },
  { id: 'trang', name: 'Trang', avs: [5], last: 'Mình ngồi bàn cạnh cửa sổ nha', time: '', unread: 2, verified: true, tag: { text: 'Mới ghép', tone: 'coral' }, type: 'match' },
  { id: 'di-an-t7', name: 'Đi Ăn T7', avs: [0, 2], last: 'Huy: chốt phở 7h?', time: '', unread: 1, tag: { text: 'Kèo', tone: 'green' }, type: 'group' },
  { id: 'phong-hem-ca-phe', name: 'Phòng Hẹm Cà Phê', avs: [], g: 'g1', last: 'Quán: tầng 2 còn 3 bàn trống', time: '14:31', tag: { text: '24h', tone: 'blue' }, type: 'room' },
  { id: 'linh', name: 'Linh', avs: [0], last: 'Đã gửi 1 quán: Lửng Coffee', time: 'T5', type: 'friend' },
];

/** Tin nhắn chờ từ người theo dõi (v10): mỗi người 1 tin, xoá sau 24 giờ nếu chưa trả lời. */
export const PENDING = { count: 2, avs: [4, 2] };

export interface Msg {
  from?: string;
  text?: string;
  time?: string;
  me?: boolean;
  sys?: string;
  /** Nhãn cạnh tên: Đang ở quán, Du khách, Chủ quán, Đã ghé 6 lần. */
  badge?: { text: string; tone: 'here' | 'own' | 'blue' };
  share?: { title: string; sub: string; g: GradientKey };
}

/** Phòng chat công khai của quán (M22), tự xoá sau 24 giờ. */
export const ROOM_MESSAGES: Msg[] = [
  { sys: 'Hôm nay, 8:00 · phòng mới' },
  { from: 'Quân', text: 'Tầng 2 còn 3 bàn trống, yên lắm, ổ cắm đủ', time: '14:31', badge: { text: 'Đang ở quán', tone: 'here' } },
  { from: 'Sarah', text: 'Do they take reservations for 6 people tonight?', time: '14:35', badge: { text: 'Du khách', tone: 'blue' } },
  { from: 'Hẹm Cà Phê', text: 'Yes! Book in the app (Đặt bàn), we keep tables until 19:15.', time: '14:36', badge: { text: 'Chủ quán ✓', tone: 'own' } },
  { from: 'Huy', text: 'Ảnh trên mạng đúng nha, chỉ là chiều CN hơi đông', time: '14:40', badge: { text: 'Đã ghé 6 lần', tone: 'blue' } },
  { me: true, text: 'Còn bạc xỉu muối không mọi người?', time: '14:42' },
];

/** Tin nhắn riêng với người đã ghép (M25). */
export const MATCH_MESSAGES: Msg[] = [
  { sys: 'Hai bạn đã ghép lúc 17:02' },
  { share: { title: 'Tiệm Sách Gác · 19:30 tối nay', sub: 'Kèo mở của Trang · 350 m', g: 'g7' } },
  { from: 'Trang', text: 'Hi! Bạn hay đọc gì? Mình mang theo một cuốn Murakami 😄', time: '17:05' },
  { me: true, text: 'Haha mình đang đọc dở Kafka bên bờ biển. 19:30 ok nhé', time: '17:08' },
  { from: 'Trang', text: 'Mình ngồi bàn cạnh cửa sổ nha', time: '17:10' },
];

export const GROUP_MESSAGES: Msg[] = [
  { sys: 'Nhóm tự tạo từ kèo "Kèo phở sáng"' },
  { from: 'Huy', text: 'Thứ 7 ăn gì đây mọi người?', time: '19:02' },
  { from: 'Linh', text: 'Phở Ngõ Nhỏ đi, mình chấm 9.3 đó', time: '19:03' },
  { from: 'Huy', text: 'Chốt phở 7h?', time: '19:04' },
];

export const PLACE_MESSAGES: Msg[] = [
  { sys: 'Yêu cầu đặt bàn: Hôm nay 19:00 · 6 người · Tầng 2' },
  { from: 'Hẹm Cà Phê', text: 'Đã giữ bàn 6 người lúc 19:00 nhé! Bọn mình giữ đến 19:15.', time: '14:50', badge: { text: 'Chủ quán ✓', tone: 'own' } },
];

export const FRIEND_MESSAGES: Msg[] = [
  { from: 'Linh', text: 'Quán này hợp gu mày lắm', time: 'T5' },
  { share: { title: 'Lửng Coffee', sub: 'Hidden gem · 900 m', g: 'g5' } },
];

/** So gu với Linh (M19). */
export const BLEND = {
  with: 'linh',
  pct: 88,
  base: 31,
  bars: [
    { label: 'Cafe yên tĩnh', v: 94 },
    { label: 'Phở, bún', v: 86 },
    { label: 'Bar', v: 52 },
    { label: 'Khu Tây Hồ', v: 71 },
  ],
  clash: 'Bún Chả Hàng Mành (bạn 9.0, Linh 6.5)',
};

/** Bạn bè nghĩ gì về quán (M06). */
export const FRIEND_TAKES = [
  { who: 'linh', score: 8.8, text: 'Pour-over rõ vị, sáng rất yên' },
  { who: 'huy', score: 7.9, text: 'Cuối tuần sau 15h hơi đông' },
];

/** Người đang ở quán, chỗ còn trống: mẫu cho thẻ phòng chat (M06). */
export const ROOM_PREVIEW = { here: 4, last: '"Tầng 2 còn 3 bàn trống, yên lắm"', ago: '5 phút trước' };

/** Đường tới điểm hẹn (M21). */
export const ETA = [
  { who: 'me', name: 'Bạn', status: 'Đã đến · 14:52', done: true },
  { who: 'linh', name: 'Linh', status: 'Đi xe máy · 1,2 km', min: 4, pg: 0.7 },
  { who: 'huy', name: 'Huy', status: 'Đi bộ · 800 m', min: 9, pg: 0.4 },
  { who: 'thao', name: 'Thảo', status: 'Chưa bật chia sẻ' },
];

/** Playlist quán (v10): từ người dùng top và hợp gu của bạn. by là id người, g là màu bìa. */
export interface Playlist {
  id: string;
  title: string;
  badge: string;
  by?: string;
  meta: string;
  g: GradientKey;
}

export const TOP_PLAYLISTS: Playlist[] = [
  { id: 'specialty', title: 'Specialty phải thử', badge: 'Top 1% HN', by: 'minhan', meta: '12 quán · 3,4k lưu', g: 'g1' },
  { id: 'rooftop', title: 'Rooftop ngắm hoàng hôn', badge: 'Top 5%', by: 'trang', meta: '9 quán · 1,2k lưu', g: 'g8' },
  { id: 'pho', title: 'Phở gia truyền phố cổ', badge: 'Top 1% HN', by: 'bactu', meta: '15 quán', g: 'g3' },
];

export const FOR_YOU: Playlist[] = [
  { id: 'sach', title: 'Cafe sách ít người biết', badge: 'Cho bạn', meta: '9 quán · 4 chưa đi', g: 'g7' },
  { id: 'lamviec', title: 'Ngồi làm việc cả ngày', badge: 'Cho bạn', meta: '14 quán', g: 'g6' },
  { id: 'henho', title: 'Hẹn hò nhẹ nhàng', badge: 'Cho bạn', meta: '8 quán', g: 'g5' },
];

export const TRANG_PLAYLISTS: Playlist[] = [
  { id: 'rooftop', title: 'Rooftop ngắm hoàng hôn', badge: '', meta: '9 quán · 1,2k lưu', g: 'g8' },
  { id: 'sach-hk', title: 'Cafe sách Hoàn Kiếm', badge: '', meta: '11 quán', g: 'g7' },
  { id: 'brunch', title: 'Brunch cuối tuần', badge: '', meta: '7 quán', g: 'g2' },
];

/** Review cộng đồng của quán (M06b). */
export const REVIEWS = [
  { who: 'minhan', sub: 'Top 1% Hà Nội · đã ghé 14 lần', score: 9.5, text: 'Pour-over rõ vị, ghế gần ổ cắm, sáng trước 10h rất yên. Tầng 2 nhìn ra ngõ.', photo: true, helpful: 32, ago: '2 ngày trước' },
  { who: 'sarah', sub: 'Du khách · Anh', score: 8.6, text: 'Quiet and cosy, staff speak some English. Busy on Sunday afternoon.', helpful: 18, ago: '5 ngày trước' },
  { who: 'quan', sub: 'Đã ghé 6 lần', score: 7.2, text: 'Đồ uống ngon nhưng cuối tuần khó tìm chỗ, nên đặt bàn trước.', helpful: 9, ago: '1 tuần trước' },
];
export const RATING_SPLIT = [
  { label: 'Thích', v: 82 },
  { label: 'Ổn', v: 14 },
  { label: 'Không thích', v: 4 },
];

/** Người đã nhận link Blend (M19). */
export const BLEND_INVITES = [
  { who: 'linh', status: 'Đã tham gia · 31 quán chung', joined: true },
  { who: 'tom', status: 'Đã gửi qua Messenger · chờ đồng ý', joined: false },
];
