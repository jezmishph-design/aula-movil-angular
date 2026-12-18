/** Solo transforma el mensaje; la recepción real se realiza en FirebaseNotificationsService. */
export function notificationText(message: { notification?: { title?: string; body?: string }; data?: Record<string, string> }): string {
  const title = message.notification?.title?.trim() || message.data?.['title']?.trim();
  const body = message.notification?.body?.trim() || message.data?.['body']?.trim();
  return [title, body].filter(Boolean).join(' · ').slice(0, 350) || 'Nueva notificación de Aula Móvil';
}
