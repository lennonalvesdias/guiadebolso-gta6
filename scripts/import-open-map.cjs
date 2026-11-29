const fs=require('node:fs'),path=require('node:path'),adapter=require('../src/open-map.js');
const rev=process.argv[2];if(!/^[a-f0-9]{40}$/.test(rev||''))throw Error('Usage: node scripts/import-open-map.cjs <40-char upstream commit SHA>');
const root=path.resolve(__dirname,'..'),base='https://raw.githubusercontent.com/fbritoferreira/gta6/'+rev+'/public/data/';
const js=x=>JSON.stringify(x).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
(async()=>{
 const read=async name=>{const res=await fetch(base+name+'.json',{signal:AbortSignal.timeout(30000)});if(!res.ok)throw Error(name+': HTTP '+res.status);return res.json()};
 const [locations,places,categories]=await Promise.all(['locations','places','categories'].map(read));
 const {meta,rows}=adapter.normalize(locations,places,categories,rev);adapter.validate(meta,rows);
 if(rows.length<1000)throw Error('Unexpectedly small snapshot');
 if(meta.report.invalid>0&&!process.argv.includes('--allow-invalid'))throw Error('Invalid rows; inspect report: '+JSON.stringify(meta.report));
 const dir=path.join(root,'data');fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'open-map-meta.js'),'globalThis.OpenMapSnapshot={meta:'+js(meta)+',rows:[]};\n');
 const n=8,size=Math.ceil(rows.length/n);
 for(let i=0;i<n;i++)fs.writeFileSync(path.join(dir,'open-map-'+i+'.js'),'globalThis.OpenMapSnapshot.rows.push(...'+js(rows.slice(i*size,(i+1)*size))+');\n');
 console.log(JSON.stringify({revision:rev,rows:rows.length,report:meta.report},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
