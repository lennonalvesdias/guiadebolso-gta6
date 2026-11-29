const fs=require('node:fs'),path=require('node:path'),adapter=require('../src/open-map.js'),{compare,markdown}=require('../src/knowledge.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'.knowledge-review');
require('../data/open-map-meta.js');for(let i=0;i<8;i++)require('../data/open-map-'+i+'.js');
const before=globalThis.OpenMapSnapshot;
async function json(url){const r=await fetch(url,{signal:AbortSignal.timeout(30000),headers:{Accept:'application/json','User-Agent':'Leonida-Knowledge-Review'}});if(!r.ok)throw Error('Source HTTP '+r.status+' '+url);return r.json()}
async function main(){
 fs.mkdirSync(out,{recursive:true});const rev=process.argv.slice(2).find(x=>!x.startsWith('--'))||(await json('https://api.github.com/repos/fbritoferreira/gta6/branches/main')).commit.sha;
 if(!/^[a-f0-9]{40}$/.test(rev))throw Error('Invalid revision');
 const base='https://raw.githubusercontent.com/fbritoferreira/gta6/'+rev+'/public/data/';
 const [locations,places,categories]=await Promise.all(['locations','places','categories'].map(n=>json(base+n+'.json')));
 const candidate=adapter.normalize(locations,places,categories,rev),report=compare(before,candidate);
 fs.writeFileSync(path.join(out,'knowledge-review.json'),JSON.stringify(report,null,2));
 fs.writeFileSync(path.join(out,'knowledge-review.md'),markdown(report)+'\n');
 fs.writeFileSync(path.join(out,'status'),report.blocked?'blocked':report.hasChanges?'changed':'unchanged');
 console.log(markdown(report));
 if(process.argv.includes('--apply')&&report.hasChanges&&!report.blocked){
  const js=x=>JSON.stringify(x).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  const dir=path.join(root,'data'),size=Math.ceil(candidate.rows.length/8);
  fs.writeFileSync(path.join(dir,'open-map-meta.js'),'globalThis.OpenMapSnapshot={meta:'+js(candidate.meta)+',rows:[]};\n');
  for(let i=0;i<8;i++)fs.writeFileSync(path.join(dir,'open-map-'+i+'.js'),'globalThis.OpenMapSnapshot.rows.push(...'+js(candidate.rows.slice(i*size,(i+1)*size))+');\n');
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
