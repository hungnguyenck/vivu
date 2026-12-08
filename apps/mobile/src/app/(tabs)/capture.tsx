import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/components/coming-soon';

export default function CaptureScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('tabs.capture')} intro={t('screens.captureIntro')} icon="camera" />;
}
