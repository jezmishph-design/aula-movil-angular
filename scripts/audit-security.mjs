import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const result = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['audit', '--json'], {
  encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 16 * 1024 * 1024
});
let report;
try { report = JSON.parse(result.stdout); } catch { console.error('No se pudo obtener un informe de npm audit válido.'); process.exit(1); }
if (!report.metadata?.vulnerabilities || report.error) { console.error('npm audit no completó la consulta al registro.'); process.exit(1); }
mkdirSync('reports/security', { recursive: true });
writeFileSync('reports/security/npm-audit.json', JSON.stringify(report, null, 2));
console.log('Dependencias auditadas:', report.metadata.vulnerabilities);
if (report.metadata.vulnerabilities.critical > 0) { console.error('La política del proyecto impide nuevas dependencias con avisos críticos.'); process.exit(1); }
console.log('Sin avisos críticos. Los avisos restantes se documentan en docs/SEGURIDAD-DEPENDENCIAS.md.');
