const vi = {
  tabs: { home: 'Trang chủ', map: 'Bản đồ', capture: 'Chụp', messages: 'Tin nhắn', friends: 'Bạn bè' },
  common: {
    demoBanner: 'Chế độ demo: dữ liệu mẫu, chưa nối Supabase',
    comingSoon: 'Sắp có',
    signIn: 'Đăng nhập',
    signOut: 'Đăng xuất',
    retry: 'Thử lại',
    loading: 'Đang tải…',
    notFound: 'Không tìm thấy trang này',
    backHome: 'Về trang chủ',
  },
  home: {
    searchPlaceholder: 'Tìm quán, món, nhu cầu…',
    filter: 'Lọc',
    openNearby: '{{count}} quán đang mở trong {{radius}}',
    openMap: 'Mở bản đồ lớn',
    nearYou: 'Gần bạn',
    friendsPhotos: 'Ảnh bạn bè',
    inbox: 'Tin nhắn',
    noPlaces: 'Chưa có quán nào quanh đây',
  },
  categories: {
    all: 'Tất cả',
    cafe: 'Cafe',
    eatery: 'Quán ăn',
    bar: 'Bar',
    restaurant: 'Nhà hàng',
    dessert: 'Tráng miệng',
    spot: 'Spot',
    attraction: 'Vui chơi',
  },
  place: {
    open: 'Đang mở',
    closed: 'Đã đóng',
    unverified: 'Chưa xác minh',
    verified: 'Chủ quán đã xác minh',
    directions: 'Chỉ đường',
    message: 'Nhắn quán',
    invite: 'Rủ bạn',
    checkIn: 'Check-in',
  },
  auth: {
    title: 'Đăng nhập Vivu',
    emailPlaceholder: 'Email của bạn',
    sendLink: 'Gửi link đăng nhập',
    linkSent: 'Đã gửi link, mở email để đăng nhập.',
  },
  screens: {
    mapIntro: 'Bản đồ toàn quốc, tìm quanh đây 1, 3, 5 km.',
    captureIntro: 'Chụp ảnh check-in và ảnh món. Làm ở tuần 5 đến 6.',
    messagesIntro: 'Chat 1-1 và nhóm với bạn bè. Làm ở tuần 9 đến 10.',
    friendsIntro: 'Kết bạn qua tên, QR, link mời. Làm ở tuần 9 đến 10.',
  },
};

export default vi;
export type Messages = typeof vi;
