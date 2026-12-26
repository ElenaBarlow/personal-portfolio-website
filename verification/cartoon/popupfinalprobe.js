(async()=>{
  document.querySelector('.about-me-popup a').click();
  await new Promise(r=>setTimeout(r,800));
  const q=(s)=>document.querySelector(s);
  const popup=q('.popup'),panel=q('.popup-inner-panel'),content=q('.popup .content'),acc=q('.popup .accordion'),close=q('.popup .close'),figure=q('.popup-figure');
  const rr=(el)=>{const r=el.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};
  const measure=()=>{
    const pr=rr(panel),ar=rr(acc),cr=rr(close);
    const items=[...document.querySelectorAll('.popup .accordion-item')].map((el)=>({rect:rr(el),visible:el.getBoundingClientRect().bottom>pr.top&&el.getBoundingClientRect().top<pr.bottom}));
    const visible=items.filter(x=>x.visible);
    return {
      scrollTop:content.scrollTop,
      panel:pr,accordion:ar,
      rightClearance:pr.right-ar.right,
      bottomClearance:pr.bottom-ar.bottom,
      maxItemRight:Math.max(...items.map(x=>x.rect.right)),
      minItemRightClearance:Math.min(...items.map(x=>pr.right-x.rect.right)),
      visibleBottomExceeds:visible.some(x=>x.rect.bottom>pr.bottom+0.5),
      visibleRightExceeds:visible.some(x=>x.rect.right>pr.right+0.5),
      visibleLeftExceeds:visible.some(x=>x.rect.left<pr.left-0.5)
    };
  };
  const positions=[];
  content.scrollTop=0;await new Promise(r=>setTimeout(r,180));positions.push(measure());
  content.scrollTop=(content.scrollHeight-content.clientHeight)/2;await new Promise(r=>setTimeout(r,180));positions.push(measure());
  content.scrollTop=content.scrollHeight-content.clientHeight;await new Promise(r=>setTimeout(r,180));positions.push(measure());
  const cs=getComputedStyle(close);
  return {
    theme:document.documentElement.dataset.theme,width:innerWidth,
    panel:rr(panel),popup:rr(popup),
    close:{rect:rr(close),width:close.getBoundingClientRect().width,height:close.getBoundingClientRect().height,fontSize:cs.fontSize,outlineColor:cs.outlineColor},
    figure:figure?{present:true,rect:rr(figure),ariaHidden:figure.getAttribute('aria-hidden'),classes:figure.className,fireParts:!!figure.querySelector('.main-fire'),waterParts:!!figure.querySelector('.water-droplet'),animations:figure.getAnimations({subtree:true}).filter(a=>a.playState==='running').length}:{present:false},
    emoji:!!q('.popup-emoji'),
    positions,
    contentScrollHeight:content.scrollHeight,
    contentClientHeight:content.clientHeight
  };
})()
