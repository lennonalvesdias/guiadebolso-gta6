// Smoke test: abre o index.html (ou uma URL) no Chromium e verifica erros e navegação entre abas.
// Uso: node tests/smoke.cjs [url]
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');

const target = process.argv[2] || pathToFileURL(resolve('index.html')).href;
const tabs = ['inicio', 'missoes', 'progresso', 'mapa', 'atlas', 'carros', 'inteligencia', 'economia', 'relogios', 'explorar', 'fontes'];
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
await page.evaluate(()=>location.hash='mapa');
await page.locator('#geo-list button[data-geo-action="favorites"]').first().click();
await page.locator('#geo-fav').check();
if(await page.locator('#geo-list [data-geo-action="favorites"]').count()!==1)errors.push('filtro favoritos');
await page.reload();
await page.locator('#geo-fav').check();
if(await page.locator('#geo-list [data-geo-action="favorites"]').count()!==1)errors.push('persistência favoritos');
await page.evaluate(()=>location.hash='explorar');
await page.locator('#plan-origin').selectOption({index:1});
if(await page.locator('#plan-results .nm').count()===0)errors.push('planejador sem resultados');
await page.evaluate(()=>location.hash='inicio');
await page.locator('#budget-cash').fill('1000');
await page.locator('#budget-reserve').fill('500');
await page.locator('#budget-form button').click();
if(!(await page.locator('#budget-summary').innerText()).includes('1.500'))errors.push('patrimônio');
await page.evaluate(()=>location.hash='atlas');
await page.locator('#open-consent').click();
await page.locator('#open-list li').first().waitFor();
if(await page.locator('#open-list li').count()>30)errors.push('atlas sem paginação');
await page.locator('#open-list [data-open-action="favorite"]').first().click();
await page.locator('#open-fav').check();
if(await page.locator('#open-list [data-open-action="favorite"]').count()!==1)errors.push('favorito atlas');
await page.locator('#open-fav').uncheck();
await page.locator('#open-list [data-open-action="origin"]').first().click();
if(await page.locator('#open-plan li').count()!==5)errors.push('roteiro atlas');
await page.reload();
if(await page.locator('#open-content').isVisible())errors.push('atlas vazou opt-in de spoiler');
await page.locator('#open-consent').click();
await page.locator('#open-fav').check();
if(await page.locator('#open-list [data-open-action="favorite"]').count()!==1)errors.push('persistência atlas');
await page.evaluate(()=>location.hash='inteligencia');
await page.locator('#intel-ranking [data-intel-wish]').first().click();
await page.locator('#intel-wish-only').check();
if(await page.locator('#intel-ranking [data-intel-wish]').count()!==1)errors.push('wishlist');
await page.evaluate(()=>location.hash='economia');
await page.locator('#intel-cost').fill('200');
await page.locator('#intel-min').fill('900');
await page.locator('#intel-min').blur();
if(!(await page.locator('#intel-budget').innerText()).includes('Abaixo do saldo mínimo'))errors.push('simulação financeira');
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
if (overflow) errors.push('rolagem horizontal na largura de celular');
await browser.close();

if (errors.length) { console.error('FALHOU\n' + errors.join('\n')); process.exit(1); }
console.log(`OK: ${target} carregou sem erros e as ${tabs.length} abas abriram.`);
})().catch(e => { console.error(e); process.exit(1); });
