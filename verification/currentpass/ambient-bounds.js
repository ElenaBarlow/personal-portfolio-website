(async()=>{
 const samples=[];
 for(let step=0;step<3;step++){
  if(step)await new Promise(r=>setTimeout(r,700));
  samples.push([...document.querySelectorAll('.ambient-shape')].map((el,i)=>{
   const r=el.getBoundingClientRect();return {i,left:r.left,top:r.top,right:r.right,bottom:r.bottom,inside:r.left>=-0.6&&r.top>=-0.6&&r.right<=innerWidth+0.6&&r.bottom<=innerHeight+0.6,opacity:getComputedStyle(el).opacity};
  }));
 }
 const bad=samples.flatMap((s,si)=>s.filter(x=>!x.inside).map(x=>({sample:si,...x})));
 return {samples:samples.map(s=>s.map(x=>[x.i,Math.round(x.left),Math.round(x.top),Math.round(x.right),Math.round(x.bottom),x.opacity])),badCount:bad.length,bad:bad.slice(0,10),viewport:{innerWidth,innerHeight}};
})()
