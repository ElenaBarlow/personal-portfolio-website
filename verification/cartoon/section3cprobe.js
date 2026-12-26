(async () => {
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const clsOf = (el) => ((el?.className?.baseVal || el?.className || '').toString());
  const roundRect = (r) => r ? { x: Math.round(r.x * 100) / 100, y: Math.round(r.y * 100) / 100, width: Math.round(r.width * 100) / 100, height: Math.round(r.height * 100) / 100 } : null;
  const nonCompositorProps = (anims) => [...new Set(anims.flatMap((a) => (a.effect?.getKeyframes?.() || []).flatMap((k) => Object.keys(k))).filter((p) => !['offset','computedOffset','easing','composite','transform','opacity'].includes(p)))];
  const runningInfo = (root) => {
    const anims = root.getAnimations({subtree:true}).filter((a) => a.playState === 'running');
    return { count: anims.length, names: [...new Set(anims.map((a) => a.animationName || a.effect?.animationName || a.id).filter(Boolean))], nonCompositor: nonCompositorProps(anims) };
  };
  await sleep(500);
  const contact = document.querySelector('.contact-form-material');
  const topRoot = document.querySelector('.contact-component-container') || document.body;
  const topElementalRunning = topRoot.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && a.effect?.target?.classList?.contains('elemental-motion')).length;
  const topBefore = {
    contactPaused: contact?.classList.contains('material-motion--paused') || false,
    elementalRunning: topElementalRunning
  };
  const first = contact?.getBoundingClientRect();
  if (first) window.scrollTo(0, Math.max(0, first.top + scrollY - innerHeight * 0.08));
  await sleep(900);
  const root = document.querySelector('.contact-component-container') || document.body;
  const elementalAnims = root.getAnimations({subtree:true}).filter((a) => a.playState === 'running').filter((a) => {
    const el = a.effect?.target;
    return el?.classList?.contains('elemental-motion');
  });
  const allCartoon = (document.querySelector('.contact-form-material') || document.body).getAnimations({subtree:true}).filter((a) => a.playState === 'running');
  const measureButton = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return { missing: true };
    const label = el.querySelector('.elemental-action__label');
    const motion = el.querySelector('.elemental-motion');
    const cs = getComputedStyle(el);
    const ls = label ? getComputedStyle(label) : null;
    const ms = motion ? getComputedStyle(motion) : null;
    return {
      rect: roundRect(el.getBoundingClientRect()),
      color: cs.color,
      background: cs.backgroundImage !== 'none' ? cs.backgroundImage : cs.backgroundColor,
      borderColor: cs.borderColor,
      label: label ? {
        text: label.textContent.trim(),
        rect: roundRect(label.getBoundingClientRect()),
        fontSize: ls.fontSize,
        fontFamily: ls.fontFamily,
        zIndex: ls.zIndex
      } : null,
      motion: motion ? {
        animations: motion.getAnimations().map((a) => ({ name: a.animationName || a.effect?.animationName || a.id, playState: a.playState, duration: a.effect?.getTiming?.().duration })),
        opacity: ms.opacity,
        pointerEvents: ms.pointerEvents
      } : null
    };
  };
  const socials = [...document.querySelectorAll('.social-material.elemental-action')].map((el) => {
    const cs = getComputedStyle(el);
    const before = getComputedStyle(el, '::before');
    const icon = el.querySelector('svg:not(.cartoon-frame__svg)');
    const motion = el.querySelector('.elemental-motion');
    return {
      label: el.getAttribute('aria-label'),
      rect: roundRect(el.getBoundingClientRect()),
      color: cs.color,
      interiorBackground: before.backgroundImage !== 'none' ? before.backgroundImage : before.backgroundColor,
      iconColor: icon ? getComputedStyle(icon).color : null,
      iconRect: icon ? roundRect(icon.getBoundingClientRect()) : null,
      motion: motion ? motion.getAnimations().map((a) => ({ name: a.animationName || a.effect?.animationName || a.id, playState: a.playState, duration: a.effect?.getTiming?.().duration })) : []
    };
  });
  return {
    theme: document.documentElement.dataset.theme,
    width: innerWidth,
    integrity: {
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight
    },
    topBefore,
    contactPausedAfterScroll: contact?.classList.contains('material-motion--paused') || false,
    elementalRunningCount: elementalAnims.length,
    elementalAnimationNames: [...new Set(elementalAnims.map((a) => a.animationName || a.effect?.animationName || a.id))],
    elementalNonCompositor: nonCompositorProps(elementalAnims),
    contactRunningCount: allCartoon.length,
    contactNonCompositor: nonCompositorProps(allCartoon),
    send: measureButton('.send-button'),
    reset: measureButton('.reset-button'),
    socialCount: socials.length,
    socials
  };
})()
