(async () => {
  const cards = ['card1','card2','card3','card4'].map(cls => {
    const el = document.querySelector('.social-container .' + cls);
    if (!el) return { cls, missing: true };
    const cs = getComputedStyle(el);
    return {
      cls,
      tag: el.tagName,
      href: el.getAttribute('href'),
      target: el.getAttribute('target'),
      rel: el.getAttribute('rel'),
      ariaLabel: el.getAttribute('aria-label'),
      width: cs.width, height: cs.height,
      color: cs.color,
      textDecoration: cs.textDecorationLine,
      display: cs.display,
      cursor: cs.cursor,
      hasFrameChild: el.children.length >= 2,
    };
  });
  let hoverRule = false, focusRule = false;
  for (const sheet of document.styleSheets) {
    try {
      for (const rule of sheet.cssRules) {
        if (rule.selectorText && rule.selectorText.includes('.card1:hover')) hoverRule = true;
        if (rule.selectorText && rule.selectorText.includes('.card1:focus-visible')) focusRule = true;
      }
    } catch {}
  }
  return { cards, hoverRulePresent: hoverRule, focusRulePresent: focusRule };
})()
