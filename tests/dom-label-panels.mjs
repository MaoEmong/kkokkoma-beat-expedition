// Chrome에서 Canvas 받침의 실제 화소와 DOM 글자·칸 넘침을 검사한다.
// 게임에 포함하지 않는 외부 검증 도구다. 색과 모서리 모양은 아트 계약을 따른다.
export function inspectDomLabelPanel(node, scale) {
 const r=gameApp.render,style=getComputedStyle(node),rect=node.getBoundingClientRect(),shell=r.shell.getBoundingClientRect(),plate=r.labelSurfaces.get(node.dataset.plateRole);
 if(!plate)throw Error('Canvas 받침 누락: '+node.dataset.plateRole);
 const rgba=value=>{const n=value.match(/[\d.]+/g)?.map(Number)||[];return n.length>=3?[...n.slice(0,3),n[3]??1]:[0,0,0,0];};
 const paper=Array.from(r.ctx.getImageData(plate.x+7,plate.y+6,1,1).data),edge=Array.from(r.ctx.getImageData(plate.x,plate.y+Math.floor(plate.h/2),1,1).data),background=[...paper.slice(0,3),paper[3]/255],foreground=rgba(style.color);
 const luminance=color=>color.slice(0,3).map(v=>{const c=v/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
 const a=luminance(background),b=luminance(foreground),logical={x:(rect.x-shell.x)/scale,y:(rect.y-shell.y)/scale,w:rect.width/scale,h:rect.height/scale},inside=!plate.text||['x','y','w','h'].every(k=>Math.abs(logical[k]-plate.text[k])<.01);
 return {id:node.dataset.plateRole,text:node.textContent,ariaLabel:node.getAttribute('aria-label'),tag:node.tagName,paperPixel:paper,edgePixel:edge,plate,inside,backgroundAlpha:background[3],foreground:style.color,foregroundAlpha:foreground[3],contrast:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),opacity:Number(style.opacity),cursor:style.cursor,rect:logical,overflowWidth:node.scrollWidth>node.clientWidth+1,overflowHeight:node.scrollHeight>node.clientHeight+1};
}

export function collectWorldLabelSamples() {
 const a=gameApp,r=a.render,original={session:a.session,overlay:a.overlay,notice:a.notice,now:a.now},samples=[];
 const ids=['heading','message','enemy','progress','campcount','pausebutton','pausecaption'];
 function collect(context){a.resetMenu();r.draw();for(const id of ids){const node=r.nodes.get(id);if(node&&(node.textContent.trim()||id==='pausebutton'))samples.push({context,nodeId:id,...inspectDomLabelPanel(node,r.scale)});}}
 try {
  a.overlay=null;a.notice=null;a.now=()=>a.session.t;
  for(const scene of a.data.scenes){const s=new RhythmGame.Session(a.data);a.session=s;s.enter(scene.id,10);collect(scene.id+':'+s.mode);
   if(scene.type==='battle'&&globalThis.GAME_RELEASE>=2){for(let phase=0;phase<2;phase++){s.battle.phase=phase;s.battle.transformed=phase>0;s.startFlow(10);collect(scene.id+':flow-preview:'+phase);for(const owner of ['hero','enemy']){const n=s.turn.judge.notes.find(v=>v.members[0].owner===owner);s.update(n.time);collect(scene.id+':flow-'+owner+':'+phase);}}s.tell(s.cfg().enemyId==='t1'?'transform_t1':'transform_t2');collect(scene.id+':message');}
   else if(scene.type==='battle'){s.update(s.deadline);collect(scene.id+':preview');s.startInput('hero',s.cfg().phases[0].heroPatternIds[0],10);collect(scene.id+':hero');for(let phase=0;phase<s.cfg().phases.length;phase++){s.battle.phase=phase;s.beginEnemy(10);collect(scene.id+':demo:'+phase);s.startInput('enemy',s.cfg().phases[phase].enemyPatternIds[0],10);collect(scene.id+':defend:'+phase);}s.tell(s.cfg().enemyId==='t1'?'transform_t1':'transform_t2');collect(scene.id+':message');}
   if(scene.type==='rest'){s.startInput('potion',s.rest.patternId,10);collect(scene.id+':potion');s.potionStopped=true;collect(scene.id+':cough');}
  }
  return samples;
 }finally{a.session=original.session;a.overlay=original.overlay;a.notice=original.notice;a.now=original.now;a.resetMenu();r.draw();}
}
