// Maakt App Store-screenshots (6.9 inch, 1320x2868) van de webbuild.
// Gebruik: npm run export:web && node scripts/store-screenshots.cjs <outdir> [en|nl]
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'dist');
const out = process.argv[2] || 'store-screenshots';
const lang = process.argv[3] || 'en';
const L = {
  en: { worlds: 'Worlds', world: 'World', again: 'Play again', back: 'Back' },
  nl: { worlds: 'Werelden', world: 'Wereld', again: 'Nog een keer', back: 'Terug' },
}[lang];
fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.wav': 'audio/wav', '.ico': 'image/x-icon', '.png': 'image/png' };

function serve() {
  const server = http.createServer((req, res) => {
    let p = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/spiegelpad\/play/, ''));
    if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) p = path.join(root, 'index.html');
    res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise((r) => server.listen(8124, () => r(server)));
}

const W = 440;
const H = 956;

(async () => {
  const { getLevel } = await import('../src/engine/levels.js');
  const { solve } = await import('../src/engine/solver.js');

  const server = await serve();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3, locale: lang === 'nl' ? 'nl-NL' : 'en-US' });
  const page = await ctx.newPage();

  // Voortgang klaarzetten zodat alle werelden open zijn.
  const stars = {};
  for (let w = 1; w <= 4; w++) for (let l = 0; l < 24; l++) stars[`w${w}-l${l}`] = (l * 7 + w) % 5 === 0 ? 2 : 3;
  await page.goto('http://localhost:8124/spiegelpad/play/');
  await page.evaluate((s) => {
    localStorage.setItem('spiegelpad:v1', JSON.stringify({ stars: s, daily: {}, settings: { sound: false, haptics: false }, seenTips: { 2: true, 3: true, 4: true } }));
  }, stars);
  await page.reload();
  await page.waitForTimeout(1200);

  const raw = {};
  const snap = async (name) => {
    await page.waitForTimeout(500);
    raw[name] = await page.screenshot({ type: 'png' });
  };

  async function openLevel(world, level) {
    await page.getByRole('button', { name: L.worlds }).click();
    await page.getByRole('button', { name: new RegExp(`^${L.world} ${world},`) }).click();
    await page.getByRole('button', { name: new RegExp(`^Level ${level + 1},`) }).click();
    await page.waitForTimeout(500);
  }

  async function applyFlips(world, level, keepLast) {
    const lvl = getLevel(world, level);
    const { flips } = solve(lvl, lvl.start);
    const mirrors = page.getByRole('button', { name: lang === 'nl' ? /piegel/ : /irror/ });
    const todo = flips.slice(0, flips.length - keepLast);
    for (const i of todo) {
      await mirrors.nth(i).click();
      await page.waitForTimeout(250);
    }
  }

  async function home() {
    while ((await page.getByRole('button', { name: L.back }).count()) > 0) {
      await page.getByRole('button', { name: L.back }).first().click();
      await page.waitForTimeout(200);
    }
  }

  // 1. Kleurwereld, bijna opgelost
  await openLevel(4, 20);
  await applyFlips(4, 20, 1);
  await snap('kleur');
  await home();

  // 2. Meerdere doelen, opgelost met winscherm
  await openLevel(2, 15);
  await applyFlips(2, 15, 0);
  raw.win = await page.screenshot({ type: 'png' }); // opgelost bord, vlak voor het winscherm
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: L.again }).click();
  await home();

  // 3. Muren, beginstand
  await openLevel(3, 18);
  await applyFlips(3, 18, 2);
  await snap('muren');
  await home();

  // 4. Startscherm en werelden
  await snap('home');
  await page.getByRole('button', { name: L.worlds }).click();
  await snap('werelden');

  // Samenstellen met kop en ondertitel.
  const slides = {
    en: [
      ['kleur', 'Bend the light', 'Turn antique mirrors and guide the beam to every target.'],
      ['muren', 'Think ahead', 'Walls, locked mirrors and decoys.'],
      ['win', 'Three stars', 'Solve each level in as few moves as possible.'],
      ['werelden', '4 arenas', '100 levels, each arena with a new twist.'],
      ['home', 'New every day', 'A fresh daily puzzle, every single day.'],
    ],
    nl: [
      ['kleur', 'Buig het licht', 'Draai antieke spiegels en leid de straal naar elk doel.'],
      ['muren', 'Denk vooruit', 'Muren, vaste spiegels en lokspiegels.'],
      ['win', 'Drie sterren', 'Los elk level op in zo min mogelijk zetten.'],
      ['werelden', "4 arena's", '100 levels, elke arena een nieuwe twist.'],
      ['home', 'Elke dag nieuw', 'Een verse dagpuzzel, iedere dag.'],
    ],
  }[lang];

  const frame = await ctx.newPage();
  await frame.setViewportSize({ width: W, height: H });
  for (let i = 0; i < slides.length; i++) {
    const [key, title, sub] = slides[i];
    const img = raw[key].toString('base64');
    await frame.setContent(`<!doctype html><html><body style="margin:0">
      <div style="width:${W}px;height:${H}px;background:radial-gradient(120% 70% at 50% 0%,#12324A 0%,#070B14 60%);font-family:-apple-system,Inter,Helvetica,Arial,sans-serif;display:flex;flex-direction:column;align-items:center;overflow:hidden">
        <div style="color:#E8EEF9;font-size:38px;font-weight:800;margin-top:62px;letter-spacing:-0.5px">${title}</div>
        <div style="color:#9FB0CF;font-size:18px;margin-top:10px;text-align:center;padding:0 40px">${sub}</div>
        <div style="margin-top:34px;width:${Math.round(W * 0.78)}px;height:${Math.round(H * 0.78)}px;border-radius:44px;overflow:hidden;border:6px solid #1E2A42;box-shadow:0 30px 80px rgba(92,242,255,0.18)">
          <img src="data:image/png;base64,${img}" style="width:100%;height:100%;display:block"/>
        </div>
      </div></body></html>`);
    await frame.waitForTimeout(200);
    await frame.screenshot({ path: path.join(out, `${i + 1}-${key}.png`) });
  }

  await browser.close();
  server.close();
  console.log('Screenshots opgeslagen in', out);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
