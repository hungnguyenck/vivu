import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import type { Locale } from '@vivu/shared';

import en from '../locales/en';
import vi from '../locales/vi';

/** Tiếng Việt cho máy cài tiếng Việt, còn lại tiếng Anh. Người dùng đổi được trong hồ sơ (sau). */
export function detectLocale(): Locale {
  const code = getLocales()[0]?.languageCode ?? 'vi';
  return code === 'vi' ? 'vi' : 'en';
}

void i18n.use(initReactI18next).init({
  resources: { vi: { translation: vi }, en: { translation: en } },
  lng: detectLocale(),
  fallbackLng: 'vi',
  interpolation: { escapeValue: false },
});

export default i18n;
