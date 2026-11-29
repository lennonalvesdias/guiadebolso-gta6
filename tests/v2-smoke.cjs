const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
require('../data/open-map-meta.js');for(let i=0;i<8;i++)require('../data/open-map-'+i+'.js');
const atlasRows=globalThis.OpenMapSnapshot.rows,vehicleCount=atlasRows.filter(r=>r[1]==='vehicle').length;
const root=path.resolve('dist'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const target=process.argv[2],server=target?null:http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),relative=decodeURIComponent(u.pathname).replace(/^\/+/,'');let f=path.resolve(root,relative||'index.html');if(!f.startsWith(root+path.sep)&&f!==root)throw Error('path');if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}catch{res.statusCode=404;res.end('Not found')}});
(async()=>{
 if(server)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url=target?target.replace(/\/?$/,'/'): 'http://127.0.0.1:'+server.address().port+'/';
 const isWebKit=process.env.LEONIDA_BROWSER==='webkit';
 const browser=await (isWebKit?webkit:chromium).launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
 try{
  // WebKit smoke tests networked UI only. Chromium retains the actual offline/SW test.
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,serviceWorkers:isWebKit?'block':'allow'});
  const page=await ctx.newPage(),errors=[],tiles=[];
  const tilePattern=/^https:\/\/fbritoferreira\.github\.io\/gta6\/tiles(?:-low)?\/night\/-?\d+\/-?\d+,-?\d+,-?\d+\.webp$/;
  const fixture='<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#253348"/></svg>';
  page.on('pageerror',e=>errors.push(e.message));
  await ctx.route('https://fbritoferreira.github.io/gta6/**',route=>{if(/\/tiles(?:-low)?\/(night|day)\//.test(route.request().url()))tiles.push(route.request().url());return route.fulfill({status:200,contentType:'image/svg+xml',body:fixture})});
  await page.addInitScript(()=>{if(!localStorage.getItem('gta6guia'))localStorage.setItem('gta6guia',JSON.stringify({m:{'1:Prologue':1},w:{w0:1},c:{c0:1},setup:true,spoil:true,ts:1,companion:{cash:1000,reserve:500,favorites:[],visited:[]},intel:{minimum:0,wishlist:[],manual:{}}}))});
  await page.goto(url);await page.getByRole('heading',{name:'Central de comando'}).waitFor();
  assert.ok((await page.locator('main').innerText()).includes('1/91'));
  await page.screenshot({path:'preview-home-mobile-'+(isWebKit?'webkit':'chromium')+'.png',fullPage:true});
  const go=async hash=>{await page.evaluate(h=>location.hash=h,hash);await page.waitForFunction(h=>location.hash==='#'+h,hash)};
  await go('atlas');await page.getByRole('button',{name:'Mostrar Atlas com possíveis spoilers'}).waitFor();
  assert.equal(await page.locator('.native-map').count(),0);
  // Listen before mounting Leaflet; DOM insertion is not a network completion signal.
  const firstTile=page.waitForResponse(r=>tilePattern.test(r.url())&&r.status()===200,{timeout:20000});
  await page.getByRole('button',{name:'Mostrar Atlas com possíveis spoilers'}).click();
  await page.locator('.native-map.leaflet-container').waitFor();
  await firstTile;
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('img.leaflet-tile-loaded')).some(img=>img.complete&&img.naturalWidth>0));
  await page.getByRole('button',{name:'Garage Hunt'}).click();
  await page.getByRole('heading',{name:'Resultados'}).waitFor();
  assert.ok((await page.locator('.filters').innerText()).includes(vehicleCount.toLocaleString('pt-BR')+' pontos'));
  assert.ok(tiles.some(u=>tilePattern.test(u)), 'native tile contract');
  await page.locator('.atlas-result').first().getByRole('button',{name:'☆',exact:true}).click();
  await page.locator('.atlas-result').first().getByRole('button',{name:'Origem',exact:true}).click();
  assert.equal(await page.locator('.route-pin').count(),5);
  await page.getByRole('button',{name:'Tela cheia',exact:true}).click();await page.locator('.map-fullscreen').waitFor();await page.getByRole('button',{name:'Sair da tela cheia'}).click();await page.getByLabel('Nome do roteiro',{exact:true}).fill('Teste rota');await page.getByRole('button',{name:'Salvar roteiro',exact:true}).click();await page.getByText('Teste rota',{exact:true}).waitFor();
  await page.screenshot({path:'preview-atlas-mobile-'+(isWebKit?'webkit':'chromium')+'.png',fullPage:false});
  await page.reload();await page.getByRole('button',{name:'Mostrar Atlas com possíveis spoilers'}).waitFor();
  await page.getByRole('button',{name:'Mostrar Atlas com possíveis spoilers'}).click();
  await page.getByLabel('Favoritos',{exact:true}).check();
  assert.equal(await page.locator('.atlas-result').count(),1);
  await go('economia');await page.getByRole('heading',{name:'Patrimônio'}).waitFor();
  await page.getByLabel('Custo ($)',{exact:true}).fill('200');await page.getByLabel('Saldo mínimo ($)',{exact:true}).fill('900');
  await page.getByText('Abaixo do saldo mínimo',{exact:true}).waitFor();
  await go('carros');await page.getByRole('heading',{name:'Minha garagem'}).waitFor();assert.ok((await page.locator('main').innerText()).includes('1/79 marcados'));await page.getByRole('combobox',{name:'Situação de Progen Purple Drank Emerus',exact:true}).selectOption('registered');await page.getByRole('button',{name:'Minhas garagens',exact:true}).click();await page.getByRole('combobox',{name:'Situação de Mitchell Auto Center',exact:true}).selectOption('owned');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('gta6guia')).garage.properties.mitchell),'owned');await page.getByRole('button',{name:'Meus veículos',exact:true}).click();await page.getByRole('combobox',{name:'Garagem de Progen Purple Drank Emerus',exact:true}).selectOption('mitchell');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('gta6guia')).garage.vehicles.c0.garage),'mitchell');await page.getByRole('button',{name:'Pesquisar outro veículo',exact:true}).click();await page.getByRole('searchbox',{name:'Buscar veículo na garagem'}).fill('Royal Ruby');await page.getByRole('button',{name:'Comparar com meus registrados',exact:true}).click();await page.getByRole('heading',{name:'Comparar com meus registrados'}).waitFor();await page.getByRole('combobox',{name:'Veículo registrado para comparar'}).selectOption('c0');assert.ok((await page.locator('#garage-comparison').innerText()).includes('29.900'));await page.screenshot({path:'preview-garage-compare-'+(isWebKit?'webkit':'chromium')+'.png',fullPage:true});
  await go('relogios');await page.getByRole('heading',{name:'Relógios',exact:true}).waitFor();assert.ok((await page.locator('main').innerText()).includes('1/30 marcados'));await page.locator('.item-preview').first().locator('summary').click();await page.getByText('Ver captura na fonte',{exact:false}).first().waitFor();
  const watch=page.locator('.item-preview').first();
  await watch.getByRole('button',{name:'Ver imagem',exact:true}).click();await watch.locator('.external-preview img').waitFor();await watch.locator('input[type=file]').setInputFiles({name:'capture.png',mimeType:'image/png',buffer:Buffer.from(await page.evaluate(()=>{const c=document.createElement('canvas');c.width=16;c.height=16;c.getContext('2d').fillRect(0,0,16,16);return c.toDataURL('image/png').split(',')[1]}),'base64')});
  await watch.locator('img.item-photo').waitFor();
  await go('carros');await page.getByRole('heading',{name:'Minha garagem'}).waitFor();await go('relogios');await page.getByRole('heading',{name:'Relógios',exact:true}).waitFor();await page.locator('.item-preview').first().locator('summary').click();await page.locator('.item-preview').first().locator('img.item-photo').waitFor();await page.locator('.item-preview').first().getByRole('button',{name:'Remover foto'}).click();await page.locator('.item-preview').first().getByText('Sem captura pessoal.',{exact:false}).waitFor();

  await go('game');await page.getByRole('heading',{name:'Jogue sem distrações.'}).waitFor();await page.getByRole('button',{name:'Garage Hunt'}).click();await page.getByRole('combobox',{name:'Região',exact:true}).selectOption('Port Gellhorn');await page.getByRole('combobox',{name:'Origem',exact:true}).selectOption({index:1});await page.getByRole('button',{name:'Montar roteiro'}).click();await page.getByRole('heading',{name:'Próximo objetivo'}).waitFor();await go('inicio');await page.getByRole('button',{name:'Retomar sessão',exact:true}).click();await page.getByRole('heading',{name:'Próximo objetivo'}).waitFor();const advance=page.getByRole('button',{name:'✓ Concluir e avançar'});await advance.click();assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('gta6guia')).gameSession.done.length===1));await page.getByRole('button',{name:'⌖ Mostrar no mapa'}).click();await page.getByRole('heading',{name:'Mapa nativo'}).waitFor();await go('game');await page.getByRole('heading',{name:'Próximo objetivo'}).waitFor();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('gta6guia')).gameSession.done.length),1);await page.getByRole('button',{name:'Pausar sessão'}).click();await page.getByRole('button',{name:'Retomar sessão'}).click();await page.getByRole('button',{name:'Pular objetivo'}).click();assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('gta6guia')).gameSession.skipped.length===1));await page.getByRole('button',{name:'Replanejar pendências'}).click();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Encerrar sessão'}).click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('gta6guia')).gameHistory.length),1);await go('recomendacoes');await page.getByRole('heading',{name:'O que fazer agora?'}).waitFor();
  await page.getByRole('button',{name:'Fuga e garagem',exact:true}).click();
  // Consent persists across tools during this open page, not across reload.
  await page.getByRole('combobox',{name:'Região das recomendações'}).waitFor();
  await page.getByRole('combobox',{name:'Região das recomendações'}).selectOption('Port Gellhorn');
  await page.getByRole('button',{name:'Mostrar no Atlas',exact:true}).first().waitFor();
  await page.getByRole('button',{name:'Abrir comparador',exact:true}).first().waitFor();
  await page.screenshot({path:'preview-recommendations-'+(isWebKit?'webkit':'chromium')+'.png',fullPage:true});
  await go('missoes');
  await page.getByRole('checkbox',{name:'Pegue o rum da Shirley'}).check();
  await page.getByLabel('Progresso total no jogo (%)').fill('61');
  const missionSearch=page.getByRole('searchbox',{name:'Nome da missão principal'});
  await missionSearch.fill('another life');
  const missionResult=page.getByRole('button',{name:'Em outra vida Cap. 4'});
  await missionResult.waitFor();
  await missionSearch.fill('em outra vida');
  await missionResult.click();
  await page.getByText(/Capítulo 4.*missão 2 de/).waitFor();
  await page.getByRole('button',{name:'Aplicar progresso'}).click();
  const campaign=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gta6guia')));
  let progress=await campaign();
  assert.equal(progress.pct,61);
  assert.equal(progress.m['4:Ocean Beach'],1);
  assert.equal(progress.m['4:Another Life'],undefined);
  assert.equal(progress.m["1:Get Shirley's Rum"],1);
  page.once('dialog',d=>d.accept());
  await page.getByRole('button',{name:'Marcar principais até o capítulo 4'}).click();
  progress=await campaign();
  assert.equal(progress.m['4:Another Life'],1);
  assert.equal(progress.m['5:Bird in the Hand'],undefined);
  await go('mais');await page.getByRole('button',{name:'Exportar progresso'}).waitFor();
  const dl=page.waitForEvent('download');await page.getByRole('button',{name:'Exportar progresso'}).click();const d=await dl;assert.equal(d.suggestedFilename(),'leonida-progress.json');
  await go('inicio');await page.getByRole('heading',{name:'Central de comando'}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile overflow');
  await page.setViewportSize({width:1280,height:900});await page.screenshot({path:'preview-home-desktop-'+(isWebKit?'webkit':'chromium')+'.png',fullPage:true});
  if(!target&&process.env.LEONIDA_BROWSER!=='webkit'){
   await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
   await ctx.setOffline(true);await page.reload();await page.getByRole('heading',{name:'Central de comando'}).waitFor();
   await go('atlas');await page.getByRole('button',{name:'Mostrar Atlas com possíveis spoilers'}).click();await page.getByRole('heading',{name:'Resultados'}).waitFor();assert.ok((await page.locator('.filters').innerText()).includes(atlasRows.length.toLocaleString('pt-BR')+' pontos'));
   await ctx.setOffline(false);
  }
  assert.deepEqual(errors,[]);await ctx.close();console.log('OK: v2 migration, responsive shell, native map, filters, route, favorites, budget, backup and offline.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server?.close());
