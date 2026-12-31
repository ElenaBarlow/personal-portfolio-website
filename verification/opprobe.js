(async () => {
  document.querySelector('#contact')?.scrollIntoView();
  const samples = [];
  for (let i = 0; i < 8; i++) {
    await new Promise(r => setTimeout(r, 400));
    const wrap = document.querySelector('#contact')?.closest('.scroll-animation');
    samples.push({
      t: (i + 1) * 400,
      opacity: wrap ? getComputedStyle(wrap).opacity : 'no-wrap',
      cls: wrap?.className ?? '-',
      htmlHasJs: document.documentElement.classList.contains('js'),
    });
  }
  return samples;
})()
