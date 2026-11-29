import{input,out,cdp,js,wait,key,menu,capture,manifest,events,ws}from'./eye366-lib.mjs';import{readFile,writeFile}from'node:fs/promises';import{pathToFileURL}from'node:url';import{createHash}from'node:crypto';import assert from'node:assert/strict';
const previous=JSON.parse(await readFile('game/verification/task383/saved4-final/results.json','utf8')),saved=previous.probe.events.filter(e=>e.name==='save'&&e.info.gameCleared).at(-1).info;
try{await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(350);await key('Space');
await js(`(()=>{const a=gameApp;window.endProbe={keys:[],draws:[]};document.addEventListener('keydown',e=>endProbe.keys.push({code:e.code,trusted:e.isTrusted,now:a.now()}),true);const draw=drawEndingBowR382;window.drawEndingBowR382=function(st,...args){const r=draw.call(this,st,...args);endProbe.latest={st:structuredClone(st),people:structuredClone(r.people),links:r.links,hint:r.hint};return r;};a.overlay=null;a.session.enter('ending_bow',a.now());})()`);
await wait(150);await capture('gather-locked-no-empty-plate',true);assert.equal(await js('endProbe.latest.hint'),null);
while(await js('gameApp.now()<gameApp.session.endingReadyAt+.02'))await wait(15);
await capture('gathered-ready',true);const standing=await js('structuredClone(endProbe.latest)');assert.equal(standing.people.length,10);assert.ok(standing.hint);assert.ok(standing.people.every(p=>p.x>0&&p.x<640));
await key('Space');await wait(100);await capture('bow-and-confetti',true);const bow=await js('structuredClone(endProbe.latest)');assert.ok(bow.st.bowAge>=0);assert.equal(bow.hint,null);await wait(350);await capture('confetti-burst',true);
// 실제 시계·키로 끝→크레딧 각 쪽→기록→엔딩 메뉴까지. 최종 아트 변경 화면을 재검증한다.
const seen=new Set(),limit=Date.now()+30000;
while(Date.now()<limit){
 const st=await js('({scene:gameApp.session.scene.id,mode:gameApp.session.mode,page:gameApp.session.endingPage||0})');
 const tag=st.scene+'-'+st.page;
 if(!seen.has(tag)){await capture('post-bow-'+st.page,true);seen.add(tag);}
 if(st.mode==='endingMenu')break;
 await key('Space');await wait(80);
}
assert.equal(await js('gameApp.session.mode'),'endingMenu');
await menu('openActSelect');await capture('post-bow-act-select',true);await key('Escape');
// 실제 완주에서 저장된 엔딩 기록으로 막 고르기→4막 재시작→재로드 이어하기.
await js(`(()=>{const a=gameApp;localStorage.clear();a.store.write(${JSON.stringify(saved)},true);a.saved=a.store.read();a.session.enter('title',a.now());a.overlay=null;a.resetMenu();})()`);await menu('continueGame');assert.equal(await js('gameApp.session.scene.id'),'ending_menu');await menu('openActSelect');await capture('unlocked-act-select',true);await menu('replayAct4');await capture('replay-act4-start',true);
const replay=await js('structuredClone(gameApp.store.read().data)');assert.equal(replay.sceneId,'act4_card');assert.equal(replay.gameCleared,true);assert.deepEqual(replay.endingRecord,saved.endingRecord);assert.equal(replay.party.maxHp,130);
await cdp('Page.reload');await wait(350);await key('Space');await menu('continueGame');assert.equal(await js('gameApp.session.scene.id'),'act4_card');await capture('replay-act4-restored',true);
const runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Runtime.consoleAPICalled'&&e.params.type==='error'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:')),html=await readFile(input),textErrors=manifest.flatMap(m=>m.text.filter(n=>n.visible&&(n.scrollW>n.clientW+1||n.scrollH>n.clientH+1)).map(n=>({file:m.file,...n})));assert.equal(runtime.length+external.length+textErrors.length,0);await writeFile(out+'/results.json',JSON.stringify({scope:'커튼콜 진입만 명시적 장면 상태. 시각은 실제 AudioContext/rAF, 꾸벅/막 고르기/재로드는 실제 CDP 키. 엔딩 저장은 saved4-final 실제 완주 산출물.',build:{bytes:html.length,sha256:createHash('sha256').update(html).digest('hex')},standing,bow,replay,captures:manifest.length,runtime,external,textErrors},null,2));}finally{ws.close();}
