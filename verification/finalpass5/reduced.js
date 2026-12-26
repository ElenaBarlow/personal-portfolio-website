(() => {
  const d = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e).display : null; };
  const cta = document.querySelector('.about-cta');
  const cs = getComputedStyle(cta);
  return {
    reducedMatches: matchMedia('(prefers-reduced-motion: reduce)').matches,
    flecksDisplay: [...new Set([...document.querySelectorAll('.name-fleck')].map((e) => getComputedStyle(e).display))],
    ctaRunDisplay: [d('.about-cta__run--fire'), d('.about-cta__run--water')],
    ctaRippleDisplay: d('.about-cta__ripple'),
    ctaTransition: cs.transitionDuration + ' | arrow ' + getComputedStyle(document.querySelector('.about-cta__arrow')).transitionDuration + ' | heat ' + getComputedStyle(document.querySelector('.about-cta__heat')).transitionDuration,
    ctaAnimations: document.getAnimations().filter((a) => a.effect?.target?.closest?.('.about-cta')).length,
    nameAnimations: document.getAnimations().filter((a) => a.effect?.target?.closest?.('.name-ul') && a.animationName?.startsWith('name-')).length,
    tetherOverlay: !!document.querySelector('body > svg[aria-hidden]')
  };
})()
