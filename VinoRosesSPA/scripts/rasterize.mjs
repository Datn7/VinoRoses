// Rasterises the heavy SVG illustrations in art/ into compact images in public/.
// Uses a locally installed Chrome or Edge in headless mode (no npm deps).
// Run with:  node scripts/rasterize.mjs   (after generate-graphics.mjs)
// Set CHROME_PATH to point at a different browser binary if needed.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const jobs = [
  ...['single', 'dozen', 'two-dozen', 'fifty', 'hundred', 'hatbox', 'heart'].map((n) => ({
    src: `product-${n}.svg`,
    out: `images/product-${n}.webp`,
    w: 800,
    h: 800,
    type: 'image/webp',
  })),
  { src: 'subscription.svg', out: 'images/subscription.webp', w: 800, h: 800, type: 'image/webp' },
  { src: 'og-image.svg', out: 'og-image.jpg', w: 1200, h: 630, type: 'image/jpeg', bg: '#1d0a0e' },
  { src: 'apple-touch-icon.svg', out: 'apple-touch-icon.png', w: 180, h: 180, type: 'image/png' },
];

const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const chrome = candidates.find((p) => existsSync(p));
if (!chrome) throw new Error('No Chrome/Edge found. Set CHROME_PATH.');

const tmp = mkdtempSync(join(tmpdir(), 'vino-raster-'));
const page = join(tmp, 'raster.html');
const script = jobs
  .map((j, i) => {
    const data = readFileSync(join(root, 'art', j.src)).toString('base64');
    return `jobs.push(render(${i}, 'data:image/svg+xml;base64,${data}', ${j.w}, ${j.h}, '${j.type}', ${JSON.stringify(j.bg ?? null)}));`;
  })
  .join('\n');
writeFileSync(
  page,
  `<!doctype html><body><script>
const jobs = [];
function render(i, src, w, h, type, bg) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(img, 0, 0, w, h);
      const pre = document.createElement('pre');
      pre.id = 'out' + i;
      pre.textContent = c.toDataURL(type, 0.86);
      document.body.appendChild(pre);
      res();
    };
    img.src = src;
  });
}
${script}
</script></body>`,
);

const dom = execFileSync(
  chrome,
  ['--headless=new', '--disable-gpu', '--virtual-time-budget=20000', '--dump-dom', pathToFileURL(page).href],
  { maxBuffer: 256 * 1024 * 1024 },
).toString();

jobs.forEach((j, i) => {
  const m = dom.match(new RegExp(`<pre id="out${i}">data:[^;]+;base64,([^<]+)</pre>`));
  if (!m) throw new Error(`Failed to rasterise ${j.src}`);
  const buf = Buffer.from(m[1], 'base64');
  writeFileSync(join(root, 'public', j.out), buf);
  console.log(`${j.out.padEnd(32)} ${(buf.length / 1024).toFixed(0)} KB`);
});
rmSync(tmp, { recursive: true, force: true });
