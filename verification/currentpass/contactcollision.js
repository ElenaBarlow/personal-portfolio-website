(async()=>{
 const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
 const positions=[10979,11104,11312,11441];
 const out=[];
 for(const y of positions){
  scrollTo(0,y);await sleep(250);
  const top=document.querySelector('.back-to-top-button');
  const contact=document.querySelector('.contact-form-material').getBoundingClientRect();
  out.push({y,contact:{top:contact.top,bottom:contact.bottom,left:contact.left,right:contact.right},button:top?{rect:top.getBoundingClientRect().toJSON(),opacity:getComputedStyle(top).opacity,transform:getComputedStyle(top).transform,avoiding:top.classList.contains('back-to-top-button--avoiding')}:null});
 }
 return out;
})()
