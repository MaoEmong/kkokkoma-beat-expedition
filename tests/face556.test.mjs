import{previewTest as test}from'./preview705-harness.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);
vm.runInContext(readFileSync(process.env.GAME_HTML||'game/index.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);
test('556 자세별 표정은 전용 키와 좌표를 함께 고르고 없으면 공유 키·기존 좌표로 돌아간다',()=>{
 const pick=b.RhythmGame.faceLayer;
 assert.equal(typeof pick,'function');
 for(const kind of ['face','status_eyes'])for(const state of kind==='face'?['brave','tense','teary','wince']:['sleep','dizzy'])for(const [body,pose,variant,dy] of [['hero_camp','cough','cough',-57],['hero_move','slip','slip',-54]]){
  const base=kind+'_hero_'+state,id=base+'_'+variant,found=pick(kind,'hero',state,body,pose);
  assert.equal(found.id,id);assert.equal(found.off.dy,dy);assert.equal(found.off.variant,variant);
  const sprite=b.SPRITES[id];delete b.SPRITES[id];
  try{const fallback=pick(kind,'hero',state,body,pose);assert.equal(fallback.id,base);assert.equal(fallback.off.dy,-57);}
  finally{b.SPRITES[id]=sprite;}
 }
 assert.equal(pick('face','hero','brave','hero_armor','helmetFlip').off,null);
 assert.equal(b.RhythmGame.validateSprites(b.SPRITES,b.PALETTE).length,0,'아트 메타는 원본 형식 유지');
});
test('556 실제 상태눈 호출도 변형 키·반전·fallback 좌표를 쓰며 전역 후크를 복원한다',()=>{
 const canvas=b._artFrameCanvas,blit=b._artBlit,off=b.artFaceOffset,ctx={save(){},restore(){},translate(x,y){this.translation=[x,y];},scale(){}};let seen;
 b._artFrameCanvas=(id)=>({id});b._artBlit=(c,cv,id,f,x,y)=>{seen={id,x,y,cv};};
 try{b.drawStatusFaceR394b('hero','sleep',100,200,'slip',ctx);assert.equal(seen.id,'status_eyes_hero_sleep_slip');assert.equal(seen.cv.id,seen.id);assert.equal(seen.y,146);b.drawStatusFaceR394b('hero','sleep',100,200,'slip',ctx,{flip:true});assert.deepEqual(ctx.translation,[109,146]);
  const s=b.SPRITES.status_eyes_hero_sleep_slip;delete b.SPRITES.status_eyes_hero_sleep_slip;
  try{b.drawStatusFaceR394b('hero','sleep',100,200,'slip',ctx);assert.equal(seen.id,'status_eyes_hero_sleep');assert.equal(seen.y,143);}finally{b.SPRITES.status_eyes_hero_sleep_slip=s;}
  assert.equal(b.artFaceOffset,off);
 }finally{b._artFrameCanvas=canvas;b._artBlit=blit;}
});
test('556 힐러 변형을 실제 그릴 때 선택된 표정별 캐시가 공유 캐시를 오염시키지 않는다',()=>{
 const id='face_healer_brave_heal',base='face_healer_brave',ctx={fillRect(){},save(){},restore(){}};
 const frame=b.SPRITES.healer_body.anims.heal[0],shared='healer_body#'+frame+'#brave',variant=shared+'_heal';
 b.SPRITES[id]=b.SPRITES[base];delete b._artHealerFaceCache[shared];delete b._artHealerFaceCache[variant];
 try{assert.equal(b._artHealerFace(ctx,'healer_body','heal',frame,'brave',100,200,{}),true);assert.ok(b._artHealerFaceCache[variant]);assert.equal(b._artHealerFaceCache[shared],undefined);delete b.SPRITES[id];assert.equal(b._artHealerFace(ctx,'healer_body','heal',frame,'brave',100,200,{}),true);assert.ok(b._artHealerFaceCache[shared]);}
 finally{delete b.SPRITES[id];delete b._artHealerFaceCache[variant];delete b._artHealerFaceCache[shared];}
});
test('556 힐러 다음 묶음의 자세별 키도 공유 표정 캐시와 구분한다',()=>{
 const pick=b.RhythmGame.faceLayer;assert.equal(typeof pick,'function');
 for(const [body,anim,variant]of [['healer_body','heal','heal'],['healer_body','hurt','hurt'],['healer_body','walk','walk'],['healer_camp','sit','sit']]){
  const base='face_healer_brave',id=base+'_'+variant;
  assert.equal(pick('face','healer','brave',body,anim).id,base);
  b.SPRITES[id]=b.SPRITES[base];
  try{assert.equal(pick('face','healer','brave',body,anim).id,id);}finally{delete b.SPRITES[id];}
 }
});
test('556 원장 미소는 화해 문구 a4_z_03 이후에만 원래 도트 배율로 그린다',()=>{
 const app=b.gameApp,enemy=b.drawEnemy,sprite=b.drawSprite,calls=[];
 const scene=b.RhythmGame.campaignData().scenes.find(x=>x.id==='interlude_z');
 b.gameApp={session:{scene,line:0}};b.drawEnemy=(ids,stage,pose,beat,opts)=>calls.push({id:ids[0],opts});b.drawSprite=(id,x,y,opts)=>calls.push({id,x,y,opts});
 try{for(let i=0;i<scene.stringIds.length;i++){b.gameApp.session.line=i;calls.length=0;b.drawBoss(1,'idle',{}, {},{});assert.equal(calls[0].id,i>=scene.stringIds.indexOf('a4_z_03')?'boss_lv1_smile':'boss_lv1');assert.notEqual(calls[0].opts?.scale,2);assert.equal(calls[0].x??calls[0].opts?.x,b.ART_LAYOUT.enemy.x+60);}}
 finally{b.gameApp=app;b.drawEnemy=enemy;b.drawSprite=sprite;}
});
