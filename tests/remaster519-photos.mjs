import{existsSync,readFileSync}from'node:fs';import path519 from'node:path';
import {input,out,cdp,js,wait,key,menu,capture,manifest,events,ws} from './remaster519-lib.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
if(existsSync(path519.join(out,'../route-block.json')))throw Error('이전 후보 사전 검증 후 보완 후보로 다시 검사합니다.');
const rows=[],statusRows=[],photos=[];
async function until(t){while(true){const now=await js('gameApp.now()');if(now>=t)return;await wait(Math.max(3,Math.min(40,(t-now)*1000-5)));}}
async function setup(scene,phase=0){return js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;a.gate.clear();s.pauseInfo=null;s.enter(${JSON.stringify(scene)},a.now());s.state.party={hp:s.data.actId==='act4'?130:120,maxHp:s.data.actId==='act4'?130:120};s.battle.phase=${phase};s.battle.transformed=${phase}>0;s.state.seen=Object.keys(s.data.cells);s.beginHero(a.now());focus.calls=[];focus.events=[];focus.keys=[];return {scene:s.scene.id,now:a.now()};})()`);}
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(300);await key('Space');
 await js(`(()=>{const a=gameApp;window.focus={calls:[],events:[],keys:[],errors:[]};document.addEventListener('keydown',e=>focus.keys.push({code:e.code,trusted:e.isTrusted,now:a.now()}),true);const old=a.event;a.event=function(name,info){focus.events.push({name,info:structuredClone(info),now:a.now(),scene:this.session.scene.id});return old.call(this,name,info);};const play=a.audio.scheduleEvent;a.audio.scheduleEvent=function(e){focus.calls.push({...structuredClone(e),now:this.now(),scene:a.session.scene.id});return play.call(this,e);};addEventListener('error',e=>focus.errors.push(e.message));})();`);
 // 장면 선택만 fixture다. 시계/오디오/rAF/판정은 실제이며 Input.dispatchKeyEvent로 누른다.
 // 이번 검사는 사진3종만 새로 검증하며 과거 소리/상태 결과를 섞지 않는다.
 for(const grade of ['perfect','good','miss']){
  await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;s.pauseInfo=null;s.enter('ending_shutter',a.now());focus.calls=[];focus.events=[];focus.keys=[];})();`);
  await capture('shutter-'+grade+'-guide',true);let sh=await js('structuredClone(gameApp.session.shutter)');await until(sh.readyAt+.02);await key('Space');sh=await js('structuredClone(gameApp.session.shutter)');await until(sh.note.time+(grade==='good'?.105:.012));if(grade!=='miss')await key('Space');await until(sh.note.time+.19);
  assert.equal(await js('gameApp.session.shutter.grade'),grade);await capture('shutter-'+grade+'-result',true);
  const deadline=await js('gameApp.session.deadline');await until(deadline+.03);assert.equal(await js('gameApp.session.scene.part'),'photo');await wait(600);await capture('photo-'+grade,true);
  const log=await js('({...structuredClone(focus),variant:gameApp.session.photoVariant,record:structuredClone(gameApp.session.state.endingRecord)})');assert.equal(log.calls.filter(e=>e.name==='sfx_shutter').length,1);assert.ok(log.calls.some(e=>e.bus==='bgm'&&e.name==='sfx_count'));photos.push({grade,log});await writeFile(out+'/photos.json',JSON.stringify(photos,null,2));
 }
 const before=null,after=null;
 const runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:')),buf=await readFile(input);
 const result={build:{sha256:createHash('sha256').update(buf).digest('hex'),bytes:buf.length},voices:rows.length,status:statusRows.map(({log,...x})=>x),photos:photos.map(x=>x.grade),captures:manifest.length,before,after,runtime,external};await writeFile(out+'/results.json',JSON.stringify(result,null,2));assert.equal(runtime.length+external.length,0);console.log(JSON.stringify(result));
}finally{ws.close();}
