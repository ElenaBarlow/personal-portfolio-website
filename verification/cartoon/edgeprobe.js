(async () => {
  const selectors = {
    heroPanel: '.introduction-description-container',
    projectCard: '.project-card',
    serviceCard: '.service-card',
    contactForm: '.contact-form-material',
    themeToggle: '.theme-toggle',
    skillTile: '.skill-logo-name-flex',
    divider: '.section-divider'
  };
  const out = {};
  Object.entries(selectors).forEach(([key, selector]) => {
    const el = document.querySelector(selector);
    if (!el) { out[key] = null; return; }
    const cs = getComputedStyle(el);
    const before = getComputedStyle(el, '::before');
    const after = getComputedStyle(el, '::after');
    out[key] = {
      borderWidth: cs.borderTopWidth,
      boxShadow: cs.boxShadow,
      filter: cs.filter,
      beforeContent: before.content,
      beforeBoxShadow: before.boxShadow,
      beforeFilter: before.filter,
      afterContent: after.content,
      afterBoxShadow: after.boxShadow,
      afterFilter: after.filter
    };
  });
  return out;
})()
