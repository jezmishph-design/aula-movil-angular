const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests/e2e', fullyParallel: false, workers: 1,
  reporter: [['list'], ['junit', { outputFile: 'reports/e2e/junit.xml' }]],
  use: { baseURL: 'http://127.0.0.1:4200', trace: 'retain-on-failure',
    launchOptions: process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN, args: ['--no-sandbox', '--disable-dev-shm-usage'] } : {} },
  projects: [{ name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    { name: 'pantalla-estrecha', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } } }],
  webServer: [
    { command: 'node server/index.mjs', url: 'http://127.0.0.1:3000/api/health', env: { AULA_DB_PATH: ':memory:', AULA_WRITE_TOKEN: '' }, reuseExistingServer: false },
    { command: 'node scripts/serve-web.mjs', url: 'http://127.0.0.1:4200', timeout: 120000, reuseExistingServer: false }
  ]
});
