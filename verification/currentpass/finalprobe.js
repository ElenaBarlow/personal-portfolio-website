(async () => {
  const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
  const q=(s)=>document.querySelector(s);
  const qa=(s)=>[...document.querySelectorAll(s)];
  const rect=(el)=>{if(!el)return null;const r=el.getBoundingClientRect();return {x:+r.x.toFixed(2),y:+r.y.toFixed(2),width:+r.width.toFixed(2),height:+r.height.toFixed(2),top:+r.top.toFixed(2),right:+r.right.toFixed(2),bottom:+r.bottom.toFixed(2),left:+r.left.toFixed(2)}};
  const out={theme:document.documentElement.dataset.theme,width:innerWidth,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};
  const orb=q('#intro-profile-pic');
  if(orb){const r=orb.getBoundingClientRect(),c=getComputedStyle(orb),pad=parseFloat(c.paddingTop);out.profile={host:rect(orb),band:c.getPropertyValue('--frame-band').trim(),padding:c.padding,imageBox:+(r.width-2*pad).toFixed(2),bandPercentOfHost:+((pad/r.width)*100).toFixed(2),radius:c.borderRadius};}
  const socials=qa('.social-material');
  if(socials.length===4){const rs=socials.map(rect);out.social={rects:rs,gapX:+(rs[1].left-rs[0].right).toFixed(2),gapY:+(rs[2].top-rs[0].bottom).toFixed(2),bands:socials.map(el=>getComputedStyle(el).getPropertyValue('--frame-band').trim()),icons:socials.map(el=>rect(el.querySelector('.github,.linkedin,.social-envelope,.whatsapp'))),iconColors:socials.map(el=>getComputedStyle(el.querySelector('.github,.linkedin,.social-envelope,.whatsapp')).color),motionLayers:socials.filter(el=>el.querySelector('.elemental-motion')).length,runningSocialAnimations:socials.flatMap(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==='running').map(a=>a.animationName||a.transitionProperty||'css'))};}
  const toggle=q('.theme-toggle');
  if(toggle){const halves=qa('.theme-toggle__half');halves[0].focus();await sleep(80);out.toggle={host:rect(toggle),band:getComputedStyle(toggle).getPropertyValue('--frame-band').trim(),padding:getComputedStyle(toggle).padding,halves:halves.map(rect),icons:halves.map(el=>rect(el.querySelector('svg'))),pressed:halves.map(el=>el.getAttribute('aria-pressed')),labels:halves.map(el=>el.getAttribute('aria-label')),tabIndex:halves.map(el=>el.tabIndex),focus:{active:document.activeElement===halves[0],outline:getComputedStyle(halves[0]).outlineWidth+' '+getComputedStyle(halves[0]).outlineColor},iconPaths:halves.map(el=>el.querySelectorAll('svg path').length)};halves[0].blur();}
  const initiallyPresent=!!q('.back-to-top-button');
  window.scrollTo(0,220);await sleep(350);
  const sb=q('.back-to-top-button');
  if(sb){const r=sb.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);out.scrollButton={initiallyPresent,presentAfterScroll:true,rect:rect(sb),position:getComputedStyle(sb).position,zIndex:getComputedStyle(sb).zIndex,hitSelf:!!hit&&(hit===sb||sb.contains(hit)),beforeClickY:scrollY};sb.click();await sleep(900);out.scrollButton.afterClickY=scrollY;}else out.scrollButton={initiallyPresent,presentAfterScroll:false};
  window.scrollTo(0,0);await sleep(120);
  const fontTargets={navItem:q('.nav-item'),heroH1:q('.name-h1'),heroH2:q('.name-h2'),heroLong:q('.introduction-description-h3'),download:q('.download-cv-link__label'),sectionHeading:q('.section-heading'),skillName:q('.skill-name'),certificateName:q('.certificate-name'),projectTitle:q('.project-card .card-title'),projectBody:q('.project-card .card-body'),serviceTitle:q('.service-card-title'),serviceBody:q('.service-card-body'),servicesH2:q('.services-h2'),contactHeading:q('.contact-form-material .form-heading'),input:q('.contact-form-material .material-input'),send:q('.send-button'),reset:q('.reset-button'),footer:q('.footer-material p')};
  out.fonts=Object.fromEntries(Object.entries(fontTargets).map(([k,el])=>[k,el?{font:getComputedStyle(el).fontFamily,size:getComputedStyle(el).fontSize,weight:getComputedStyle(el).fontWeight,color:getComputedStyle(el).color}:null]));
  q('.about-me-popup a')?.click();await sleep(650);
  const overlay=q('.overlay'),popup=q('.popup'),close=q('.popup .close'),panel=q('.popup-inner-panel'),content=q('.popup .content'),figure=q('.popup-figure');
  if(overlay&&popup){
    const popupR=popup.getBoundingClientRect(),closeR=close.getBoundingClientRect();
    const points={center:[innerWidth/2,innerHeight/2],close:[closeR.left+closeR.width/2,closeR.top+closeR.height/2],frameTopLeft:[popupR.left+8,popupR.top+8],frameBottomRight:[popupR.right-8,popupR.bottom-8]};
    const ah=q('.accordion-item-header');if(ah){const r=ah.getBoundingClientRect();points.accordion=[r.left+r.width/2,r.top+r.height/2]}
    const hits={};for(const [k,p] of Object.entries(points)){const el=document.elementFromPoint(p[0],p[1]);hits[k]={tag:el?.tagName,insideOverlay:!!el?.closest('.overlay'),insidePopup:!!el?.closest('.popup'),isClose:el===close||close.contains(el),cls:String(el?.className||'').slice(0,80)}}
    const panelR=panel.getBoundingClientRect(),contentR=content.getBoundingClientRect();
    const samples=[];
    for(let i=0;i<6;i++){samples.push(qa('.popup-figure .main-fire,.popup-figure .water-droplet').map(el=>rect(el)));await sleep(240)}
    const flat=samples.flat();
    const figureOut={rect:rect(figure),badSamples:samples.map(sample=>sample.filter(p=>p&&(p.top<contentR.top-.5||p.bottom>contentR.bottom+.5||p.left<contentR.left-.5||p.right>contentR.right+.5)).length),maxBad:0,minTopMargin:Math.min(...flat.map(p=>p.top-contentR.top)),maxBottomOverflow:Math.max(...flat.map(p=>p.bottom-contentR.bottom)),minLeftMargin:Math.min(...flat.map(p=>p.left-contentR.left)),maxRightOverflow:Math.max(...flat.map(p=>p.right-contentR.right)),animationNames:[...new Set(qa('.popup-figure *').flatMap(el=>getComputedStyle(el).animationName.split(',').map(x=>x.trim())).filter(x=>x!=='none'))],displayed:getComputedStyle(figure).display};
    figureOut.maxBad=Math.max(...figureOut.badSamples);
    const positions=[0,(content.scrollHeight-content.clientHeight)/2,content.scrollHeight-content.clientHeight];
    const accordionSamples=[];
    for(const y of positions){content.scrollTop=y;await sleep(120);const items=qa('.accordion-item').map(rect);accordionSamples.push({scrollTop:+content.scrollTop.toFixed(1),minRightClearance:+Math.min(...items.map(r=>panelR.right-r.right)).toFixed(2),minLeftClearance:+Math.min(...items.map(r=>r.left-panelR.left)).toFixed(2),lastBottomClearance:+(panelR.bottom-items.at(-1).bottom).toFixed(2),crossing:items.some(r=>r.right>panelR.right+.5||r.left<panelR.left-.5)})}
    out.popup={portalParent:overlay.parentElement?.tagName,zIndex:getComputedStyle(overlay).zIndex,position:getComputedStyle(overlay).position,popup:rect(popup),panel:rect(panel),hits,close:{rect:rect(close),clearance:{top:+(closeR.top-panelR.top).toFixed(2),right:+(panelR.right-closeR.right).toFixed(2)},color:getComputedStyle(close).color,background:getComputedStyle(close).background,border:getComputedStyle(close).border,outline:getComputedStyle(close).outlineWidth+' '+getComputedStyle(close).outlineColor,icon:rect(close.querySelector('svg'))},figure:figureOut,accordionSamples};
  }
  out.animations={cartoonRunning:qa('.cartoon-frame').flatMap(el=>el.getAnimations({subtree:true})).filter(a=>a.playState==='running').length,ambientRunning:qa('.ambient-shape').flatMap(el=>el.getAnimations()).filter(a=>a.playState==='running').length,totalRunning:document.getAnimations().filter(a=>a.playState==='running').length};
  return out;
})()
