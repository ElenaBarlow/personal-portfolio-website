(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const burger = document.querySelector('.hamburger-toggle');
  const mobile = getComputedStyle(burger).display !== 'none';
  if (mobile) { burger.click(); await sleep(500); }
  const items = [...document.querySelectorAll('.nav-item')];
  const rects = items.map((a) => a.getBoundingClientRect());
  const cs = getComputedStyle(items[0]);
  const lineH = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
  const nav = document.querySelector('.navbar-nav').getBoundingClientRect();
  const logo = document.querySelector('.nav-logo').getBoundingClientRect();
  const toggle = document.querySelector('.theme-toggle').getBoundingClientRect();
  const tops = [...new Set(rects.map((r) => Math.round(r.top)))];
  return {
    innerWidth, mobileMenu: mobile,
    fontSize: cs.fontSize, fontFamily: cs.fontFamily.split(',')[0], padding: cs.paddingLeft,
    itemHeights: rects.map((r) => Math.round(r.height)), itemWidths: rects.map((r) => Math.round(r.width)),
    singleLineEach: rects.every((r) => r.height < parseFloat(cs.fontSize) * 3.2),
    distinctRowTops: tops.length,
    onOneRow: mobile ? 'column (menu)' : tops.length === 1,
    navRows: { logoTop: Math.round(logo.top), toggleTop: Math.round(toggle.top), navTop: Math.round(nav.top) },
    maxRight: Math.round(Math.max(...rects.map((r) => r.right), toggle.right)), 
    scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth,
    horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
  };
})()
