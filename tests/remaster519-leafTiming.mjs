// 실제 rAF가 그린 직후 저장한다. CDP 왕복/다음 키 처리로 표본이 늦어지는 것을 피한다.
import {input,out,cdp,js,wait,key,ws} from './remaster519-lib.mjs';
import {installMasks519} from './remaster519-masks.mjs';
import {writeFile,readFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const results=[];
try{await cdp('Page.enable');await cdp('Runtime.enable');
 for(const [variant,file]of [['before','game/work/task519/candidate-v19.html'],['after',input]]){
  const dir=out+'/'+variant;await mkdir(dir,{recursive:true});await cdp('Page.navigate',{url:pathToFileURL(path.resolve(file)).href});await wait(250);await key('Space');await js('('+installMasks519.toString()+')()');
  await js(`(()=>{const a=gameApp,r=a.render,draw=r.draw,sprite=drawSprite,heal=drawHealFx;window.qa539Timing={target:null,frames:[],samples:{},lastVisible:null};let leaf=null,healCall=null;
   drawHealFx=function(grade,party,age,c){if(c===r.ctx)healCall={grade,age};return heal(grade,party,age,c);};
   drawSprite=function(id,x,y,opts,c){if(id==='prop_leaf_flying'&&c===r.ctx)leaf={x,y,flip:!!opts?.flip};return sprite(id,x,y,opts,c);};
   r.draw=function(...args){leaf=null;healCall=null;const result=draw.apply(this,args),q=qa539Timing,action=a.session.recentActions?.healer;if(!q.target&&action?.grade==='miss')q.target={...action};if(q.target){const t=Number.isFinite(args[0])?args[0]:a.now(),age=(t-q.target.time)/a.session.spb,secs=t-q.target.time,row={age,secs,observedAfterDraw:a.now(),healCall,leaf,action:action?.grade};if(age<=2.5){q.frames.push(row);if(leaf)q.lastVisible={...row,image:r.ctx.canvas.toDataURL()};for(const unit of ['beats','seconds'])for(const offset of [0,.15,.35,.55,.8,1.1]){const k=unit+'-'+offset;if(!q.samples[k]&&(unit==='beats'?age:secs)>=offset)q.samples[k]={...row,unit,offset,image:r.ctx.canvas.toDataURL()};}}}return result;};
   const s=a.session;a.overlay=null;s.state.party={hp:120,maxHp:120};s.state.face='brave';s.enter('battle_t5',a.now());s.state.seen=Object.keys(s.data.cells);s.beginHero(a.now());})();`);
  const keys=[],limit=Date.now()+35000;let target;
  while(Date.now()<limit){const st=await js('({now:gameApp.now(),next:gameApp.session.turn?.judge.notes.find(n=>!n.grade),target:qa539Timing.target})');target=st.target;if(target&&st.now-target.time>1.2)break;if(st.next&&st.now>=st.next.time+.006&&(target||!st.next.members.some(n=>n.owner==='healer'))){keys.push({id:st.next.id,at:st.now});await key('Space');}else await wait(4);}
  assert.ok(target,'실제 무입력 MISS');const data=await js('({timing:qa539Timing,protection:qa519FaceFrames})');
  for(const [name,row]of Object.entries({...data.timing.samples,lastVisible:data.timing.lastVisible})){assert.ok(row,name);await writeFile(dir+'/'+name+'.png',Buffer.from(row.image.split(',')[1],'base64'));delete row.image;}
  const hash=createHash('sha256').update(await readFile(file)).digest('hex'),errors=data.protection.filter(f=>f.regions.length!==2||f.regions.some(r=>r.intersection));
  const result={variant,sha256:hash,keys,...data,protectionErrors:errors};await writeFile(dir+'/results.json',JSON.stringify(result,null,2));results.push({variant,sha256:hash,frames:data.timing.frames.length,protection:data.protection.length,errors:errors.length,lastVisible:data.timing.lastVisible});assert.equal(errors.length,0,'눈·입 가림 없음');
 }
 await writeFile(out+'/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{ws.close();}
