import { useRouter } from 'expo-router';

import { AppHeader } from '@/components/common/AppHeader';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { EmptyState } from '@/components/common/States';
import { ROUTES } from '@/constants/routes';

export default function NotFoundRoute() {
  const router = useRouter();

  return (
    <ScreenContainer>
      <AppHeader title="Not found" />
      <EmptyState
        icon="compass"
        title="This screen doesn't exist"
        body="The link you followed doesn't match anything in the app."
        actionLabel="Go to the dashboard"
        onAction={() => router.replace(ROUTES.home)}
      />
    </ScreenContainer>
  );
}
