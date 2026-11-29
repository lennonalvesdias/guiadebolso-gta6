const test=require('node:test'),assert=require('node:assert/strict'),a=require('../src/open-map.js'),{compare}=require('../src/knowledge.js');
const cats={kinds:[{key:'shop',name:'Shop',group:'Places'},{key:'vehicle',name:'Car',group:'Collectibles'}]};
const base=Array.from({length:1100},(_,i)=>({id:'r'+i,kind:'shop',name:'Point '+i,x:i%1000,y:1,confidence:'community'}));
const snap=(rows,rev='a')=>a.normalize(rows,[],cats,rev.repeat(40));
test('revision only is not a data update',()=>{const r=compare(snap(base),snap(base,'b'));assert.equal(r.hasChanges,false);assert.equal(r.blocked,false)});
test('added and renamed stable IDs report exactly changed fields',()=>{const next=base.map((r,i)=>i===0?{...r,name:'Renamed'}:r);next.push({id:'new',kind:'vehicle',name:'Car',x:10,y:20});const r=compare(snap(base),snap(next,'b'));assert.equal(r.added.length,1);assert.deepEqual(r.changed[0].fields,['name']);assert.equal(r.blocked,false)});
test('deletions, invalid rows and coordinate jumps block auto proposal',()=>{const next=base.slice(1).map((r,i)=>i===0?{...r,x:900}:r);next.push({id:'invalid',kind:'shop',name:'bad',x:2000,y:1});const r=compare(snap(base),snap(next,'b'));assert.equal(r.removed.length,1);assert.equal(r.identityRisks.length,1);assert.equal(r.blocked,true);assert.ok(r.warnings.length>=3)});
