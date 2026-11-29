// 실제 DOM/API 연결 검사. 작업용 1차 묶음의 통과는 최종 관문 A를 대신하지 않는다.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {LONG_TEXT_TARGETS,measureTextInNode} from './text-layout.mjs';
import {collectActionCardSamples} from './action-card-layout.mjs';
import {sampleBattleCinematics} from './battle-cinematics-browser.mjs';
import {inspectDomLabelPanel,collectWorldLabelSamples} from './dom-label-panels.mjs';
const input=path.resolve(process.env.GAME_HTML||'game/work/layout640-placeholder.html');
const out=path.resolve(process.env.GAME_VERIFY_DIR||'game/verification/layout640-placeholder');
const pages=await (await fetch('http://127.0.0.1:9223/json/list',{signal:AbortSignal.timeout(3000)})).json();
const page=pages.find(p=>p.type==='page');assert.ok(page);
const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
let serial=0;const pending=new Map(),events=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else events.push(m);};
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error('검사 응답 시간 초과: '+method));},10000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});
async function js(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
await mkdir(out,{recursive:true});
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');
 await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(500);
 assert.equal(await js('typeof gameApp'),'object');
 await js('gameApp.frame=()=>{};gameApp.started=true;gameApp.audio.now=()=>10;gameApp.session.enter("title",10);gameApp.resetMenu();gameApp.update()');
 const viewports=[];
 for(const [w,h,scale]of [[640,360,1],[1280,720,2],[1920,1080,3],[1200,750,1]]){
  await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});await wait(50);
  const result=await js(`(()=>{const a=gameApp,r=a.render;r.resize();a.update();const rect=r.shell.getBoundingClientRect(),point=r.point({clientX:rect.left+42*r.scale,clientY:rect.top+260*r.scale}),item=r.nodes.get('menu0').getBoundingClientRect(),box=ART_LAYOUT.menus.title.items[0];return {viewport:[innerWidth,innerHeight],logical:[r.canvas.width,r.canvas.height],scale:r.scale,shell:{x:rect.x,y:rect.y,w:rect.width,h:rect.height},point,item:{x:(item.x-rect.x)/r.scale,y:(item.y-rect.y)/r.scale,w:item.width/r.scale,h:item.height/r.scale},expected:box};})()`);
  assert.deepEqual(result.logical,[640,360]);assert.equal(result.scale,scale);assert.equal(result.shell.w,640*scale);assert.equal(result.shell.h,360*scale);assert.ok(Math.abs(result.point.x-42)<1e-8&&Math.abs(result.point.y-260)<1e-8);for(const k of ['x','y','w','h'])assert.equal(result.item[k],result.expected[k]);viewports.push(result);
 }
 await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await wait(50);
 async function capture(name){const shot=await cdp('Page.captureScreenshot',{format:'png'});await writeFile(path.join(out,name+'.png'),Buffer.from(shot.data,'base64'));}
 await js('gameApp.render.resize();gameApp.update()');await capture('title');
 await js(`window.measureTextInNode=${measureTextInNode.toString()}`);
 const control=await js(`(()=>{const r=gameApp.render;r.layoutText('measure_control','가',{x:96,y:308,w:524,h:40});try{return measureTextInNode(r.nodes.get('measure_control'),{text:'가',box:{x:96,y:308,w:524,h:40},scale:r.scale,allowedLines:2});}finally{r.nodes.get('measure_control').remove();r.nodes.delete('measure_control');}})()`);
 assert.equal(control.renderedLines,1);assert.equal(control.naturalHeight,20,'한 줄 대조 문구의 자연 높이는 위치와 무관하게20px');
 await js(`window.collectActionCardSamples=${collectActionCardSamples.toString()}`);
 const actionCards=[];
 for(const scale of [1,2,3]){
  await cdp('Emulation.setDeviceMetricsOverride',{width:640*scale,height:360*scale,deviceScaleFactor:1,mobile:false});
  const result=await js('gameApp.render.resize();collectActionCardSamples()');
  assert.equal(result.sceneIds.length,17);for(const name of ['hero','preview','listen','defend','tutorial','armor','bridge','potion'])assert.ok(result.samples.some(sample=>sample.ids.includes('action_card_'+name)),name+'는 반드시 실측');
  assert.equal(result.negativeControl.tooManyLines,true,'이전의 긴 문구는 같은 측정기로 칸 초과를 탐지해야 한다');
  for(const sample of result.samples){assert.deepEqual([sample.box.w,sample.box.h,sample.fontPx],[68,20,16]);assert.equal(sample.renderedLines,1,sample.text);assert.equal(sample.tooManyLines||sample.overflowHeight||sample.overflowWidth,false,sample.text);}
  actionCards.push({scale,...result});
 }
 await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await js('gameApp.render.resize();gameApp.update()');
 await js(`window.sampleBattleCinematics=${sampleBattleCinematics.toString()}`);const cinematics=await js('sampleBattleCinematics()');
 for(const item of cinematics){const [enter,half,ready,down,win,next]=item.states;assert.equal(enter.mode,'battleIntro');assert.ok(enter.enemy.x>640);assert.ok(half.enemy.x<enter.enemy.x&&half.enemy.x>await js('ART_LAYOUT.enemy.x'));assert.equal(ready.mode,'preview');assert.equal(ready.enemy.x,await js('ART_LAYOUT.enemy.x'));assert.equal(down.mode,'battleVictory');assert.equal(down.phase,'defeated');assert.equal(down.victoryText,false);assert.equal(win.phase,'victory');assert.equal(win.victoryText,true);assert.equal(next.mode,'cutscene');for(const sample of item.states)if(sample.enemy)assert.equal(sample.enemy.flip,false);for(const sample of [enter,half,down,win])assert.equal(sample.card,null);}
 const textResults=[];
 for(const target of LONG_TEXT_TARGETS){
  const measured=await js(`(()=>{const target=${JSON.stringify(target)},a=gameApp,s=a.session,r=a.render,L=ART_LAYOUT;a.overlay=null;a.notice=null;a.resetMenu();let node,box,args={};
   if(target.slot==='dialog'){s.enter(target.id==='op_02'?'opening':'tutorial',10);a.update();node=r.nodes.get(target.id==='op_02'?'dialog':'hint');box=L.dialog.text;}
   else if(target.slot==='message'){s.enter('battle_t1',10);s.tell(target.id);a.update();node=r.nodes.get('message');box=L.message;}
   else if(target.slot==='notice'){s.enter('title',10);a.notice=a.str(target.id);a.update();node=r.nodes.get('notice');box={x:136,y:256,w:368,h:48};}
   else if(target.slot==='loadError'){s.enter('title',10);a.overlay='loadError';a.loadErrorCause='version';a.update();node=r.nodes.get('confirm');box=r.menuLayout().title;}
   else if(target.slot==='settingsHint'){s.enter('title',10);a.overlay='settings';a.ensureMenu().index=target.id==='settings_latency_hint'?1:2;a.update();node=r.nodes.get('explain');box=L.menus.settings.hint;}
   else{s.enter('title',10);a.overlay='records';const battle=Object.entries(a.data.battles)[0],mini=Object.entries(a.data.minigames)[0];args=target.id==='record_battle'?{name:a.str(a.data.enemies[battle[1].enemyId].nameIds[0]),n:12,time:'03:15',retries:2}:{name:a.str(mini[1].nameStringId),seconds:'38.4',n:16};a.update();node=r.nodes.get('recordbody');box={...L.menus.record.stats,h:L.menus.record.stats.lineHeightPx};}
   box=r.labelSurfaces.get(node?.dataset.plateRole)?.text||box;
   return {id:target.id,slot:target.slot,...measureTextInNode(node,{text:a.str(target.id,args),box,scale:r.scale,allowedLines:target.allowedLines})};})()`);
  textResults.push(measured);
 }
 await capture('records');
 await js('gameApp.overlay=null;gameApp.notice=null;gameApp.session.enter("act1_card",10);gameApp.session.sceneStart=10-4*gameApp.session.spb;gameApp.update()');await capture('act-card');
 assert.equal(await js('gameApp.render.nodes.has("hint")||gameApp.render.nodes.has("heading")'),false);
 await js('gameApp.session.enter("battle_t1",10);gameApp.session.startInput("hero",gameApp.session.cfg().phases[0].heroPatternIds[0],10);gameApp.update()');await capture('battle');
 const battleLabels=await js(`(()=>{const r=gameApp.render,L=ART_LAYOUT,samples=[['action',L.actionCard.nameText],['pausebutton',r.pauseButtonBox()]];return samples.map(([id,box])=>({id,...measureTextInNode(r.nodes.get(id),{text:r.nodes.get(id).textContent,box,scale:r.scale,allowedLines:1})}));})()`);
 assert.equal(await js('gameApp.render.nodes.get("pausebutton").getAttribute("aria-label")'),await js('STRINGS.button_pause'));assert.equal(battleLabels.find(r=>r.id==='pausebutton').text,'','일시정지 그림은 아이콘이고 이름은 접근성 문구로 제공');
 assert.equal(battleLabels.some(r=>r.tooManyLines||r.overflowWidth||r.overflowHeight),false,'전투 표시는 칸 안에 들어가야 한다');
 await js('gameApp.session.beginEnemy(10);gameApp.update()');await capture('action-listen');
 await js('gameApp.session.startInput("enemy",gameApp.session.cfg().phases[0].enemyPatternIds[0],10);gameApp.update()');await capture('action-defend');
 const hpNumbers=await js(`(()=>{const r=gameApp.render,L=ART_LAYOUT;return ['hpParty','hpEnemy'].map(id=>({id,...measureTextInNode(r.nodes.get(id),{text:r.nodes.get(id).textContent,box:L[id].text,scale:r.scale,allowedLines:1})}));})()`);
 for(const value of hpNumbers){assert.equal(value.fontPx,12);assert.equal(value.renderedLines,1);assert.equal(value.overflowWidth||value.overflowHeight,false);}
 await js('gameApp.session.enter("camp_act1",10);gameApp.update()');assert.equal(await js('gameApp.render.nodes.get("heading").textContent'),await js('STRINGS.camp_name'));await capture('camp');
 const campCounter=await js(`(()=>{const s=gameApp.session,r=gameApp.render;const before=r.nodes.get('campcount').textContent;s.state.party.hp=s.state.party.maxHp;s.startInput('potion',s.rest.patternId,10);s.input(s.turn.judge.notes[0].time);s.input(s.turn.judge.notes[1].time);r.draw();return {before,after:r.nodes.get('campcount').textContent,healed:s.potionHealed,hp:s.state.party.hp};})()`);
 assert.deepEqual(campCounter,{before:'꼴깍 0/4',after:'꼴깍 2/4',healed:0,hp:100});await capture('camp-count');
 const campResults=await js(`(()=>{const s=gameApp.session,r=gameApp.render;for(const note of s.turn.judge.notes)if(!note.grade)s.input(note.time);s.update(s.turn.end+.001);r.draw();const zero={healed:s.potionHealed,count:r.nodes.get('campcount').textContent,hint:r.nodes.get('hint').textContent};s.enter('camp_act1',20);s.state.party.hp=98;s.startInput('potion',s.rest.patternId,20);const notes=s.turn.judge.notes;s.input(notes[0].time);const failed=s.input(notes[2].time);r.draw();const firstCount=r.nodes.get('campcount').textContent,later=s.input(notes[3].time);r.draw();const laterCount=r.nodes.get('campcount').textContent;s.update(notes[3].time+.001);r.draw();return {zero,cough:{failed,later,firstCount,laterCount,finalCount:r.nodes.get('campcount').textContent,healed:s.potionHealed,hp:s.state.party.hp,hint:r.nodes.get('hint').textContent}};})()`);
 assert.equal(campResults.zero.healed,0);assert.equal(campResults.zero.count,'꼴깍 4/4');assert.equal(campResults.zero.hint,await js('STRINGS.result_wait'));assert.equal(campResults.zero.hint.includes('체력이'),false);
 assert.deepEqual(campResults.cough,{failed:null,later:null,firstCount:'꼴깍 1/4',laterCount:'꼴깍 1/4',finalCount:'꼴깍 1/4',healed:2,hp:100,hint:'체력이 2 올랐다!'});await capture('camp-cough-result');
 const api=await js(`(()=>{const id='verification_canvas_api';SPRITES[id]={w:2,h:1,anchor:{x:0,y:0},frames:[['00']]};try{const first=_artFrameCanvas(id,0),reused=_artFrameCanvas(id,0)===first,removed=artReleaseSprites([id,id,'missing']),cleared=!Object.hasOwn(_artCache,id+'#0')&&!Object.hasOwn(_artDecoded,id)&&first.width===0&&first.height===0,second=_artFrameCanvas(id,0);return {reused,removed,cleared,recreated:second!==first};}finally{artReleaseSprites([id]);delete SPRITES[id];}})()`);
 assert.deepEqual(api,{reused:true,removed:1,cleared:true,recreated:true});
 // 관문 A의 작은 창 별도 항목. DOM click() 대신 실제 포인터 입력으로 확인한다.
 assert.deepEqual(await js('ART_LAYOUT.pauseButton'),{x:84,y:80,w:64,h:28},'아트 확정 필드가 실제 묶음에 있어야 한다');
 const smallWindowPause=[];
 for(const [width,height]of [[640,360],[560,320]]){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await wait(50);
  for(const scene of ['battle_t1','camp_act1']){
   const sample=await js(`(()=>{const a=gameApp,r=a.render;a.overlay=null;a.notice=null;a.session.enter(${JSON.stringify(scene)},10);a.resetMenu();r.resize();a.update();const el=r.nodes.get('pausebutton'),rect=el.getBoundingClientRect(),point={x:rect.left+rect.width/2,y:rect.top+rect.height/2},shell=r.shell.getBoundingClientRect();return {viewport:[innerWidth,innerHeight],scale:r.scale,box:{x:rect.x,y:rect.y,w:rect.width,h:rect.height},point,visible:rect.left>=0&&rect.top>=0&&rect.right<=innerWidth&&rect.bottom<=innerHeight,topmost:document.elementFromPoint(point.x,point.y)===el,wholeSceneFits:shell.width<=innerWidth&&shell.height<=innerHeight,text:measureTextInNode(el,{text:el.textContent,box:r.pauseButtonBox(),scale:r.scale,allowedLines:1})};})()`);
   assert.equal(sample.scale,1);assert.equal(sample.box.w,64);assert.equal(sample.box.h,28);assert.equal(sample.visible,true);assert.equal(sample.topmost,true);assert.equal(sample.text.tooManyLines||sample.text.overflowWidth||sample.text.overflowHeight,false);
   await capture(`pause-button-1x-${width}x${height}-${scene}`);
   await cdp('Input.dispatchMouseEvent',{type:'mousePressed',x:sample.point.x,y:sample.point.y,button:'left',clickCount:1});
   await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x:sample.point.x,y:sample.point.y,button:'left',clickCount:1});
   const result=await js('gameApp.update();({mode:gameApp.session.mode,menu:gameApp.menuId()})');assert.deepEqual(result,{mode:'paused',menu:'pause'});
   smallWindowPause.push({scene,...sample,result});await capture(`pause-menu-1x-${width}x${height}-${scene}`);
  }
 }
 let domLabelPanels=null;
 if(process.env.VERIFY_LABEL_PLATES!=='0'){
 await js(`window.inspectDomLabelPanel=${inspectDomLabelPanel.toString()};window.collectWorldLabelSamples=${collectWorldLabelSamples.toString()}`);
 domLabelPanels=await js('collectWorldLabelSamples()');
 for(const id of ['heading','message','enemy','progress','campcount','pausebutton','pausecaption'])assert.ok(domLabelPanels.some(v=>v.nodeId===id),'라벨 측정 누락: '+id);
 for(const sample of domLabelPanels){const name=sample.context+':'+sample.nodeId;assert.equal(sample.backgroundAlpha,1,name+' 불투명 받침');assert.deepEqual(sample.paperPixel,[240,224,195,255],name+' 밤 색조 뒤 크림 종이');assert.deepEqual(sample.edgePixel,[30,26,46,255],name+' 실제 윤곽 화소');assert.equal(sample.inside,true,name+' 안쪽 여백');assert.equal(sample.opacity,1,name+' 전체 투명도');assert.equal(sample.overflowWidth||sample.overflowHeight,false,name+' 칸 넘침');if(sample.nodeId==='pausebutton'){assert.equal(sample.tag,'BUTTON');assert.equal(sample.cursor,'pointer');assert.ok(sample.ariaLabel);}else{assert.equal(sample.foregroundAlpha,1);assert.ok(sample.contrast>=4.5,name+' 글자 대비');}}
 }
 const errors=events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Runtime.consoleAPICalled'&&e.params.type==='error');assert.equal(errors.length,0,JSON.stringify(errors));
 const requests=events.filter(e=>e.method==='Network.requestWillBeSent').map(e=>e.params.request.url),external=requests.filter(url=>!url.startsWith('file:')||url.includes('/src/'));assert.equal(external.length,0,JSON.stringify(external));
 const html=await readFile(input),browser=await cdp('Browser.getVersion');
 const report={scope:'작업용 1차 묶음의640 DOM·포인터·해제 API 검사. 최종 관문 A 미완료.',build:{path:input,bytes:html.length,sha256:createHash('sha256').update(html).digest('hex')},browser,viewports,api,textResults,textOverflowIds:textResults.filter(r=>r.tooManyLines||r.overflowHeight||r.overflowWidth).map(r=>r.id),actionCards,cinematics,battleLabels,battleLabelOverflowIds:battleLabels.filter(r=>r.tooManyLines||r.overflowHeight||r.overflowWidth).map(r=>r.id),hpNumbers,campCounter,campResults,smallWindowPause,externalRequests:external.length,runtimeErrors:errors.length,unverified:['최종 개정 아트','프레임별 발·얼굴 경계','사람 손맛','소리 동기화','모바일 실기기']};
 report.domLabelPanels=domLabelPanels;
 report.labelVerification=domLabelPanels?'검사함':'아트 반영완료 뒤 별도 검사';
 if(process.env.GAME_VERIFY_SCOPE)report.scope=process.env.GAME_VERIFY_SCOPE;
 await writeFile(path.join(out,'browser-results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({좌표검사:viewports.length,캐시해제:api,문구측정:textResults.length,라벨측정:domLabelPanels?.length??0,넘친문구:report.textOverflowIds,외부요청:external.length,브라우저오류:errors.length}));
}finally{if(process.env.CLOSE_CHROME==='1')await cdp('Browser.close').catch(()=>{});ws.close();}
