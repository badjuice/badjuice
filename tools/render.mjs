// Writes the profile README and its images (assets/*.svg, each with a -dark
// twin for GitHub's dark theme) from live GitHub data and tools/logos/. Run daily by .github/workflows/refresh.yml.
//
//   node tools/render.mjs        (set GITHUB_TOKEN to avoid API rate limits)
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

const LOGIN = 'badjuice';
const NAME = 'Nox Fortes';
const TAGLINE = 'I bring things to life through code...';
const BIO = 'Mostly small tools for problems I keep running into, and TximTxom, a card game you can play in the browser.';
// The big card at the top, with a button to the game.
const FEATURED = { repo: 'tximtxom', title: 'TximTxom', play: 'https://badjuice.github.io/tximtxom/' };
// Shown first, in this order. The rest follow, newest activity first.
const PINNED = ['salandreas', 'snag', 'EpicLibraryToolExplode', 'noesis', 'TabsExplode', 'scrollshot', 'url2pdf'];
const HIDE = [LOGIN, `${LOGIN}.github.io`, 'elsa-document-management', 'ocelot-demo'];

// Purple and gold, light and dark (for GitHub's dark theme). The header is a purple banner in both.
const THEMES = {
  light: {
    bg: '#f6f1fb', card: '#fbf8fd', main: '#2a1440', text: '#3f2d52', sub: '#76638a', line: '#ddd0ea', accent: '#e0b43c', onAccent: '#2a1440', purple: '#6b3fa0',
    hero: '#3d1f63', heroLine: '#5a3787', heroChip: '#4b2a75', heroMain: '#ffffff', heroText: '#e6dcf3', heroSub: '#c3b2da',
  },
  dark: {
    bg: '#1a1024', card: '#221532', main: '#f3e9ff', text: '#d6c8e6', sub: '#a593b8', line: '#3a2a4e', accent: '#e0b43c', onAccent: '#1a1024', purple: '#c39bff',
    hero: '#2b1647', heroLine: '#4a2d70', heroChip: '#3a2160', heroMain: '#ffffff', heroText: '#e6dcf3', heroSub: '#b9a6d1',
  },
};
// Pixel-art language icons, tools/lang/<slug>.svg (the same ones the site uses).
const langSlug = (name) => name.toLowerCase().replace('#', 'sharp');
function langIcon(name, x, y, size) {
  const file = new URL(`lang/${langSlug(name)}.svg`, import.meta.url);
  const src = existsSync(file) ? file : new URL('lang/code.svg', import.meta.url);
  return `<image href="data:image/svg+xml;base64,${readFileSync(src).toString('base64')}" x="${x}" y="${y}" width="${size}" height="${size}" image-rendering="pixelated" style="image-rendering:pixelated"/>`;
}
const FONT = "system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";

const root = new URL('..', import.meta.url);
// Pixel-art logos, drawn without smoothing.
const PIXEL = ['tximtxom', 'url2pdf', 'fsck_you', 'noesis', 'salandreas'];

/** The repo's logo from tools/logos/<repo>.png in a square box, or its initial on a tile if there is none. */
function logo(t, name, x, y, size) {
  const file = new URL(`logos/${name}.png`, import.meta.url);
  if (!existsSync(file))
    return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size / 5}" fill="${t.accent}"/>
<text x="${x + size / 2}" y="${y + size * 0.68}" font-size="${size / 2}" font-weight="700" text-anchor="middle" fill="${t.onAccent}">${esc(name[0].toUpperCase())}</text>`;
  const sharp = PIXEL.includes(name) ? ' image-rendering="pixelated" style="image-rendering:pixelated"' : '';
  return `<image href="data:image/png;base64,${readFileSync(file).toString('base64')}" x="${x}" y="${y}" width="${size}" height="${size}"${sharp}/>`;
}
// The repo description ends with the game's link, which the card's own button already gives.
const blurb = (repo) => (repo.description ?? '').replace(/\s*Can be played here:.*$/, '');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const month = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** One line of at most `max` characters, with an ellipsis if cut. */
const clip = (text, max) => (text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text);

/** Greedy word wrap by character count (SVG text doesn't wrap), ellipsis past `max` lines. */
function wrap(text, width, max) {
  const lines = [];
  let cur = '';
  for (const word of text.split(/\s+/)) {
    if (cur && (cur + ' ' + word).length > width) {
      lines.push(cur);
      cur = word;
    } else cur = cur ? `${cur} ${word}` : word;
  }
  if (cur) lines.push(cur);
  if (lines.length > max) {
    lines.length = max;
    lines[max - 1] = lines[max - 1].replace(/\s*\S*$/, '') + '…';
  }
  return lines;
}

const svg = (w, h, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>text{font-family:${FONT}}</style>
${body}
</svg>
`;

