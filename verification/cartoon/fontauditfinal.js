(async()=>{
  document.querySelector('.about-me-popup a')?.click();
  await new Promise(r=>setTimeout(r,500));
  const sels=['.nav-item','.name-h1','.name-h2','.popup-quote','.project-card .card-title','.service-card-title','.download-cv-link__label'];
  return sels.map(sel=>{const el=document.querySelector(sel);if(!el)return {sel,missing:true};const cs=getComputedStyle(el);const r=el.getBoundingClientRect();return {sel,text:el.textContent.trim().slice(0,35),font:cs.fontFamily,size:cs.fontSize,weight:cs.fontWeight,color:cs.color,rect:{width:r.width,height:r.height,left:r.left,right:r.right},visible:!!el.getClientRects().length}});
})()
