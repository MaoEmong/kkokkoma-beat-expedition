import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
const html=await readFile(process.env.GAME_HTML||'game/work/gate-a-final.html','utf8'),b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(html.match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);
const L=b.ART_LAYOUT,rows=[],errors=[],faces=[],decoded={};
function bounds(id,frame,x,y){const lines=(decoded[id]??=b.artDecodeSprite(id).frames)[frame];let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;for(let yy=0;yy<lines.length;yy++)for(let xx=0;xx<lines[yy].length;xx++)if(lines[yy][xx]!=='.'){left=Math.min(left,x+xx);top=Math.min(top,y+yy);right=Math.max(right,x+xx+1);bottom=Math.max(bottom,y+yy+1);}return {left,top,right,bottom};}
const overlap=(a,c)=>a.left<c.x+c.w&&a.right>c.x&&a.top<c.y+c.h&&a.bottom>c.y;
for(const id of ['hero_body','hero_move','hero_camp','hero_armor','t1_lv1','t1_lv2','t2_lv1','t2_lv2']){
 const s=b.SPRITES[id],enemy=id.startsWith('t'),anchor=enemy?L.enemy:L.hero,box=enemy?L.enemyBox.teacher.box:L.party.hero.box;
 for(let frame=0;frame<s.frames.length;frame++){
  const extent=bounds(id,frame,anchor.x-s.anchor.x,anchor.y-s.anchor.y),ui={lane:L.lane,dialog:L.dialog,hpParty:L.hpParty,hpEnemy:L.hpEnemy,actionCard:L.actionCard,enemyName:L.enemyName};
  const collisions=Object.entries(ui).filter(([,rect])=>overlap(extent,rect)).map(([name])=>name);
  // 계약의 y286은 마지막 불투명 발 화소 행이다. 반열린 화소 사각형 bottom은287이다.
  const row={id,frame,extent,box,footRow:extent.bottom-1,collisions};rows.push(row);
  if(extent.left<box.x||extent.right>box.x+box.w||extent.top<box.y||extent.bottom-1>L.floorY||collisions.length)errors.push(row);
 }
}
const calls=[],original=b._artBlit;b._artBlit=(ctx,canvas,id,frame,x,y)=>calls.push({id,frame,x,y});
try{
 const ctx={save(){},restore(){}};
 for(const [pose,[bodyId,anim]]of Object.entries(b.ART_HERO_ANIMS))for(const face of ['brave','tense','teary','wince']){
  const sprite=b.SPRITES[bodyId],off=b.artFaceOffset(bodyId,anim);
  for(let i=0;i<sprite.anims[anim].length;i++){
   const age=['idle','walk','potion'].includes(anim)?i:i/2;calls.length=0;b.drawHero(L.hero.x,L.hero.y,pose,face,{beatIndex:Math.floor(age),beatPhase:age%1},ctx,{startBeat:0});
   const body=calls.find(v=>v.id===bodyId),faceCall=calls.find(v=>v.id.startsWith('face_'));
   assert.ok(body,pose);if(off===null)assert.equal(faceCall,undefined,pose);else{
    assert.ok(faceCall,pose);assert.equal(faceCall.x,L.hero.x+off.dx);assert.equal(faceCall.y,L.hero.y+off.dy);
    const f=b.SPRITES[faceCall.id];assert.ok(f.w<=off.w&&f.h<=off.h,faceCall.id);const extent=bounds(faceCall.id,0,faceCall.x,faceCall.y);
    assert.ok(extent.left>=body.x&&extent.right<=body.x+sprite.w&&extent.top>=body.y&&extent.bottom<=body.y+sprite.h,pose);
   }
   faces.push({pose,anim,frame:body.frame,face,drawn:!!faceCall});
  }
 }
}finally{b._artBlit=original;}
const out=path.resolve(process.env.GAME_VERIFY_DIR||'game/verification/gate-a-final');await mkdir(out,{recursive:true});
const probe=path.join(out,'frame-bounds.json');try{await copyFile(probe,path.join(out,'frame-bounds-half-open-probe.json'));}catch(e){if(e.code!=='ENOENT')throw e;}
const report={scope:'기준 anchor의 모든 불투명 화소·실제 drawHero 얼굴 합성. 발 기준 y286은 포함되는 마지막 화소 행이며 반열린 사각형 bottom287과 구분한다. 이동/변신 중간·이펙트의 의도된 겹침은 이 검사 밖이다.',frames:rows.length,faceCases:faces.length,errors,rows,faces};await writeFile(path.join(out,'frame-geometry.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({frames:rows.length,faceCases:faces.length,errors:errors.length,footRows:[...new Set(rows.map(r=>r.footRow))]}));assert.equal(errors.length,0);
