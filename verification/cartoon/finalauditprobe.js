(async()=>{
 const clsOf=(el)=>((el?.className?.baseVal||el?.className||'').toString());
 const anims=document.getAnimations();
 const running=anims.filter(a=>a.playState==='running');
 const cartoon=running.filter(a=>clsOf(a.effect?.target).includes('cartoon-frame'));
 const ambient=running.filter(a=>clsOf(a.effect?.target).includes('ambient-shape'));
 const elemental=running.filter(a=>a.effect?.target?.closest?.('.elemental-action'));
 const download=running.filter(a=>a.effect?.target?.closest?.('.download-btn-container'));
 const bad=[];
 for(const a of [...cartoon,...ambient,...elemental,...download]){
   const props=(a.effect?.getKeyframes?.()||[]).flatMap(k=>Object.keys(k)).filter(p=>!['offset','easing','composite','computedOffset'].includes(p));
   const invalid=props.filter(p=>!['opacity','transform','translate','rotate','scale','filter'].includes(p));
   if(invalid.length)bad.push({name:a.animationName,props:invalid,target:clsOf(a.effect?.target).slice(0,60)});
 }
 const frames=[...document.querySelectorAll('.cartoon-frame')];
 const ambientShapes=[...document.querySelectorAll('.ambient-shape')];
 const sampleOpacity=ambientShapes.slice(0,8).map(el=>getComputedStyle(el).opacity);
 return {
   width:innerWidth,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,
   frameCount:frames.length,
   allThreeLayers:frames.every(f=>f.querySelectorAll('.cartoon-frame__layer').length===3),
   runningCartoon:cartoon.length,cartoonNames:[...new Set(cartoon.map(a=>a.animationName))],
   ambientCount:ambientShapes.length,runningAmbient:ambient.length,ambientNames:[...new Set(ambient.map(a=>a.animationName))],ambientOpacitySamples:sampleOpacity,ambientPaused:document.querySelectorAll('.ambient-shape.material-motion--paused').length,
   runningElemental:elemental.length,runningDownload:download.length,
   nonCompositorViolations:bad,
   totalRunning:running.length,
   pausedHosts:document.querySelectorAll('.material-motion--paused').length,
   canvases:document.querySelectorAll('canvas').length,videos:document.querySelectorAll('video').length,
   horizontalOverflow:document.documentElement.scrollWidth>document.documentElement.clientWidth
 };
})()
