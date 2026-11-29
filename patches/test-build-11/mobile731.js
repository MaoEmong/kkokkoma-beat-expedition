// TASK731: private preview only; approved design-730 input/layout.
(()=>{
 const R=RhythmGame,A=R.App.prototype,S=R.Session.prototype,P=R.Renderer.prototype;
 STRINGS.shutter_guide__touch='숫자가 끝나고 「지금!」에 화면을 탭해요.';STRINGS.shutter_guide__mouse='숫자가 끝나고 「지금!」에 화면을 클릭해요.';
 const touch=()=>!!globalThis.matchMedia?.('(pointer: coarse)').matches;
 const initial=()=>touch()&&!globalThis.matchMedia?.('(any-pointer: fine)').matches?'touch':'key';
 const valid=v=>Number.isFinite(v)&&Math.abs(v)<=250;
 for(const data of [globalThis.DATA_ACT1,globalThis.DATA_ACT2,globalThis.DATA_ACT3,globalThis.DATA_ACT4])if(data?.saveState?.fields&&!data.saveState.fields.includes('settings.latencyOffsetTouchMs'))data.saveState.fields.push('settings.latencyOffsetTouchMs');
 const fresh=S.fresh,checkpoint=S.checkpoint,read=R.SaveStore.prototype.read,validSave=R.SaveStore.prototype.valid;
 S.fresh=function(){const v=fresh.call(this);v.settings.latencyOffsetTouchMs=0;return v;};
 S.checkpoint=function(...args){const v=checkpoint.apply(this,args);v.settings.latencyOffsetTouchMs=this.state.settings.latencyOffsetTouchMs??0;return v;};
 R.SaveStore.prototype.valid=function(s){return !!validSave.call(this,s)&&(s.settings.latencyOffsetTouchMs===undefined||valid(s.settings.latencyOffsetTouchMs));};
 R.SaveStore.prototype.read=function(){const v=read.call(this);if(v.ok&&v.data)v.data.settings.latencyOffsetTouchMs??=0;return v;};
 S.inputOffset731=function(){return this.inputDevice731==='touch'?(this.state.settings.latencyOffsetTouchMs??0):this.state.settings.latencyOffsetMs;};
 const load=A.loadSettings,offset=A.offset,value=A.menuValue,change=A.changeMenuValue,key=A.keydown,str=A.str,press=A.press;
 A.loadSettings=function(){load.call(this);const st=this.session.state.settings;st.latencyOffsetTouchMs??=0;try{const v=JSON.parse(this.store.storage.getItem('rhythm-journey.settings.v1')||'null');if(valid(v?.latencyOffsetTouchMs))st.latencyOffsetTouchMs=v.latencyOffsetTouchMs;}catch{}};
 A.setInputDevice731=function(device){
  const s=this.session,before=s.inputOffset731();this.inputDevice=device;s.inputDevice731=device;
  const after=s.inputOffset731(),delta=(after-before)/1000;
  for(const j of new Set([s.turn?.judge,s.shutter?.judge].filter(Boolean)))j.offset=after/1000;
  if(delta&&s.turn&&Number.isFinite(s.turn.end))s.turn.end+=delta;
  if(delta&&s.activityFlow)for(const r of s.activityFlow.rounds||[])if(!r.closed)r.closeAt+=delta;
  if(delta&&Number.isFinite(s.shutter?.closeAt720))s.shutter.closeAt720+=delta;
 };
 A.offset=function(delta){if(this.inputDevice!=='touch')return offset.call(this,delta);const st=this.session.state.settings;st.latencyOffsetTouchMs=Math.max(-250,Math.min(250,(st.latencyOffsetTouchMs??0)+delta));this.persistSettings();this.setInputDevice731('touch');};
 A.menuValue=function(it){return it.key==='latency'&&this.inputDevice==='touch'?this.str(it.value.unitStringId,{ms:this.session.state.settings.latencyOffsetTouchMs??0}):value.call(this,it);};
 A.changeMenuValue=function(it,delta,rhythm=true){if(it.key!=='latency'||this.inputDevice!=='touch')return change.call(this,it,delta,rhythm);const before=this.session.state.settings.latencyOffsetTouchMs??0;this.offset(delta*it.value.step);this.menuCue('move',before===this.session.state.settings.latencyOffsetTouchMs,rhythm);};
 A.str=function(id,args){const device=this.inputDevice??initial(),variant=id+'__'+device;return str.call(this,device!=='key'&&typeof STRINGS[variant]==='string'?variant:id,args);};
 A.keydown=function(e){if(this.gate.allowed(e))this.setInputDevice731('key');return key.call(this,e);};
 A.pointerAudioTime731=function(e){
  const perf=globalThis.performance?.now?.()??0;let stamp=e?.timeStamp;if(!Number.isFinite(stamp))return null;
  if(stamp>1e12)stamp-=globalThis.performance?.timeOrigin??0;
  const age=perf-stamp;if(age<-.5||age>250)return null;
  return this.audio.now()-Math.max(0,age)/1000;
 };
 A.pointerLineReady731=function(t){const s=this.session,needs=s.mode==='cutscene'||s.mode==='actCard'||(s.scene.type==='ending'&&['bow','photo','record'].includes(s.scene.part));if(!needs)return true;const id=[s.scene.id,s.line,s.mode].join(':');if(this.pointerLine731?.id!==id)this.pointerLine731={id,at:t};return t-this.pointerLine731.at>=.25-1e-9;};
 A.pressPointer731=function(t){const own=Object.getOwnPropertyDescriptor(this,'now');this.now=()=>t;try{return press.call(this);}finally{if(own)Object.defineProperty(this,'now',own);else delete this.now;}};
 A.pointer=function(e){
  if(!e||e.button!==undefined&&e.button!==0||this.render.rotate731?.visible)return;
  const button=e.target?.closest?.('button,input,select,textarea,[data-scroll-record="1"],[contenteditable="true"]');if(button&&button.id!=='hit-area')return;
  const point=this.render.point(e);if(point.x<0||point.y<0||point.x>640||point.y>360)return;
  this.setInputDevice731(e.pointerType==='mouse'?'mouse':'touch');e.preventDefault?.();
  if(!this.started){this.activate();return;}
  // A suspended clock is not projected through the sleep interval. Resume only
  // opens the audio/menu; it never judges a stale background gesture.
  if(this.audio.ctx?.state!=='running'){this.wakeAudio719();return;}
  if(this.menuId())return;
  const t=this.pointerAudioTime731(e);if(t===null||!this.pointerLineReady731(t)||!this.gate.pointer((e.timeStamp>1e12?e.timeStamp-(globalThis.performance?.timeOrigin??0):e.timeStamp)/1000))return;
  this.pressPointer731(t);
  if(this.session.scene.part==='roll'){
   const token='pointer:'+e.pointerId;(this.creditFastKeys??=new Set()).add(token);this.session.setCreditsFast(true,this.now());this.render.shell.setPointerCapture?.(e.pointerId);
  }
 };
 A.releasePointer731=function(e){this.creditFastKeys?.delete('pointer:'+e.pointerId);if(this.session.scene.part==='roll')this.session.setCreditsFast(!!this.creditFastKeys?.size,this.now());};
 R.fitTouchViewport731=function(w,h,dpr=1){const raw=Math.min(w/640,h/360),snap=Math.floor(raw*dpr)/dpr,scale=snap>=raw*.92?snap:raw;return{scale,width:640*scale,height:360*scale,left:(w-640*scale)/2,top:(h-360*scale)/2,overflow:false};};
 const resize=P.resize,layoutText=P.layoutText,layoutButton=P.layoutButton,draw=P.draw,menuLayout=P.menuLayout,setting=P.settingValueLayout,settings=P.settings,panel=P.panel,column=P.layoutCreditColumn;
 P.resize=function(){
  if(!touch())return resize.call(this);
  this.size=R.logicalSize();const vv=globalThis.visualViewport,w=vv?.width??innerWidth,h=vv?.height??innerHeight;
  let inset={left:0,right:0,top:0,bottom:0};if(globalThis.document){const probe=document.getElementById('safe731');if(probe){const st=getComputedStyle(probe);for(const k of Object.keys(inset))inset[k]=parseFloat(st['padding'+k[0].toUpperCase()+k.slice(1)])||0;}}
  this.viewport=R.fitTouchViewport731(w-inset.left-inset.right,h-inset.top-inset.bottom,globalThis.devicePixelRatio||1);this.scale=this.viewport.scale;
  Object.assign(this.shell.style,{width:this.viewport.width+'px',height:this.viewport.height+'px',marginLeft:(inset.left+this.viewport.left+(vv?.offsetLeft||0))+'px',marginTop:(inset.top+this.viewport.top+(vv?.offsetTop||0))+'px'});
  if(this.canvas.width!==640||this.canvas.height!==360){this.canvas.width=640;this.canvas.height=360;this.ctx.imageSmoothingEnabled=false;}
  this.portrait731=h-inset.top-inset.bottom>w-inset.left-inset.right;
 };
 P.layoutCreditColumn=function(s,box,t){return column.call(this,s,['mouse','touch'].includes(this.app?.inputDevice)?{...box,h:Math.min(box.h,304-box.y)}:box,t);};
 P.menuLayout=function(){
  const m=menuLayout.call(this);if(!touch())return m;const kind=this.app.menuId(),count=this.app.menuItems().length,copy={...m};
  if(kind==='title')return{...copy,panel:{x:196,y:196,w:248,h:116},items:Array.from({length:count},(_,i)=>({x:220,y:204+48*i,w:200,h:44}))};
  if(kind==='pause')return{...copy,panel:{x:160,y:40,w:320,h:240},title:{x:176,y:52,w:288,h:24},items:Array.from({length:count},(_,i)=>({x:184,y:80+48*i,w:272,h:44}))};
  if(kind==='settings')return{...copy,panel:{...copy.panel,h:328-copy.panel.y},title:{x:136,y:42,w:368,h:28},hint:{x:136,y:274,w:368,h:52},items:Array.from({length:count},(_,i)=>({x:136,y:78+50*i,w:368,h:44}))};
  if(kind==='record')return{...copy,items:[{x:220,y:268,w:200,h:44}]};
  const top=count>=5?64:Math.max(90,180-count*24);return{...copy,panel:{x:112,y:Math.max(20,top-48),w:416,h:Math.min(320,count*48+70)},title:{x:136,y:Math.max(26,top-38),w:368,h:28},items:Array.from({length:count},(_,i)=>({x:m.items?.[0]?.x??184,y:top+48*i,w:m.items?.[0]?.w??272,h:44}))};
 };
 P.panel=function(){if(!touch())return panel.call(this);const kind=this.app.menuId(),key=ART_LAYOUT.menus[kind]?.panel?kind:'settings',target=ART_LAYOUT.menus[key],before=target.panel;target.panel=this.menuLayout().panel;try{return panel.call(this);}finally{target.panel=before;}};
 P.settingValueLayout=function(it,row){if(!touch())return setting.call(this,it,row);const y=row.h===44?row.y:78+50*this.app.cursor();return{minus:{x:336,y,w:44,h:44,px:18},value:{x:384,y:y+6,w:72,h:32,px:14},plus:{x:460,y,w:44,h:44,px:18}};};
 P.layoutText=function(id,value,box,size,extra){
  const a=this.app;if(id==='endinghint'&&a.session.scene.part==='roll'&&a.inputDevice!=='key')value=a.str('credit_skip_hint').split('·')[0].trim();if(id==='shutter720hint'){box={x:100,y:24,w:440,h:20};size=14;}if(touch()&&['hpParty','growthhp'].includes(id))box={...box,x:box.x-8,w:box.w+8};if(touch()&&id==='settings')box=this.menuLayout().title;if(touch()&&id==='explain')box={x:136,y:274,w:368,h:52};if(touch()&&id==='note')box={...box,y:318};
  if(id==='shutterguide'&&a.inputDevice!=='key')value=a.str('shutter_guide');
  if(['shutter720hint','endinghint'].includes(id)&&a.session.scene.part==='shutter'&&a.inputDevice!=='key')value=a.str(a.session.shutter?.phase==='guide'?'shutter_start':'shutter_guide');
  const out=layoutText.call(this,id,value,box,size,extra);if(id==='endinghint'&&a.session.scene.part==='roll'&&a.inputDevice!=='key'){const n=this.nodes.get(id);Object.assign(n.style,{left:40*this.scale+'px',top:330*this.scale+'px',width:300*this.scale+'px',height:24*this.scale+'px'});}if(touch()){const n=this.nodes.get(id);if(n){if(['hpParty','growthhp'].includes(id))n.style.whiteSpace='nowrap';n.style.fontSize=Math.max(11,parseFloat(n.style.fontSize)||11)+'px';n.style.overflow='visible';}}return out;
 };
 P.layoutButton=function(id,label,box,fn,...args){
  const a=this.app;if(id==='pausebutton'&&touch())box={...box};
  const result=layoutButton.call(this,id,label,box,fn,...args),n=this.nodes.get(id);if(!n)return result;
  if(!n.bound731){n.bound731=true;n.addEventListener('click',e=>{if(a.menuId()!=='settings'||!id.startsWith('menu')||a.inputDevice==='key')return;const index=Number(id.slice(4)),it=a.menuItems()[index];if(it?.type!=='value'||it.key==='latency')return;const p=this.point(e),layout=this.menuLayout(),v=this.settingValueLayout(it,layout.items[index]).value;if(p.x>=v.x&&p.x<=v.x+v.w&&p.y>=v.y&&p.y<=v.y+v.h){e.stopImmediatePropagation();a.choose(index,false);a.pointerValue(1);}},true);n.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.button===0||e.pointerType!=='mouse')a.setInputDevice731(e.pointerType==='mouse'?'mouse':'touch');});n.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&n.dataset.menuChoice&&n.getAttribute('aria-disabled')!=='true'){const state=a.ensureMenu();if(state)state.index=Number(id.replace('menu',''));}});}
  if(touch()&&id==='pausebutton'){const hit={x:['act3','act4'].includes(a.session.data.actId)?94:80,y:68,w:154,h:44};n.textContent='';Object.assign(n.style,{left:hit.x*this.scale+'px',top:hit.y*this.scale+'px',width:hit.w*this.scale+'px',height:hit.h*this.scale+'px',zIndex:'8'});}
  return result;
 };
 P.settings=function(){
  const out=settings.call(this),a=this.app,it=a.menuItems()[a.cursor()];
  if(a.inputDevice!=='key'&&it?.type==='value')for(const [id,dir]of [['minus',-1],['plus',1]]){const n=this.nodes.get(id);if(!n)continue;n.textContent=dir<0?'◀':'▶';if(!touch())Object.assign(n.style,{width:44*this.scale+'px',height:44*this.scale+'px',top:(parseFloat(n.style.top)-14*this.scale)+'px',left:(id==='minus'?300:460)*this.scale+'px'});
   if(!n.repeat731){n.repeat731=true;let timer,repeat,count=0;const clear=()=>{clearTimeout(timer);clearInterval(repeat);};n.addEventListener('pointerdown',e=>{if(a.menuItems()[a.cursor()]?.key!=='latency')return;count=0;timer=setTimeout(()=>{repeat=setInterval(()=>{a.pointerValue(dir);count++;},100);},400);n.setPointerCapture?.(e.pointerId);});for(const name of ['pointerup','pointercancel','lostpointercapture'])n.addEventListener(name,clear);globalThis.addEventListener?.('blur',clear);n.addEventListener('click',e=>{if(count){e.stopImmediatePropagation();count=0;}},true);}
  }
  if(a.inputDevice==='touch'&&it?.key==='latency')this.layoutText('explain',a.str('settings_latency_touch_hint')+' '+a.str('audio_bluetooth_hint'),{x:136,y:274,w:368,h:52},11);
  return out;
 };
 P.init731=function(){
  if(this.bound731)return;this.bound731=true;const a=this.app;a.setInputDevice731(initial());this.resize();setTimeout(()=>this.resize(),0);setTimeout(()=>this.resize(),150);
  this.shell.addEventListener('pointerdown',e=>a.pointer(e));for(const name of ['pointerup','pointercancel','lostpointercapture','pointerleave'])this.shell.addEventListener(name,e=>a.releasePointer731(e));
  this.shell.addEventListener('contextmenu',e=>e.preventDefault());
  this.shell.addEventListener('touchend',()=>{if(a.started&&a.audio.ctx?.state==='suspended')a.audio.ctx.resume().catch(()=>{});},{passive:true});
  const recalc=()=>this.resize();globalThis.addEventListener?.('load',recalc,{once:true});globalThis.visualViewport?.addEventListener('resize',recalc);globalThis.addEventListener?.('orientationchange',()=>{this.resize();setTimeout(recalc,150);});document.addEventListener('fullscreenchange',recalc);
 };
 P.draw=function(){
  this.init731();const a=this.app,s=a.session;a.pointerLineReady731(a.now());
  const rotate=touch()&&this.portrait731;
  if(rotate&&!this.rotate731?.visible&&a.started&&!a.menuId())a.pauseForFocus719();
  const extraIds=['creditSkip731','fullscreen731'],extras=extraIds.map(id=>[id,this.nodes.get(id)]);for(const [id]of extras)this.nodes.delete(id);const result=draw.call(this);for(const [id,n]of extras)if(n)this.nodes.set(id,n);for(const [id,n]of extras)if(n)n.dataset.used='0';const hit=this.nodes.get('hit');if(hit){hit.style.pointerEvents='none';hit.style.width='0';}
  if(a.inputDevice!=='key'&&s.scene.part==='roll'&&!a.menuId()&&a.now()-(s.sceneStart??0)>=(s.scene.skipHintAfterMs??3000)/1000){drawLabelPlate(472,316,160,36,'tag',this.ctx);this.layoutButton('creditSkip731',a.str('credit_skip_button'),{x:468,y:312,w:168,h:44},()=>s.skipCredits(a.now()));Object.assign(this.nodes.get('creditSkip731').style,{display:'flex',alignItems:'center',justifyContent:'center',padding:'0',textAlign:'center'});}
  if(touch()&&document.fullscreenEnabled&&['title','pause'].includes(a.menuId()))this.layoutButton('fullscreen731','⛶',{x:590,y:6,w:44,h:44},()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{});});
  if(a.iosHint731>(globalThis.performance?.now?.()||0)&&!a.menuId()&&s.scene.type==='cutscene')this.layoutText('iosHint731',a.str('ios_silent_hint'),{x:110,y:4,w:440,h:22},11,{textAlign:'center'});if(rotate||this.rotate731){if(!this.rotate731){const n=document.createElement('div');n.id='rotate731';n.innerHTML='<canvas width="48" height="48"></canvas><div class="phone731">↻ ▯</div><strong></strong><p></p><small></small>';n.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();});document.body.append(n);this.rotate731=n;drawSprite('portrait_hero_brave',SPRITES.portrait_hero_brave.anchor?.x||0,SPRITES.portrait_hero_brave.anchor?.y||0,{frame:0},n.firstElementChild.getContext('2d'));}const n=this.rotate731;n.visible=rotate;n.style.display=rotate?'flex':'none';n.querySelector('strong').textContent=a.str('rotate_title');n.querySelector('p').textContent=a.str('rotate_body');n.querySelector('small').textContent=a.started&&s.mode==='paused'?a.str('rotate_paused'):'';}
  for(const [id,n]of extras)if(n&&n.dataset.used!=='1'){n.remove();this.nodes.delete(id);}for(const [id,n]of this.nodes)if(n.tagName==='BUTTON'&&id!=='hit'&&n.dataset.used==='1')n.style.zIndex='8';
  return result;
 };
 const activate=A.activate;
 A.activate=function(){try{if(globalThis.navigator?.audioSession)navigator.audioSession.type='playback';}catch{}const promise=activate.call(this);const ctx=this.audio.ctx;if(ctx){try{const buffer=ctx.createBuffer(1,1,ctx.sampleRate),source=ctx.createBufferSource();source.buffer=buffer;source.connect(this.audio.master);source.start();}catch{}}
  if(/iPhone|iPad|iPod/.test(globalThis.navigator?.userAgent||''))this.iosHint731=(globalThis.performance?.now?.()||0)+4000;return promise;
 };
 R.mobile731=true;
})();
