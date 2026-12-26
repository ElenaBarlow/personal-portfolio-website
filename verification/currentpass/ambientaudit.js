(()=>{
 const shapes=[...document.querySelectorAll('.ambient-shape')];
 const layer=document.querySelector('.ambient-background');
 const nums=(arr)=>arr.map(Number).filter(Number.isFinite);
 const sizes=shapes.map(el=>parseFloat(getComputedStyle(el).width));
 const durations=shapes.map(el=>parseFloat(getComputedStyle(el).animationDuration));
 const delays=shapes.map(el=>parseFloat(getComputedStyle(el).animationDelay));
 const opacities=shapes.map(el=>parseFloat(el.style.getPropertyValue('--ambient-opacity')));
 const bySize={};
 shapes.forEach((el,i)=>{const s=sizes[i];(bySize[s] ||= []).push(opacities[i])});
 const relation=Object.fromEntries(Object.entries(bySize).map(([size,vals])=>[size,{count:vals.length,min:Math.min(...vals),max:Math.max(...vals)}]));
 const keyframes=[...document.styleSheets].flatMap(ss=>{try{return [...ss.cssRules]}catch{return[]}}).filter(r=>r.type===CSSRule.KEYFRAMES_RULE&&r.name.startsWith('ambient-')).map(r=>({name:r.name,props:[...new Set([...r.cssRules].flatMap(k=>[...k.style]))]}));
 const before={scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,clientWidth:document.documentElement.clientWidth};
 const old=layer.style.display; layer.style.display='none'; void document.documentElement.offsetHeight;
 const without={scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,clientWidth:document.documentElement.clientWidth};
 layer.style.display=old; void document.documentElement.offsetHeight;
 const contentCheck=[...document.querySelectorAll('.navbar-nav,.intro-text-panel,.project-card,.service-card,.skill-logo-name-flex,.contact-form-material')].slice(0,12).map(el=>({cls:String(el.className).slice(0,45),position:getComputedStyle(el).position,zIndex:getComputedStyle(el).zIndex}));
 return {
  shapeCount:shapes.length,
  layer:{parent:layer?.parentElement?.className,position:getComputedStyle(layer).position,zIndex:getComputedStyle(layer).zIndex,overflow:getComputedStyle(layer).overflow,pointerEvents:getComputedStyle(layer).pointerEvents,paused:layer.classList.contains('material-motion--paused'),rect:layer.getBoundingClientRect().toJSON()},
  size:{min:Math.min(...sizes),max:Math.max(...sizes),unique:[...new Set(sizes)].sort((a,b)=>a-b)},
  duration:{min:Math.min(...durations),max:Math.max(...durations),unique:new Set(durations).size},
  delay:{min:Math.min(...delays),max:Math.max(...delays),unique:new Set(delays).size},
  opacity:{min:Math.min(...opacities),max:Math.max(...opacities),bySize:relation},
  playStates:shapes.reduce((a,el)=>(a[getComputedStyle(el).animationPlayState]=(a[getComputedStyle(el).animationPlayState]||0)+1,a),{}),
  animationNames:shapes.reduce((a,el)=>(a[getComputedStyle(el).animationName]=(a[getComputedStyle(el).animationName]||0)+1,a),{}),
  keyframes,
  before,without,
  dimensionsUnchanged:before.scrollWidth===without.scrollWidth&&before.scrollHeight===without.scrollHeight,
  contentCheck,
  app:{isolation:getComputedStyle(document.querySelector('.App')).isolation,background:getComputedStyle(document.querySelector('.App')).backgroundColor}
 };
})()
