import{test}from'node:test';import assert from'node:assert/strict';import vm from'node:vm';import{readFileSync}from'node:fs';
const b={console,structuredClone};b.globalThis=b;vm.createContext(b);vm.runInContext(readFileSync(process.env.GAME_HTML||'game/work/test-build-8/rhythm-test.html','utf8').match(/<script id="game-code">([\s\S]*?)<\/script>/)[1],b);const R=b.RhythmGame;
function scene(id,line=0){const s=new R.Session(R.campaignData());s.enter(id,10);s.line=line;return s;}
const plain=x=>JSON.parse(JSON.stringify(x));
test('723 용사 첫 대사는 원래48px brave 초상을 왼쪽에 표시한다',()=>{assert.deepEqual(plain(R.portrait722State(scene('interlude_a'))),{left:{key:'portrait_hero_brave',dim:false},right:null});});
test('723 다음 줄 표정은 체력과 독립된 지정 tense를 쓴다',()=>{const s=scene('interlude_a',1);s.state.face='teary';assert.equal(R.portrait722State(s).left.key,'portrait_hero_tense');});
test('723 상대편 마지막 화자는 오른쪽에 어둡게 남긴다',()=>{assert.deepEqual(plain(R.portrait722State(scene('interlude_e2',1))),{left:{key:'portrait_mage_brave',dim:false},right:{key:'portrait_t4',dim:true}});});
test('723 내레이션은 양쪽 초상을 모두 숨긴다',()=>{assert.deepEqual(plain(R.portrait722State(scene('interlude_z',1))),{left:null,right:null});});
test('723 새 장면은 전 장면의 상대편 초상을 가져오지 않는다',()=>{const s=scene('interlude_e2',1);s.enter('interlude_c',20);s.line=0;assert.deepEqual(plain(R.portrait722State(s)),{left:{key:'portrait_hero_wince',dim:false},right:null});});
test('723 1막 초상 틀은 승인 좌표이며 48·56px 여백만 둔다',()=>{assert.deepEqual(plain(R.portrait722Frames(R.portrait722Dialog(scene('interlude_a')))),{left:{x:92,y:302,w:52,h:52},right:{x:564,y:298,w:60,h:60}});});
test('723 3막 초상 틀은 해당 막의 대화창 기준으로 이동한다',()=>{const s=scene('interlude_g');assert.deepEqual(plain(R.portrait722Frames(R.portrait722Dialog(s))),{left:{x:106,y:302,w:52,h:52},right:{x:564,y:298,w:60,h:60}});});
test('723 엔딩 인사에는 별도 대화 초상을 그리지 않는다',()=>{assert.equal(R.portrait722State(scene('ending_bow')),null);});
