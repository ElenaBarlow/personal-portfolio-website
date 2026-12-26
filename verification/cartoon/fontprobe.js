(async () => {
  const selectors = {
    body: 'body',
    navLink: '.nav-item',
    heroDescription: '.introduction-description-h3',
    heroLink: '.about-me-popup a',
    downloadButton: '.download-cv-link',
    skillLabel: '.skill-logo-name-flex p, .skill-logo-name-flex h3, .skill-logo-name-flex',
    projectTitle: '.project-card h3, .project-card .card-title',
    projectBody: '.project-card p',
    serviceTitle: '.service-card h3',
    serviceBody: '.service-card p',
    contactHeading: '.contact-h1, .form-container h2, .form-container h3',
    input: '.material-input',
    sendButton: '.form-container button[type="submit"], .form-container .send',
    accordionButton: '.accordion-item-header',
    popupQuote: '.popup-quote'
  };
  const out = {};
  Object.entries(selectors).forEach(([key, selector]) => {
    const el = document.querySelector(selector);
    out[key] = el ? getComputedStyle(el).fontFamily : null;
  });
  return out;
})()
