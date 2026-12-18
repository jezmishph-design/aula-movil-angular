import { readFileSync, existsSync, copyFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const file = resolve(root, 'config/native.local.json');
if (!existsSync(file)) {
  console.error('Copia config/native.example.json a config/native.local.json y completa tu configuración. Consulta docs/PROYECTO-NATIVO.md.');
  process.exit(1);
}
try {
  const config = JSON.parse(readFileSync(file, 'utf8'));
  const key = String(config.androidMapsApiKey ?? '').trim();
  if (!/^AIza[\w-]{35}$/.test(key)) throw new Error('La clave de Maps debe ser una API key real de tu cuenta de Google.');
  const source = resolve(root, config.firebaseAndroidFile || 'config/google-services.json');
  const firebase = JSON.parse(readFileSync(source, 'utf8'));
  if (!firebase.project_info?.project_id || !firebase.project_info?.project_number ||
      !firebase.client?.some(client => client.client_info?.android_client_info?.package_name === 'org.aulamovil.catalogo')) {
    throw new Error('Descarga google-services.json de la app Android org.aulamovil.catalogo de tu proyecto Firebase.');
  }
  // Validar ambos archivos antes de modificar los recursos nativos.
  copyFileSync(source, resolve(root, 'App_Resources/Android/src/google-services.json'));
  writeFileSync(resolve(root, 'App_Resources/Android/maps.properties'), `AULA_MAPS_API_KEY=${key}\n`);
  console.log('Firebase y Maps configurados localmente. Las claves no se han mostrado ni se incluirán en Git.');
} catch (error) {
  console.error(error instanceof SyntaxError ? 'El JSON de configuración no es válido.' : error.code === 'ENOENT' ? 'Falta google-services.json; descárgalo de tu proyecto Firebase.' : error.message);
  process.exit(1);
}
