const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html'),extract=name=>{
 const m=html.match(new RegExp('const '+name+' = \\[[\\s\\S]*?\\]\\s*(?:\\.map\\([^\\n]*\\))?;'));
 if(!m)throw Error('Missing legacy data '+name);
 return vm.runInNewContext(m[0]+'\n'+name);
};
const intel=require('../src/intel.js'),atlas=require('../src/open-map.js');
require('../data/open-map-meta.js');for(let i=0;i<8;i++)require('../data/open-map-'+i+'.js');
const snapshot=globalThis.OpenMapSnapshot;atlas.validate(snapshot.meta,snapshot.rows);
const dir=path.join(root,'app','generated');fs.mkdirSync(dir,{recursive:true});
const write=(name,data)=>fs.writeFileSync(path.join(dir,name),JSON.stringify(data));
const chapters=extract('CH');require('../src/game-quality.js').validateCampaign(chapters,intel.rules,intel.windows);
write('campaign.json',{chapters,cars:extract('C'),watches:extract('W'),vehicles:intel.vehicles,rules:intel.rules,windows:intel.windows,atlasStats:{points:snapshot.rows.length,categories:new Set(snapshot.rows.map(r=>r[1])).size}});
write('atlas.json',snapshot);
const pub=path.join(root,'app','public');fs.mkdirSync(pub,{recursive:true});
fs.copyFileSync(path.join(root,'index.html'),path.join(pub,'legacy.html'));
for(const p of ['src','data']){const dst=path.join(pub,p);fs.mkdirSync(dst,{recursive:true});if(p==='data')fs.cpSync(path.join(root,p),dst,{recursive:true});else for(const f of ['intel.js','open-map.js'])fs.copyFileSync(path.join(root,p,f),path.join(dst,f))}
console.log('Prepared '+snapshot.rows.length+' records and legacy data.');
