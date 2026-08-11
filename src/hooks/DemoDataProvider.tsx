import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { DEFAULT_NOTIFICATION_PREFERENCES, DEMO_PATIENT } from '@/data/patient';
import {
  DEFAULT_SCENARIO_ID,
  getScenario,
  type DemoLoadState,
  type DemoScenarioId,
} from '@/data/scenarios';
import type { AppNotification, BloodTestResult, NotificationPreferences, Patient } from '@/types';

/**
 * Holds the prototype's data. A single context is enough here — there is no
 * server, no cache to invalidate and no cross-screen mutation beyond marking
 * notifications read, so a state library would be weight without benefit.
 *
 * State is in-memory: switching appearance or reading a notification does not
 * survive a reload. That is a deliberate prototype limitation, not an oversight.
 */

interface DemoData {
  patient: Patient;
  results: BloodTestResult[];
  notifications: AppNotification[];
  loadState: DemoLoadState;
  unreadCount: number;

  scenarioId: DemoScenarioId;
  setScenario: (id: DemoScenarioId) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  notificationPreferences: NotificationPreferences;
  toggleNotificationPreference: (key: keyof NotificationPreferences) => void;

  /** Recovers from the error state the way a real retry would. */
  retry: () => void;
}

const DemoDataContext = createContext<DemoData | null>(null);

export function DemoDataProvider({ children }: { children: ReactNode }) {
  const [scenarioId, setScenarioId] = useState<DemoScenarioId>(DEFAULT_SCENARIO_ID);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    DEFAULT_NOTIFICATION_PREFERENCES,
  );
  /** Set while a retry is in flight, so the skeletons show before recovery. */
  const [retrying, setRetrying] = useState(false);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (retryTimer.current) clearTimeout(retryTimer.current);
    },
    [],
  );

  const scenario = getScenario(scenarioId);

  const setScenario = useCallback((id: DemoScenarioId) => {
    setScenarioId(id);
    setReadIds([]);
    setRetrying(false);
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setReadIds((current) => (current.includes(id) ? current : [...current, id]));
  }, []);

  const notifications = useMemo(
    () =>
      scenario.notifications.map((item) =>
        readIds.includes(item.id) ? { ...item, read: true } : item,
      ),
    [scenario.notifications, readIds],
  );

  const markAllNotificationsRead = useCallback(() => {
    setReadIds(scenario.notifications.map((item) => item.id));
  }, [scenario.notifications]);

  const toggleNotificationPreference = useCallback((key: keyof NotificationPreferences) => {
    setPreferences((current) => ({ ...current, [key]: !current[key] }));
  }, []);

  const retry = useCallback(() => {
    setRetrying(true);
    if (retryTimer.current) clearTimeout(retryTimer.current);
    retryTimer.current = setTimeout(() => {
      setRetrying(false);
      setScenarioId(DEFAULT_SCENARIO_ID);
    }, 900);
  }, []);

  const value = useMemo<DemoData>(() => {
    const loadState: DemoLoadState = retrying ? 'loading' : scenario.loadState;
    return {
      patient: DEMO_PATIENT,
      results: loadState === 'error' ? [] : scenario.results,
      notifications,
      loadState,
      unreadCount: notifications.filter((item) => !item.read).length,
      scenarioId,
      setScenario,
      markNotificationRead,
      markAllNotificationsRead,
      notificationPreferences: preferences,
      toggleNotificationPreference,
      retry,
    };
  }, [
    retrying,
    scenario.loadState,
    scenario.results,
    notifications,
    scenarioId,
    setScenario,
    markNotificationRead,
    markAllNotificationsRead,
    preferences,
    toggleNotificationPreference,
    retry,
  ]);

  return <DemoDataContext.Provider value={value}>{children}</DemoDataContext.Provider>;
}

export function useDemoData(): DemoData {
  const data = useContext(DemoDataContext);
  if (!data) throw new Error('useDemoData must be used inside <DemoDataProvider>.');
  return data;
}
