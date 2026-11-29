// 옛 previewThenInput/자동 튜토리얼 계약 전용 사본. 새 흐름 검사는 change14와 실시간 경로에서 한다.
export function legacyActivityData(data){const copy=structuredClone(data);for(const mini of Object.values(copy.minigames||{}))mini.flow='previewThenInput';for(const scene of copy.scenes||[])if(scene.type==='tutorial'&&scene.flow)delete scene.flow.captionMode;return copy;}
export function enterNotes(s){for(let k=0;k<10&&s.mode==='caption';k++)s.input(s.caption.readyAt);if(s.mode==='lessonCountIn')s.update(s.deadline+.001);if(s.mode==='preview')s.update(s.deadline+.001);}
