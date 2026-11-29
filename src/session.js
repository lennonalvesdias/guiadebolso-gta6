(function(root){
'use strict';
const objectives=['story','garage','money','collector','free','completion'];
const durations=[15,30,45,60,90,120],counts=[3,5,8];
const uniq=a=>[...new Set(Array.isArray(a)?a.filter(x=>typeof x==='string'):[])];
const stamp=n=>Number.isFinite(n)&&n>0?n:0;
function location(v){return v&&typeof v==='object'&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&v.x>=0&&v.x<=1024&&v.y>=0&&v.y<=1024?{x:v.x,y:v.y}:null}
function session(raw,rows){
 const v=raw&&typeof raw==='object'?raw:{},ids=new Set(rows.map(r=>r[0])),area=typeof v.area==='string'&&rows.some(r=>r[3]===v.area)?v.area:'',queue=uniq(v.queue).filter(id=>ids.has(id)).slice(0,8),done=uniq(v.done).filter(id=>queue.includes(id)),skipped=uniq(v.skipped).filter(id=>queue.includes(id)&&!done.includes(id)),manual=location(v.manual);
 return {area,objective:objectives.includes(v.objective)?v.objective:'story',origin:rows.some(r=>r[0]===v.origin&&r[3]===area)?v.origin:'',manual,queue,done,skipped,started:stamp(v.started),paused:stamp(v.paused),pausedMs:Math.max(0,Number.isFinite(v.pausedMs)?v.pausedMs:0),duration:durations.includes(v.duration)?v.duration:30,count:counts.includes(v.count)?v.count:5};
}
function elapsed(s,now){return s.started?Math.max(0,(s.paused||now)-s.started-s.pausedMs):0}
function pause(s,now){return !s.started||s.paused?s:{...s,paused:now}}
function resume(s,now){return s.paused?{...s,pausedMs:s.pausedMs+Math.max(0,now-s.paused),paused:0}:s}
function candidate(r,objective,group){
 if(objective==='garage')return r[1]==='vehicle';
 if(objective==='money')return ['bank','gang','smash','store','safe','towatm','payday','treasure'].includes(r[1]);
 if(objective==='collector')return group==='Collectibles'&&r[1]!=='vehicle';
 if(objective==='completion')return ['Collectibles','Activities'].includes(group);
 return objective==='free';
}
function queue(s,rows,categories,visited,from,limit=s.count,exclude=[]){
 if(!from||!s.area||!objectives.includes(s.objective))return [];
 const groups=new Map(categories.map(c=>[c.key,c.group])),seen=new Set(visited),skip=new Set(exclude),left=rows.filter(r=>r[3]===s.area&&r[0]!==from[0]&&!seen.has('open-map:'+r[0])&&!skip.has(r[0])&&candidate(r,s.objective,groups.get(r[1]))),out=[];let p=from;
 while(left.length&&out.length<Math.min(8,limit)){let best=0,dist=Infinity;for(let i=0;i<left.length;i++){const d=Math.hypot(left[i][4]-p[4],left[i][5]-p[5]);if(d<dist||(d===dist&&left[i][0]<left[best][0])){dist=d;best=i}}p=left.splice(best,1)[0];out.push(p[0])}return out;
}
function origin(s,rows){if(s.manual)return ['manual-position','other','Posição manual',s.area,s.manual.x,s.manual.y,'unknown',''];return rows.find(r=>r[0]===s.origin&&r[3]===s.area)}
function record(s,id,kind){if(!s.started||!s.queue.includes(id)||s.done.includes(id)||s.skipped.includes(id))return s;return {...s,[kind==='done'?'done':'skipped']:[...(kind==='done'?s.done:s.skipped),id]}}
function close(s,now){return {id:'session-'+s.started,objective:s.objective,area:s.area,started:s.started,ended:now,elapsedMs:elapsed(s,now),duration:s.duration,completed:s.done.length,skipped:s.skipped.length,planned:s.queue.length}}
function replan(s,rows,categories,visited){const last=s.done.at(-1),from=rows.find(r=>r[0]===last)||origin(s,rows),keep=s.queue.filter(id=>s.done.includes(id)||s.skipped.includes(id));return {...s,queue:[...keep,...queue(s,rows,categories,visited,from,Math.max(0,s.count-keep.length),keep)]}}
const api={session,location,elapsed,pause,resume,queue,origin,record,close,replan};if(typeof module==='object'&&module.exports)module.exports=api;else root.GTASession=api;
})(globalThis);
