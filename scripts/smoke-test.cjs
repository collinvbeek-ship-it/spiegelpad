// Speeltest in de browser: opent de webbuild, speelt level 1 en maakt screenshots.
// Gebruik: npx expo export --platform web --output-dir dist && node scripts/smoke-test.cjs <outdir>
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'dist');
const out = process.argv[2] || 'shots';
fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.wav': 'audio/wav', '.ico': 'image/x-icon', '.png': 'image/png', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let p = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/spiegelpad\/play/, ''));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) p = path.join(root, 'index.html');
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(8123, r));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('http://localhost:8123/spiegelpad/play/');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/1-home.png` });

  await page.getByRole('button', { name: 'Spelen' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/2-game-start.png` });

  // Level 1: één spiegel draaien
  await page.getByRole('button', { name: 'Spiegel, tik om te draaien' }).first().click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/3-win.png` });
  const won = await page.getByText(/^(Perfect!|Opgelost)$/).count();

  await page.getByRole('button', { name: 'Volgende level' }).click();
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Hint' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/4-hint.png` });

  await page.getByRole('button', { name: 'Terug' }).click();
  await page.getByRole('button', { name: 'Werelden' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/5-worlds.png` });
  await page.getByRole('button', { name: /Wereld 1/ }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/6-levels.png` });

  console.log('Gewonnen scherm gezien:', won > 0);
  console.log('Fouten:', errors.length ? errors : 'geen');
  await browser.close();
  server.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
