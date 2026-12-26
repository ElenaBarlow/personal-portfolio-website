(()=>{
 const app=document.querySelector('.App');
 return [...app.children].map(el=>({tag:el.tagName,cls:String(el.className).slice(0,70),position:getComputedStyle(el).position,zIndex:getComputedStyle(el).zIndex,display:getComputedStyle(el).display}));
})()
