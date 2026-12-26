(async () => {
  (() => {
    const el = document.querySelector('.download-cv-link');
    if (!el) return;
    const r = el.getBoundingClientRect();
    window.scrollTo(0, Math.max(0, r.top + window.scrollY - (window.innerHeight - r.height) / 2));
  })();
  await new Promise((resolve) => setTimeout(resolve, 1100));
  const clsOf = (el) => ((el?.className?.baseVal || el?.className || '').toString());
  const link = document.querySelector('.download-cv-link');
  const linkRect = link?.getBoundingClientRect();
  const label = link?.querySelector('.download-cv-link__label');
  const labelRect = label?.getBoundingClientRect();
  const labelStyle = label ? getComputedStyle(label) : null;
  const animations = document.getAnimations();
  const inDownload = animations.filter((a) => {
    const target = a.effect?.target;
    return target && link && (target === link || link.contains(target) || clsOf(target).includes('btn__') || clsOf(target).includes('cv-water'));
  });
  const nonCompositor = inDownload.filter((a) => {
    const props = (a.effect?.getKeyframes?.() || []).flatMap((k) => Object.keys(k)).filter((p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p));
    return props.some((p) => !['opacity', 'transform', 'translate', 'rotate', 'scale'].includes(p));
  }).map((a) => ({ name: a.animationName, state: a.playState, target: clsOf(a.effect?.target).slice(0, 80) }));
  const runningDownload = inDownload.filter((a) => a.playState === 'running');
  const cartoonRunning = animations.filter((a) => clsOf(a.effect?.target).includes('cartoon-frame') && a.playState === 'running');
  const cartoonNonCompositor = [];
  animations.forEach((a) => {
    if (!clsOf(a.effect?.target).includes('cartoon-frame') || a.playState !== 'running') return;
    const props = (a.effect?.getKeyframes?.() || []).flatMap((k) => Object.keys(k)).filter((p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p));
    const bad = props.filter((p) => !['opacity', 'transform', 'translate', 'rotate', 'scale'].includes(p));
    if (bad.length) cartoonNonCompositor.push({ name: a.animationName, bad });
  });
  const filter = document.querySelector('svg.effects filter#fire');
  const cs = link ? getComputedStyle(link) : null;
  return {
    theme: document.documentElement.dataset.theme || (localStorage.getItem('isFireTheme') === 'true' ? 'fire' : 'water'),
    viewport: { width: innerWidth, height: innerHeight },
    link: link ? {
      tag: link.tagName,
      classes: clsOf(link),
      href: link.getAttribute('href'),
      download: link.getAttribute('download'),
      nestedButton: !!link.querySelector('button'),
      rect: linkRect ? { x: Math.round(linkRect.x * 10) / 10, y: Math.round(linkRect.y * 10) / 10, width: Math.round(linkRect.width * 10) / 10, height: Math.round(linkRect.height * 10) / 10 } : null,
      position: cs?.position,
      filter: cs?.filter,
      outlineWidth: cs?.outlineWidth,
      outlineStyle: cs?.outlineStyle
    } : null,
    label: label ? {
      text: label.textContent.trim().replace(/\s+/g, ' '),
      rect: labelRect ? { width: Math.round(labelRect.width * 10) / 10, height: Math.round(labelRect.height * 10) / 10 } : null,
      fontFamily: labelStyle.fontFamily,
      fontSize: labelStyle.fontSize,
      color: labelStyle.color,
      background: labelStyle.backgroundColor,
      withinViewport: labelRect ? labelRect.width <= innerWidth && labelRect.left >= -1 && labelRect.right <= innerWidth + 1 && labelRect.top >= -1 && labelRect.bottom <= innerHeight + 1 : null
    } : null,
    fire: {
      particleCount: document.querySelectorAll('.btn__p').length,
      flameWrapper: !!document.querySelector('.btn__flame'),
      filterPresent: !!filter,
      filterPrimitives: filter ? [...filter.children].map((el) => el.tagName) : [],
      blendPresent: !!filter?.querySelector('feBlend'),
      blurDeviation: filter?.querySelector('feGaussianBlur')?.getAttribute('stdDeviation') || null,
      matrixValues: filter?.querySelector('feColorMatrix')?.getAttribute('values') || null
    },
    water: {
      waveElement: !!document.querySelector('.download-cv-link--water .download-cv-link__water'),
      waveRunningAnimations: runningDownload.filter((a) => ['animate', 'water-animate'].includes(a.animationName)).length
    },
    animations: {
      totalRunning: animations.filter((a) => a.playState === 'running').length,
      downloadRunning: runningDownload.length,
      downloadNames: [...new Set(runningDownload.map((a) => a.animationName))],
      downloadNonCompositor: nonCompositor,
      cartoonRunning: cartoonRunning.length,
      cartoonNonCompositor,
      pausedHosts: document.querySelectorAll('.material-motion--paused').length,
      frameCount: document.querySelectorAll('.cartoon-frame').length
    }
  };
})()
