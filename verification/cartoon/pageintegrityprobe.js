(async () => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return {
    innerWidth,
    innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
    bodyScrollWidth: document.body.scrollWidth,
    bodyScrollHeight: document.body.scrollHeight,
    overflowX: getComputedStyle(document.documentElement).overflowX,
    downloadRect: document.querySelector('.download-cv-link')?.getBoundingClientRect().toJSON?.(),
    effectsRect: document.querySelector('svg.effects')?.getBoundingClientRect().toJSON?.(),
    materialMotionCount: document.querySelectorAll('.material-motion').length
  };
})()
