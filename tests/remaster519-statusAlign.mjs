import {input,out,cdp,js,wait,key,events,ws} from './remaster519-lib.mjs';
import {writeFile,readFile,mkdir} from 'node:fs/promises';import {pathToFileURL} from 'node:url';import path from 'node:path';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const results=[];
try{await cdp('Page.enable');await cdp('Runtime.enable');
 for(const [variant,file]of [['before','game/work/task519/candidate-v20.html'],['after',input]]){
  const dir=out+'/'+variant;await mkdir(dir,{recursive:true});await cdp('Page.navigate',{url:pathToFileURL(path.resolve(file)).href});await wait(250);await key('Space');
  await js(`(()=>{const a=gameApp,r=a.render,draw=r.draw,blit=_artBlit;window.qa539Align={frames:[],image:null};let bodies={},eyes=[];
   for(const[who,name]of[['hero','drawHero'],['mage','drawMage'],['healer','drawHealer']]){const actor=window[name];window[name]=function(...args){const c=args[5];if(c===r.ctx)bodies[who]={x:args[0],y:args[1],pose:args[2],matrix:c.getTransform().toJSON()};return actor.apply(this,args);};}
   _artBlit=function(c,cv,id,...rest){if(c===r.ctx&&id.startsWith('status_eyes_')){const who=id.split('_')[2];eyes.push({id,who,body:bodies[who],matrix:c.getTransform().toJSON()});}return blit(c,cv,id,...rest);};
   r.draw=function(...args){bodies={};eyes=[];const result=draw.apply(this,args);if(eyes.length){const pairs=eyes.filter(e=>e.body).map(e=>({...e,aligned:['a','b','c','d','e','f'].every(k=>e.matrix[k]===e.body.matrix[k]),shaking:e.body.matrix.e!==0||e.body.matrix.f!==0}));qa539Align.frames.push({time:args[0],scene:a.session.scene.id,pairs});if(!qa539Align.image&&pairs.some(p=>p.shaking))qa539Align.image=r.ctx.canvas.toDataURL();}return result;};})();`);
  for(const scene of ['battle_t5','battle_t6']){
   await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;s.pauseInfo=null;s.state.party={hp:120,maxHp:120};s.state.face='brave';s.enter(${JSON.stringify(scene)},a.now());s.state.seen=Object.keys(s.data.cells);s.beginHero(a.now());qa539Align.frames=[];qa539Align.image=null;})();`);
   let marked=false;const keys=[],limit=Date.now()+50000;
   while(Date.now()<limit){const st=await js('({now:gameApp.now(),n:gameApp.session.turn?.judge.notes.find(n=>!n.grade),status:gameApp.session.statusView(),count:qa539Align.frames.filter(f=>f.pairs.some(p=>p.shaking)).length})');if(st.status)marked=true;if(st.count>=8)break;
    if(st.n&&st.now>=st.n.time+.008&&!st.n.members.some(m=>(m.status&&!marked)||(marked&&m.owner==='healer'))){keys.push({id:st.n.id,at:st.now});await key('Space');}else await wait(5);
   }
   const data=await js('qa539Align'),pairs=data.frames.flatMap(f=>f.pairs),shaking=pairs.filter(p=>p.shaking),bad=pairs.filter(p=>!p.aligned);if(data.image){await writeFile(dir+'/'+scene+'.png',Buffer.from(data.image.split(',')[1],'base64'));delete data.image;}
   const row={variant,scene,marked,keys,frames:data.frames,pairs:pairs.length,shakingPairs:shaking.length,mismatches:bad.length,sha256:createHash('sha256').update(await readFile(file)).digest('hex')};await writeFile(dir+'/'+scene+'.json',JSON.stringify(row,null,2));results.push({variant,scene,marked,pairs:row.pairs,shakingPairs:row.shakingPairs,mismatches:row.mismatches,sha256:row.sha256});assert.ok(marked&&shaking.length,'실제 특수 MISS 후 입력으로 흔들림 발생');if(variant==='before')assert.ok(bad.length>0,'이전 후보 정렬 실패 재현');else assert.equal(bad.length,0,'모든 눈·몸 변환 일치');
  }
 }
 await writeFile(out+'/results.json',JSON.stringify({cases:results,runtime:events.filter(e=>e.method==='Runtime.exceptionThrown')},null,2));console.log(JSON.stringify(results));
}finally{ws.close();}
