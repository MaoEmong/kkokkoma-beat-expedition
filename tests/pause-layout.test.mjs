import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {checkPauseButton} from './large-layout-contract.mjs';
const b={PALETTE:Array(62).fill('#000000'),SPRITES:{}};vm.createContext(b);vm.runInContext(readFileSync(new URL('../src/art/draw.js',import.meta.url),'utf8'),b);
test('이전 일시정지 위치의 구름 보호 영역 침범을 탐지한다',()=>{assert.ok(checkPauseButton(b.ART_LAYOUT,{x:480,y:30,w:64,h:28}).includes('pauseButton:overlap:clouds'));});
test('아트 조율 후보84,80은 해·구름·달·UI·인물 보호 영역 밖이다',()=>{assert.deepEqual(checkPauseButton(b.ART_LAYOUT,{x:84,y:80,w:64,h:28}),[]);});
test('일시정지 버튼의 화면 이탈·HP·원장님 이름칸 침범도 탐지한다',()=>{for(const [box,id]of [[{x:588,y:156,w:64,h:28},'pauseButton:outside'],[{x:84,y:8,w:64,h:28},'pauseButton:overlap:hpParty'],[{x:480,y:84,w:64,h:28},'pauseButton:overlap:bossName']])assert.ok(checkPauseButton(b.ART_LAYOUT,box).includes(id));assert.ok(checkPauseButton({...b.ART_LAYOUT,pauseButton:undefined}).includes('pauseButton:missing'));});
