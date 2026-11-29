'use strict';
// 그리기와 채점은 같은 절대 hitAt를 쓰되, 입력 활성 여부는 Session이 결정한다.
RhythmGame.NoteTravel=class NoteTravel {
 constructor(config={}){this.minTravelMs=Math.max(1000,Number.isFinite(config?.minTravelMs)?config.minTravelMs:1000);this.travelMs=Math.max(this.minTravelMs,Number.isFinite(config?.travelMs)?config.travelMs:1600);this.seconds=this.travelMs/1000;this.serial=0;}
 startAfter(t,spb){return Math.ceil((t+this.seconds-1e-9)/spb)*spb;}
 stamp(notes,start,spb,publishedAt,prefix){const batch=++this.serial;return notes.map(n=>{const hitAt=start+n.beat*spb;const {firstRenderedAt,firstRenderedByLane,...base}=n;return {...base,id:prefix+':'+batch+':'+n.id,time:hitAt,hitAt,enterAt:hitAt-this.seconds,decidedAt:publishedAt,publishedAt};});}
 y(note,t,top,judgeY){return top+(judgeY-top)*(t-note.enterAt)/this.seconds;}
};
RhythmGame.laneOwners=function(session){return session.data?.lanes?.order?.filter(owner=>owner==='enemy'||owner==='hero'||session.state?.partyMembers?.includes(owner));};
RhythmGame.noteLaneLayout=function(session,layout){
 if(!session.data?.lanes||typeof globalThis.artLaneLayout!=='function')return layout;
 const multi=artLaneLayout(RhythmGame.laneOwners(session));return multi?{...layout,y:multi.inner.y+multi.headH-6,judgeY:multi.judgeY,pxPerBeat:multi.pxPerBeat}:layout;
};
RhythmGame.RendererNoteLayout=function(session,t,layout){
 layout=RhythmGame.noteLaneLayout(session,layout);
 if(session.pauseInfo||session.mode==='paused')return [];
 const ghost=['preview','enemyDemo','countIn'].includes(session.mode),batches=ghost&&session.preview?[{notes:session.preview.notes,role:session.preview.role,ghost:true},...(session.nextInput?[{...session.nextInput,ghost:false}]:[])]:session.mode==='input'&&session.turn?[{notes:session.turn.judge.notes,role:session.turn.role,ghost:false}]:[];
 const top=layout.y+6,judgeY=layout.judgeY+1,out=[];
 for(const batch of batches)for(const n of batch.notes){if(n.grade||t<n.enterAt-1e-9||t>n.time+.3)continue;const y=session.noteTravel.y(n,t,top,judgeY);if(y>layout.y+layout.h+8)continue;
  const members=n.members?.length?n.members:[{owner:batch.role==='enemy'?'enemy':'hero'}];
  for(const member of members){const lane=member.owner;n.firstRenderedByLane??={};if(n.firstRenderedByLane[lane]===undefined){n.firstRenderedAt??=t;n.firstRenderedByLane[lane]=t;session.emit('noteRendered',{id:n.id,role:batch.role,lane,ghost:batch.ghost,decidedAt:n.decidedAt,publishedAt:n.publishedAt,enterAt:n.enterAt,firstRenderedAt:t,hitAt:n.time,y,top,travelMs:session.noteTravel.travelMs});}
   out.push({id:n.id,hitAt:n.time,enterAt:n.enterAt,lane,dBeat:(judgeY-y)/layout.pxPerBeat,kind:batch.role==='enemy'?'enemy':'hero',owner:lane,...(member.action?{action:member.action}:{}),big:n.beat%1===0,ghost:batch.ghost});}

 }
 return out;
};
