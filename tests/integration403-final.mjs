import {input,out,cdp,js,wait,key,capture,manifest,events,ws} from './eye366-lib.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const rows=[];
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(300);await key('Space');
 await js(`(()=>{const old=drawStatusNoteR394c;window.statusCalls=[];window.drawStatusNoteR394c=function(kind,x,y,...args){statusCalls.push({kind,x,y,now:gameApp.now()});return old.call(this,kind,x,y,...args);};})();`);
 for(const [scene,kind] of [['battle_t5','sleep'],['battle_t6','dizzy']]){
  const target=await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;s.pauseInfo=null;s.enter(${JSON.stringify(scene)},a.now());s.state.party={hp:120,maxHp:120};s.state.seen=Object.keys(s.data.cells);s.beginHero(a.now());statusCalls=[];return structuredClone(s.turn.judge.notes.find(n=>n.members.some(m=>m.status===${JSON.stringify(kind)})));})();`);
  while(await js('gameApp.now()')<target.time-.95)await wait(12);
  await capture('special-'+kind+'-falling',true);
  const calls=await js('structuredClone(statusCalls)');assert.ok(calls.some(c=>c.kind===kind));assert.ok(manifest.slice(-3).every(m=>m.mode==='input'));rows.push({scene,kind,target,calls});await writeFile(out+'/rows.json',JSON.stringify(rows,null,2));
 }
 const growth=[];
 for(const [id,max]of [['act1_save',100],['act2_save',110],['act3_save',120]]){await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;s.state.party={hp:${max},maxHp:${max}};s.enter(${JSON.stringify(id)},a.now());})();`);await capture('growth-fixed',true);const x=manifest.slice(-3);for(const m of x){const n=m.text.find(n=>n.id==='growthhp');assert.ok(n);assert.ok(n.scrollH<=n.clientH&&n.scrollW<=n.clientW+1);}growth.push(...x);}
 await js(`(()=>{const a=gameApp,s=a.session;s.enter('ending_credits_roll',a.now());window.page403=[];const play=a.audio.scheduleEvent;a.audio.scheduleEvent=function(e){if(e.name==='sfx_page_turn')page403.push({now:a.now(),when:e.when});return play.call(this,e);};})();`);
 await wait(4600);await capture('roll-page-boundary',true);const pageCalls=await js('structuredClone(page403)');assert.equal(pageCalls.length,2);
 await writeFile(out+'/growth-page.json',JSON.stringify({growth,pageCalls},null,2));
 const runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:')),buf=await readFile(input);assert.equal(runtime.length+external.length,0);
 await writeFile(out+'/results.json',JSON.stringify({build:{sha256:createHash('sha256').update(buf).digest('hex'),bytes:buf.length},cases:rows.length,captures:manifest.length,runtime,external},null,2));console.log('최종 특수 노트 실제 낙하2종·3배율 확인');
}finally{ws.close();}
