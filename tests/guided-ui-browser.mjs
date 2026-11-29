import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const input=path.resolve(process.env.GAME_HTML||'game/index.html');
const out=path.resolve(process.env.GAME_VERIFY_DIR||'game/verification/task347/browser');
await mkdir(out,{recursive:true});
const pages=await(await fetch('http://127.0.0.1:9223/json/list',{signal:AbortSignal.timeout(3000)})).json();
const ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
let serial=0;const pending=new Map(),events=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(!m.id){events.push(m);return;}const p=pending.get(m.id);if(!p)return;pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);};
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' 시간 초과'));},10000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});
async function js(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function shot(name){const r=await cdp('Page.captureScreenshot',{format:'png'});if(name)await writeFile(out+'/'+name+'.png',Buffer.from(r.data,'base64'));return r.data;}
const rows=[];
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');
 await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(400);
 // 정지 UI 화소 검사용이다. 오디오/판정 시계는 바꾸지 않고 자동 그림만 멈춘다.
 await js(`(()=>{const a=gameApp,r=a.render;window.ui347={draw:r.draw,paints:[],plates:[]};r.draw=()=>{};a.started=true;a.overlay=null;a.notice=null;
 const draw=drawLabelPlate;globalThis.drawLabelPlate=function(...args){ui347.paints.push(args.slice(0,5));return draw(...args);};
 const plate=r.plateText;r.plateText=function(id,value,...args){const n=ui347.paints.length,result=plate.call(this,id,value,...args);ui347.plates.push({id,requested:value,actual:this.nodes.get(id)?.textContent,painted:ui347.paints.length-n});return result;};})()`);
 const scenes=await js('RhythmGame.campaignData().scenes.map(s=>s.id)');
 const pagesByStep=await js("DATA_ACT1.scenes.find(s=>s.id==='tutorial').flow.pages");
 const cases=scenes.map(scene=>({scene,scale:1}));
 for(const scale of [1,2,3]){
  for(const [step,ids]of pagesByStep.entries())for(const caption of ids)cases.push({scene:'tutorial',step,caption,scale});
  cases.push({scene:'mg_spell',caption:'tut_mage_01',scale});
  for(let step=0;step<4;step++)for(const mode of ['lessonCountIn',...(step===0?['preview']:[]),'input','result'])cases.push({scene:'tutorial',step,mode,scale});
  for(const scene of ['mg_armor','mg_bridge','mg_spell','mg_firefly'])for(const mode of ['preview','input','result'])cases.push({scene,mode,scale});
 }
 for(const [index,c]of cases.filter(c=>process.env.UI_PIXEL_ONLY!=='1'||c.caption).entries()){
  await cdp('Emulation.setDeviceMetricsOverride',{width:640*c.scale,height:360*c.scale,deviceScaleFactor:1,mobile:false});
  const row=await js(`(()=>{const a=gameApp,s=a.session,r=a.render,c=${JSON.stringify(c)};a.overlay=null;a.notice=null;a.gate.clear();s.enter(c.scene,a.now());s.state.party={hp:s.data.tuning.party.maxHp,maxHp:s.data.tuning.party.maxHp};
   if(c.caption){if(c.scene==='tutorial')s.activityRound=c.step;s.openCaption(c.caption,a.now()-1.3);}
   else if(c.mode){if(c.scene==='tutorial'){s.activityRound=c.step;s.guidedCaptionId=s.scene.flow.pages[c.step].at(-1);s.caption=null;s.startLesson(a.now());}else {s.caption=null;s.startActivityFlow(a.now());}s.mode=c.mode;if(c.mode==='result'){s.lastResult={role:c.scene==='tutorial'?'tutorial':'minigame',perfect:1,good:0,miss:0,achievement:1};s.resultStartedAt=a.now();s.deadline=a.now()+s.tempo.barSeconds;}}
   r.resize();ui347.paints=[];ui347.plates=[];ui347.draw.call(r);
   const d=ART_LAYOUT.dialog,off=document.createElement('canvas');off.width=640;off.height=360;const paper=_artPanel(off.getContext('2d'),d.x,d.y,d.w,d.h),rect=r.shell.getBoundingClientRect();
   return {scene:s.scene.id,mode:s.mode,scale:r.scale,caption:s.caption?.id,paper,dialog:d,shell:{x:rect.x,y:rect.y},plates:ui347.plates,emptyPlates:ui347.plates.filter(p=>p.painted&&!String(p.actual??'').trim()),next:!!r.nodes.get('tutorialnext'),hint:r.nodes.get('hint')?.textContent,overflow:[...r.nodes].filter(([id,n])=>n.textContent&&(n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1)).map(([id,n])=>({id,text:n.textContent,w:n.clientWidth,scrollW:n.scrollWidth,h:n.clientHeight,scrollH:n.scrollHeight}))};})()`);
  const name=String(index).padStart(3,'0')+'-'+c.scene+'-'+(c.caption||c.mode||'entry')+'-'+c.scale+'x';
  await shot(name);
  if(row.next){
   // 같은 Canvas 위에서 DOM 두 요소만 전환한다. 실제 스크린샷 차분이 글자 마스크다.
   await js("gameApp.render.nodes.get('tutorialnext').style.visibility='hidden'");
   const body=await shot();
   await js("gameApp.render.nodes.get('hint').style.visibility='hidden'");
   const background=await shot();
   await js("gameApp.render.nodes.get('tutorialnext').style.visibility='visible'");
   const next=await shot();
   await js("gameApp.render.nodes.get('hint').style.visibility='visible'");
   const pixels=await js(`(async()=>{const sources=${JSON.stringify({body,background,next})},images={};for(const [key,png]of Object.entries(sources)){const im=new Image();im.src='data:image/png;base64,'+png;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);images[key]={w:c.width,h:c.height,p:ctx.getImageData(0,0,c.width,c.height).data};}
    const {paper,dialog,shell,scale}=${JSON.stringify(row)},bg=images.background,n=images.next,b=images.body,mask=document.createElement('canvas');mask.width=bg.w;mask.height=bg.h;const mc=mask.getContext('2d'),mi=mc.createImageData(bg.w,bg.h);let glyphPixels=0,outsidePaperPixels=0,bodyOverlapPixels=0,minX=Infinity,minY=Infinity,maxX=-1,maxY=-1;
    const different=(p,q,i)=>p[i]!==q[i]||p[i+1]!==q[i+1]||p[i+2]!==q[i+2];
    for(let y=Math.floor((dialog.y-4)*scale+shell.y);y<Math.ceil((dialog.y+dialog.h+4)*scale+shell.y);y++)for(let x=Math.floor(dialog.x*scale+shell.x);x<Math.ceil((dialog.x+dialog.w)*scale+shell.x);x++){
     const i=(y*bg.w+x)*4;if(!different(n.p,bg.p,i))continue;glyphPixels++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);const lx=(x+.5-shell.x)/scale,ly=(y+.5-shell.y)/scale,outside=lx<paper.x||lx>=paper.x+paper.w||ly<paper.y||ly>=paper.y+paper.h;
     if(outside)outsidePaperPixels++;if(different(b.p,bg.p,i))bodyOverlapPixels++;mi.data[i]=outside?255:0;mi.data[i+1]=outside?0:180;mi.data[i+2]=40;mi.data[i+3]=255;
    }mc.putImageData(mi,0,0);return {glyphPixels,outsidePaperPixels,bodyOverlapPixels,bounds:{minX,minY,maxX,maxY},mask:mask.toDataURL('image/png').split(',')[1]};})()`);
   await writeFile(out+'/'+name+'-glyph-mask.png',Buffer.from(pixels.mask,'base64'));delete pixels.mask;row.pixels=pixels;
  }
  rows.push({...c,...row});await writeFile(out+'/rows.json',JSON.stringify(rows,null,2));
 }
 const html=await readFile(input),runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Runtime.consoleAPICalled'&&e.params.type==='error'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!/^(file|data):/.test(e.params.request.url));
 const failures=rows.filter(r=>r.emptyPlates.length||r.overflow.length||r.pixels&&(r.pixels.glyphPixels===0||r.pixels.outsidePaperPixels||r.pixels.bodyOverlapPixels));
 const summary={build:{bytes:html.length,sha256:createHash('sha256').update(html).digest('hex')},scenes:scenes.length,cases:rows.length,pixelCases:rows.filter(r=>r.pixels).length,emptyPlates:rows.reduce((n,r)=>n+r.emptyPlates.length,0),outsidePaperPixels:rows.reduce((n,r)=>n+(r.pixels?.outsidePaperPixels||0),0),bodyOverlapPixels:rows.reduce((n,r)=>n+(r.pixels?.bodyOverlapPixels||0),0),failures:failures.map(r=>({scene:r.scene,mode:r.mode,caption:r.caption,scale:r.scale,emptyPlates:r.emptyPlates,overflow:r.overflow,pixels:r.pixels})),runtime,external};
 await writeFile(out+'/summary.json',JSON.stringify(summary,null,2));console.log(JSON.stringify({...summary,failures:summary.failures.length,runtime:runtime.length,external:external.length}));assert.equal(failures.length+runtime.length+external.length,0,'화소·빈 판 검사 실패(summary.json 참고)');
}finally{if(process.env.CLOSE_CHROME==='1')await cdp('Browser.close').catch(()=>{});ws.close();}
