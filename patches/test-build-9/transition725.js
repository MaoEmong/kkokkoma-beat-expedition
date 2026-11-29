// TASK725: completed activity results have no input notes to render.
(()=>{
 const R=RhythmGame,layout=R.RendererNoteLayout;
 R.RendererNoteLayout=function(s,t,L){
  if(s.activityFlow&&s.mode==='result')return [];
  return layout(s,t,L);
 };
})();
