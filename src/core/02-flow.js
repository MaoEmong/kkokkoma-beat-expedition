'use strict';
// 셀 격자의 같은 step만 합동 이벤트로 묶는다. 판정 창이나 키 중복창과 무관하다.
RhythmGame.cellEvents=function(cell,kinds,start,spb){
 const grids=Array.isArray(cell.grid)?cell.grid:[cell.grid],groups=new Map(),total=cell.bars*8;
 if(!Number.isInteger(cell.bars)||cell.bars<1)throw Error('cell:bars');
 const add=(step,member)=>{if(!Number.isInteger(step)||step<0||step>=total||!['hero','mage','healer','enemy'].includes(member.owner)||!['attack','magic','heal','defend'].includes(member.action))throw Error('cell:member');let event=groups.get(step);if(!event){event={id:String(step),step,beat:step/2,time:start+step/2*spb,members:[]};groups.set(step,event);}if(event.members.some(m=>m.owner===member.owner&&m.action===member.action))throw Error('cell:duplicate');event.members.push({...member});};
 if(cell.lanes){
  if(cell.grid!==undefined||cell.jointNotes?.length||!Object.keys(cell.lanes).length)throw Error('cell:mixed');
  for(const owner of Object.keys(cell.lanes))if(!['hero','mage','healer','enemy'].includes(owner))throw Error('cell:lane');
  for(const owner of ['hero','mage','healer','enemy'])if(Object.hasOwn(cell.lanes,owner)){const grid=cell.lanes[owner],entry=Object.entries(kinds).find(([,v])=>v&&typeof v==='object'&&v.owner===owner);if(typeof grid!=='string'||grid.length!==total||/[^01]/.test(grid)||!entry)throw Error('cell:lane-grid');for(let step=0;step<grid.length;step++)if(grid[step]==='1')add(step,{owner,lane:owner,action:entry[1].action,kind:entry[0]});}
 }else{
  if(grids.length!==cell.bars||grids.some(row=>typeof row!=='string'||row.length!==8))throw Error('cell:grid');
  grids.forEach((grid,bar)=>[...grid].forEach((char,i)=>{if(char==='0')return;const kind=kinds[char];if(!kind||typeof kind!=='object')throw Error('cell:kind');add(bar*8+i,{owner:kind.owner,action:kind.action,kind:char});}));
 }
 for(const n of cell.jointNotes||[])add(n.step,{owner:n.owner,action:n.action,kind:n.kind});
 return [...groups.values()].sort((a,b)=>a.step-b.step);
};
RhythmGame.BattleFlow=class BattleFlow {
 constructor(data,config,phase,seen,publishedAt){this.data=data;this.config=config;this.phase=phase;this.tempo=new RhythmGame.Tempo(data.tempo);this.travel=new RhythmGame.NoteTravel(data.tuning.notes);this.publishedAt=publishedAt;this.start=this.travel.startAfter(publishedAt,this.tempo.spb);this.end=this.start;this.cycle=0;this.seen=new Set(seen);this.segments=[];this.events=[];this.closedKeys=new Set();this.appendCycle(publishedAt);}
 // 처음 보는 셀은 예시가 끝난 뒤 전체 이동 시간을 준다. 이미 본 셀은 바로 이어진다.
 appendCycle(publishedAt=this.publishedAt){const cycle=this.cycle++,phase=this.config.phases[this.phase];let seqIndex=0;phase.phrases.forEach((cells,phrase)=>{for(const cellId of cells){this.seqIndex=seqIndex++;const cell=this.data.cells[cellId];if(!cell)throw Error('flow:cell '+cellId);const demo=cycle===0&&!this.seen.has(cellId);let preview=null;if(demo){preview=this.addCell(cellId,true,cycle,phrase,publishedAt);const ready=this.travel.startAfter(this.end,this.tempo.spb);this.segments.push({cellId,ghost:false,preparing:true,cycle,phraseKey:this.phase+':'+cycle+':'+phrase,start:this.end,end:ready});this.end=ready;}this.addCell(cellId,false,cycle,phrase,publishedAt,preview);this.seen.add(cellId);}});}
 addCell(cellId,ghost,cycle,phrase,publishedAt,preview=null){const cell=this.data.cells[cellId],start=this.end,end=start+cell.bars*this.tempo.barSeconds,key=this.phase+':'+cycle+':'+phrase;
  const raw=RhythmGame.cellEvents(cell,this.data.noteKinds,start,this.tempo.spb),notes=this.travel.stamp(raw,start,this.tempo.spb,publishedAt,'flow:'+this.phase+':'+cycle+':'+this.segments.length).map(n=>({...n,ghost,cellId,phraseKey:key,repeated:cycle>0,...(preview?{previewId:preview.find(g=>g.step===n.step)?.id}:{})}));
  for(const n of notes){n.cellKey=key+':'+this.seqIndex;n.seqIndex=this.seqIndex;const special=this.config.statusNotes?.find(x=>x.phase===this.phase&&x.seqIndex===this.seqIndex&&x.step===n.step);if(special)n.members=n.members.map(m=>m.owner==='enemy'?{...m,status:special.status}:m);}
  this.segments.push({cellId,ghost,cycle,phraseKey:key,start,end});this.events.push(...notes);this.end=end;return notes;
 }
 segmentAt(t){return this.segments.find(s=>t>=s.start-1e-9&&t<s.end-1e-9)||null;}
};
