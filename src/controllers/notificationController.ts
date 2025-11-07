/**
 * Exposes simple helpers to send notifications manually (via HTTP) or programmatically.
 * For manual testing we expose /notify that will call sendDirectNotification.
 */

import { broadcastMessage } from '../signalr/notificationService';

export const sendDirectNotification = async (message: string) => {
  const payload = { message, createdAt: new Date().toISOString() };
  await broadcastMessage(payload);
};
