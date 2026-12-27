(async () => {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const out = {};

  // 1. Count Firestore-bound network traffic by patching fetch + XHR
  let firestoreHits = 0;
  const count = (url) => { if (String(url).includes('firestore')) firestoreHits++; };
  const of = window.fetch;
  window.fetch = function (...a) { count(a[0] && a[0].url ? a[0].url : a[0]); return of.apply(this, a); };
  const osend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (...a) { count(this.__url || ''); return osend.apply(this, a); };
  const oopen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, url, ...rest) { this.__url = url; return oopen.call(this, m, url, ...rest); };

  // 2. Trap field stealth checks
  const trap = document.getElementById('company_url_confirm');
  const wrap = trap.closest('.form-website-wrap');
  const wrapCS = getComputedStyle(wrap);
  const rect = wrap.getBoundingClientRect();
  out.stealth = {
    exists: !!trap,
    inputDisplay: getComputedStyle(trap).display,      // must NOT be none (bots skip those)
    wrapDisplay: wrapCS.display,                        // must NOT be none
    visibility: wrapCS.visibility,
    offscreen: rect.right < 0 || rect.bottom < 0,       // visually hidden by position
    rect: { x: Math.round(rect.x), y: Math.round(rect.y), w: rect.width, h: rect.height },
    ariaHidden: wrap.getAttribute('aria-hidden'),
    tabIndex: trap.tabIndex,
    name: trap.name,
    autoComplete: trap.getAttribute('autocomplete'),
  };

  // 3. Tab-order check: tab through the whole form, never land on website
  const form = trap.closest('form');
  const first = form.querySelector('input:not(#company_url_confirm), textarea, button');
  first.focus();
  const tabStops = [];
  for (let i = 0; i < 12; i++) {
    const ev = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    // simulate real tab order via focusable elements instead
    break;
  }
  const focusables = [...form.querySelectorAll('input, textarea, button, select, a[href]')]
    .filter(el => el.tabIndex >= 0 && !el.disabled)
    .map(el => el.id || el.name || el.className);
  out.tabOrderIncludesWebsite = focusables.includes('company_url_confirm');
  out.focusableIds = focusables;

  const setVal = (el, v) => {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const fillReal = () => {
    setVal(document.getElementById('name'), 'Trap Test User');
    setVal(document.getElementById('mail'), 'traptest@example.com');
    setVal(document.getElementById('message'), 'probe message');
  };
  const submitAndWait = async () => {
    form.querySelector('button[type=submit], button:not([type])').click();
    await sleep(5000);
    const status = document.querySelector('[role=status]');
    return status ? status.textContent.trim() : '(no status message)';
  };

  // TEST A: trap filled -> fake success, zero firestore writes
  fillReal();
  setVal(trap, 'http://spam.example.com');
  let before = firestoreHits;
  out.trapTest = {
    successMessage: await submitAndWait(),
    firestoreRequests: firestoreHits - before,
  };

  // TEST B: normal send, trap empty -> real success, firestore write happens
  fillReal();
  before = firestoreHits;
  out.normalTest = {
    successMessage: await submitAndWait(),
    firestoreRequests: firestoreHits - before,
  };

  return out;
})()
