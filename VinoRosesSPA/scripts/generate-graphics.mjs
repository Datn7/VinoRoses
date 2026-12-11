// Generates every illustration used by the site as SVG into public/images.
// Run with:  node scripts/generate-graphics.mjs
// Deterministic (seeded random), so re-running produces identical files.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'images');
mkdirSync(outDir, { recursive: true });

// ---------- helpers ----------
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n) => Number(n.toFixed(2));

// ---------- shared defs ----------
const PALETTES = [
  // [base shadow, body, edge light]
  ['#45030e', '#9c0e1c', '#d62737'],
  ['#3f030c', '#930c1a', '#d32636'],
  ['#50051a', '#a81323', '#de3444'],
];

function defs() {
  const grads = PALETTES.map(
    ([a, b, c], i) => `
    <linearGradient id="pet${i}" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="${a}"/>
      <stop offset="0.55" stop-color="${b}"/>
      <stop offset="1" stop-color="${c}"/>
    </linearGradient>
    <radialGradient id="core${i}" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#2a0108"/>
      <stop offset="0.7" stop-color="${a}"/>
      <stop offset="1" stop-color="${b}"/>
    </radialGradient>`,
  ).join('');
  return `<defs>${grads}
    <linearGradient id="leaf" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#14361f"/>
      <stop offset="1" stop-color="#3f7a47"/>
    </linearGradient>
    <linearGradient id="stem" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#1f4a2a"/>
      <stop offset="0.5" stop-color="#3d7445"/>
      <stop offset="1" stop-color="#1a3f24"/>
    </linearGradient>
    <linearGradient id="kraft" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#b98a5b"/>
      <stop offset="0.5" stop-color="#dcb487"/>
      <stop offset="1" stop-color="#a97c50"/>
    </linearGradient>
    <linearGradient id="black" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0e0b0c"/>
      <stop offset="0.5" stop-color="#2d2628"/>
      <stop offset="1" stop-color="#0b0809"/>
    </linearGradient>
    <linearGradient id="ivory" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#e2d6c6"/>
      <stop offset="0.5" stop-color="#fbf5ec"/>
      <stop offset="1" stop-color="#d8cab8"/>
    </linearGradient>
    <linearGradient id="wine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2e0610"/>
      <stop offset="0.5" stop-color="#5a0f1e"/>
      <stop offset="1" stop-color="#2a050e"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e9cf9a"/>
      <stop offset="0.5" stop-color="#c9a26b"/>
      <stop offset="1" stop-color="#9c7740"/>
    </linearGradient>
    <linearGradient id="boxBlack" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0c0a0b"/>
      <stop offset="0.35" stop-color="#2b2427"/>
      <stop offset="0.7" stop-color="#151112"/>
      <stop offset="1" stop-color="#050404"/>
    </linearGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6"/>
    </filter>
    <filter id="shade" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#1a0005" flood-opacity="0.45"/>
    </filter>
  </defs>`;
}

// A single petal pointing up (-y), base near the centre.
function petalPath(l, w, b) {
  return `M0 ${f(-b)} C${f(-w * 0.9)} ${f(-b)} ${f(-w * 1.15)} ${f(-l * 0.72)} ${f(-w * 0.6)} ${f(-l * 0.96)} Q0 ${f(-l * 1.1)} ${f(w * 0.6)} ${f(-l * 0.96)} C${f(w * 1.15)} ${f(-l * 0.72)} ${f(w * 0.9)} ${f(-b)} 0 ${f(-b)}Z`;
}

