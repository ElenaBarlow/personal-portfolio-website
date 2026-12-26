(()=>{
 const visible=el=>!!el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
 const primaryFont=el=>getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/^['\"]|['\"]$/g,'');
 const headings=[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(visible).map(el=>({tag:el.tagName,cls:String(el.className),text:el.textContent.trim().slice(0,70),font:primaryFont(el)}));
 const buttons=[...document.querySelectorAll('button,a.download-cv-link')].filter(visible).map(el=>({tag:el.tagName,cls:String(el.className),text:(el.textContent.trim()||el.getAttribute('aria-label')||'').slice(0,70),font:primaryFont(el),hasText:el.textContent.trim().length>0}));
 const paragraphs=[...document.querySelectorAll('p,input,textarea,blockquote')].filter(visible).map(el=>({tag:el.tagName,cls:String(el.className),text:(el.textContent.trim()||el.placeholder||'').slice(0,70),font:primaryFont(el),len:(el.textContent.trim()||el.placeholder||'').length}));
 return {headings,buttonsWithText:buttons.filter(x=>x.hasText),paragraphs};
})()
