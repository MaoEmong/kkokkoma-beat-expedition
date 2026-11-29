'use strict';
(()=>{
 const R=RhythmGame,P=R.App.prototype,menu=P.menuId,descriptor=P.menuDescriptor,condition=P.menuCondition,action=P.runMenuAction,pause=P.pause;
 P.menuId=function(){if(this.overlay==='actSelect')return 'actSelect';return menu.call(this)||(!this.overlay&&this.session.mode==='endingMenu'?'ending':null);};
 P.menuCondition=function(name){const flags={...(this.saved?.data||{}),...this.session.state};if(name==='gameCleared')return !!(this.session.state.gameCleared||this.saved?.data?.gameCleared);const match=/^notAct([123])Cleared$/.exec(name);if(match)return !this.menuCondition('gameCleared')&&!flags['act'+match[1]+'Cleared'];return condition.call(this,name);};
 P.menuDescriptor=function(){const kind=this.menuId();if(['ending','actSelect'].includes(kind))return MENUS_ACT4[kind];const spec=descriptor.call(this);if(kind!=='title'||!spec||typeof MENUS_ACT4!=='object'||!this.menuCondition('gameCleared'))return spec;const items=spec.items.filter(x=>x.id!=='actSelect'),add=MENUS_ACT4.titleAddItem;items.splice(items.findIndex(x=>x.id===add.insertAfter)+1,0,add.item);return {...spec,items};};
 P.runMenuAction=function(name){
  if(name==='openActSelect'){this.openMenu('actSelect');return;}
  if(name==='openEndingRecord'){this.overlay=null;this.menuStack=[];this.resetMenu();this.session.enter('ending_record',this.now());return;}
  const replay=/^replayAct([1-4])$/.exec(name);
  if(replay&&this.session.data.acts?.act4){
   this.resetMenu();this.menuStack=[];this.overlay=null;this.audio.cancel();this.audio.continue();
   if(this.saved?.data?.gameCleared&&!this.session.state.endingRecord)for(const key of ['gameCleared','endingRecord'])this.session.state[key]=R.clone(this.saved.data[key]);
   this.session.replayAct(Number(replay[1]),this.now());const saved=this.store.write(this.session.checkpoint(),true);this.notice=saved.ok?null:this.str('save_fail');this.saved=this.store.read();return;
  }
  const result=action.call(this,name);if(name==='goTitle'&&this.session.data.acts?.act4){this.audio.tempo=new R.Tempo(this.data.acts.act1.tempo);this.audio.actId='act1';}return result;
 };
 P.pause=function(){if(R.endingScene(this.session)&&!['roll','shutter'].includes(this.session.scene.part))return;return pause.call(this);};
})();
