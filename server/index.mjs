import { createApp } from './app.mjs';
const { app, close } = createApp({ databasePath: process.env.AULA_DB_PATH });
const port = Number(process.env.PORT || 3000);
const server = app.listen(port, '0.0.0.0', () => console.log(`Aula Móvil API: http://localhost:${port}/api/health`));
for (const signal of ['SIGINT','SIGTERM']) process.on(signal, () => server.close(() => { close(); process.exit(0); }));
