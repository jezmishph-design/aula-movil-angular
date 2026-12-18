/** Convierte payloads entrantes a un texto acotado, sin interpretar HTML ni ejecutar enlaces. */
export function notificationText(message: unknown): string {
  const object = (value: unknown): Record<string, unknown> => value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const text = (value: unknown): string => typeof value === 'string' ? value.trim() : '';
  const payload = object(message);
  const notification = object(payload['notification']);
  const data = object(payload['data']);
  const title = text(notification['title']) || text(data['title']);
  const body = text(notification['body']) || text(data['body']);
  return [title, body].filter(Boolean).join(' · ').slice(0, 350) || 'Nueva notificación de Aula Móvil';
}
