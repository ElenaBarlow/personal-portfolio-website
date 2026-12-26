(() => {
  const host = document.querySelector('#intro-profile-pic');
  const f = host.querySelector(':scope > .cartoon-frame');
  return { cls: f.className, html: f.innerHTML.length, classes: [...new Set([...f.querySelectorAll('*')].map(e=>e.getAttribute('class')).filter(Boolean))].slice(0,40) };
})()
