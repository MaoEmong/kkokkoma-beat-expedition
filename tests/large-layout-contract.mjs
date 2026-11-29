// task#305: 포즈를 같은 발 anchor에 겹친 배치 범위. 단일 스프라이트 칸과 구분한다.
export const LARGE_BOXES={healer:{x:88,y:206,w:53,h:80},mage:{x:157,y:206,w:65,h:80},hero:{x:228,y:206,w:76,h:80},teacher:{x:460,y:158,w:121,h:128},boss:{x:432,y:126,w:120,h:160}};
export const LARGE_ANCHORS={healer:116,mage:186,hero:266,teacher:520,boss:492};
export const LARGE_SPRITES={hero_body:[72,80,34,79],hero_move:[75,80,37,79],hero_camp:[66,80,38,79],hero_armor:[64,80,34,79],t1_lv1:[107,128,53,127],t1_lv2:[112,128,57,127],t2_lv1:[121,128,60,127],t2_lv2:[115,128,57,127]};
export const LARGE_SCENES={camp:{x:208,y:206,w:76,h:80},armor:{x:292,y:206,w:76,h:80},bridgeStart:{x:83,y:206,w:75,h:80},bridgeEnd:{x:559,y:206,w:75,h:80},moon:{x:245,y:0,w:73,h:113}};
export function checkPauseButton(layout,box=layout.pauseButton){
 if(!box)return ['pauseButton:missing'];
 const errors=[],overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 if(['x','y','w','h'].some(k=>!Number.isFinite(box[k]))||box.w<=0||box.h<=0)return ['pauseButton:shape'];
 if(box.x<0||box.y<0||box.x+box.w>layout.logical.w||box.y+box.h>layout.logical.h)errors.push('pauseButton:outside');
 const regions={...layout.protect,moon:layout.scenes?.camp?.protectMoon,lane:layout.lane,combo:layout.combo,hpParty:layout.hpParty,hpEnemy:layout.hpEnemy,turn:layout.turn,actionCard:layout.actionCard,enemyName:layout.enemyName,bossName:layout.bossName,message:layout.message,dialog:layout.dialog};
 for(const [id,value]of Object.entries({...layout.party,...layout.enemyBox}))regions[id]=value.box;
 const heading=layout.scenes?.camp?.heading;
 if(heading)regions.campCount={x:heading.x,y:heading.y+heading.h+4,w:heading.w,h:20};
 for(const [id,region]of Object.entries(regions))if(region&&overlap(box,region))errors.push('pauseButton:overlap:'+id);
 return errors;
}
export function checkLargeLayout(layout){
 const errors=[],risks=[],overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 const same=(a,b)=>a&&Object.keys(b).every(k=>a[k]===b[k]);
 const roles={...layout.party,...layout.enemyBox};
 for(const [id,expected]of Object.entries(LARGE_BOXES)){
  const value=roles[id],box=value?.box,anchor=value?.anchor;
  if(!box||Object.keys(expected).some(k=>box[k]!==expected[k]))errors.push(id+':box');
  if(!anchor||anchor.y!==286||anchor.x!==LARGE_ANCHORS[id])errors.push(id+':anchor');
  if(box&&(box.x<0||box.y<0||box.x+box.w>layout.logical.w||box.y+box.h>layout.logical.h))errors.push(id+':outside');
  if(box)for(const [name,ui]of Object.entries({lane:layout.lane,hpParty:layout.hpParty,hpEnemy:layout.hpEnemy,dialog:layout.dialog,[id==='boss'?'bossName':'enemyName']:id==='boss'?layout.bossName:layout.enemyName}))if(ui&&overlap(box,ui))errors.push(id+':overlap:'+name);
 }
 for(const [a,b]of [['healer','mage'],['mage','hero'],['hero','teacher'],['hero','boss']])if(roles[a]?.box&&roles[b]?.box&&overlap(roles[a].box,roles[b].box))errors.push(a+':overlap:'+b);
 if(!same(layout.enemyName,{x:460,y:132,w:120,h:22}))errors.push('enemyName:box');
 if(!same(layout.bossName,{x:432,y:104,w:120,h:18}))errors.push('bossName:box');
 const scenes=layout.scenes||{},armor=scenes.mg_armor?.hero2x,parts={camp:scenes.camp?.hero,armor,bridgeStart:scenes.mg_bridge?.heroStart,bridgeEnd:scenes.mg_bridge?.heroEnd};
 for(const [id,value]of Object.entries(parts)){if(!same(value?.box,LARGE_SCENES[id]))errors.push(id+':box');if(value?.anchor?.y!==286)errors.push(id+':anchor');}
 if(armor?.scale!==1)errors.push('armor:scale');
 if(!same(scenes.camp?.protectMoon,LARGE_SCENES.moon))errors.push('moon:box');
 if(!same(layout.hero,{x:266,y:286})||!same(layout.enemy,{x:520,y:286}))errors.push('aliases');
 return {errors,risks};
}