function header(t) {
  const W = 900;
  const H = 244;
  const langs = ['C#', 'TypeScript', 'JavaScript', 'PowerShell', 'Python', 'Kotlin', 'GDScript'];
  let x = 48;
  const chips = langs
    .map((l) => {
      const w = l.length * 7.1 + 42;
      const chip = `<rect x="${x}" y="186" width="${w}" height="28" rx="14" fill="${t.heroChip}" stroke="${t.heroLine}"/>
${langIcon(l, x + 9, 192, 16)}
<text x="${x + 31}" y="204.5" font-size="13" fill="${t.heroText}">${l}</text>`;
      x += w + 8;
      return chip;
    })
    .join('\n');
  return svg(
    W,
    H,
    `${NAME} (${LOGIN})`,
    `<clipPath id="round"><rect width="${W}" height="${H}" rx="16"/></clipPath>
<g clip-path="url(#round)">
<rect width="${W}" height="${H}" fill="${t.hero}"/>
<rect width="${W}" height="6" fill="${t.accent}"/>
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${t.heroLine}"/>
<circle cx="56" cy="58" r="6" fill="${t.accent}"/>
<text x="74" y="64" font-size="15" letter-spacing="1.5" fill="${t.heroSub}">HI, I'M</text>
<text x="46" y="106" font-size="40" font-weight="700" letter-spacing="-0.5" fill="${t.heroMain}">${NAME}</text>
<text x="48" y="138" font-size="16" fill="${t.heroText}"><tspan fill="${t.accent}" font-weight="600">@${LOGIN}</tspan><tspan fill="${t.heroSub}">  ·  </tspan>${esc(TAGLINE)}</text>
<text x="48" y="163" font-size="15" fill="${t.heroText}">${esc(BIO)}</text>
${chips}`,
  );
}

function footer(t, repo, x, y) {
  const parts = [];
  if (repo.language) {
    parts.push(`${langIcon(repo.language, x, y - 13, 16)}
<text x="${x + 22}" y="${y}" font-size="13" fill="${t.sub}">${esc(repo.language)}</text>`);
    x += 22 + repo.language.length * 7 + 20;
  }
  parts.push(`<text x="${x}" y="${y}" font-size="13" fill="${t.sub}">★ ${repo.stargazers_count}</text>`);
  x += 46;
  parts.push(`<text x="${x}" y="${y}" font-size="13" fill="${t.sub}">updated ${month(repo.pushed_at)}</text>`);
  return parts.join('\n');
}

function card(t, repo) {
  const W = 440;
  const H = 212;
  const desc = wrap(repo.description || 'No description yet.', 58, 3)
    .map((l, i) => `<text x="24" y="${112 + i * 21}" font-size="14" fill="${t.text}">${esc(l)}</text>`)
    .join('\n');
  return svg(
    W,
    H,
    `${repo.name}: ${repo.description ?? ''}`,
    `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${t.card}" stroke="${t.line}"/>
${logo(t, repo.name, 22, 18, 64)}
<text x="100" y="57" font-size="19" font-weight="700" fill="${t.purple}">${esc(clip(repo.name, 26))}</text>
<text x="${W - 24}" y="36" font-size="15" text-anchor="end" fill="${t.sub}">↗</text>
${desc}
${footer(t, repo, 24, H - 22)}`,
  );
}

function featured(t, repo) {
  const W = 900;
  const H = 230;
  const desc = wrap(blurb(repo), 64, 3)
    .map((l, i) => `<text x="36" y="${122 + i * 23}" font-size="16" fill="${t.text}">${esc(l)}</text>`)
    .join('\n');
  return svg(
    W,
    H,
    `${FEATURED.title}: ${blurb(repo)}`,
    `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.card}" stroke="${t.line}"/>
<rect x="36" y="30" width="148" height="24" rx="12" fill="${t.accent}"/>
<text x="110" y="46.5" font-size="12" font-weight="700" letter-spacing="1" text-anchor="middle" fill="${t.onAccent}">PLAY IN BROWSER</text>
<text x="36" y="88" font-size="30" font-weight="700" letter-spacing="-0.3" fill="${t.main}">${FEATURED.title}</text>
${desc}
${footer(t, repo, 36, H - 28)}
${logo(t, FEATURED.repo, 676, 31, 168)}`,
  );
}

