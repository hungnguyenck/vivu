import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/tab-bar';

/** Thanh dưới (mockup v9): Khám phá · Bản đồ · ＋ Lưu · Kèo · Tin nhắn. Hồ sơ mở từ ảnh đại diện góc trên. */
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
      <Tabs.Screen name="messages" />
    </Tabs>
  );
}
