/** Drives the icon and tint on a notification row. */
export type NotificationKind = 'result_ready' | 'result_reviewed' | 'note_added' | 'reminder';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  /** ISO 8601. */
  at: string;
  read: boolean;
  /** Result this notification opens, when it points at one. */
  resultId?: string;
}
