const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'dist');
// Original geometric app icon, generated deterministically without external assets.
const crc=(b)=>{let c=0xffffffff;for(const x of b){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0};
const chunk=(name,b)=>{const tag=Buffer.from(name),len=Buffer.alloc(4),sum=Buffer.alloc(4);len.writeUInt32BE(b.length);sum.writeUInt32BE(crc(Buffer.concat([tag,b])));return Buffer.concat([len,tag,b,sum])};
function icon(n){const raw=Buffer.alloc(n*(n*3+1));for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*512,v=y/n*512,i=y*(n*3+1)+1+x*3;let rgb=[16,17,27];if((u-256)**2+(v-232)**2<136**2){const t=Math.max(0,Math.min(1,(v-96)/272));rgb=[255-22*t,185-60*t,139+48*t];if([272,302,332,362].some(h=>Math.abs(v-h)<6))rgb=[16,17,27]}if((u>=176&&u<=218&&v>=132&&v<=378)||(u>=176&&u<=346&&v>=340&&v<=378))rgb=[249,243,242];raw[i]=rgb[0];raw[i+1]=rgb[1];raw[i+2]=rgb[2]}const header=Buffer.alloc(13);header.writeUInt32BE(n,0);header.writeUInt32BE(n,4);header[8]=8;header[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
for(const n of [192,512])fs.writeFileSync(path.join(dir,'icon-'+n+'.png'),icon(n));
fs.writeFileSync(path.join(dir,'.nojekyll'),'');
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name)):[path.join(p,e.name)]);
const paths=walk(dir).map(p=>path.relative(dir,p).split(path.sep).join('/')).filter(p=>p!=='sw.js'&&p!=='.nojekyll').sort();
const hash=crypto.createHash('sha256');for(const p of paths){hash.update(p);hash.update(fs.readFileSync(path.join(dir,p)))}
const cache='leonida-v2-'+hash.digest('hex').slice(0,16),urls=['./',...paths.map(p=>'./'+p)];
const sw='const CACHE='+JSON.stringify(cache)+',ASSETS='+JSON.stringify(urls)+';\n'+fs.readFileSync(path.join(root,'scripts','sw-runtime.js'),'utf8');
fs.writeFileSync(path.join(dir,'sw.js'),sw);console.log('PWA cache:',cache,paths.length,'assets');
