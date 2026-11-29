// 검사 전용: 실제 MISS의 시간/잎 좌표와 몸체·얼굴·효과의 출처를 분리한다.
import {input,out,cdp,js,wait,key,events,ws} from './remaster519-lib.mjs';
import {installMasks519} from './remaster519-masks.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const samples=[],keys=[];
async function until(t){while(await js('gameApp.now()')<t){const st=await js('({now:gameApp.now(),next:gameApp.session.turn?.judge.notes.find(n=>!n.grade)})');if(st.next&&st.now>=st.next.time+.006){keys.push({id:st.next.id,at:st.now});await key('Space');}else await wait(4);}}
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');
 await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(250);await key('Space');
 await js('('+installMasks519.toString()+')()');
 await js(`(()=>{window.qa539={frames:[],last:null};const heal=drawHealFx,sprite=drawSprite,r=gameApp.render,draw=r.draw;let frame=null;
  drawHealFx=function(grade,party,age,c){if(c===r.ctx&&frame)frame.heal.push({grade,age,party:structuredClone(party)});return heal(grade,party,age,c);};
  drawSprite=function(id,x,y,opts,c){if(c===r.ctx&&frame&&id==='prop_leaf_flying')frame.leaves.push({x,y,opts:structuredClone(opts)});return sprite(id,x,y,opts,c);};
  r.draw=function(...args){const outer=frame;frame={now:gameApp.now(),heal:[],leaves:[]};try{return draw.apply(this,args);}finally{qa539.last=frame;if(frame.heal.some(x=>x.grade==='miss')&&qa539.frames.length<200)qa539.frames.push(frame);frame=outer;}};
  const a=gameApp,s=a.session;a.overlay=null;s.state.party={hp:120,maxHp:120};s.state.face='brave';s.enter('battle_t5',a.now());s.state.seen=Object.keys(s.data.cells);s.beginHero(a.now());})();`);
 let target;const limit=Date.now()+35000;
 while(Date.now()<limit){const st=await js('({now:gameApp.now(),next:gameApp.session.turn?.judge.notes.find(n=>!n.grade),action:gameApp.session.recentActions?.healer})');if(st.action?.grade==='miss'){target=st.action;break;}if(st.next&&!st.next.members.some(n=>n.owner==='healer')&&st.now>=st.next.time+.006)await key('Space');else await wait(4);}
 assert.ok(target,'실제 무입력 MISS');const start=await js('gameApp.now()');
 for(const offset of [0,.15,.35,.55,.8,1.1]){
  await until(start+offset);
  const row=await js(`(()=>{const s=spacing519Snapshot(true);return {...s,trace:qa539.last,spb:gameApp.session.spb,missLife:ART_HEAL.missLife};})()`);
  const png=row.renderImage;delete row.renderImage;const file='miss-'+offset+'-1x.png';await writeFile(out+'/'+file,Buffer.from(png.split(',')[1],'base64'));samples.push({offset,actualOffset:row.now-start,file,...row});
 }
 // 같은 시각에 몸체·얼굴·합성을 분리한다. 게임 상태와 원본은 바꾸지 않는다.
 const layers=await js(`(()=>{const s=gameApp.session,F=RhythmGame.partyFormation(s),h=F.healer,t=gameApp.now(),art=s.artState(t),pose=art.healer?.pose||'idle',face=art.healer?.face||s.state.face,beat=gameApp.audio.timing(t),original=_artHealerFace,make=()=>{const c=document.createElement('canvas');c.width=640;c.height=360;return c.getContext('2d');},body=make(),composite=make(),faceOnly=make();let meta=null;
  try{_artHealerFace=()=>false;drawHealer(h.x,h.y,pose,face,beat,body,{startBeat:art.healer?.startBeat});_artHealerFace=function(c,id,anim,frame,state,x,y,opts){meta={id,anim,frame,state,x,y,off:artFaceOffset(id,anim)};original(faceOnly,id,anim,frame,state,x,y,opts);return original(c,id,anim,frame,state,x,y,opts);};drawHealer(h.x,h.y,pose,face,beat,composite,{startBeat:art.healer?.startBeat});}finally{_artHealerFace=original;}
  return {pose,face,beat,meta,body:body.canvas.toDataURL(),faceOnly:faceOnly.canvas.toDataURL(),composite:composite.canvas.toDataURL()};})()`);
 for(const name of ['body','faceOnly','composite']){await writeFile(out+'/'+name+'-1x.png',Buffer.from(layers[name].split(',')[1],'base64'));delete layers[name];}
 await writeFile(out+'/layers.json',JSON.stringify(layers,null,2));
 const frames=await js('qa539.frames'),sha256=createHash('sha256').update(await readFile(input)).digest('hex');
 await writeFile(out+'/samples.json',JSON.stringify(samples,null,2));await writeFile(out+'/frames.json',JSON.stringify(frames,null,2));
 const result={sha256,target,keys,spb:samples[0].spb,missLifeBeats:samples[0].missLife,missLifeSeconds:samples[0].spb*samples[0].missLife,samples:samples.map(s=>({offset:s.offset,actualOffset:s.actualOffset,now:s.now,trace:s.trace,leaves:s.objects.filter(o=>o.key==='prop:prop_leaf_flying'),protectedFace:s.protectedFace})),runtime:events.filter(e=>e.method==='Runtime.exceptionThrown')};
 await writeFile(out+'/results.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));assert.equal(result.runtime.length,0);
}finally{ws.close();}
