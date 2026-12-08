import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/components/coming-soon';

export default function FriendsScreen() {
  const { t } = useTranslation();
  return <ComingSoon title={t('tabs.friends')} intro={t('screens.friendsIntro')} icon="people" />;
}
