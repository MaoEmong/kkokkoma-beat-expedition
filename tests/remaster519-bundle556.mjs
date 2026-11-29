// 묶음1의 표시 연결 검사. 장면 직접 진입은 상태 픽스처, 장면 넘김·롤 가속은 실제 키다.
import{input,out,cdp,js,wait,key,capture,manifest,events,ws}from'./remaster519-lib.mjs';
import{installMasks519}from'./remaster519-masks.mjs';
import{writeFile,readFile}from'node:fs/promises';import{pathToFileURL}from'node:url';import{createHash}from'node:crypto';import assert from'node:assert/strict';
const spacing=[],credits=[],dialog=[],hp=[];
async function enter(id){await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;s.pauseInfo=null;s.state.party={hp:130,maxHp:130};s.state.face='brave';s.enter(${JSON.stringify(id)},a.now());})();`);}
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(250);await key('Space');
 await js('('+installMasks519.toString()+')()');
 await js(`(()=>{window.bundle556={frames:{},credit:[]};const f=_artFrameCanvas,sp=drawSprite,cr=drawCreditPortraitR394;window._artFrameCanvas=function(id,frame){bundle556.frames[id]=(bundle556.frames[id]||0)+1;return f(id,frame);};window.drawSprite=function(id,...args){bundle556.frames[id]=(bundle556.frames[id]||0)+1;return sp(id,...args);};window.drawCreditPortraitR394=function(who,x,y,c){const C=ART_LAYOUT_R394.roll.column;if(y>C.y+24&&y<C.y+C.h-56)bundle556.credit.push({who,x,y,t:gameApp.now(),id:ART_LAYOUT_R394.portraits[who].id});return cr(who,x,y,c);};})();`);
 const cases=[['hero','interlude_a',0],['mage','interlude_d',3],['healer','interlude_g',7],['t1','interlude_a2',1],['t2','interlude_b2',0],['t3','interlude_d2',0],['t4','interlude_e2',0],['t5','interlude_g2',0],['t6','interlude_h2',0],['boss','interlude_k',1]];
 for(const[who,id,line]of cases){await enter(id);for(let i=0;i<line;i++)await key('Enter');await wait(600);const shots=await capture('dialog-'+who,true);dialog.push({who,id,line,files:shots.map(s=>s.file)});}
 const battles=await js('gameApp.session.data.scenes.filter(s=>s.type==="battle").map(s=>s.id)');
 for(const id of battles){await enter(id);await wait(650);const shots=await capture('hp-icons',true);hp.push({id,files:shots.map(s=>s.file)});}
 await enter('interlude_z');
 for(let line=0;line<6;line++){
  const start=await js('gameApp.now()');
  for(const offset of [0,.15,.35,.55,.8,1.1]){while(await js('gameApp.now()')<start+offset)await wait(5);spacing.push({line,offset,...await js('spacing519Snapshot()')});}
  await capture('reconciliation-line-'+line,true);if(line<5)await key('Enter');
 }
 await enter('ending_credits_roll');
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',code:'KeyF',key:'f',windowsVirtualKeyCode:70});
 const seen=new Set(),deadline=Date.now()+65000;
 while(seen.size<10&&Date.now()<deadline){const rows=await js('bundle556.credit');for(const row of rows){if(seen.has(row.who))continue;seen.add(row.who);const shots=await capture('credit-'+row.who,true);credits.push({...row,files:shots.map(s=>s.file)});}await wait(40);}
 await cdp('Input.dispatchKeyEvent',{type:'keyUp',code:'KeyF',key:'f',windowsVirtualKeyCode:70});assert.equal(seen.size,10,'크레딧10명 실제 롤');
 const textErrors=manifest.flatMap(m=>m.text.filter(n=>n.visible&&n.used&&n.scrollW>n.clientW+1||n.visible&&n.used&&n.scrollH>n.clientH+1).map(n=>({file:m.file,...n})));
 const violations=spacing.flatMap(r=>r.pairs.filter(p=>!p.exception&&(p.intersection||p.clearance<8)).map(p=>({line:r.line,offset:r.offset,...p}))),uiViolations=spacing.flatMap(r=>(r.uiPairs||[]).filter(p=>p.clearance<8).map(p=>({line:r.line,offset:r.offset,...p})));
 const result={sha256:createHash('sha256').update(await readFile(input)).digest('hex'),scope:'묶음1 상태 진입 픽스처 + 실제 키/오디오/rAF, 전체 캠페인 완주 아님',dialog,hp,credits,captures:manifest.length,spacingSamples:spacing.length,violations,uiViolations,textErrors,assets:await js('bundle556.frames'),runtime:events.filter(e=>e.method==='Runtime.exceptionThrown'),external:events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:'))};
 await writeFile(out+'/spacing.json',JSON.stringify(spacing,null,2));await writeFile(out+'/results.json',JSON.stringify(result,null,2));console.log(JSON.stringify({...result,assets:undefined,dialog:dialog.length,hp:hp.length,credits:credits.length}));assert.equal(violations.length+uiViolations.length+textErrors.length+result.runtime.length+result.external.length,0);
}finally{ws.close();}
