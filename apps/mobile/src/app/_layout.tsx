import '@/lib/i18n';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DemoBanner } from '@/components/demo-banner';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <DemoBanner />
      <Stack
        screenOptions={{
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.text },
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="quan/[slug]" options={{ title: '' }} />
        <Stack.Screen name="dang-nhap" options={{ presentation: 'modal', title: '' }} />
        <Stack.Screen name="ho-so" options={{ title: '' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
