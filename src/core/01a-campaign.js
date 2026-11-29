'use strict';
// 막 데이터는 복사해 조합한다. DATA_ACT1 단독 세션의 기존 경로는 유지한다.
RhythmGame.mergeData=function mergeData(base,extra){const out=RhythmGame.clone(base);for(const [key,value]of Object.entries(extra)){out[key]=value&&typeof value==='object'&&!Array.isArray(value)&&out[key]&&typeof out[key]==='object'&&!Array.isArray(out[key])?mergeData(out[key],value):RhythmGame.clone(value);}return out;};
RhythmGame.campaignData=function(){
 const first=RhythmGame.clone(DATA_ACT1),extras=[typeof DATA_ACT2==='object'?DATA_ACT2:null,typeof DATA_ACT3==='object'?DATA_ACT3:null,typeof DATA_ACT4==='object'?DATA_ACT4:null].filter(Boolean);if(!extras.length)return first;
 const acts=[first,...extras.map(extra=>RhythmGame.mergeData(DATA_ACT1,extra))],root={...first,campaign:true,scenes:[],acts:{}};
 for(let i=0;i<acts.length;i++){
  const act=acts[i],next=acts[i+1];root.acts[act.actId]={tempo:act.tempo,tuning:act.tuning,lanes:act.lanes};
  root.scenes.push(...act.scenes.filter(scene=>!next||scene.id!==act.actId+'_complete').map(scene=>({...scene,actId:act.actId,...(next&&scene.id===act.actId+'_save'?{next:next.actId+'_card'}:{})})));
  for(const key of ['noteKinds','cells','enemies','battles','minigames','rewards','rest'])root[key]={...root[key],...act[key]};
 }
 root.patterns={...first.patterns};for(const [id,rest]of Object.entries(root.rest)){root.rest[id]={...rest,patternId:rest.patternId||id+'_gulp'};if(rest.patternGrid)root.patterns[root.rest[id].patternId]={id:root.rest[id].patternId,bars:1,grid:[rest.patternGrid]};}
 return root;
};
// 동결된 트랙 키마다 소속 막의 tempo를 대조한다. 타이틀은 항상1막이다.
RhythmGame.validateCampaignScores=function(scores,data,options={}){
 const first=data.acts?.act1?.tempo||data.tempo,trackTempos={},missing=[];
 for(const id of Object.keys(scores||{})){
  const match=/^(?:battle|ingame)(\d+)(?:_|$)/.exec(id);if(!match||Number(match[1])<2)continue;
  const actId='act'+Number(match[1]),rules=globalThis.AUDIO?.[actId+'Rules'];
  // 막 데이터가 먼저다. 미통합 후보(3막 이후)는 음원이 선언한 곡만 임시 허용한다.
  const tempo=data.acts?.[actId]?.tempo||(Number(match[1])>=3&&rules?.tracks?.includes(id)?{bpm:rules.bpm}:null);
  if(tempo)trackTempos[id]=tempo;else missing.push(id+':act');
 }
 if(missing.length)return missing;
 return RhythmGame.validateScores(scores,first,{...options,trackTempos:{...trackTempos,...options.trackTempos}});
};
RhythmGame.scenePresentation=function(s){if(s.data.actId==='act3'){const id=s.scene.id,place=['interlude_h','mg_echo'].includes(id)?'deep':['interlude_h2','battle_t6','interlude_i'].includes(id)?'gate':'cave',light=['interlude_i','camp_act3','interlude_i2','act3_save','act3_complete'].includes(id)?'night':'day';return {set:'cave',place,light};}if(s.data.actId!=='act2')return null;const id=s.scene.id,light=['act2_card','interlude_d','mg_spell','interlude_d2','battle_t3'].includes(id)?'day':id==='interlude_e'?'dusk':'night';return {set:'hill',light};};

// 2막 변신 중에는 행동 카드가 숨겨지므로 긴 변신 문구에만 넓은 칸을 쓴다.
// 아트 좌표 객체를 바꾸지 않아 평상시·다른 막의 배치에 영향을 주지 않는다.
RhythmGame.messageBox=function(s,layout){
 if(s.data.actId==='act3'){const mode=s.pauseInfo?.mode??s.mode;return mode==='transform'&&['transform_t5','transform_t6'].includes(s.message)?ART_LAYOUT_ACT3.messageWide:ART_LAYOUT_ACT3.message;}
 if(s.data.actId!=='act2')return layout.message;
 const mode=s.pauseInfo?.mode??s.mode;
 if(mode==='transform'&&['transform_t3','transform_t4'].includes(s.message))return {x:168,y:114,w:260,h:46};
 return globalThis.ART_LAYOUT_ACT2?.message||{x:252,y:114,w:176,h:46};
};
