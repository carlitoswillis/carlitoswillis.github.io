#!/usr/bin/env node
// Render the social card (og:image / twitter:image) as a static 1200x630 PNG.
//
//   node scripts/og-card.mjs [out=public/og.png]
//
// Same tooling as shoot.mjs: playwright-core driving the installed Chrome in
// its own throwaway headless profile. The card is drawn in the site's system —
// paper ground, mono ordinal on the rail, one hairline spine, Space Grotesk
// display, signal blue spent only on the prompt — from the site's own fonts.
// Re-run it only when the identity line or the voice line changes.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

// the identity line lives in one place, src/data/identity.ts
const IDENTITY = readFileSync(resolve('src/data/identity.ts'), 'utf8').match(/IDENTITY = '([^']+)'/)[1];

const out = resolve(process.argv[2] || 'public/og.png');
const font = (pkg, file) =>
  readFileSync(resolve('node_modules/@fontsource', pkg, 'files', file)).toString('base64');

const face = (family, weight, data) =>
  `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${data}) format("woff2");}`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${face('Space Grotesk', 700, font('space-grotesk', 'space-grotesk-latin-700-normal.woff2'))}
${face('IBM Plex Mono', 400, font('ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff2'))}
${face('IBM Plex Mono', 500, font('ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff2'))}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;background:#faf9f6;color:#181815;overflow:hidden}
body{position:relative;font-family:"IBM Plex Mono",monospace}
.top{position:absolute;left:0;right:0;top:92px;border-top:1px solid #cbc8bb}
.spine{position:absolute;top:0;bottom:0;left:200px;width:1px;background:#cbc8bb}
.rail{position:absolute;left:72px;width:110px}
.idx{font-weight:500;font-size:30px;letter-spacing:.04em}
.col{position:absolute;left:240px;right:72px}
.name{top:38px;font-family:"Space Grotesk";font-weight:700;font-size:26px;letter-spacing:-.02em}
.site{top:44px;text-align:right;font-size:17px;color:#68655d;letter-spacing:.02em}
.id{top:150px;font-weight:500;font-size:19px;letter-spacing:.14em;text-transform:uppercase}
h1{top:196px;font-family:"Space Grotesk";font-weight:700;font-size:92px;line-height:.95;letter-spacing:-.035em;max-width:880px}
.prompt{top:518px;font-size:19px;color:#68655d;letter-spacing:.02em}
.prompt b{color:#1d4ed8;font-weight:400}
.r00{top:200px}
.rend{top:520px;font-size:17px;color:#68655d;letter-spacing:.14em}
</style></head><body>
<div class="top"></div><div class="spine"></div>
<p class="col name">Carlitos Willis</p>
<p class="col site">carlitoswillis.github.io</p>
<p class="rail idx r00">00</p>
<p class="col id">${IDENTITY}</p>
<h1 class="col">I build systems that show their work.</h1>
<p class="col prompt"><b>$</b> working software, source code, or a write-up for each project</p>
</body></html>`;

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready.then(() => true));
await page.screenshot({ path: out, type: 'png' });
await browser.close();
console.log(`social card → ${out}`);
