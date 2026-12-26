(() => {
  const type = document.documentElement.dataset.theme === 'water' ? 'water' : 'fire';
  const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
  const specs = [
    ['hero panel', '.introduction-description-container'],
    ['profile orb', '#intro-profile-pic'],
    ['skill tile', '.skill-logo-name-flex'],
    ['certificate', '.certificate-logo-name-flex'],
    ['project card', '.project-card.card'],
    ['service card', '.service-card'],
    ['contact form', '.contact-form-material.form-container'],
  ];
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  return specs.map(([name, selector]) => {
    const el=document.querySelector(selector);
    if(!el)return {name,missing:true};
    const rect=el.getBoundingClientRect();
    const cs=getComputedStyle(el);
    const band=(parseFloat(cs.getPropertyValue('--frame-band'))||2.4)*rootSize;
    const innerAmp=clamp(band*(type==='fire'?0.18:0.15),3,7);
    const drift=4;
    const restStroke=(type==='fire'?3.2:2.4)/2;
    const hoverStroke=6/2;
    const isOrb=!!el.querySelector('.cartoon-frame--orb');
    const intrusionRest=isOrb?band+restStroke+drift:band+4+innerAmp+restStroke+drift;
    const intrusionHover=isOrb?band+hoverStroke+drift:band+4+innerAmp+hoverStroke+drift;
    const children=[...el.children].filter((child)=>!child.classList.contains('cartoon-frame') && child.getClientRects().length);
    let extents=children.length?children.reduce((a,child)=>{const r=child.getBoundingClientRect();return {left:Math.min(a.left,r.left),top:Math.min(a.top,r.top),right:Math.max(a.right,r.right),bottom:Math.max(a.bottom,r.bottom)}},{left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity}):null;
    if(!extents){
      const pt=parseFloat(cs.paddingTop)||0,pr=parseFloat(cs.paddingRight)||0,pb=parseFloat(cs.paddingBottom)||0,pl=parseFloat(cs.paddingLeft)||0;
      extents={left:rect.left+pl,top:rect.top+pt,right:rect.right-pr,bottom:rect.bottom-pb};
    }
    const edges={
      left:extents.left-rect.left,
      top:extents.top-rect.top,
      right:rect.right-extents.right,
      bottom:rect.bottom-extents.bottom,
    };
    const rawMin=Math.min(...Object.values(edges));
    return {
      name,selector,width:Math.round(rect.width*10)/10,height:Math.round(rect.height*10)/10,band,
      edges:Object.fromEntries(Object.entries(edges).map(([k,v])=>[k,Math.round(v*10)/10])),
      rawMin:Math.round(rawMin*10)/10,
      intrusionRest:Math.round(intrusionRest*100)/100,
      intrusionHover:Math.round(intrusionHover*100)/100,
      restGap:Math.round((rawMin-intrusionRest)*100)/100,
      hoverGap:Math.round((rawMin-intrusionHover)*100)/100,
      padding:[cs.paddingTop,cs.paddingRight,cs.paddingBottom,cs.paddingLeft]
    };
  });
})()
