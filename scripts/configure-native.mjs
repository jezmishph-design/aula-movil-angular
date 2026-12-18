import { readFileSync, existsSync, copyFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const argument = process.argv.findIndex(value => value === '--profile');
const profile = argument === -1 ? 'development' : process.argv[argument + 1];
if (!['development', 'release'].includes(profile)) {
  console.error('Usa --profile development o --profile release.'); process.exit(1);
}
const filename = profile === 'release' ? 'native.release.local.json' : 'native.local.json';
const file = resolve(root, 'config', filename);
if (!existsSync(file)) {
  console.error(`Copia config/native.example.json a config/${filename} y completa tu configuración. Consulta docs/PROYECTO-NATIVO.md.`);
  process.exit(1);
}
try {
  const config = JSON.parse(readFileSync(file, 'utf8'));
  const key = String(config.androidMapsApiKey ?? '').trim();
  if (!/^AIza[\w-]{35}$/.test(key)) throw new Error('La clave de Maps no tiene el formato esperado. Copia la key de tu cuenta de Google.');
  const source = resolve(root, config.firebaseAndroidFile || 'config/google-services.json');
  const firebase = JSON.parse(readFileSync(source, 'utf8'));
  const client = firebase.client?.find(client => client.client_info?.android_client_info?.package_name === 'org.aulamovil.catalogo');
  if (!firebase.project_info?.project_id || !firebase.project_info?.project_number || !client?.client_info?.mobilesdk_app_id || !client.api_key?.some(value => value.current_key)) {
    throw new Error('Descarga google-services.json de la app Android org.aulamovil.catalogo de tu proyecto Firebase.');
  }
  if (profile === 'release' && !/^(?:[A-Fa-f0-9]{2}:){19}[A-Fa-f0-9]{2}$/.test(config.signingCertificateSha1 || '')) {
    throw new Error('Completa signingCertificateSha1 con la huella del certificado release y regístrala en la restricción Android de Maps.');
  }
  copyFileSync(source, resolve(root, 'App_Resources/Android/src/google-services.json'));
  writeFileSync(resolve(root, 'App_Resources/Android/maps.properties'), `AULA_MAPS_API_KEY=${key}\nAULA_SMOKE_TEST=false\nAULA_PUSH_AUTO_INIT=true\n`);
  console.log(`Firebase y Maps configurados localmente (${profile}). Archivos propios excluidos mediante .gitignore.`);
  console.log('El formato está verificado; la cuenta, las restricciones de Maps y la conexión se comprueban en Android.');
} catch (error) {
  console.error(error instanceof SyntaxError ? 'El JSON de configuración no es válido.' : error.code === 'ENOENT' ? 'Falta google-services.json; descárgalo de tu proyecto Firebase.' : error.message);
  process.exit(1);
}
