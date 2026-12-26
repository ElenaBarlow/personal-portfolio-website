(async()=>{
 document.querySelector('.about-me-popup a')?.click();
 await new Promise(r=>setTimeout(r,700));
 const visible=el=>!!el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
 const firstFont=el=>getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/^['\"]|['\"]$/g,'');
 const data=(sel)=>[...document.querySelectorAll(sel)].filter(visible).slice(0,10).map(el=>({
   sel,tag:el.tagName,cls:String(el.className),text:(el.textContent.trim()||el.placeholder||el.value||'').replace(/\s+/g,' ').slice(0,80),font:firstFont(el),color:getComputedStyle(el).color,bg:getComputedStyle(el).backgroundColor,size:getComputedStyle(el).fontSize
 }));
 return {
  popupQuote:data('.popup-quote'),
  accordionTitles:data('.accordion-item-header-title'),
  accordionDescriptions:data('.accordion-item-description'),
  certLabels:data('.certificate-name'),
  skillLabels:data('.skill-name'),
  contactFormHeading:data('.form-heading'),
  contactInputs:data('.material-input'),
  contactButtonLabels:data('.contact-form-material .elemental-action__label'),
  download:data('.download-cv-link__label'),
  heroH1:data('.intro-h1'),heroH2:data('.intro-h2'),nameLetters:data('.name-ul span'),
  displayLeaves:[...document.querySelectorAll('body *')].filter(visible).filter(el=>{
    const f=firstFont(el); if(!['myFont','fontWater','fontIntro'].includes(f))return false;
    const t=(el.textContent||'').trim();return t&&el.children.length===0;
  }).map(el=>({tag:el.tagName,cls:String(el.className),text:el.textContent.trim().replace(/\s+/g,' ').slice(0,90),font:firstFont(el),len:el.textContent.trim().length}))
 };
})()
