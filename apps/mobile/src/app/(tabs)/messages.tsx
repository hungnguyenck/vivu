import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/components/coming-soon';

export default function MessagesScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('tabs.messages')} intro={t('screens.messagesIntro')} icon="chatbubbles" />;
}
