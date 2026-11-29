// TASK728 — 화면의 열 순서만 변경. note owner/판정/소리/데이터 원순서는 보존.
(()=>{
 const R=RhythmGame,owners=R.laneOwners;
 R.laneOwners=function(session){const available=owners(session);return available&&['healer','mage','hero','enemy'].filter(who=>available.includes(who));};
 STRINGS.tut_mage_01='보라 마름모는 왼쪽 줄로 와요. 선에 닿으면 눌러요!';
 STRINGS.tut_healer_01='초록 잎사귀는 왼쪽 줄로 와요. 싸울 때 맞히면 체력이 차요!';
})();