function button(t, kind) {
  const KINDS = {
    play: { W: 196, label: `Play ${FEATURED.title}`, gold: true, icon: `<path d="M24 16 L36 24 L24 32 Z" fill="${t.onAccent}"/>`, tx: 46 },
    source: { W: 164, label: 'View source', icon: `<text x="22" y="30" font-size="15" font-weight="700" fill="${t.purple}">&lt;/&gt;</text>`, tx: 56 },
    site: {
      W: 262,
      label: `Visit ${LOGIN}.github.io`,
      purple: true,
      // a small globe
      icon: `<circle cx="30" cy="24" r="9" fill="none" stroke="${t.accent}" stroke-width="2"/><ellipse cx="30" cy="24" rx="4" ry="9" fill="none" stroke="${t.accent}" stroke-width="2"/><path d="M21 24 h18" stroke="${t.accent}" stroke-width="2"/>`,
      tx: 48,
    },
  };
  const k = KINDS[kind];
  const H = 48;
  const fill = k.gold ? t.accent : k.purple ? t.hero : t.card;
  const stroke = k.gold ? t.accent : k.purple ? t.heroLine : t.line;
  const ink = k.gold ? t.onAccent : k.purple ? t.heroMain : t.main;
  return svg(
    k.W,
    H,
    k.label,
    `<rect x="0.5" y="0.5" width="${k.W - 1}" height="${H - 1}" rx="12" fill="${fill}" stroke="${stroke}"/>
${k.icon}
<text x="${k.tx}" y="29.5" font-size="16" font-weight="700" fill="${ink}">${esc(k.label)}</text>`,
  );
}

const headers = { Accept: 'application/vnd.github+json', 'User-Agent': `${LOGIN}-profile-render` };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const r = await fetch(`https://api.github.com/users/${LOGIN}/repos?per_page=100&type=owner`, { headers });
if (!r.ok) throw new Error(`repos: ${r.status}`);
const own = (await r.json()).filter((x) => !x.fork && !x.private && !HIDE.includes(x.name));
const top = own.find((x) => x.name === FEATURED.repo);
const rank = (x) => (PINNED.includes(x.name) ? PINNED.indexOf(x.name) : PINNED.length);
const rest = own
  .filter((x) => x !== top)
  .sort((a, b) => rank(a) - rank(b) || new Date(b.pushed_at) - new Date(a.pushed_at));

// Start from an empty assets folder so renamed or deleted repos don't leave cards behind.
const assets = new URL('assets/', root);
mkdirSync(assets, { recursive: true });
for (const f of readdirSync(assets)) rmSync(new URL(f, assets));
const images = { header, site: (t) => button(t, 'site'), ...(top && { featured: (t) => featured(t, top), play: (t) => button(t, 'play'), source: (t) => button(t, 'source') }) };
for (const repo of rest) images[`card-${repo.name}`] = (t) => card(t, repo);
for (const [name, draw] of Object.entries(images)) {
  writeFileSync(new URL(`${name}.svg`, assets), draw(THEMES.light));
  writeFileSync(new URL(`${name}-dark.svg`, assets), draw(THEMES.dark));
}

/** An <img> that switches to the -dark file on GitHub's dark theme. */
const pic = (name, alt, attrs) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.svg"><img src="assets/${name}.svg" ${attrs} alt="${esc(alt)}"></picture>`;

const grid = rest.map((repo) => `<a href="${repo.html_url}">${pic(`card-${repo.name}`, `${repo.name}: ${repo.description ?? ''}`, 'width="49%"')}</a>`);
const rows = [];
for (let i = 0; i < grid.length; i += 2) rows.push(grid.slice(i, i + 2).join(' '));

const siteButton = `<p><a href="https://${LOGIN}.github.io/">${pic('site', `Visit ${LOGIN}.github.io`, 'height="44"')}</a></p>

`;

const featuredBlock = top
  ? `<a href="${top.html_url}">${pic('featured', `${FEATURED.title}: ${blurb(top)}`, 'width="100%"')}</a>

<p>
  <a href="${FEATURED.play}">${pic('play', `Play ${FEATURED.title}`, 'height="44"')}</a>&nbsp;
  <a href="${top.html_url}">${pic('source', `${FEATURED.title} source code`, 'height="44"')}</a>
</p>

`
  : '';

writeFileSync(
  new URL('README.md', root),
  `<a href="https://${LOGIN}.github.io/">${pic('header', `${NAME} (${LOGIN}): ${TAGLINE} ${BIO}`, 'width="100%"')}</a>

${siteButton}${featuredBlock}### Projects

<p>
  ${rows.join('<br>\n  ')}
</p>

<p align="center">
  <a href="https://${LOGIN}.github.io/">${LOGIN}.github.io</a> ·
  <a href="${FEATURED.play}">play ${FEATURED.title}</a> ·
  <a href="https://github.com/${LOGIN}?tab=repositories">all repositories</a>
</p>

<!-- Generated by tools/render.mjs. Edit that file, not this one. -->
`,
);
console.log(`rendered README with ${top ? 1 : 0} featured and ${rest.length} project cards`);
