(async()=>{
 const before={theme:document.querySelector('.theme-root')?.dataset.theme,firePressed:document.querySelector('.theme-toggle__half--fire')?.getAttribute('aria-pressed'),waterPressed:document.querySelector('.theme-toggle__half--water')?.getAttribute('aria-pressed')};
 const initial=before.firePressed==='true';
 document.querySelector(initial?'.theme-toggle__half--water':'.theme-toggle__half--fire')?.click();
 await new Promise(r=>setTimeout(r,600));
 const fire=document.querySelector('.theme-toggle__half--fire'),water=document.querySelector('.theme-toggle__half--water');
 return {before,after:{theme:document.querySelector('.theme-root')?.dataset.theme,hostClass:document.querySelector('.theme-toggle')?.className,firePressed:fire?.getAttribute('aria-pressed'),waterPressed:water?.getAttribute('aria-pressed'),fireAura:getComputedStyle(fire.querySelector('.theme-toggle__aura')).animationName,waterAura:getComputedStyle(water.querySelector('.theme-toggle__aura')).animationName,fireOpacity:getComputedStyle(fire).opacity,waterOpacity:getComputedStyle(water).opacity,transition:getComputedStyle(fire).transitionDuration}};
})()
