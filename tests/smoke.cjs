// Smoke test: abre o index.html (ou uma URL) no Chromium e verifica erros e navegação entre abas.
// Uso: node tests/smoke.cjs [url]
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');

const target = process.argv[2] || pathToFileURL(resolve('index.html')).href;
const tabs = ['missoes', 'mapa', 'carros', 'relogios', 'fontes'];
const errors = [];

(async () => {
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|net::/.test(m.text())) errors.push(`console: ${m.text()}`); });

await page.goto(target, { waitUntil: 'load' });
for (const t of tabs) {
  await page.evaluate(h => { location.hash = h; }, t);
  await page.waitForTimeout(150);
  const visible = await page.locator(`#v-${t}`).isVisible();
  if (!visible) errors.push(`aba #v-${t} não ficou visível`);
}
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
if (overflow) errors.push('rolagem horizontal na largura de celular');
await browser.close();

if (errors.length) { console.error('FALHOU\n' + errors.join('\n')); process.exit(1); }
console.log(`OK: ${target} carregou sem erros e as ${tabs.length} abas abriram.`);
})().catch(e => { console.error(e); process.exit(1); });
