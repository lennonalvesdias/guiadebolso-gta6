const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),file=path.join(root,'index.html'),old=fs.readFileSync(file,'utf8');
let next=old;
for(const [name,src] of [['CATALOG','src/catalog.js'],['CORE','src/core.js']]){
 const begin='<!-- BEGIN GENERATED '+name+' -->',end='<!-- END GENERATED '+name+' -->';
 const a=next.indexOf(begin),b=next.indexOf(end);
 if(a<0||b<a)throw Error('Missing generation markers '+name);
 next=next.slice(0,a)+begin+'\n<script data-own="1">\n'+fs.readFileSync(path.join(root,src),'utf8')+'</script>\n'+end+next.slice(b+end.length);
}
if(process.argv.includes('--check')){if(old!==next){console.error('Run node scripts/sync.cjs');process.exitCode=1}}else fs.writeFileSync(file,next);
