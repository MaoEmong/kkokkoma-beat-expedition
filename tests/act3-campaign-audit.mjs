import{readFileSync,writeFileSync,mkdirSync}from'node:fs';import vm from'node:vm';import assert from'node:assert/strict';import{createHash}from'node:crypto';
const input=process.env.GAME_HTML||'game/work/task363/candidate-v3.html',out=process.env.GAME_VERIFY_DIR||'game/verification/task363/campaign-lead',html=readFileSync(input),b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(html.toString().match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);
const R=b.RhythmGame,rows=[],prepared=[],scenes=new Set(),dt=1/120,s=new R.Session(R.campaignData(),{event(name,n){if(name==='noteRendered')rows.push({...n,scene:s.scene.id});if(name==='notesPrepared')prepared.push(...n.notes);}});s.start(0,false);let t=0;
for(let frame=0;frame<240000&&s.mode!=='mvpComplete';frame++){
 t+=dt;s.update(t);scenes.add(s.scene.id);if(s.mode==='cutscene'&&t-s.lineStartedAt>.21)s.advance(t);if(s.mode==='caption'&&t>=s.caption.readyAt+.02)s.input(t);R.RendererNoteLayout(s,t,b.ART_LAYOUT.lane);
 if(s.mode==='input')for(const n of [...s.turn.judge.notes])if(!n.grade&&Math.abs(n.time-t)<dt/2)s.input(t);
}
assert.equal(s.scene.id,'act3_complete');assert.equal(s.state.party.maxHp,130);assert.equal(s.state.record.battles.length,6);assert.equal(s.state.record.minigames.length,6);assert.equal(s.mode,'mvpComplete');assert.ok(rows.length>500);
const errors=rows.filter(n=>n.top!==37||n.firstRenderedAt-n.enterAt>dt+1e-8||n.enterAt<n.publishedAt-1e-8||n.hitAt-n.firstRenderedAt<1.6-dt-1e-8||n.y>n.top+224/1.6*dt+1e-7);
const groups=new Map();for(const n of rows){const key=n.scene+':'+n.id+':'+n.hitAt;(groups.get(key)||groups.set(key,[]).get(key)).push(n);}
const alignment=[...groups.values()].filter(g=>Math.max(...g.map(n=>n.y))-Math.min(...g.map(n=>n.y))>1);
for(const n of prepared){assert.ok(n.enterAt>=n.publishedAt-1e-8);assert.ok(Math.abs(n.time-n.enterAt-1.6)<1e-8);}
const result={build:{bytes:html.length,sha256:createHash('sha256').update(html).digest('hex')},sampleHz:120,scenes:[...scenes],simulationSeconds:t,recordSeconds:s.state.record.actElapsedSeconds,notes:rows.length,prepared:prepared.length,minLeadMs:Math.min(...rows.map(n=>(n.hitAt-n.firstRenderedAt)*1000)),errors,alignment,rows};mkdirSync(out,{recursive:true});writeFileSync(out+'/results.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({...result,rows:undefined,errors:errors.length,alignment:alignment.length}));assert.equal(errors.length+alignment.length,0);
