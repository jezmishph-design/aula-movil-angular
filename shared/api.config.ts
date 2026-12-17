// Pega aquí la URL HTTPS de `ngrok http 3000`, sin /api/courses.
// También se puede editar en Settings sin recompilar. No se necesita una clave en la app.
export const API_CONFIG = {
  ngrokUrl: '',
  webBaseUrl: 'http://localhost:3000',
  androidEmulatorBaseUrl: 'http://10.0.2.2:3000'
} as const;
