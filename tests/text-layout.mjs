// 실제 Chrome 안에서 실행하는 검사 전용 함수다. 게임 HTML에는 넣지 않는다.
export const LONG_TEXT_TARGETS = [
 {id:'op_02',slot:'dialog',allowedLines:2},
 ...['tut_02','tut_03','tut_04','tut_05'].map(id=>({id,slot:'dialog',allowedLines:2})),
 ...['transform_t1','transform_t2'].map(id=>({id,slot:'message',allowedLines:2})),
 {id:'save_fail',slot:'notice',allowedLines:2},
 {id:'load_version',slot:'loadError',allowedLines:2},
 ...['settings_latency_hint','settings_beatless_hint'].map(id=>({id,slot:'settingsHint',allowedLines:2})),
 ...['record_battle','record_minigame'].map(id=>({id,slot:'recordRow',allowedLines:1}))
];

export function measureTextInNode(node, {text, box, scale, allowedLines}) {
 if(!node?.isConnected)throw Error('실제 렌더된 글자 노드가 필요합니다');
 if(!Number.isFinite(scale)||scale<=0||![box.x,box.y,box.w,box.h].every(Number.isFinite))throw Error('글자 칸과 배율이 필요합니다');
 const computed=getComputedStyle(node), probe=document.createElement('div');
 // 글자 배치에 필요한 속성만 복사한다. 계산된 inset/block-size까지 복사하면
 // 화면 위치가 자연 높이에 섞이므로 좌표·크기는 아래에서 별도로 지정한다.
 const properties=['font-family','font-size','font-weight','font-style','font-stretch','font-variant','font-kerning','font-feature-settings','font-variation-settings','letter-spacing','word-spacing','line-height','white-space','overflow-wrap','word-break','text-indent','text-transform','text-rendering','box-sizing','tab-size','hyphens','direction','writing-mode','text-orientation'];
 for(const side of ['top','right','bottom','left'])properties.push('padding-'+side,'border-'+side+'-width','border-'+side+'-style');
 for(const property of properties)probe.style.setProperty(property,computed.getPropertyValue(property));
 Object.assign(probe.style,{position:'fixed',left:'-100000px',top:'0px',width:box.w*scale+'px',height:'auto',minHeight:'0px',maxHeight:'none',overflow:'visible',display:'block',transform:'none',visibility:'hidden'});
 probe.textContent=text;document.body.append(probe);
 try {
  const r=probe.getBoundingClientRect(), lineTops=new Set(), range=document.createRange();
  // Range가 돌려주는 실제 글자 줄의 위치로 줄 수를 구한다(글자 수 추정 아님).
  const textNode=probe.firstChild;
  if(textNode)for(let i=0;i<textNode.length;i++){range.setStart(textNode,i);range.setEnd(textNode,i+1);for(const part of range.getClientRects())if(part.width>0)lineTops.add(Math.round((part.top-r.top)*100)/100);}
  const nodeRect=node.getBoundingClientRect();
  return {text,allowedLines,twoLinesAllowed:allowedLines>=2,renderedLines:lineTops.size,
   fontPx:parseFloat(computed.fontSize)/scale,lineHeightPx:parseFloat(computed.lineHeight)/scale,
   box:{...box},naturalHeight:r.height/scale,scrollHeight:probe.scrollHeight/scale,scrollWidth:probe.scrollWidth/scale,
   clientHeight:probe.clientHeight/scale,clientWidth:probe.clientWidth/scale,
   sourceRect:{left:nodeRect.left,top:nodeRect.top,width:nodeRect.width,height:nodeRect.height},
   overflowHeight:r.height>box.h*scale+1,overflowWidth:probe.scrollWidth>probe.clientWidth+1,
   tooManyLines:lineTops.size>allowedLines};
 }finally{probe.remove();}
}
