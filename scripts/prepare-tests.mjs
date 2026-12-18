import { readdir, readFile, writeFile } from 'node:fs/promises';
async function prepare(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = directory + '/' + entry.name;
    if (entry.isDirectory()) await prepare(path);
    else if (entry.name.endsWith('.js')) {
      const content = await readFile(path, 'utf8');
      await writeFile(path, content.replace(/from '((?:\.\/|\.\.\/)[^']+)'/g,
        (_match, relative) => `from '${relative.endsWith('.js') ? relative : relative + '.js'}'`));
    }
  }
}
await prepare('.test-build/shared');
await writeFile('.test-build/package.json', '{"type":"module"}');
