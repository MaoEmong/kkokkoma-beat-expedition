// TASK716: approved photo-layout adjustments plus q_724b5d9d2da7 group batons, no sprite edits.
(()=>{const photos=ART_LAYOUT_R394.photos,changes=[];for(const id of ['prep_c3','group_perfect','group_good','group_miss']){const leaf=photos[id].items.find(it=>it.s==='leaf_band'&&it.at==='healer');if(!leaf)throw Error('Missing healer leaf band '+id);changes.push({photo:id,prop:'leaf_band',at:'healer',beforeDy:leaf.dy,afterDy:-12});leaf.dy=-12;}
 for(const [id,prop,owner]of [['prep_c4','tape_stuck','t1'],['prep_c10','baton','boss'],['group_good','baton','boss'],['group_miss','baton','boss']]){const p=photos[id],removed=p.items.filter(it=>it.s===prop&&it.at===owner);if(removed.length!==1)throw Error('Expected one duplicate prop '+id);p.items=p.items.filter(it=>!(it.s===prop&&it.at===owner));changes.push({photo:id,prop,at:owner,hidden:true,reason:'already painted in approved body pose',original:removed[0]});}
 globalThis.PREVIEW716={figureKeys:PHOTO716_KEYS,layoutChanges:changes};
})();
