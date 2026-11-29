// 검사 전용: 겹침은 별도 투명 Canvas의 불투명 영역 교집합으로 구한다.
// 가장 가까운 화소 중심의 Chebyshev 거리−1 = 사이에 완전히 빈 논리 화소 수.
// 이 값>=8이면 어느 방향으로도8px보다 가까운 두 불투명 영역이 없다.
export function installMasks412(){
 const a=gameApp,r=a.render,draw=r.draw,sprite=drawSprite,masks=new Map();let drawing=false;
 const actorId=id=>/^hero_|^face_hero|^prop_hero_helmet/.test(id)?'hero':/^mage_|^face_mage/.test(id)?'mage':/^healer_|^face_healer/.test(id)?'healer':/^(t[1-6])_lv/.exec(id)?.[1]||(/^boss_lv|^smirk_boss/.test(id)?'boss':null);
 const make=()=>{const c=document.createElement('canvas');c.width=640;c.height=360;return c.getContext('2d',{willReadFrequently:true});};
 window.drawSprite=function(id,x,y,opts,c){const result=sprite(id,x,y,opts,c);if(!drawing||a.session.scene.type!=='cutscene'||!c)return result;const who=actorId(id),prop=/^prop_/.test(id)&&id!=='prop_hero_helmet',key=who?'actor:'+who:prop?'prop:'+id:null;if(key){let dest=masks.get(key);if(!dest){dest=make();masks.set(key,dest);}dest.save();dest.setTransform(c.getTransform());sprite(id,x,y,opts,dest);dest.restore();}return result;};
 r.draw=function(...args){for(const c of masks.values())c.clearRect(0,0,640,360);drawing=true;try{return draw.apply(this,args);}finally{drawing=false;}};
 window.spacing412Snapshot=function(){const W=640,H=360,N=W*H,all=[];
  for(const[key,c]of masks){const rgba=c.getImageData(0,0,W,H).data,points=[];let x0=W,x1=-1,y0=H,y1=-1;for(let i=0;i<N;i++)if(rgba[i*4+3]){points.push(i);const x=i%W,y=(i/W)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}if(points.length)all.push({key,points,bounds:{x0,x1,y0,y1},ctx:c});}
  const actors=all.filter(p=>p.key.startsWith('actor:')),props=all.filter(p=>p.key.startsWith('prop:')),pairs=[];
  for(const p of props){const d=new Uint16Array(N);d.fill(1024);for(const i of p.points)d[i]=0;
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(x)d[i]=Math.min(d[i],d[i-1]+1);if(y){d[i]=Math.min(d[i],d[i-W]+1);if(x)d[i]=Math.min(d[i],d[i-W-1]+1);if(x+1<W)d[i]=Math.min(d[i],d[i-W+1]+1);}}
   for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;if(x+1<W)d[i]=Math.min(d[i],d[i+1]+1);if(y+1<H){d[i]=Math.min(d[i],d[i+W]+1);if(x)d[i]=Math.min(d[i],d[i+W-1]+1);if(x+1<W)d[i]=Math.min(d[i],d[i+W+1]+1);}}
   for(const q of actors){let min=1024,intersection=0;for(const i of q.points){if(d[i]===0)intersection++;min=Math.min(min,d[i]);}pairs.push({prop:p.key.slice(5),actor:q.key.slice(6),intersection,clearance:intersection?-1:min-1,propBounds:p.bounds,actorBounds:q.bounds,exception:a.session.scene.id==='interlude_g'&&p.key==='prop:prop_leaf_flying'&&((a.session.line===3&&['actor:hero','actor:mage'].includes(q.key))||(a.session.line===4&&q.key==='actor:hero'))?'힐러 합류 나뭇잎: 법사 앞을 지나 용사 코에 붙고 떨어지는 비행(대본4·5줄)':null});}
  }
  return {scene:a.session.scene.id,line:a.session.line,scale:r.scale,pairs,objects:all.map(p=>({key:p.key,bounds:p.bounds,pixels:p.points.length}))};
 };
 window.spacing412MaskImage=function(){const c=document.createElement('canvas');c.width=640;c.height=360;const ctx=c.getContext('2d');for(const[key,m]of masks){ctx.save();ctx.drawImage(m.canvas,0,0);ctx.globalCompositeOperation='source-atop';ctx.fillStyle=key.startsWith('actor:')?'#ff3030':'#30cfff';ctx.fillRect(0,0,640,360);ctx.restore();}return c.toDataURL();};
}
