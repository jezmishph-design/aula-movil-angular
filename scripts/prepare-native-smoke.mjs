// Fixture desconectada exclusiva del CI: no representa un proyecto Firebase ni una API key utilizables.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
if (process.env.AULA_ANDROID_SMOKE !== '1') throw new Error('La fixture requiere AULA_ANDROID_SMOKE=1 en un checkout de pruebas.');
const root = resolve(import.meta.dirname, '..');
const firebaseFile = resolve(root, 'App_Resources/Android/src/google-services.json');
const mapsFile = resolve(root, 'App_Resources/Android/maps.properties');
if (existsSync(firebaseFile) || existsSync(mapsFile)) throw new Error('Usa un checkout limpio para smoke; no se sobrescribe configuración personal.');
mkdirSync(resolve(root, 'App_Resources/Android/src'), { recursive: true });
writeFileSync(firebaseFile, JSON.stringify({
  project_info: { project_number: '123456789012', project_id: 'aula-smoke-invalid' },
  client: [{ client_info: { mobilesdk_app_id: '1:123456789012:android:0123456789abcdef', android_client_info: { package_name: 'org.aulamovil.catalogo.smoke' } }, api_key: [{ current_key: 'AIza' + '0'.repeat(35) }] }],
  configuration_version: '1'
}, null, 2));
writeFileSync(mapsFile, 'AULA_MAPS_API_KEY=\nAULA_SMOKE_TEST=true\nAULA_PUSH_AUTO_INIT=false\n');
console.log('Fixture Android smoke preparada: Firebase y Maps remotos desactivados. No usar esta APK para la entrega.');
