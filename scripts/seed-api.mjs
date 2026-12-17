import { writeFile } from 'node:fs/promises';
import { COURSES } from '../.test-build/shared/courses.data.js';
import { PRACTICE_COURSES } from '../.test-build/shared/practice-courses.data.js';
await writeFile('server/catalog.seed.json', JSON.stringify({courses:COURSES,practices:PRACTICE_COURSES},null,2)+'\n');
console.log('Semilla de la API actualizada desde el contenido compartido.');
