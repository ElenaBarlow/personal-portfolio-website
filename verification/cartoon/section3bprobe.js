(async () => {
  const clsOf = (el) => ((el?.className?.baseVal || el?.className || '').toString());
  const roundRect = (r) => r ? { x: Math.round(r.x * 100) / 100, y: Math.round(r.y * 100) / 100, width: Math.round(r.width * 100) / 100, height: Math.round(r.height * 100) / 100 } : null;
  const link = document.querySelector('.download-cv-link');
  const label = link?.querySelector('.download-cv-link__label');
  const effects = link?.querySelector('svg.effects');
  const before = link ? getComputedStyle(link, '::before') : null;
  const labelStyle = label ? getComputedStyle(label) : null;
  const integrity = {
    innerWidth,
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight
  };
  const result = {
    theme: document.documentElement.dataset.theme,
    integrity,
    button: link ? {
      classes: clsOf(link),
      rect: roundRect(link.getBoundingClientRect()),
      color: getComputedStyle(link).color,
      background: before.backgroundImage,
      borderRadius: getComputedStyle(link).borderRadius,
      overflow: getComputedStyle(link).overflow,
      nestedButton: !!link.querySelector('button')
    } : null,
    label: label ? {
      text: label.textContent.trim(),
      rect: roundRect(label.getBoundingClientRect()),
      position: labelStyle.position,
      width: labelStyle.width,
      height: labelStyle.height,
      paddingTop: labelStyle.paddingTop,
      fontSize: labelStyle.fontSize,
      fontFamily: labelStyle.fontFamily,
      color: labelStyle.color,
      whiteSpace: labelStyle.whiteSpace
    } : null,
    effects: effects ? {
      insideButton: link.contains(effects),
      rect: roundRect(effects.getBoundingClientRect()),
      pointerEvents: getComputedStyle(effects).pointerEvents,
      overflow: getComputedStyle(effects).overflow,
      filterPrimitives: [...(effects.querySelector('filter')?.children || [])].map((el) => el.tagName)
    } : { present: false },
    materialMotionCount: document.querySelectorAll('.material-motion').length,
    downloadContainerClasses: clsOf(document.querySelector('.download-btn-container')),
  };

  const pointTarget = async (selector, xFraction = 0.5) => {
    const el = document.querySelector(selector);
    if (!el) return { missing: true };
    const first = el.getBoundingClientRect();
    window.scrollTo(0, Math.max(0, first.top + window.scrollY - (innerHeight - first.height) / 2));
    await new Promise((resolve) => setTimeout(resolve, 120));
    const r = el.getBoundingClientRect();
    const x = Math.min(innerWidth - 2, Math.max(2, r.left + r.width * xFraction));
    const y = Math.min(innerHeight - 2, Math.max(2, r.top + r.height / 2));
    const hit = document.elementFromPoint(x, y);
    return {
      x: Math.round(x), y: Math.round(y),
      tag: hit?.tagName,
      className: clsOf(hit).slice(0, 90),
      insideExpected: !!(hit && (hit === el || el.contains(hit) || hit.closest?.(selector))),
      isEffects: !!(hit && hit.closest?.('svg.effects'))
    };
  };

  result.points = {
    footer: await pointTarget('.footer-flex p'),
    send: await pointTarget('.send-button'),
    reset: await pointTarget('.reset-button'),
    social: await pointTarget('.social-material')
  };
  return result;
})()
