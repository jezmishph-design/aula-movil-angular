import { readFileSync } from 'node:fs';
const xml = readFileSync('reports/karma/junit.xml', 'utf8');
if (!/<testsuite\b/.test(xml) || !/<testcase\b/.test(xml) || /(?:failures|errors)="[1-9]/.test(xml)) {
  throw new Error('El reporte JUnit falta, está vacío o contiene errores.');
}
console.log('JUnit generado y verificado: reports/karma/junit.xml');
