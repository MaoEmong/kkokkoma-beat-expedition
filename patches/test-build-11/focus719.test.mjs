import{test}from'node:test';import assert from'node:assert/strict';import vm from'node:vm';import{readFileSync}from'node:fs';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/work/test-build-5/rhythm-test.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);const R=b.RhythmGame;
test('719 suspended audio wakes from a real menu key path before the action',async()=>{
 b.HTMLElement=class{};let calls=0,menus=0;const ctx={state:'suspended',async resume(){calls++;this.state='running';}};
 const a=Object.assign(Object.create(R.App.prototype),{started:true,audio:{ctx},session:new R.Session(R.campaignData()),gate:{allowed:()=>true,press:()=>true},menuId:()=> 'title',menuKey:()=>menus++});
 await a.keydown({code:'KeyS',timeStamp:1000,preventDefault(){}});assert.equal(ctx.state,'running');assert.equal(calls,1);assert.equal(menus,1);
});
for(const id of ['title','ending_bow','ending_fin','ending_photo','ending_record','ending_menu'])test('719 focus loss freezes '+id+' until explicit resume',async()=>{
 const s=new R.Session(R.campaignData());if(id==='ending_photo')s.shutter={grade:'perfect'};s.enter(id,10);const mode=s.mode,deadline=s.deadline;let t=10.2;
 b.document={hidden:true,hasFocus:()=>false};const a=Object.assign(Object.create(R.App.prototype),{session:s,started:true,now:()=>t,overlay:null,menuStack:[],audio:{ctx:{state:'running',async resume(){}},cancel(){},continue(){},enqueue(){}},render:{draw(){},captureResumeFrame(){}},gate:new R.InputGate(20)});
 a.pause();assert.equal(s.mode,'paused');s.update(1000);assert.equal(s.scene.id,id);assert.equal(s.mode,'paused');b.document={hidden:false,hasFocus:()=>true};t=1100;await a.resume();assert.equal(s.mode,mode);assert.equal(s.scene.id,id);if(deadline!==null)assert.ok(Math.abs(s.deadline-t-(deadline-10.2))<1e-8);
});
test('719 keyup during delayed audio wake never leaves a menu key stuck',async()=>{
 b.HTMLElement=class{};let finishWake,menus=0;const ctx={state:'suspended',resume(){return new Promise(r=>finishWake=()=>{ctx.state='running';r();});}};
 const a=Object.assign(Object.create(R.App.prototype),{started:true,audio:{ctx},session:new R.Session(R.campaignData()),gate:new R.InputGate(20),menuId:()=> 'title',menuKey:()=>menus++});
 const pending=a.keydown({code:'KeyS',timeStamp:1000,preventDefault(){}});assert.equal(typeof finishWake,'function');a.keyup({code:'KeyS'});finishWake();await pending;assert.equal(a.gate.down.has('KeyS'),false);a.keydown({code:'KeyS',timeStamp:1100,preventDefault(){}});assert.equal(menus,2);
});
test('719 settings opened over a paused battle return to settings without resuming battle',async()=>{
 const s=new R.Session(R.campaignData());s.enter('battle_t1',10);let t=10.2;b.document={hidden:false,hasFocus:()=>true};
 const a=Object.assign(Object.create(R.App.prototype),{session:s,started:true,now:()=>t,overlay:null,menuStack:[],audio:{ctx:{state:'running',async resume(){}},cancel(){},continue(){},enqueue(){}},render:{draw(){},captureResumeFrame(){}},gate:new R.InputGate(20)});
 a.pause();a.openMenu('settings');assert.equal(a.menuId(),'settings');const hp=s.battle.hp;b.document={hidden:true,hasFocus:()=>false};a.pause();assert.equal(a.menuId(),'pause');b.document={hidden:false,hasFocus:()=>true};t=40;await a.resume();assert.equal(a.menuId(),'settings');assert.equal(s.mode,'paused');assert.equal(s.battle.hp,hp);a.closeMenu();assert.equal(a.menuId(),'pause');
});
