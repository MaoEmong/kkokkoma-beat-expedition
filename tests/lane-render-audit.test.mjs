import{test}from'node:test';import assert from'node:assert/strict';import{auditLaneRenders}from'./lane-render-audit.mjs';
function sample(){return [{scene:'battle_t3',style:'normal',notes:[{id:'chord',time:2,enterAt:.4,members:[{owner:'hero'},{owner:'mage'}]}],draws:['hero','mage'].map(owner=>({id:'chord',owner,time:.416,y:39,top:37,judgeY:260,frameSeconds:.017}))}];}
test('실제 그리기 감사는 한 프레임 오차와 동일 높이의 묶음을 허용한다',()=>assert.deepEqual(auditLaneRenders(sample()),[]));
test('실제 그리기 감사는 중간 출현과 부족한 리드를 구분한다',()=>{const rows=sample();rows[0].draws.forEach(d=>{d.time=.8;d.y=93;});const kinds=auditLaneRenders(rows).map(x=>x.kind);assert.ok(kinds.includes('lead'));assert.ok(kinds.includes('entry'));});
test('실제 그리기 감사는 그리지 않은 레인을 놓치지 않는다',()=>{const rows=sample();rows[0].draws.pop();assert.equal(auditLaneRenders(rows)[0].kind,'missing');});
test('실제 그리기 감사는 동시 레인의 높이 차이 1px 초과를 거부한다',()=>{const rows=sample();rows[0].draws[1].y+=2;assert.ok(auditLaneRenders(rows).some(x=>x.kind==='alignment'));});