/** Rose head seen from above/front, centred on (0,0) with radius r. */
function roseHead(r, rand, pal = 0, detail = 1) {
  const layers = [
    { n: 6, k: 1.0, base: 0.22, wf: 1.35 },
    { n: 5, k: 0.82, base: 0.16, wf: 1.3 },
    { n: 5, k: 0.64, base: 0.1, wf: 1.25 },
    { n: 4, k: 0.47, base: 0.06, wf: 1.2 },
    { n: 3, k: 0.32, base: 0.04, wf: 1.15 },
  ];
  if (detail > 1) layers.splice(1, 0, { n: 6, k: 0.91, base: 0.2, wf: 1.32 });
  let out = '';
  const rot0 = rand() * 360;
  layers.forEach((L, li) => {
    const l = r * L.k;
    const w = l * Math.sin(Math.PI / L.n) * L.wf;
    const p = petalPath(l, w, r * L.base);
    const rim = `M${f(-w * 0.55)} ${f(-l * 0.93)} Q0 ${f(-l * 1.06)} ${f(w * 0.55)} ${f(-l * 0.93)}`;
    const fold = `M${f(-w * 0.35)} ${f(-l * 0.55)} Q${f(-w * 0.1)} ${f(-l * 0.75)} ${f(w * 0.25)} ${f(-l * 0.82)}`;
    const layerRot = rot0 + li * 37 + rand() * 20;
    for (let i = 0; i < L.n; i++) {
      const a = layerRot + (360 / L.n) * i + (rand() - 0.5) * 12;
      out += `<g transform="rotate(${f(a)})"><path d="${p}" fill="url(#pet${pal})" stroke="#3a020b" stroke-opacity="0.55" stroke-width="${f(r * 0.012)}"/>`;
      out += `<path d="${rim}" fill="none" stroke="#ff8a95" stroke-opacity="0.45" stroke-width="${f(r * 0.022)}" stroke-linecap="round"/>`;
      if (li < 3 && r > 40) out += `<path d="${fold}" fill="none" stroke="#2a0107" stroke-opacity="0.35" stroke-width="${f(r * 0.012)}" stroke-linecap="round"/>`;
      out += `</g>`;
    }
  });
  // spiral centre
  const c = r * 0.2;
  out += `<circle r="${f(c)}" fill="url(#core${pal})"/>`;
  out += `<path d="M${f(-c * 0.7)} ${f(c * 0.1)} C${f(-c * 0.6)} ${f(-c * 0.9)} ${f(c * 0.9)} ${f(-c * 0.8)} ${f(c * 0.6)} ${f(c * 0.3)} C${f(c * 0.35)} ${f(c * 0.9)} ${f(-c * 0.45)} ${f(c * 0.6)} ${f(-c * 0.2)} ${f(-c * 0.1)} C${f(0)} ${f(-c * 0.45)} ${f(c * 0.35)} ${f(-c * 0.2)} ${f(c * 0.15)} ${f(c * 0.15)}" fill="none" stroke="#e33a4a" stroke-opacity="0.6" stroke-width="${f(r * 0.025)}" stroke-linecap="round"/>`;
  return out;
}

function leaf(len, rand) {
  const w = len * (0.36 + rand() * 0.08);
  return `<path d="M0 0 C${f(w)} ${f(-len * 0.25)} ${f(w * 0.8)} ${f(-len * 0.8)} 0 ${f(-len)} C${f(-w * 0.8)} ${f(-len * 0.8)} ${f(-w)} ${f(-len * 0.25)} 0 0Z" fill="url(#leaf)" stroke="#0f2a17" stroke-width="1.2"/>
  <path d="M0 0 L0 ${f(-len * 0.95)}" stroke="#7fae7f" stroke-opacity="0.5" stroke-width="1.5"/>
  ${[0.3, 0.5, 0.7].map((t) => `<path d="M0 ${f(-len * t)} l${f(w * 0.5)} ${f(-len * 0.12)} M0 ${f(-len * t)} l${f(-w * 0.5)} ${f(-len * 0.12)}" stroke="#7fae7f" stroke-opacity="0.35" stroke-width="1"/>`).join('')}`;
}

