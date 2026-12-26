(()=>{
 const t=document.querySelector('.theme-toggle');
 const fire=document.querySelector('.theme-toggle__half--fire');
 const water=document.querySelector('.theme-toggle__half--water');
 const iconFire=document.querySelector('.theme-toggle__icon--fire');
 const iconWater=document.querySelector('.theme-toggle__icon--water');
 const dataEl=el=>({rect:el.getBoundingClientRect().toJSON(),opacity:getComputedStyle(el).opacity,transform:getComputedStyle(el).transform,filter:getComputedStyle(el).filter,zIndex:getComputedStyle(el).zIndex});
 return {
  host:{rect:t.getBoundingClientRect().toJSON(),className:t.className,position:getComputedStyle(t).position,background:getComputedStyle(t).background,border:getComputedStyle(t).border,zIndex:getComputedStyle(t).zIndex},
  shell:{paths:document.querySelectorAll('.theme-toggle__shell path').length,rect:document.querySelector('.theme-toggle__shell').getBoundingClientRect().toJSON()},
  fire:{...dataEl(fire),ariaLabel:fire.getAttribute('aria-label'),ariaPressed:fire.getAttribute('aria-pressed'),iconPaths:iconFire.querySelectorAll('path').length,iconRect:iconFire.getBoundingClientRect().toJSON(),auraAnimation:getComputedStyle(fire.querySelector('.theme-toggle__aura')).animationName,auraPlayState:getComputedStyle(fire.querySelector('.theme-toggle__aura')).animationPlayState},
  water:{...dataEl(water),ariaLabel:water.getAttribute('aria-label'),ariaPressed:water.getAttribute('aria-pressed'),iconPaths:iconWater.querySelectorAll('path').length,iconRect:iconWater.getBoundingClientRect().toJSON(),auraAnimation:getComputedStyle(water.querySelector('.theme-toggle__aura')).animationName,auraPlayState:getComputedStyle(water.querySelector('.theme-toggle__aura')).animationPlayState},
  noPillFrame:!t.classList.contains('material-surface')&&!t.querySelector('.cartoon-frame'),
  fixedColors:{fireOuter:getComputedStyle(document.querySelector('.fire-icon__outer')).fill,waterDrop:getComputedStyle(document.querySelector('.water-icon__drop')).fill},
  transitions:{fire:getComputedStyle(fire).transition,aura:getComputedStyle(fire.querySelector('.theme-toggle__aura')).transition},
  scroll:{scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,scrollHeight:document.documentElement.scrollHeight}
 };
})()
