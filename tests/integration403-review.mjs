import {input,out,cdp,js,wait,key,capture,manifest,events,ws} from './eye366-lib.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const cases=[];
async function until(t){while(true){const now=await js('gameApp.now()');if(now>=t)return;await wait(Math.max(2,Math.min(30,(t-now)*1000-4)));}}
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(200);await key('Space');
 await js(`(()=>{const s=gameApp.session;s.enter('ending_credits_roll',gameApp.now());const i=s.scene.blocks.findIndex(b=>b.headerId==='credit_title_2');const elapsed=s.scene.blocks.slice(0,i).reduce((n,b)=>n+b.bars*4*s.endingSpb,0);s.rollStartedAt-=elapsed;s.deadline-=elapsed;})();`);
 await wait(80);await capture('credits-friends-header',true);
 const title=await js(`[...gameApp.render.nodes].filter(([id,n])=>n.dataset.used==='1'&&n.textContent==='함께한 친구들').map(([id,n])=>({id,text:n.textContent,w:n.clientWidth,sw:n.scrollWidth,h:n.clientHeight,sh:n.scrollHeight}))`);assert.equal(title.length,1);assert.ok(title[0].w>=title[0].sw&&title[0].h>=title[0].sh);
 await js(`window.flash403=[];const original403=drawShutterR394;window.drawShutterR394=function(st,...args){flash403.push({now:gameApp.now(),...structuredClone(st)});return original403(st,...args);};`);
 for(const [name,offset,delta]of [['early',0,-.10],['late',0,.10],['corrected-late',250,.35]]){
  await js(`(()=>{const a=gameApp,s=a.session;a.overlay=null;s.pauseInfo=null;s.state.settings.latencyOffsetMs=${offset};s.enter('ending_shutter',a.now());flash403.length=0;})();`);let sh=await js('structuredClone(gameApp.session.shutter)');await until(sh.readyAt+.01);await key('Space');sh=await js('structuredClone(gameApp.session.shutter)');await until(sh.note.time+delta);await key('Space');
  const result=await js(`({grade:gameApp.session.shutter.grade,at:gameApp.session.shutter.judgedAt,spb:gameApp.session.endingSpb,frames:structuredClone(flash403.filter(f=>f.phase==='flash'))})`);assert.equal(result.grade,'good');assert.ok(result.frames.length>0);for(const f of result.frames)assert.ok(Math.abs(f.flashAge-(f.now-result.at)/result.spb)<.04);await capture('shutter-'+name+'-flash',true);cases.push({name,offset,delta,...result});
 }
 const buf=await readFile(input),runtime=events.filter(e=>e.method==='Runtime.exceptionThrown'),external=events.filter(e=>e.method==='Network.requestWillBeSent'&&!e.params.request.url.startsWith('file:'));
 const result={build:{sha256:createHash('sha256').update(buf).digest('hex'),bytes:buf.length},title,cases,captures:manifest.length,runtime,external};await writeFile(out+'/results.json',JSON.stringify(result,null,2));assert.equal(runtime.length+external.length,0);console.log(JSON.stringify({build:result.build,cases:cases.length,captures:manifest.length,runtime:runtime.length,external:external.length}));
}finally{ws.close();}
