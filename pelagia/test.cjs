// Run from any directory. The default suite uses only Node's standard library.
const { spawnSync } = require('node:child_process');
const args = process.argv.slice(2);
if (args.some((arg) => arg !== '--browser')) {
  console.error('Usage: node test.cjs [--browser]');
  process.exit(2);
}
const suite = ['check', 'tests/mechanics', 'tests/tolerance', 'tests/evolve-test', 'tests/content'];
if (args.includes('--browser')) {
  suite.push(
    'tests/offline',
    'tests/features',
    'tests/layout',
    'tests/gallery',
    'tests/campaign-layout',
    'tests/browser',
    'tests/touch'
  );
}
for (const task of suite) {
  console.log('\n▶ ' + task);
  const run = spawnSync(process.execPath, [task + '.cjs'], { cwd: __dirname, stdio: 'inherit' });
  if (run.error) throw run.error;
  if (run.status !== 0) process.exit(run.status || 1);
}
console.log('\n' + suite.length + ' checks passed.');
