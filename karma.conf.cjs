const path = require('node:path');
module.exports = config => config.set({
  frameworks: ['jasmine', 'webpack'],
  files: [{ pattern: 'tests/jasmine/**/*.spec.mjs', watched: false }],
  preprocessors: { 'tests/jasmine/**/*.spec.mjs': ['webpack'] },
  webpack: { mode: 'development', devtool: 'inline-source-map', resolve: { extensions: ['.mjs', '.js'] } },
  reporters: ['progress', 'junit'],
  junitReporter: { outputDir: path.join(__dirname, 'reports/karma'), outputFile: 'junit.xml', useBrowserName: false, suite: 'AulaMovil' },
  browsers: ['ChromeHeadlessCI'],
  customLaunchers: { ChromeHeadlessCI: { base: 'ChromeHeadless', flags: ['--no-sandbox', '--disable-dev-shm-usage'] } },
  singleRun: true,
  browserNoActivityTimeout: 60000,
  client: { jasmine: { random: true } }
});