function svg(w, h, body, extra = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${extra}>${defs()}${body}</svg>\n`;
}

/** Points filling an ellipse (sunflower layout), sorted back-to-front. */
function ellipsePoints(n, rx, ry, rand, inside = () => true) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pts = [];
  for (let i = 0; i < n; i++) {
    const rad = Math.sqrt((i + 0.5) / n);
    const a = i * golden;
    const x = Math.cos(a) * rad * rx + (rand() - 0.5) * rx * 0.04;
    const y = Math.sin(a) * rad * ry + (rand() - 0.5) * ry * 0.04;
    if (inside(x, y)) pts.push({ x, y });
  }
  return pts.sort((a, b) => a.y - b.y);
}

// ---------- compositions ----------
function bouquet({ n, wrap, seed, size = 800, ribbon = '#7a0c1b' }) {
  const rand = rng(seed);
  const cx = size / 2;
  const domeY = size * 0.38;
  const rx = size * (0.18 + Math.min(n, 100) * 0.0019);
  const ry = rx * 0.72;
  const rr = Math.sqrt((rx * ry) / n) * 1.05;
  let body = '';
  // shadow
  body += `<ellipse cx="${cx}" cy="${size * 0.93}" rx="${size * 0.22}" ry="${size * 0.025}" fill="#3a0a12" opacity="0.18" filter="url(#soft)"/>`;
  // wrapping paper back layer
  const topW = rx * 1.45;
  const botW = size * 0.06;
  const wrapTop = domeY - ry * 0.4;
  const wrapBot = size * 0.9;
  body += `<path d="M${f(cx - topW)} ${f(wrapTop - ry * 0.6)} L${f(cx - botW)} ${f(wrapBot)} L${f(cx + botW)} ${f(wrapBot)} L${f(cx + topW)} ${f(wrapTop - ry * 0.6)} Q${cx} ${f(wrapTop - ry * 1.1)} ${f(cx - topW)} ${f(wrapTop - ry * 0.6)}Z" fill="url(#${wrap})" opacity="0.92"/>`;
  // leaves around the dome
  const leafCount = Math.max(8, Math.round(n * 0.25));
  for (let i = 0; i < leafCount; i++) {
    const a = Math.PI + (i / (leafCount - 1)) * Math.PI + (rand() - 0.5) * 0.2;
    const lx = cx + Math.cos(a) * rx * 1.02;
    const ly = domeY + Math.sin(a) * ry * 1.02;
    const deg = (a * 180) / Math.PI + 90 + (rand() - 0.5) * 30;
    body += `<g transform="translate(${f(lx)} ${f(ly)}) rotate(${f(deg)})">${leaf(rr * 1.6, rand)}</g>`;
  }
  // roses
  const pts = ellipsePoints(n, rx, ry, rand);
  for (const p of pts) {
    const depth = (p.y + ry) / (2 * ry); // 0 back, 1 front
    const s = rr * (0.92 + depth * 0.22);
    body += `<g transform="translate(${f(cx + p.x)} ${f(domeY + p.y)}) scale(1 0.9)"><circle cy="${f(s * 0.12)}" r="${f(s * 1.02)}" fill="#22010a" opacity="0.4"/>${roseHead(s, rand, Math.floor(rand() * PALETTES.length))}</g>`;
  }
  // front wrap layer with folds
  const fy = domeY + ry * 0.55;
  body += `<path d="M${f(cx - topW * 0.95)} ${f(fy - ry * 0.2)} L${f(cx - botW)} ${f(wrapBot)} L${f(cx + botW)} ${f(wrapBot)} L${f(cx + topW * 0.95)} ${f(fy - ry * 0.2)} Q${f(cx + topW * 0.4)} ${f(fy + ry * 0.35)} ${cx} ${f(fy + ry * 0.15)} Q${f(cx - topW * 0.4)} ${f(fy + ry * 0.35)} ${f(cx - topW * 0.95)} ${f(fy - ry * 0.2)}Z" fill="url(#${wrap})"/>`;
  body += `<path d="M${f(cx - topW * 0.5)} ${f(fy + ry * 0.05)} L${f(cx - botW * 0.4)} ${f(wrapBot)} M${f(cx + topW * 0.45)} ${f(fy + ry * 0.07)} L${f(cx + botW * 0.4)} ${f(wrapBot)}" stroke="#000" stroke-opacity="0.15" stroke-width="3"/>`;
  // ribbon
  const ry2 = size * 0.72;
  const bw = botW + (topW - botW) * ((wrapBot - ry2) / (wrapBot - fy)) * 0.95;
  body += `<rect x="${f(cx - bw)}" y="${f(ry2)}" width="${f(bw * 2)}" height="${f(size * 0.035)}" fill="${ribbon}"/>`;
  body += `<g transform="translate(${cx} ${f(ry2 + size * 0.017)})" fill="${ribbon}" stroke="#2a0108" stroke-opacity="0.4" stroke-width="2">
    <path d="M0 0 C-40 -40 -80 -20 -70 10 C-60 30 -20 15 0 0Z"/><path d="M0 0 C40 -40 80 -20 70 10 C60 30 20 15 0 0Z"/>
    <path d="M-4 4 L-30 70 L-18 64 L-12 78 Z"/><path d="M4 4 L30 70 L18 64 L12 78 Z"/><circle r="10"/></g>`;
  return svg(size, size, body);
}

function singleStem(seed, size = 800) {
  const rand = rng(seed);
  const cx = size / 2;
  let body = `<ellipse cx="${cx}" cy="${size * 0.95}" rx="${size * 0.12}" ry="${size * 0.02}" fill="#3a0a12" opacity="0.18" filter="url(#soft)"/>`;
  body += `<path d="M${cx - 7} ${size * 0.34} C${cx - 20} ${size * 0.55} ${cx + 15} ${size * 0.75} ${cx - 4} ${size * 0.95} L${cx + 6} ${size * 0.95} C${cx + 25} ${size * 0.75} ${cx - 8} ${size * 0.55} ${cx + 7} ${size * 0.34}Z" fill="url(#stem)"/>`;
  // thorns
  for (const [y, d] of [[0.5, -1], [0.63, 1], [0.78, -1]]) {
    body += `<path d="M${cx + d * 4} ${size * y} l${d * 14} -10 l${-d * 6} 16Z" fill="#2c5a34"/>`;
  }
  body += `<g transform="translate(${cx + 4} ${size * 0.58}) rotate(55)">${leaf(110, rand)}</g>`;
  body += `<g transform="translate(${cx - 4} ${size * 0.7}) rotate(-60)">${leaf(95, rand)}</g>`;
  // sepals
  for (const a of [-60, -25, 25, 60]) {
    body += `<g transform="translate(${cx} ${size * 0.34}) rotate(${a + 180})"><path d="M0 0 C10 20 6 45 0 60 C-6 45 -10 20 0 0Z" fill="url(#leaf)"/></g>`;
  }
  body += `<g transform="translate(${cx} ${size * 0.25}) scale(1 0.85)" filter="url(#shade)">${roseHead(size * 0.18, rand, 0, 2)}</g>`;
  // ribbon tie
  body += `<g transform="translate(${cx} ${size * 0.82})" fill="#c9a26b"><rect x="-14" y="-6" width="28" height="12" rx="3"/><path d="M-10 0 C-50 -30 -70 10 -40 18 Z M10 0 C50 -30 70 10 40 18Z"/><path d="M-6 4 L-24 60 L-10 52Z M6 4 L24 60 L10 52Z"/></g>`;
  return svg(size, size, body);
}

function hatbox(n, seed, size = 800) {
  const rand = rng(seed);
  const cx = size / 2;
  const topY = size * 0.42;
  const rx = size * 0.3;
  const ry = rx * 0.38;
  const boxH = size * 0.36;
  let body = `<ellipse cx="${cx}" cy="${topY + boxH + ry * 0.6}" rx="${rx * 1.1}" ry="${size * 0.03}" fill="#3a0a12" opacity="0.25" filter="url(#soft)"/>`;
  // body cylinder
  body += `<path d="M${cx - rx} ${topY} L${cx - rx} ${topY + boxH} A${rx} ${ry} 0 0 0 ${cx + rx} ${topY + boxH} L${cx + rx} ${topY}Z" fill="url(#boxBlack)"/>`;
  // gold band and logo
  body += `<path d="M${cx - rx} ${topY + boxH * 0.72} A${rx} ${ry} 0 0 0 ${cx + rx} ${topY + boxH * 0.72} L${cx + rx} ${topY + boxH * 0.78} A${rx} ${ry} 0 0 1 ${cx - rx} ${topY + boxH * 0.78}Z" fill="url(#gold)"/>`;
  body += `<text x="${cx}" y="${topY + boxH * 0.52}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${size * 0.05}" fill="url(#gold)" letter-spacing="6">VINO ROSES</text>`;
  // rim + roses dome
  body += `<ellipse cx="${cx}" cy="${topY}" rx="${rx}" ry="${ry}" fill="#1a0407"/>`;
  const rr = Math.sqrt((rx * ry) / n) * 1.25;
  const pts = ellipsePoints(n, rx * 0.88, ry * 0.85, rand);
  for (const p of pts) {
    const dome = Math.sqrt(Math.max(0, 1 - (p.x / rx) ** 2 - (p.y / ry) ** 2));
    body += `<g transform="translate(${f(cx + p.x)} ${f(topY + p.y - dome * rr * 0.6)}) scale(1 0.8)"><circle cy="${f(rr * 0.12)}" r="${f(rr)}" fill="#22010a" opacity="0.45"/>${roseHead(rr * (0.95 + ((p.y + ry) / (2 * ry)) * 0.15), rand, Math.floor(rand() * 3))}</g>`;
  }
  body += `<path d="M${cx - rx} ${topY} A${rx} ${ry} 0 0 0 ${cx + rx} ${topY}" fill="none" stroke="url(#gold)" stroke-width="5"/>`;
  return svg(size, size, body);
}

function heartBox(n, seed, size = 800) {
  const rand = rng(seed);
  const cx = size / 2;
  const cy = size * 0.47;
  const s = size * 0.36;
  // heart shape in [-1,1] space
  const heart = (x, y) => {
    const X = x / s;
    const Y = -(y / s) + 0.25;
    const q = X * X + Y * Y - 0.55;
    return q * q * q - X * X * Y * Y * Y < 0;
  };
  // heart outline via parametric curve
  const pts = [];
  for (let t = 0; t <= Math.PI * 2 + 0.01; t += 0.05) {
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push([cx + (x / 17) * s * 1.12, cy + (y / 17) * s * 1.12 + s * 0.08]);
  }
  const d = 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + 'Z';
  let body = `<ellipse cx="${cx}" cy="${size * 0.92}" rx="${size * 0.3}" ry="${size * 0.03}" fill="#3a0a12" opacity="0.2" filter="url(#soft)"/>`;
  body += `<path d="${d}" transform="translate(0 ${size * 0.05})" fill="#0a0708"/>`;
  body += `<path d="${d}" fill="url(#boxBlack)" stroke="url(#gold)" stroke-width="6"/>`;
  const rr = Math.sqrt((s * s * 1.6) / n) * 0.7;
  // grow the sample until the heart holds n roses
  let chosen = [];
  for (let m = n; chosen.length < n && m < n * 6; m++) {
    chosen = ellipsePoints(m, s * 1.05, s * 1.05, rng(seed), (x, y) => heart(x, y - s * 0.05));
  }
  for (const p of chosen) {
    body += `<g transform="translate(${f(cx + p.x)} ${f(cy + p.y)})"><circle cy="${f(rr * 0.12)}" r="${f(rr)}" fill="#22010a" opacity="0.45"/>${roseHead(rr, rand, Math.floor(rand() * 3))}</g>`;
  }
  return svg(size, size, body);
}

function heroRose(size = 900) {
  const rand = rng(7);
  const c = size / 2;
  let body = `<circle cx="${c}" cy="${c}" r="${size * 0.42}" fill="#7a0c1b" opacity="0.12" filter="url(#soft)"/>`;
  for (const [a, l] of [[200, 260], [250, 230], [300, 250], [140, 220], [30, 200], [-30, 230]]) {
    body += `<g transform="translate(${c} ${c}) rotate(${a}) translate(0 ${-size * 0.18})">${leaf(l, rand)}</g>`;
  }
  body += `<g transform="translate(${c} ${c})" filter="url(#shade)">${roseHead(size * 0.33, rand, 0, 2)}</g>`;
  return svg(size, size, body);
}

function petal(i) {
  const pal = PALETTES[i % 3];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -60 60 70" width="60" height="70"><defs><linearGradient id="g" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${pal[0]}"/><stop offset="0.6" stop-color="${pal[1]}"/><stop offset="1" stop-color="${pal[2]}"/></linearGradient></defs><path d="${petalPath(55, 24, 2)}" fill="url(#g)"/><path d="M-10 -50 Q0 -58 10 -50" stroke="#ff8a95" stroke-opacity=".5" stroke-width="2" fill="none"/></svg>\n`;
}

