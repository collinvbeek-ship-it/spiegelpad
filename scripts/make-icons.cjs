// Genereert app-icoon, splash en Android-iconen uit één SVG.
// Gebruik: node scripts/make-icons.cjs
const { chromium } = require('playwright');
const path = require('path');

const BG = '#070B14';
const C = '#5CF2FF';
const MIRROR = '#D6E2F5';

function mark(withBg, scale = 1) {
  const s = 160;
  const pts = '22,118 80,118 80,42 138,42';
  const g = `
    <g transform="translate(${(s - s * scale) / 2} ${(s - s * scale) / 2}) scale(${scale})">
      <polyline points="${pts}" stroke="${C}" stroke-opacity="0.18" stroke-width="24" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <polyline points="${pts}" stroke="${C}" stroke-opacity="0.55" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <polyline points="${pts}" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <line x1="64" y1="134" x2="96" y2="102" stroke="${MIRROR}" stroke-width="8" stroke-linecap="round"/>
      <line x1="64" y1="58" x2="96" y2="26" stroke="${MIRROR}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="22" cy="118" r="11" fill="#0F1626" stroke="${C}" stroke-width="3.5"/>
      <circle cx="138" cy="42" r="22" fill="${C}" opacity="0.25"/>
      <circle cx="138" cy="42" r="13" fill="${C}"/>
      <circle cx="138" cy="42" r="5" fill="${BG}"/>
    </g>`;
  const bg = withBg
    ? `<defs><radialGradient id="g" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#12324A"/><stop offset="1" stop-color="${BG}"/></radialGradient></defs><rect width="160" height="160" fill="url(#g)"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="100%" height="100%">${bg}${g}</svg>`;
}

const jobs = [
  ['assets/icon.png', 1024, mark(true, 0.82), false],
  ['assets/splash-icon.png', 1024, mark(false, 0.9), true],
  ['assets/android-icon-foreground.png', 1024, mark(false, 0.6), true],
  ['assets/android-icon-background.png', 1024, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="100%" height="100%"><rect width="160" height="160" fill="${BG}"/></svg>`, false],
  ['assets/android-icon-monochrome.png', 1024, mark(false, 0.6).replace(/#[0-9A-Fa-f]{6}/g, '#FFFFFF'), true],
  ['assets/favicon.png', 48, mark(true, 0.9), false],
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const [file, size, svg, transparent] of jobs) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await page.screenshot({ path: path.join(__dirname, '..', file), omitBackground: transparent, clip: { x: 0, y: 0, width: size, height: size } });
  }
  await browser.close();
  console.log('Iconen gemaakt');
})();
