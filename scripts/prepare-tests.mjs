import { readdir, readFile, writeFile } from 'node:fs/promises';
for (const file of await readdir('.test-build/shared')) {
  if (!file.endsWith('.js')) continue;
  const path = '.test-build/shared/' + file;
  const text = await readFile(path, 'utf8');
  await writeFile(path, text.replace(/from '(\.\/[^']+)'/g, "from '$1.js'"));
}
await writeFile('.test-build/package.json', '{"type":"module"}');
