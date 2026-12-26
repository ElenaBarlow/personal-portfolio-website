(async () => {
  const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
  const q=(s)=>document.querySelector(s);
  const qa=(s)=>[...document.querySelectorAll(s)];
  const rect=(el)=>{if(!el)return null;const r=el.getBoundingClientRect();return {x:+r.x.toFixed(2),y:+r.y.toFixed(2),width:+r.width.toFixed(2),height:+r.height.toFixed(2),top:+r.top.toFixed(2),right:+r.right.toFixed(2),bottom:+r.bottom.toFixed(2),left:+r.left.toFixed(2)}};
  const cs=(el,props=[])=>{if(!el)return null;const c=getComputedStyle(el);return Object.fromEntries(props.map(p=>[p,c[p]]))};
  const out={theme:document.documentElement.dataset.theme,width:innerWidth,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight};

  const orb=q('#intro-profile-pic');
  if(orb){
    const r=orb.getBoundingClientRect();
    const c=getComputedStyle(orb);
    const imgH=r.height-2*parseFloat(c.paddingTop);
    out.profile={host:rect(orb),bandVar:c.getPropertyValue('--frame-band').trim(),padding:c.padding,imageBoxEstimate:{width:+imgH.toFixed(2),height:+imgH.toFixed(2)},radius:c.borderRadius,frameCount:orb.querySelectorAll('.cartoon-frame').length};
  }

  const socials=qa('.social-material');
  if(socials.length>=4){
    const rs=socials.map(rect);
    out.social={count:socials.length,rects:rs,bands:socials.map(el=>getComputedStyle(el).getPropertyValue('--frame-band').trim()),horizontalGap:+(rs[1].left-rs[0].right).toFixed(2),verticalGap:+(rs[2].top-rs[0].bottom).toFixed(2),icons:socials.map(el=>rect(el.querySelector('svg'))),interiors:socials.map(el=>cs(el,['overflow']).overflow),motionLayers:socials.filter(el=>el.querySelector('.elemental-motion')).length,gaps:{container:getComputedStyle(q('.social-container')).gap,up:getComputedStyle(q('.up')).gap,down:getComputedStyle(q('.down')).gap}};
  }

  const toggle=q('.theme-toggle');
  if(toggle){
    const halves=qa('.theme-toggle__half');
    out.toggle={host:rect(toggle),band:getComputedStyle(toggle).getPropertyValue('--frame-band').trim(),padding:getComputedStyle(toggle).padding,halves:halves.map(rect),icons:halves.map(el=>rect(el.querySelector('svg'))),pressed:halves.map(el=>el.getAttribute('aria-pressed')),names:halves.map(el=>el.getAttribute('aria-label')),focusable:halves.map(el=>el.tabIndex),iconTags:halves.map(el=>el.querySelector('svg')?.tagName)};
  }

  window.scrollTo(0,220); await sleep(350);
  const scrollBtn=q('.back-to-top-button');
  if(scrollBtn){
    const r=scrollBtn.getBoundingClientRect();
    const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    out.scrollButton={present:true,rect:rect(scrollBtn),style:cs(scrollBtn,['position','right','bottom','zIndex','width','height','display','color','background','borderRadius']),hit:hit?{tag:hit.tagName,cls:hit.className,isSelf:hit===scrollBtn||scrollBtn.contains(hit)}:null,viewport:{w:innerWidth,h:innerHeight}};
  } else out.scrollButton={present:false};
  window.scrollTo(0,0); await sleep(250);

  const fontTargets={
    navItem:q('.nav-item'),heroH1:q('.name-h1'),heroH2:q('.name-h2'),heroLong:q('.introduction-description-h3'),download:q('.download-cv-link__label'),sectionHeading:q('.section-heading'),skillName:q('.skill-name'),certificateName:q('.certificate-name'),projectTitle:q('.project-card .card-title'),projectBody:q('.project-card .card-body'),serviceTitle:q('.service-card-title'),serviceBody:q('.service-card-body'),servicesH2:q('.services-h2'),contactHeading:q('.contact-form-material .form-heading'),input:q('.contact-form-material .material-input'),send:q('.send-button'),reset:q('.reset-button'),footer:q('.footer-material p')
  };
  out.fonts=Object.fromEntries(Object.entries(fontTargets).map(([k,el])=>[k,el?{text:el.textContent.trim().slice(0,60),font:getComputedStyle(el).fontFamily,size:getComputedStyle(el).fontSize,weight:getComputedStyle(el).fontWeight,color:getComputedStyle(el).color}:null]));

  const opener=q('.about-me-popup a');
  opener?.click(); await sleep(600);
  const overlay=q('.overlay'),popup=q('.popup'),close=q('.popup .close'),panel=q('.popup-inner-panel'),content=q('.popup .content'),figure=q('.popup-figure');
  if(overlay&&popup){
    const points={center:[innerWidth/2,innerHeight/2],close:(()=>{const r=close.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})(),frameTopLeft:(()=>{const r=popup.getBoundingClientRect();return [r.left+8,r.top+8]})(),accordion:(()=>{const el=q('.accordion-item-header');const r=el?.getBoundingClientRect();return r?[r.left+r.width/2,r.top+r.height/2]:null})()};
    const hits={};
    for(const [k,p] of Object.entries(points)){
      if(!p){hits[k]=null;continue}
      const el=document.elementFromPoint(p[0],p[1]);
      hits[k]={point:p,tag:el?.tagName,cls:String(el?.className||''),insideOverlay:!!el?.closest('.overlay'),insidePopup:!!el?.closest('.popup'),isClose:el===close||close.contains(el)};
    }
    const panelR=panel.getBoundingClientRect(),closeR=close.getBoundingClientRect(),figR=figure?.getBoundingClientRect(),contentR=content.getBoundingClientRect();
    const mainPieces=qa('.popup-figure .main-fire, .popup-figure .water-droplet').map(el=>({cls:el.className,rect:rect(el)}));
    const badPieces=mainPieces.filter(p=>p.rect&&(p.rect.top<contentR.top-0.5||p.rect.bottom>contentR.bottom+0.5||p.rect.left<contentR.left-0.5||p.rect.right>contentR.right+0.5));
    const items=qa('.accordion-item').map(el=>rect(el));
    out.popup={overlayParent:overlay.parentElement?.tagName,overlayZ:getComputedStyle(overlay).zIndex,overlayPosition:getComputedStyle(overlay).position,popup:rect(popup),panel:rect(panel),content:rect(content),hits,close:{rect:rect(close),style:cs(close,['width','height','border','borderRadius','background','color','outlineWidth','outlineColor','display']),clearance:{top:+(closeR.top-panelR.top).toFixed(2),right:+(panelR.right-closeR.right).toFixed(2)},icon:rect(close.querySelector('svg'))},figure:{rect:rect(figure),scaleHost:rect(figure?.firstElementChild),mainPieces,badPieces:badPieces.length,animationNames:[...new Set(qa('.popup-figure *').flatMap(el=>getComputedStyle(el).animationName.split(',').map(x=>x.trim())).filter(x=>x!=='none'))]},accordion:{first:items[0],last:items.at(-1),rightClearances:items.map(r=>+(panelR.right-r.right).toFixed(2)),minRightClearance:Math.min(...items.map(r=>panelR.right-r.right)),itemCount:items.length}};
  }
  return out;
})()
