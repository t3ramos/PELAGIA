// Browser tools are optional. No server, personal profile or external account is used.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const project = path.resolve(__dirname, '..');
const game = path.resolve(project, '../PELAGIA.html');
const screenshotDir = path.resolve(project, process.env.PELAGIA_SHOTS || '.render/tests');

function launch() {
  const system = '/usr/bin/chromium';
  const executablePath = process.env.CHROMIUM || (fs.existsSync(system) ? system : undefined);
  return chromium.launch({ executablePath });
}
async function capture(page, name, quality = 92) {
  if (!process.env.PELAGIA_SHOTS) return;
  fs.mkdirSync(screenshotDir, { recursive: true });
  await page.screenshot({
    path: path.join(screenshotDir, name + '.jpg'),
    quality,
    animations: 'disabled',
  });
}

module.exports = { launch, game, capture };
