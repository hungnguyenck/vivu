import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/tab-bar';

/** Thanh dưới (mockup v10): Khám phá · Bản đồ · ＋ Lưu · Kèo · Tôi. Tin nhắn mở từ biểu tượng góc trên trang chủ. */
export default function TabsLayout() {
  return (
    <Tabs
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      tabBar={(props) => <TabBar {...(props as any)} />}
      screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="ban-do" />
      <Tabs.Screen name="luu" />
      <Tabs.Screen name="keo" />
      <Tabs.Screen name="toi" />
    </Tabs>
  );
}
