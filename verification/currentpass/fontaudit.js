(()=>{
 const visible=el=>!!el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
 const firstFont=el=>getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/^['\"]|['\"]$/g,'');
 const data=(sel)=>[...document.querySelectorAll(sel)].filter(visible).slice(0,8).map(el=>({
   sel,tag:el.tagName,cls:String(el.className),text:(el.textContent.trim()||el.placeholder||el.value||'').replace(/\s+/g,' ').slice(0,80),font:firstFont(el),family:getComputedStyle(el).fontFamily,color:getComputedStyle(el).color,size:getComputedStyle(el).fontSize
 }));
 return {
  nav:data('.nav-item'),
  sectionHeadings:data('.section-heading'),
  projectTitles:data('.project-card h3, .project-card .project-title, .card-title'),
  projectBodies:data('.project-card p, .project-card .project-description'),
  serviceTitles:data('.service-card h3, .service-card .service-title'),
  serviceBodies:data('.service-card p'),
  skillLabels:data('.skill-name, .skill-tile h3, .skill-tile p'),
  certLabels:data('.certificate h3, .certificate-title, .certificate p'),
  contactHeading:data('.contact-h1'),
  contactInputs:data('.contact-form input, .contact-form textarea, form input, form textarea'),
  contactButtons:data('.contact-form button, form button'),
  download:data('.download-cv-link__label'),
  popupQuote:data('.popup-quote'),
  accordionTitles:data('.accordion-item-header-title'),
  accordionDescriptions:data('.accordion-item-description'),
  heroHeadings:data('.intro-h1,.intro-h2,h1,h2'),
  allDisplayText:[...document.querySelectorAll('body *')].filter(visible).filter(el=>{
    const f=firstFont(el); if(!['myFont','fontWater','fontIntro'].includes(f))return false;
    const t=(el.textContent||'').trim();return t&&el.children.length===0;
  }).slice(0,80).map(el=>({tag:el.tagName,cls:String(el.className),text:el.textContent.trim().replace(/\s+/g,' ').slice(0,90),font:firstFont(el),len:el.textContent.trim().length}))
 };
})()
