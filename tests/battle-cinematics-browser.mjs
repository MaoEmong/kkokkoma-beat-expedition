// 실제 브라우저의 장면·그림 어댑터를 사용한다. 시간과 입력만 검사용으로 제어한다.
export function sampleBattleCinematics(){
 const a=gameApp,r=a.render,original={session:a.session,now:a.audio.now,overlay:a.overlay,enemy:globalThis.drawEnemy},results=[];let time=10,drawn;
 a.audio.now=()=>time;a.overlay=null;
 globalThis.drawEnemy=(...args)=>{drawn={x:args[4].x??ART_LAYOUT.enemy.x,flip:args[4].flip===true,pose:args[2]};return original.enemy(...args);};
 try{for(const id of ['battle_t1','battle_t2']){const s=new RhythmGame.Session(a.data);a.session=s;time=10;s.enter(id,time);const start=time,bar=s.tempo.barSeconds,states=[];
  function step(t){time=t;drawn=null;s.update(t);a.resetMenu();r.draw();states.push({time:t,mode:s.mode,enemy:drawn,card:r.nodes.get('action')?.textContent??null,victoryText:r.ui.textContent.includes(STRINGS.battle_win),phase:s.artState(t).victoryPhase});}
  step(start);step(start+bar);step(start+2*bar);const victoryAt=time;s.battle.hp=0;s.completeBattle(time);step(time);step(victoryAt+bar);step(victoryAt+2*bar);results.push({id,bar,states});
 }return results;}finally{globalThis.drawEnemy=original.enemy;a.audio.now=original.now;a.session=original.session;a.overlay=original.overlay;a.resetMenu();r.draw();}
}
