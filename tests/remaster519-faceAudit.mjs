// 실제 Canvas 공개 함수를 사용하는 faceBox 전체 조합 진단. 게임 진행 검증과 구분한다.
import {input,out,cdp,js,wait,key,events,ws} from './remaster519-lib.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
try{
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Page.navigate',{url:pathToFileURL(input).href});await wait(250);await key('Space');
 const audit=await js(`(()=>{const kinds=${process.env.FACE_STATUS==='1'?'["sleep","dizzy"]':'[null]'},make=()=>{const cv=document.createElement('canvas');cv.width=128;cv.height=112;return cv.getContext('2d',{willReadFrequently:true});},rows=[],catalog=[];
  for(const [id,s]of Object.entries(SPRITES).filter(([id,s])=>s.faceBox)){
   const who=id.split('_')[0],states=['brave','tense','teary','wince'].filter(state=>SPRITES['face_'+who+'_'+state]);
   for(const [anim,frames]of Object.entries(s.anims||{frame:s.frames.map((_,i)=>i)}))for(const frame of frames)for(const state of states)for(const flip of [false,true])for(const kind of kinds){
    const T=who==='hero'?ART_HERO_ANIMS:who==='mage'?ART_MAGE_ANIMS:ART_HEALER_ANIMS,pose=Object.keys(T).find(k=>T[k][0]===id&&T[k][1]===anim);if(kind&&!pose)continue;
    const body=make(),face=make(),composite=make(),off=artFaceOffset(id,anim);drawSprite(id,64,104,{frame,flip},body);
    // 내부 cache key에 anim이 없으므로 원시 미사용 cast 진단이 앞선 heal에 오염되지 않게 한다.
    if(who==='healer')delete _artHealerFaceCache[id+'#'+frame+'#'+state];
    const drawn=who==='healer'?_artHealerFace(face,id,anim,frame,state,64,104,{flip}):drawFace(who,state,64,104,{body:id,anim,flip},face);if(kind)drawStatusFaceR394b(who,kind,64,104,pose,face,{flip});
    composite.drawImage(body.canvas,0,0);composite.drawImage(face.canvas,0,0);
    const B=body.getImageData(0,0,128,112).data,F=face.getImageData(0,0,128,112).data,C=composite.getImageData(0,0,128,112).data;let pixels=0,changed=0,outside=0,x0=128,y0=112,x1=-1,y1=-1;const boundary=[];
    for(let y=0;y<112;y++){let run=0,maxRun=0;for(let x=0;x<128;x++){const i=(y*128+x)*4,hit=F[i+3]>0;if(hit){pixels++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);if(!B[i+3])outside++;if(B[i]!==C[i]||B[i+1]!==C[i+1]||B[i+2]!==C[i+2]||B[i+3]!==C[i+3])changed++;run++;maxRun=Math.max(maxRun,run);}else run=0;}if(maxRun>=8)boundary.push({y,maxOpaqueRun:maxRun});}
    const key=[id,anim,frame,state,flip?'flip':'normal',...(kind?[kind]:[])].join('__');rows.push({key,id,who,anim,pose,frame,state,kind,flip,off,drawn:!!drawn,pixels,changed,outsideBody:outside,bounds:pixels?{x0,y0,x1,y1}:null,wideRows:boundary,body:body.canvas.toDataURL(),face:face.canvas.toDataURL(),composite:composite.canvas.toDataURL()});
   }
   catalog.push({id,who,faceBox:s.faceBox,anims:s.anims,frames:s.frames.length,states});
  }
  return {catalog,rows};})()`);
 for(const row of audit.rows){for(const name of ['body','face','composite']){await writeFile(out+'/'+row.key+'__'+name+'.png',Buffer.from(row[name].split(',')[1],'base64'));delete row[name];}}
 const sha256=createHash('sha256').update(await readFile(input)).digest('hex');
 const result={sha256,browserCanvas:true,scope:'all faceBox keys × anim frame entries × existing owner face states × normal/flip; null cases retained; raw unused aliases distinguished during review',catalog:audit.catalog,combinations:audit.rows.length,painted:audit.rows.filter(r=>r.pixels).length,skipped:audit.rows.filter(r=>!r.pixels).length,rows:audit.rows,runtime:events.filter(e=>e.method==='Runtime.exceptionThrown')};
 await writeFile(out+'/results.json',JSON.stringify(result,null,2));console.log(JSON.stringify({sha256,keys:result.catalog.length,combinations:result.combinations,painted:result.painted,skipped:result.skipped,runtime:result.runtime}));assert.equal(result.runtime.length,0);assert.ok(result.catalog.length>=7);
}finally{ws.close();}
