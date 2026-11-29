'use strict';
const http=require('node:http'),crypto=require('node:crypto'),{answer}=require('./copilot.cjs');
function config(env){const {OPENAI_API_KEY:apiKey,OPENAI_MODEL:model,COPILOT_ACCESS_TOKEN:token,COPILOT_ALLOWED_ORIGIN:origin}=env;if(!apiKey||!model||!token||token.length<32||!origin)throw Error('Configure OPENAI_API_KEY, OPENAI_MODEL, COPILOT_ACCESS_TOKEN (32+ chars), COPILOT_ALLOWED_ORIGIN');const u=new URL(origin);if(u.origin!==origin||!['https:','http:'].includes(u.protocol)||(u.protocol==='http:'&&!['localhost','127.0.0.1'].includes(u.hostname)))throw Error('Allowed origin must be an exact HTTPS origin or local development origin');return {apiKey,model,token,origin}}
const digest=s=>crypto.createHash('sha256').update(s).digest();
function createServer({catalog,settings,ask=answer}){
 let windowStart=0,requests=0,active=0;
 return http.createServer(async(req,res)=>{
  const json=(code,value)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value))};
  if(req.headers.origin===settings.origin){res.setHeader('Access-Control-Allow-Origin',settings.origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS')}
  if(req.method==='GET'&&req.url==='/health')return json(200,{status:'ok'});
  if(req.url!=='/v1/copilot')return json(404,{error:'Not found'});
  if(req.headers.origin&&req.headers.origin!==settings.origin)return json(403,{error:'Origin denied'});
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  if(req.method!=='POST')return json(405,{error:'Method not allowed'});
  const auth=req.headers.authorization||'';if(!auth.startsWith('Bearer ')||!crypto.timingSafeEqual(digest(auth.slice(7)),digest(settings.token)))return json(401,{error:'Unauthorized'});
  if(!String(req.headers['content-type']||'').startsWith('application/json'))return json(415,{error:'Expected JSON'});
  const now=Date.now();if(now-windowStart>=60000){windowStart=now;requests=0}if(requests>=5||active>=2){res.setHeader('Retry-After','60');return json(429,{error:'Rate limit'})}
  requests++;active++;const abort=new AbortController();res.on('close',()=>{if(!res.writableEnded)abort.abort()});
  try{
   const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>256*1024){json(413,{error:'Request too large'});return}chunks.push(chunk)}
   let body;try{body=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return json(400,{error:'Invalid JSON'})}
   if(!body||typeof body.question!=='string'||!body.question.trim()||body.question.length>2000||!body.player||typeof body.player!=='object'||Array.isArray(body.player))return json(400,{error:'Invalid question or context'});
   const result=await ask({question:body.question.trim(),player:body.player,catalog,config:settings,signal:abort.signal});if(!res.writableEnded&&!res.destroyed)json(200,result);
  }catch{if(!res.writableEnded&&!res.destroyed)json(502,{error:'Copilot indisponível. Tente novamente mais tarde.'})}finally{active--}
 });
}
if(require.main===module){
 const settings=config(process.env),campaign=require('../app/generated/campaign.json'),atlas=require('../app/generated/atlas.json');
 const server=createServer({settings,catalog:{...campaign,rows:atlas.rows,categories:atlas.meta.categories}});server.requestTimeout=15000;server.headersTimeout=10000;server.listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('LEONIDA Copilot listening'));
}
module.exports={config,createServer};
