// Headless Chrome의 rAF timestamp는 콜백 전달 간격과 다를 수 있다.
// 실제 벽시계 간격과 첫 노트 그리기 지연은 50ms 기준으로 검사하고,
// 콜백 지연 없이 rAF timestamp만 뛴 경우는 별도 진단으로 보존한다.
export function classifyFrames(rafGaps,notes){
 const longFrames=rafGaps.filter(f=>f.wallGapMs>50).map(f=>({...f,ms:f.wallGapMs,rafTimestampMs:f.ms,kind:'실제 rAF 콜백 간격'}));
 for(const n of notes)if(n.frameMs>50)longFrames.push({caseId:n.caseId,id:n.id,ms:n.frameMs,kind:'최초 그리기 포함 프레임'});
 return {longFrames,rafTimestampJumps:rafGaps.filter(f=>f.ms>50&&Number.isFinite(f.wallGapMs)&&f.wallGapMs<=50)};
}
