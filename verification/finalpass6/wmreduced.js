(() => {
  const anims = document.getAnimations().filter((a) => a.effect?.target?.closest?.('.nav-wordmark')).length;
  const sheen = getComputedStyle(document.querySelector('.nav-wordmark .lit__sheen')).display;
  return { reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, wordmarkAnimations: anims, sheenDisplay: sheen };
})()
