import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { LaunchExperience } from '@/components/brand/LaunchExperience';
import { ROUTES } from '@/constants/routes';

/**
 * Cold-start route. Plays the launch sequence once, then hands off to the
 * dashboard.
 *
 * `replace` rather than `push` keeps this out of the history stack, so the
 * sequence cannot be reached again by navigating back — it runs on launch, never
 * between screens.
 */
export default function LaunchRoute() {
  const router = useRouter();

  const handleDone = useCallback(() => {
    router.replace(ROUTES.home);
  }, [router]);

  return <LaunchExperience onDone={handleDone} />;
}
