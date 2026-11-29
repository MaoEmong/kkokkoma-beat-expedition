'use strict';
// 아트 원본은 읽기만 하고 장면 데이터와 DOM 글자 위치를 여기서 연결한다.
RhythmGame.Renderer.prototype.draw=function(){
 const a=this.app,s=a.session,state=s.state,liveTime=a.now(),art=s.artState(liveTime),t=art.time,T=(id,p)=>a.str(id,p);
 const paused=s.mode==='paused'||!!a.overlay||!!s.pauseInfo;const timing=a.audio.timing(a.overlay&&!s.pauseInfo?(a.pausedAt??t):t);timing.paused=paused;if(a.menuId())Object.assign(timing,{beatIndex:0,barIndex:0,beatPhase:0,paused:true});
 for(const node of this.nodes.values())node.dataset.used='0';
 setArtContext(this.ctx);this.ctx.clearRect(0,0,this.size.w,this.size.h);
 const turn=s.turn,role=turn?.role||s.preview?.role;
 let raw=turn?.judge.notes||[],ghost=false;
 if(['preview','enemyDemo'].includes(s.mode)){raw=s.preview.notes;ghost=true;}
 const notes=raw.filter(n=>!n.grade).map(n=>({dBeat:(n.time-t)/s.spb,kind:role==='enemy'?'enemy':'hero',big:n.beat%1===0,ghost}));
 const enemy=s.scene.type==='battle'&&s.battle?{layers:a.data.enemies[s.cfg().enemyId].spriteLayers,stage:s.battle.phase+1,pose:art.enemy.pose,startBeat:art.enemy.startBeat,face:art.enemy.face,hp:s.battle.hp,max:s.battle.maxHp,transformAt:s.cfg().transformAt,smirk:s.lastResult?.role==='enemy'&&s.lastResult.miss===0&&s.lastResult.good===0}:null;
 const hitAge=art.judge?.age??Infinity;
 const pose=art.hero.pose;
 const view={set:'forest',light:'day',hp:state.party.hp,maxHp:state.party.maxHp,face:state.face,heroPose:pose,heroStartBeat:art.hero.startBeat,enemy,notes,combo:state.combo,actionStars:role==='enemy'?2:1,turn:s.scene.type==='battle'?{entries:[{who:'hero',face:state.face},{who:'enemy'}],current:role==='enemy'?1:0}:null};
 if(art.transformProgress!==null)view.transform={t:art.transformProgress};
 if(art.judge)view.judge=art.judge;
 drawBattleScene(view,timing,this.ctx);
 if(s.scene.id==='mg_armor'){const cfg=a.data.minigames.mg_armor;const total=cfg.stages.reduce((n,st)=>n+st.rounds,0);drawMgArmor({worn:Math.min(4,Math.floor(s.activityRound/(total/4))),failed:s.lastResult?.achievement<cfg.stagePassRatio,pose:art.hero.pose,startBeat:art.hero.startBeat,face:state.face},timing,this.ctx);drawLanePanel(timing,notes,this.ctx);drawActionCard(state.face,1,this.ctx);drawHpBar(state.party.hp,state.party.maxHp,timing,this.ctx);}
 if(s.scene.id==='mg_bridge'){const total=a.data.minigames.mg_bridge.stages.reduce((n,st)=>n+st.rounds,0);drawMgBridge({step:s.activityRound,total,moving:art.mode==='input',fall:art.hero.pose==='slip',pose:art.hero.pose,startBeat:art.hero.startBeat,face:state.face},timing,this.ctx);drawLanePanel(timing,notes,this.ctx);drawActionCard(state.face,1,this.ctx);drawHpBar(state.party.hp,state.party.maxHp,timing,this.ctx);}
 if(s.scene.id==='camp_act1'){drawCamp({gulps:Math.round((s.potionHealed||0)/5),drinking:art.mode==='input'&&!s.potionStopped,cough:s.potionStopped,pose:art.hero.pose,startBeat:art.hero.startBeat,face:state.face},timing,this.ctx);drawLanePanel(timing,notes,this.ctx);drawActionCard(state.face,1,this.ctx);drawHpBar(state.party.hp,state.party.maxHp,timing,this.ctx);}
 this.text('maxhp','/ '+state.party.maxHp,306,8,44,6,'#3a2e5c',{textShadow:'none'});
 let heading=T('act1_card'),hint=T('result_wait'),action=T('action_card_hero');
 if(s.scene.type==='minigame'){const cfg=a.data.minigames[s.scene.minigameId];heading=T(cfg.nameStringId);hint=T(cfg.goalStringId);action=T(cfg.nameStringId);const total=cfg.stages.reduce((n,st)=>n+st.rounds,0);this.text('progress',T('status_progress',{n:s.activityRound,total}),288,90,65,7,'#1b1a2b',{textAlign:'right',textShadow:'none'});}
 if(s.scene.type==='tutorial'){heading=T('tutorial_name');hint=T('tut_01');}
 if(s.mode==='input'){if(role==='enemy'){heading=T('turn_defend');hint=T('tut_04');action=T('action_card_defend');}else if(role==='potion'){heading=T('camp_name');hint=T('camp_guide');}else if(s.scene.type==='battle'){heading=T('turn_hero');hint='';}if(t<turn.start)hint=T('prepare_input');}
 if(s.mode==='preview')hint=T('turn_preview');
 if(s.mode==='enemyDemo'){heading=T('turn_listen');hint=T('turn_preview');action=T('action_card_defend');}
 if(s.mode==='transform'){heading=T(a.data.enemies[s.cfg().enemyId].transformStringId);hint='';}
 this.text('heading',heading,111,34,242,9,'#1b1a2b',{textAlign:'center',fontWeight:'800',textShadow:'0 1px #ffffff80'});
 this.text('hint',hint,115,s.scene.type==='minigame'?103:60,232,6.5,'#1b1a2b',{textAlign:'center',textShadow:'0 1px #ffffff60'});
 this.text('action',action,32,175,56,7,'#3a2e5c',{textShadow:'none',fontWeight:'700'});
 this.text('lanehint',T('pointer_label'),8,200,78,5.5,'#5e3b26',{textShadow:'none',textAlign:'center'});
 this.text('control',T('control_hint'),112,207,211,5.5,'#f6f3ea');
 if(enemy){this.text('enemy',T(a.data.enemies[s.cfg().enemyId].nameIds[s.battle.phase]),278,113,76,6,'#3a2e5c',{textShadow:'none',textAlign:'center'});this.text('round',T('status_round',{n:s.battle.round}),266,99,87,6,'#1b1a2b',{textShadow:'none',textAlign:'right'});}
 if(s.message&&t<s.messageUntil&&!s.message.startsWith('judge_'))this.text('message',T(s.message),115,80,240,8,'#1b1a2b',{textAlign:'center',textShadow:'0 1px #ffffff80',fontWeight:'700'});
 if(s.mode==='countIn'&&!s.pauseInfo){const start=s.preview?.start||s.sceneStart;const n=Math.max(1,Math.min(4,Math.floor((liveTime-start)/s.spb)+1));drawCountIn(n,a.audio.timing(liveTime),this.ctx);this.text('countword',T(['count_1','count_2','count_3','count_4'][n-1]),212,117,80,8,'#ffd27a',{textAlign:'center'});}
 if(s.mode==='cutscene'){drawDialogBox(timing,this.ctx);const id=s.scene.stringIds[s.line];const speaker=globalThis.SPEAKERS?.[id];if(speaker)this.text('speaker',T(speaker),108,168,260,6,'#8f2f4a',{textShadow:'none',fontWeight:'700'});this.text('dialog',T(id),108,speaker?181:173,278,8,'#3a2e5c',{textShadow:'none'});this.text('next',T('dialog_next_hint'),290,210,94,5.5,'#6b7a8f',{textShadow:'none',textAlign:'right'});}
 if(s.mode==='actCard'){for(const el of this.nodes.values())el.dataset.used='0';drawStageBg('front','day',timing,this.ctx);const drawn=drawActBanner('act1_card',s.actCardTiming(t).progress,timing,this.ctx);if(!drawn)this.text('actfallback',T('act1_card'),174,62,148,9,'#1b1a2b',{textAlign:'center',textShadow:'none'});}
 if(s.mode==='actEndSave'){for(const el of this.nodes.values())el.dataset.used='0';drawStageBg('front','day',timing,this.ctx);drawSaveMark('stamp',(t-s.sceneStart)/s.tempo.barSeconds,timing,this.ctx);this.text('save',T('save_act_end'),142,76,215,12,'#ffd27a',{textAlign:'center'});this.text('growth',T('growth_maxhp'),142,98,215,8,'#f6f3ea',{textAlign:'center'});}
 if(a.savedUntil>t)drawSaveMark('small',1-(a.savedUntil-t)/s.spb,timing,this.ctx);
 if(s.mode==='title'){for(const el of this.nodes.values())el.dataset.used='0';drawStageBg('front','day',timing,this.ctx);this.rect(112,34,274,144,'#1b1a2be8');this.text('title',T('title_game'),132,48,234,23,'#ffd27a',{fontWeight:'850',textAlign:'center',lineHeight:'1.3'});this.text('note',T('prototype_note'),136,111,231,6,'#b7c2cc',{textAlign:'center'});if(a.started)this.menu(a.menuItems(),145,131,214,timing);else this.text('start',T('title_press_any_key'),124,142,253,8,'#7ff0d8',{textAlign:'center'});}
 if(s.mode==='mvpComplete'){for(const el of this.nodes.values())el.dataset.used='0';this.panel();this.text('complete',T('complete_title'),122,48,255,12,'#ffd27a',{textAlign:'center',fontWeight:'800'});this.text('body',T('complete_body'),122,76,255,8,'#f6f3ea',{textAlign:'center'});this.menu(a.menuItems(),148,105,208,timing);}
 if(s.mode==='defeat'){for(const el of this.nodes.values())el.dataset.used='0';this.panel();this.text('lose',T('battle_lose'),140,57,235,14,'#ef8f4f',{textAlign:'center'});this.menu(a.menuItems(),151,96,200,timing);}
 if(s.mode==='paused'||a.overlay){for(const el of this.nodes.values())el.dataset.used='0';this.panel();if(a.overlay==='settings')this.settings();else if(a.overlay==='records')this.records();else if(a.overlay==='confirmNew'||a.overlay==='loadError'){const id=a.overlay==='confirmNew'?'new_confirm':a.menuDescriptor().titleStringIdByCause[a.loadErrorCause||'fail'];this.text('confirm',T(id),139,61,220,10,'#ffd27a');this.menu(a.menuItems(),143,111,215,timing);}else{this.text('pause',T('pause_title'),140,39,215,13,'#ffd27a',{textAlign:'center'});this.menu(a.menuItems(),145,66,210,timing);this.text('pausehint',T('pause_hint'),137,158,229,6,'#b7c2cc',{textAlign:'center'});}}
 if(!['title','mvpComplete','paused','defeat'].includes(s.mode)&&!a.overlay)this.button('pausebutton',T('button_pause'),320,204,60,()=>a.pause());
 if(a.notice)this.text('notice',a.notice,117,178,261,7,'#ffd27a',{background:'#1b1a2bf5',padding:4*this.scale+'px'});
 let hit=this.nodes.get('hit');if(!hit){hit=document.createElement('button');hit.id='hit-area';hit.addEventListener('pointerdown',e=>{e.preventDefault();a.pointer(e);});this.ui.append(hit);this.nodes.set('hit',hit);}const area=this.inputArea();Object.assign(hit.style,{left:area.x*this.scale+'px',top:area.y*this.scale+'px',width:area.w*this.scale+'px',height:area.h*this.scale+'px'});hit.setAttribute('aria-label',T('pointer_label'));hit.dataset.used='1';
 for(const [id,el]of this.nodes)if(el.dataset.used!=='1'){el.remove();this.nodes.delete(id);}
};
