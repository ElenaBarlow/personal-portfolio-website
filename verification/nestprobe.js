(async () => {
  // scroll through the page so all sections mount their frames, then audit
  for (const sel of ['#skills', '#projects', '#services', '#contact']) {
    document.querySelector(sel)?.scrollIntoView();
    await new Promise(r => setTimeout(r, 400));
  }
  window.scrollTo(0, 0);
  await new Promise(r => setTimeout(r, 800));
  const divsInP = [...document.querySelectorAll('p div')].length;
  const divsInSpan = [...document.querySelectorAll('span div')].filter(d => !d.closest('a,button')).length;
  const frameLayers = document.querySelectorAll('.cartoon-frame__layer').length;
  const first = document.querySelector('.cartoon-frame__layer');
  return {
    divsInP, divsInSpan, frameLayers,
    layerTag: first?.tagName ?? 'NONE-RENDERED',
    layerDisplay: first ? getComputedStyle(first).display : '-',
    layerPos: first ? getComputedStyle(first).position : '-',
    layerVisibleSize: first ? `${first.offsetWidth}x${first.offsetHeight}` : '-',
  };
})()
