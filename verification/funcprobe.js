(async () => {
  const out = {};
  // 1. hydration proof: effects ran -> curtain cleared after load, inert removed
  await new Promise(r => setTimeout(r, 2500));
  out.curtainGone = !document.querySelector('.loading-curtain');
  out.inertLeft = [...document.querySelectorAll('.App > *')].filter(el => el.inert).length;
  out.ariaHiddenLeft = [...document.querySelectorAll('.App > *')].filter(el => el.getAttribute('aria-hidden') === 'true' && !el.classList.contains('ambient-background')).length;

  // 2. theme toggle interactivity (proves event handlers attached = hydrated)
  const before = document.documentElement.dataset.theme;
  const toggle = document.querySelector('.theme-toggle, [class*="theme-toggle"]');
  out.toggleFound = !!toggle;
  if (toggle) {
    toggle.click();
    await new Promise(r => setTimeout(r, 400));
    out.themeFlipped = document.documentElement.dataset.theme !== before;
    out.newTheme = document.documentElement.dataset.theme;
    // flip back
    toggle.click();
    await new Promise(r => setTimeout(r, 400));
    out.themeRestored = document.documentElement.dataset.theme === before;
  }

  // 3. hash deep link: nav click + fresh state
  const projLink = document.querySelector('a[href="#projects"]');
  out.navLinkFound = !!projLink;
  if (projLink) {
    projLink.click();
    await new Promise(r => setTimeout(r, 900));
    const rect = document.querySelector('#projects').getBoundingClientRect();
    out.projectsLandedNearTop = rect.top > 0 && rect.top < 200;
    out.scrollY = Math.round(window.scrollY);
  }

  // 4. CV link sanity
  const cv = document.querySelector('.download-cv-link--fire, .download-cv-link--water');
  out.cvHref = cv?.getAttribute('href');
  out.cvDownload = cv?.getAttribute('download');

  // 5. contact form validation behaviour: submit empty -> inline errors + focus
  const form = document.querySelector('form.form');
  const sendBtn = form?.querySelector('button[type="submit"]');
  if (sendBtn) {
    sendBtn.click();
    await new Promise(r => setTimeout(r, 500));
    out.inlineErrors = document.querySelectorAll('.form-field-error').length;
    out.focusOnName = document.activeElement?.id === 'name';
    out.noBanners = !document.querySelector('.error-message');
  }

  // 6. logo link keyboard-reachable
  const logo = document.querySelector('.nav-logo');
  out.logoIsLink = logo?.tagName === 'A';
  out.logoAriaName = logo?.getAttribute('aria-label') ?? null;
  return out;
})()
