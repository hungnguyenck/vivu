/**
 * Biến môi trường công khai (EXPO_PUBLIC_*). Đặt trong apps/mobile/.env, xem .env.example.
 * Không bao giờ đặt khoá bí mật (service role, Claude API) ở đây: mọi thứ EXPO_PUBLIC_ đều lộ trong app.
 */
export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  mapStyleUrl:
    process.env.EXPO_PUBLIC_MAP_STYLE_URL || 'https://demotiles.maplibre.org/style.json',
};

/** Chưa cấu hình Supabase thì app chạy bằng dữ liệu mẫu để xem giao diện. */
export const isDemoMode = !env.supabaseUrl || !env.supabaseAnonKey;