function logoMark(size = 128, bg = true) {
  const rand = rng(3);
  const c = size / 2;
  const body = (bg ? `<circle cx="${c}" cy="${c}" r="${c}" fill="#5a0f1e"/>` : '') +
    `<g transform="translate(${c} ${c})">${roseHead(size * (bg ? 0.36 : 0.46), rand, 2)}</g>`;
  return svg(size, size, body);
}

function ogImage() {
  const W = 1200;
  const H = 630;
  const rand = rng(11);
  let body = `<rect width="${W}" height="${H}" fill="#1d0a0e"/>
  <radialGradient id="glow" cx="0.75" cy="0.5" r="0.6"><stop offset="0" stop-color="#7a0c1b"/><stop offset="1" stop-color="#1d0a0e"/></radialGradient>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>`;
  for (const [a, l] of [[200, 200], [250, 180], [300, 190], [140, 170], [30, 160]]) {
    body += `<g transform="translate(985 315) rotate(${a}) translate(0 -100)">${leaf(l, rand)}</g>`;
  }
  body += `<g transform="translate(985 315)" filter="url(#shade)">${roseHead(185, rand, 0, 2)}</g>`;
  body += `<text x="80" y="250" font-family="Georgia, 'Times New Roman', serif" font-size="92" fill="#fbf6f1">Vino Roses</text>
  <rect x="82" y="285" width="120" height="3" fill="#c9a26b"/>
  <text x="80" y="350" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="38" fill="#e9cf9a">Only red roses. Only the finest.</text>
  <text x="80" y="420" font-family="Arial, Helvetica, sans-serif" font-size="21" fill="#d9c3c6" letter-spacing="2">HAND-TIED · SAME-DAY DELIVERY · 7-DAY FRESHNESS</text>`;
  return svg(W, H, body);
}

