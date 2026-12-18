import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
const source = resolve('scripts/configure-native.mjs');
function workspace(t) {
  const root = mkdtempSync(join(tmpdir(), 'aula-native-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const directory of ['scripts','config','App_Resources/Android/src']) mkdirSync(join(root,directory), { recursive: true });
  copyFileSync(source, join(root,'scripts/configure-native.mjs'));
  const key = 'AIza' + '1'.repeat(35);
  const firebase = { project_info: { project_id: 'fixture-invalid', project_number: '123' }, client: [{ client_info: { mobilesdk_app_id: 'fixture-app', android_client_info: { package_name: 'org.aulamovil.catalogo' } }, api_key: [{ current_key: key }] }] };
  writeFileSync(join(root,'config/google-services.json'), JSON.stringify(firebase));
  return { root, key, run: (...args) => spawnSync(process.execPath, [join(root,'scripts/configure-native.mjs'), ...args], { encoding: 'utf8' }), save: (name, value) => writeFileSync(join(root,'config', name),JSON.stringify(value)) };
}
test('configuración ausente falla sin crear recursos de Firebase', t => {
  const w = workspace(t); const r = w.run();
  assert.equal(r.status,1); assert.equal(existsSync(join(w.root,'App_Resources/Android/src/google-services.json')),false);
});
test('configuración local anterior sigue funcionando y no muestra las claves', t => {
  const w = workspace(t); w.save('native.local.json',{ androidMapsApiKey:w.key, firebaseAndroidFile:'config/google-services.json' });
  const r = w.run(); assert.equal(r.status,0); assert.equal((r.stdout+r.stderr).includes(w.key),false);
  assert.match(readFileSync(join(w.root,'App_Resources/Android/maps.properties'),'utf8'),/AULA_SMOKE_TEST=false/);
});
test('una key inválida no sobrescribe recursos ya configurados', t => {
  const w = workspace(t); w.save('native.local.json',{ androidMapsApiKey:'incorrecta' });
  writeFileSync(join(w.root,'App_Resources/Android/maps.properties'),'anterior');
  assert.equal(w.run().status,1); assert.equal(readFileSync(join(w.root,'App_Resources/Android/maps.properties'),'utf8'),'anterior');
});
test('release exige la huella del certificado y utiliza su archivo separado', t => {
  const w = workspace(t); w.save('native.release.local.json',{ androidMapsApiKey:w.key, firebaseAndroidFile:'config/google-services.json' });
  assert.equal(w.run('--profile','release').status,1);
  w.save('native.release.local.json',{ androidMapsApiKey:w.key, firebaseAndroidFile:'config/google-services.json', signingCertificateSha1:Array(20).fill('AA').join(':') });
  assert.equal(w.run('--profile','release').status,0);
});
test('rechaza un proyecto Firebase cuyo paquete Android no coincide', t => {
  const w = workspace(t); w.save('native.local.json',{ androidMapsApiKey:w.key });
  w.save('google-services.json',{ project_info:{project_id:'otro',project_number:'1'},client:[] });
  assert.equal(w.run().status,1); assert.equal(existsSync(join(w.root,'App_Resources/Android/src/google-services.json')),false);
});
