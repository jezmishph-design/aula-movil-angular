import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
let files;
try { files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\0').filter(Boolean); }
catch {
  // Las copias ZIP no incluyen Git; explorar solo código público, excluyendo los recursos privados conocidos.
  const skip = new Set(['node_modules', 'platforms', '.git', 'dist', '.angular', '.test-build', '.check-mobile', 'reports', 'test-results', 'server/data']);
  const walk = directory => readdirSync(resolve(root, directory), { withFileTypes: true }).flatMap(entry => {
    const path = directory ? directory + '/' + entry.name : entry.name;
    if (skip.has(path) || skip.has(entry.name)) return [];
    if (/\.local\.json$/.test(path) || /(?:google-services\.json|GoogleService-Info\.plist|maps\.properties)$/.test(path)) return [];
    return entry.isDirectory() ? walk(path) : [path];
  });
  files = walk('');
}
const failures = [];
for (const file of files) {
  if (/(?:google-services\.json|GoogleService-Info\.plist|maps\.properties|\.local\.json)$/.test(file)) { failures.push(file); continue; }
  if (!/\.(?:[cm]?[jt]s|json|md|yml|yaml|xml|html|properties|gradle)$/.test(file)) continue;
  const content = readFileSync(resolve(root, file), 'utf8');
  if (/AIza[\w-]{35}/.test(content) || /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(content)) failures.push(file);
}
if (failures.length) { console.error('Revisa posibles credenciales en estos archivos (valores ocultos):\n' + [...new Set(failures)].join('\n')); process.exit(1); }
console.log('Sin claves Google ni configuraciones privadas detectadas en el código público revisado.');