// ---------- write ----------
// Heavy illustrations go to art/ (source) and are rasterised by
// scripts/rasterize.mjs; light ones are served directly as SVG.
const artDir = join(root, 'art');
mkdirSync(artDir, { recursive: true });

const art = {
  'product-single.svg': singleStem(21),
  'product-dozen.svg': bouquet({ n: 12, wrap: 'kraft', seed: 12 }),
  'product-two-dozen.svg': bouquet({ n: 24, wrap: 'black', seed: 24, ribbon: '#c9a26b' }),
  'product-fifty.svg': bouquet({ n: 50, wrap: 'ivory', seed: 50 }),
  'product-hundred.svg': bouquet({ n: 100, wrap: 'wine', seed: 100, ribbon: '#c9a26b' }),
  'product-hatbox.svg': hatbox(20, 33),
  'product-heart.svg': heartBox(36, 36),
  'subscription.svg': bouquet({ n: 12, wrap: 'ivory', seed: 77, ribbon: '#c9a26b' }),
  'og-image.svg': ogImage(),
  'apple-touch-icon.svg': logoMark(180, true),
};
const served = {
  'hero-rose.svg': heroRose(),
  'petal-1.svg': petal(0),
  'petal-2.svg': petal(1),
  'petal-3.svg': petal(2),
  'logo-mark.svg': logoMark(128, false),
};
for (const [name, content] of Object.entries(art)) writeFileSync(join(artDir, name), content);
for (const [name, content] of Object.entries(served)) writeFileSync(join(outDir, name), content);
writeFileSync(join(root, 'public', 'favicon.svg'), logoMark(64, true));
console.log(`Wrote ${Object.keys(art).length} source files to art/ and ${Object.keys(served).length + 1} to public/`);
