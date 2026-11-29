// artDecodeRow 제공 및 재빌드 뒤 실행: node game/tests/rle-contract.mjs
// 준비 단계에서는 실행하지 않으며, 디코더가 없으면 성공으로 건너뛰지 않는다.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {validRows,invalidRows} from './rle-cases.mjs';
const box={console,structuredClone};box.globalThis=box;vm.createContext(box);
vm.runInContext(readFileSync(process.env.GAME_HTML||new URL('../index.html',import.meta.url),'utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],box);
assert.equal(typeof box.artDecodeRow,'function','아트 디코더 제공 후 재빌드 필요');
assert.equal(typeof box.artDecodeSprite,'function','아트 스프라이트 디코더 제공 필요');
for(const c of validRows)test('실제 artDecodeRow 복원: '+c.name,()=>assert.equal(box.artDecodeRow(c.row,c.width,c.colors),c.expected));
for(const [i,c]of invalidRows.entries())test('실제 artDecodeRow 오류: '+i,()=>assert.throws(()=>box.artDecodeRow(c.row,c.width,c.colors),{name:'Error'}));
test('56색의 마지막 T·기본 팔레트 길이·인덱스 초과',()=>{assert.equal(box.artDecodeRow('T',1,56),'T');assert.throws(()=>box.artDecodeRow('U',1,56),{name:'Error'});assert.equal(box.artDecodeRow('0',1),'0');});
test('artDecodeSprite와 기술 검사기가 같은 RLE 행을 복원·검사한다',()=>{const id='verification_rle64';box.SPRITES[id]={w:64,h:1,frames:[['.~.~.$']],anchor:{x:0,y:0},layer:'add'};try{const out=box.artDecodeSprite(id);assert.equal(out.w,64);assert.equal(out.h,1);assert.deepEqual(JSON.parse(JSON.stringify(out.frames)),[['.'.repeat(64)]]);assert.equal(box.RhythmGame.validateSprites({[id]:box.SPRITES[id]},box.PALETTE).length,0);box.SPRITES[id].frames=[['.~.~.#']];assert.ok(box.RhythmGame.validateSprites({[id]:box.SPRITES[id]},box.PALETTE).length);}finally{delete box.SPRITES[id];}});
test('전체 에셋 복원 크기와 기존 원문 호환을 확인한다',()=>{for(const [id,s]of Object.entries(box.SPRITES)){const out=box.artDecodeSprite(id);assert.equal(out.w,s.w);assert.equal(out.h,s.h);assert.equal(out.frames.length,s.frames.length);for(const rows of out.frames){assert.equal(rows.length,s.h);assert.ok(rows.every(row=>row.length===s.w));}if(s.frames.every(rows=>rows.every(row=>/^[.0-9a-zA-Z]*$/.test(row))))assert.deepEqual(JSON.parse(JSON.stringify(out.frames)),JSON.parse(JSON.stringify(s.frames)));}});
