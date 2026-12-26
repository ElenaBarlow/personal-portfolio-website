(async()=>{
 const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
 document.querySelector('.contact-component-container').scrollIntoView({block:'center'});await sleep(700);
 const names={send:'.send-button',reset:'.reset-button',github:'.social-material.card1'};
 const out={scrollY,button:null,hits:{}};
 const top=document.querySelector('.back-to-top-button');
 if(top){const r=top.getBoundingClientRect();const cs=getComputedStyle(top);out.button={x:r.x,y:r.y,width:r.width,height:r.height,opacity:cs.opacity,transform:cs.transform,avoiding:top.classList.contains('back-to-top-button--avoiding')};} 
 for(const [name,sel] of Object.entries(names)){
  const el=document.querySelector(sel);const r=el.getBoundingClientRect();
  const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  out.hits[name]={rect:{x:r.x,y:r.y,width:r.width,height:r.height},hit:hit?.className?.toString()||hit?.tagName,self:hit===el||el.contains(hit)};
 }
 return out;
})()
