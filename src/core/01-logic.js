'use strict';
var RhythmGame = (()=>{
 const EPS=1e-9, clone=x=>structuredClone(x);
 class Tempo {
  constructor(config=globalThis.DATA_ACT1?.tempo){if(!config||!Number.isFinite(config.bpm)||config.bpm<=0)throw Error('tempo');this.bpm=config.bpm;this.beatsPerBar=config.beatsPerBar||4;this.spb=60/this.bpm;this.barSeconds=this.spb*this.beatsPerBar;}
  beatAt(t){return t/this.spb;}
  nextBar(t){return Math.ceil(t/this.barSeconds)*this.barSeconds;}
 }
 function logicalSize(layout=globalThis.ART_LAYOUT){const value=layout?.logical||{w:globalThis.ART_W,h:globalThis.ART_H};if(!Number.isInteger(value.w)||!Number.isInteger(value.h)||value.w<1||value.h<1)throw Error('logical size');return value;}
 function fitViewport(layout,width,height){const size=logicalSize(layout),scale=Math.max(1,Math.min(3,Math.floor(Math.min(width/size.w,height/size.h))));const w=size.w*scale,h=size.h*scale;return {scale,width:w,height:h,left:Math.max(0,(width-w)/2),top:Math.max(0,(height-h)/2),overflow:w>width||h>height};}
 function logicalPoint(x,y,rect,layout){const size=logicalSize(layout);return {x:(x-rect.left)*size.w/rect.width,y:(y-rect.top)*size.h/rect.height};}
 function validateScores(scores,config,options={}){const defaultTempo=config instanceof Tempo?config:new Tempo(config),errors=[];for(const [id,score]of Object.entries(scores||{})){const selected=options.trackTempos?.[id],tempo=selected?(selected instanceof Tempo?selected:new Tempo({...config,...selected})):defaultTempo;if(score.bpm!==tempo.bpm)errors.push(id+':bpm');if(!Number.isInteger(score.bars)||score.bars<1||!Array.isArray(score.events)){errors.push(id+':score');continue;}const end=score.bars*tempo.beatsPerBar;for(const e of score.events)if(!Number.isFinite(e.beat)||e.beat<0||e.beat>=end)errors.push(id+':beat');if(options.requireKick){const kicks=score.events.filter(e=>e.synth==='inst_kick');for(let beat=0;beat<end;beat++)if(kicks.filter(e=>Math.abs(e.beat-beat)<1e-9).length!==1)errors.push(id+':kick:'+beat);if(kicks.length!==end)errors.push(id+':kick-count');}}return errors;}
 function validateSceneAssets(manifest,sprites,scenes,enemies={}){
  const errors=[];if(!manifest||!Array.isArray(manifest.common)||!manifest.scenes||typeof manifest.scenes!=='object'||Array.isArray(manifest.scenes))return ['ART_SCENES:shape'];
  const known=new Set(scenes.map(s=>s.id));for(const id of known)if(!Array.isArray(manifest.scenes[id]))errors.push(id+':scene-assets');
  const check=(label,ids)=>{if(!Array.isArray(ids)){errors.push(label+':list');return;}for(const id of ids)if(typeof id!=='string'||!Object.hasOwn(sprites,id))errors.push(label+':missing:'+id);};
  check('common',manifest.common);
  for(const [sceneId,ids]of Object.entries(manifest.scenes)){if(!known.has(sceneId))errors.push(sceneId+':unknown-scene');check(sceneId,ids);}
  if(manifest.prefetch!==undefined){if(!manifest.prefetch||typeof manifest.prefetch!=='object'||Array.isArray(manifest.prefetch))errors.push('prefetch:shape');else for(const [sceneId,ids]of Object.entries(manifest.prefetch)){if(!known.has(sceneId))errors.push('prefetch:'+sceneId+':unknown-scene');check('prefetch:'+sceneId,ids);}}
  for(const [enemyId,enemy]of Object.entries(enemies)){if(Array.isArray(enemy?.spriteLayers)&&enemy.spriteLayers.length===0)errors.push('enemy:'+enemyId+':empty');check('enemy:'+enemyId,enemy?.spriteLayers);}
  return errors;
 }
 class SceneCache {
  constructor(manifest,provider){this.manifest=manifest;this.provider=provider;this.active=new Set();this.rgbaBytes=0;}
  prepare(sceneId){const scene=this.manifest.scenes[sceneId];if(!Array.isArray(scene))throw Error('missing ART_SCENES: '+sceneId);const prefetch=this.manifest.prefetch?.[sceneId]||[];if(!Array.isArray(prefetch))throw Error('prefetch list: '+sceneId);const wanted=new Set([...(this.manifest.common||[]),...scene,...prefetch]),created=[],attempted=[];let createdFrames=0;try{for(const id of wanted)if(!this.active.has(id)){attempted.push(id);createdFrames+=this.provider.prepare(id)||0;created.push(id);}}catch(error){this.provider.release(attempted);throw error;}const released=[...this.active].filter(id=>!wanted.has(id));if(released.length)this.provider.release(released);this.active=wanted;this.rgbaBytes=[...wanted].reduce((n,id)=>n+this.provider.bytes(id),0);return {sceneId,prefetchIds:[...prefetch],createdIds:created,releasedIds:released,createdFrames,rgbaBytes:this.rgbaBytes};}
 }
 class Judge {
  constructor(notes,opts={}){this.notes=notes.map((n,i)=>({...n,id:n.id??String(i),grade:null}));this.perfect=(opts.perfectMs??70)/1000;this.good=(opts.goodMs??150)/1000;this.offset=(opts.offsetMs??0)/1000;}
  hit(raw){const t=raw-this.offset;const eligible=this.notes.filter(n=>!n.grade&&Math.abs(t-n.time)<=this.good+EPS);eligible.sort((a,b)=>{const d=Math.abs(a.time-t)-Math.abs(b.time-t);return Math.abs(d)>EPS?d:a.time-b.time||String(a.id).localeCompare(String(b.id));});const n=eligible[0];if(!n)return {grade:'stray',raw};n.grade=Math.abs(t-n.time)<=this.perfect+EPS?'perfect':'good';n.errorMs=(t-n.time)*1000;return {...n,raw};}
  expire(raw){const missed=[];for(const n of this.notes)if(!n.grade&&raw>n.time+this.good+this.offset+EPS){n.grade='miss';missed.push({...n});}return missed;}
 }
 class InputGate {
  constructor(ms=20){this.ms=ms;this.down=new Set();this.last=-Infinity;}
  allowed(e){return !e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.isComposing&&/^(Key[A-Z]|Digit\d|Numpad\d|Space|Enter|Escape|Arrow(Left|Right|Up|Down)|Comma|Period|Slash|Semicolon|Quote|BracketLeft|BracketRight|Minus|Equal|Backquote|Backslash)$/.test(e.code||'');}
  press(e,t){if(e.repeat||!this.allowed(e)||this.down.has(e.code))return false;this.down.add(e.code);if((t-this.last)*1000<this.ms-EPS)return false;this.last=t;return true;}
  pointer(t){if((t-this.last)*1000<this.ms-EPS)return false;this.last=t;return true;}
  release(code){this.down.delete(code);}
  clear(){this.down.clear();this.last=-Infinity;}
 }
 function damageEnemy(b,damage,at=.5){const hp=Math.max(0,b.hp-damage),threshold=Array.isArray(at)?at[b.phase||0]:b.transformed?undefined:at;if(Number.isFinite(threshold)&&hp<=b.maxHp*threshold){b.hp=b.maxHp*threshold;b.phase=(b.phase||0)+1;b.transformed=true;return 'transform';}b.hp=hp;return hp<=0?'defeated':'hit';}
 function applyOnce(s,id,fn){if(s.appliedIds.includes(id))return false;fn();s.appliedIds.push(id);return true;}
 class SaveStore {
  constructor(storage){this.storage=storage;this.key='rhythm-journey.checkpoint.v1';this.protected=false;}
  valid(s){return s&&typeof s.sceneId==='string'&&(!globalThis.DATA_ACT1||[...DATA_ACT1.scenes,...(typeof DATA_ACT2==='object'?DATA_ACT2.scenes:[]),...(typeof DATA_ACT3==='object'?DATA_ACT3.scenes:[]),...(typeof DATA_ACT4==='object'?DATA_ACT4.scenes:[])].some(v=>v.id===s.sceneId||s.sceneId==='ending_credits'&&v.id==='ending_credits_roll'))&&s.party&&Number.isFinite(s.party.hp)&&Number.isFinite(s.party.maxHp)&&s.party.maxHp>0&&s.party.hp>=0&&s.party.hp<=s.party.maxHp&&Array.isArray(s.appliedIds)&&s.settings&&[.3,.65,1].includes(s.settings.masterVolume)&&Number.isFinite(s.settings.latencyOffsetMs)&&Math.abs(s.settings.latencyOffsetMs)<=250&&s.record&&Number.isFinite(s.record.actElapsedSeconds)&&Array.isArray(s.record.battles)&&s.record.judgeCounts&&['perfect','good','miss'].every(k=>Number.isFinite(s.record.judgeCounts[k])&&s.record.judgeCounts[k]>=0)&&Array.isArray(s.record.errorsMs)&&s.pendingRewards&&typeof s.pendingRewards==='object'&&Object.values(s.pendingRewards).every(v=>Number.isFinite(v)&&v>=0);}
  read(){try{const raw=this.storage.getItem(this.key);if(!raw)return {ok:true,data:null};let s;try{s=JSON.parse(raw);}catch{this.protected=true;return {ok:false,error:'corrupt'};}if(s.version!==1){this.protected=true;return {ok:false,error:'version'};}if(!this.valid(s)){this.protected=true;return {ok:false,error:'corrupt'};}return {ok:true,data:s};}catch{return {ok:false,error:'unavailable'};}}
  write(s,explicit=false){if(explicit)this.protected=false;if(this.protected)return {ok:false,error:'protected'};try{this.storage.setItem(this.key,JSON.stringify({...s,version:1}));return {ok:true};}catch{return {ok:false,error:'unavailable'};}}
 }
 const forbidden=['연극','공연','학예회','배우','연기','역할','대본','대사','분장','리허설','커튼콜','관객','객석','선생님','원장님','유치원','백스테이지','무대','막이 오르','막이 내리','막간','조명','소품','세트','앙코르','출연'];
 function scanStrings(strings,policy=globalThis.STRING_POLICY||{}){const result=[];const words=policy.forbidden||forbidden;const allow=policy.allowed||['배우기'];for(const [id,v]of Object.entries(strings)){if(typeof v!=='string')continue;const s=v.normalize('NFC');const spans=[];for(const a of allow){let pos=0;while((pos=s.indexOf(a,pos))>=0){spans.push([pos,pos+a.length]);pos+=a.length;}}for(const word of words){let pos=0;while((pos=s.indexOf(word,pos))>=0){if(!spans.some(([a,b])=>pos>=a&&pos+word.length<=b))result.push({id,word});pos+=word.length;}}if(/(?:^|\s)[가-힣A-Za-z]+\s+역(?:\s|[.,!]|$)/u.test(s))result.push({id,word:'역'});}return result;}
 function formatString(strings,id,args={}){return (strings[id]||'').replace(/\{([^}]+)\}/g,(_,k)=>args[k]??'');}
 function templateSamples(data,strings){const ids=[...Object.values(data.enemies).flatMap(e=>e.nameIds),...Object.values(data.minigames).map(m=>m.nameStringId),'player_name'];return ['',...ids.map(id=>strings[id]).filter(Boolean)].flatMap(name=>[0,1,100].map(n=>({name,n,ms:n-100,seconds:'38.4',time:'00:00',retries:n,hp:n,max:110,p:n,g:n,m:n,total:16,before:100,after:110})));}
 function auditStrings(strings,bindings=[],policy=globalThis.STRING_POLICY||{}){const result=scanStrings(strings,policy);for(const [id,text]of Object.entries(strings)){if(typeof text!=='string'||!text.includes('{'))continue;for(const args of bindings)result.push(...scanStrings({[id]:formatString(strings,id,args)},policy));}return result;}
 function validateSprites(sprites,palette){const errors=new Set(),keys='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';if(!Array.isArray(palette)||!palette.length||palette.length>62)return ['palette'];for(const [id,s]of Object.entries(sprites)){if(Object.hasOwn(s,'faceBoxByFrame'))errors.add(id);if(!Number.isInteger(s.w)||s.w<1||!Number.isInteger(s.h)||s.h<1||!Array.isArray(s.frames)||!s.frames.length){errors.add(id);continue;}if(s.anchor&&(!Number.isInteger(s.anchor.x)||!Number.isInteger(s.anchor.y)||s.anchor.x<0||s.anchor.x>=s.w||s.anchor.y<0||s.anchor.y>=s.h))errors.add(id);if(s.faceBox){const f=s.faceBox,a=s.anchor;
    const inside=(dx,dy)=>{const x=(a?.x??NaN)+dx,y=(a?.y??NaN)+dy;return [dx,dy,f.w,f.h,x,y].every(Number.isInteger)&&f.w>0&&f.h>0&&x>=0&&y>=0&&x+f.w<=s.w&&y+f.h<=s.h;};
    if(!inside(f.dx,f.dy)||Object.keys(f).some(key=>!['w','h','dx','dy','poses'].includes(key)))errors.add(id);
    if(f.poses!==undefined){if(!f.poses||typeof f.poses!=='object'||Array.isArray(f.poses))errors.add(id);else for(const [name,pose]of Object.entries(f.poses)){
      const anim=s.anims?.[name];if(!Array.isArray(anim)){errors.add(id);continue;}if(pose===null)continue;
      if(!pose||typeof pose!=='object'||Array.isArray(pose)||Object.keys(pose).some(key=>!['dx','dy'].includes(key))||!inside(pose.dx,pose.dy)){errors.add(id);continue;}
    }}
   }if(s.anims)for(const frames of Object.values(s.anims))if(!Array.isArray(frames)||!frames.length||frames.some(i=>!Number.isInteger(i)||i<0||i>=s.frames.length))errors.add(id);for(const rows of s.frames){if(!Array.isArray(rows)||rows.length!==s.h){errors.add(id);continue;}for(const row of rows){try{const decoded=globalThis.artDecodeRow(row,s.w,palette.length);if(palette.length>=56&&/^(bg_|hero_|adult_|t[0-9]+_|face_)/.test(id)&&[...decoded].some(ch=>ch!=='.'&&keys.indexOf(ch)>=palette.length-3))throw Error('reserved-ui-color');}catch{errors.add(id);}}}}return [...errors];}

 function patternNotes(pattern,start,spb){const grids=Array.isArray(pattern.grid)?pattern.grid:[pattern.grid];return grids.flatMap((g,b)=>[...g].flatMap((v,i)=>v==='1'?[{id:`${b}:${i}`,time:start+(b*4+i/2)*spb,beat:b*4+i/2}]:[]));}
 function faceState(previous,ratio,face){if(previous==='teary'&&ratio<face.tenseMinRatio+face.recoverMargin)return 'teary';if(previous==='tense'&&ratio<face.braveMinRatio+face.recoverMargin&&ratio>=face.tenseMinRatio)return 'tense';return ratio>=face.braveMinRatio?'brave':ratio>=face.tenseMinRatio?'tense':'teary';}
 return {SceneCache,Tempo,logicalSize,fitViewport,logicalPoint,validateScores,validateSceneAssets,Judge,InputGate,damageEnemy,applyOnce,SaveStore,scanStrings,formatString,templateSamples,auditStrings,validateSprites,patternNotes,faceState,clone};
})();
