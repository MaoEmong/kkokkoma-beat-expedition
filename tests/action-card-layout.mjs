// 실제640 렌더러로 제1막 장면·입력 문맥을 돌려 표시되는 행동 카드 문구를 수집한다.
// 새 문구가 실제 화면에 연결되면 고정 목록을 고치지 않아도 측정 대상에 들어간다.
export function collectActionCardSamples(){
 const a=gameApp,r=a.render,original={session:a.session,overlay:a.overlay,notice:a.notice,drawCard:globalThis.drawActionCard};
 const samples=new Map(),contexts=[];let negativeControl,draws=0;
 globalThis.drawActionCard=(...args)=>{draws++;return original.drawCard(...args);};
 function collect(context,expectedId=null){a.resetMenu();draws=0;r.draw();const node=r.nodes.get('action'),expected=expectedId?STRINGS[expectedId]:null,text=node?.textContent??null;if(text!==expected||draws!==(expectedId?1:0))throw Error('카드 문맥 불일치: '+JSON.stringify({context,expectedId,expected,text,draws}));if(node&&node.dataset.actionId!==expectedId)throw Error('카드 ID 불일치: '+context);contexts.push({context,expectedId,text,draws,hidden:!node});if(!node)return;if(!negativeControl)negativeControl=measureTextInNode(node,{text:'검 휘두르기',box:ART_LAYOUT.actionCard.nameText,scale:r.scale,allowedLines:1});if(!samples.has(expectedId))samples.set(expectedId,{ids:[expectedId],...measureTextInNode(node,{text,box:ART_LAYOUT.actionCard.nameText,scale:r.scale,allowedLines:1})});}
 const card=name=>'action_card_'+name;
 try{
  a.overlay=null;a.notice=null;
  for(const scene of a.data.scenes){
   const s=new RhythmGame.Session(a.data);a.session=s;s.enter(scene.id,10);const initial=scene.type==='battle'?null:scene.type==='tutorial'?card('tutorial'):scene.type==='minigame'?card(scene.id==='mg_armor'?'armor':'bridge'):scene.type==='rest'?card('potion'):null;collect(scene.id+':'+s.mode,initial);
   if(scene.type==='battle'){
    s.update(s.deadline);collect(scene.id+':firstPreview',card('preview'));
    s.startInput('hero',s.cfg().phases[0].heroPatternIds[0],10);collect(scene.id+':heroInput',card('hero'));
    for(let phase=0;phase<s.cfg().phases.length;phase++){
     s.battle.phase=phase;s.beginEnemy(10);collect(scene.id+':enemyDemo:'+phase,card('listen'));
     s.startInput('enemy',s.cfg().phases[phase].enemyPatternIds[0],10);collect(scene.id+':enemyInput:'+phase,card('defend'));
    }
    s.mode='result';s.turn=null;s.lastResult={role:'enemy'};s.resultStartedAt=10;collect(scene.id+':result');s.battle.hp=0;s.completeBattle(10);collect(scene.id+':victory');s.mode='transform';s.deadline=25;collect(scene.id+':transform');s.mode='defeat';collect(scene.id+':defeat');
   }else if(scene.type==='minigame'||scene.type==='tutorial'){
    s.startInput(scene.type==='tutorial'?'tutorial':'minigame',s.preview.id,10);collect(scene.id+':input',initial);s.mode='result';s.turn=null;s.lastResult={role:scene.type==='tutorial'?'tutorial':'minigame'};collect(scene.id+':result');
   }else if(scene.type==='rest'){
    s.startInput('potion',s.rest.patternId,10);collect(scene.id+':potionInput',card('potion'));s.potionStopped=true;collect(scene.id+':cough',card('potion'));s.mode='result';s.turn=null;s.lastResult={role:'potion'};collect(scene.id+':coughResult',card('potion'));s.potionStopped=false;collect(scene.id+':successResult');
   }
  }
  const s=new RhythmGame.Session(a.data);a.session=s;s.enter('battle_t1',10);s.startInput('hero',s.cfg().phases[0].heroPatternIds[0],10);for(const overlay of ['settings','records','confirmNew']){a.overlay=overlay;collect('menu:'+overlay);}a.overlay=null;s.pause(10.1);collect('menu:pause');
  return {sceneIds:a.data.scenes.map(scene=>scene.id),contexts,samples:[...samples.values()],negativeControl};
 }finally{globalThis.drawActionCard=original.drawCard;a.session=original.session;a.overlay=original.overlay;a.notice=original.notice;a.resetMenu();r.draw();}
}
