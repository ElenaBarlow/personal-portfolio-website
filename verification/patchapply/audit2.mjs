// Comprehensive audit of the four changes from the second patch.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = 'http://localhost:5173/';
const outDir = 'verification/patchapply/shots';
const port = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'a2-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--headless=new', '--window-size=1440,900', '--force-device-scale-factor=1', '--hide-scrollbars', 'about:blank'
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let target;
  for (let i = 0; i < 100 && !target; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (r.ok) { const list = await r.json(); target = list.find((t) => t.type === 'page'); }
    } catch {}
    await sleep(100);
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) return { __err: JSON.stringify(r.result.exceptionDetails).slice(0, 300) };
    return r.result.result?.value;
  };
  await send('Page.enable'); await send('Runtime.enable');
  const shot = async (name, clip) => {
    const params = { format: 'png' };
    if (clip) params.clip = { ...clip, scale: 1 };
    const r = await send('Page.captureScreenshot', params);
    fs.writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.result.data, 'base64'));
  };

  const iconState = () => ev(`(()=>{return {
    theme: document.documentElement.dataset.theme,
    icon32: document.getElementById('app-icon-32')?.getAttribute('href'),
    icon16: document.getElementById('app-icon-16')?.getAttribute('href'),
    svg: document.getElementById('app-icon-svg')?.getAttribute('href'),
    touch: document.getElementById('app-icon-touch')?.getAttribute('href'),
    manifest: document.getElementById('app-manifest')?.getAttribute('href')
  }})()`);

  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  await sleep(4500);
  const iconsFire = await iconState();

  // check manifest content fetch
  const manifestFire = await ev(`fetch('/manifest-fire.json').then(r=>r.json()).then(j=>j.icons.map(i=>i.src+'|'+i.sizes+'|'+i.purpose))`);
  const manifestWater = await ev(`fetch('/manifest-water.json').then(r=>r.json()).then(j=>j.icons.map(i=>i.src+'|'+i.sizes+'|'+i.purpose))`);
  // check icon files exist
  const iconFiles = await ev(`Promise.all(['/icons/icon-fire-16.png','/icons/icon-fire-32.png','/icons/icon-fire-180.png','/icons/icon-fire-192.png','/icons/icon-fire-512.png','/icons/icon-water-16.png','/icons/icon-water-32.png','/icons/icon-water-180.png','/icons/icon-water-192.png','/icons/icon-water-512.png','/favicon.ico'].map(u=>fetch(u).then(r=>u+':'+r.status)))`);

  // CTA know-more: locate, measure, hover, capture frames
  const ctaInfo = await ev(`(()=>{const el=document.querySelector('.about-cta');if(!el)return null;el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
  await sleep(600);
  const ctaRest = await ev(`(()=>{const run=document.querySelector('.about-cta__run--fire');if(!run)return null;const cs=getComputedStyle(run);return {opacity:cs.opacity,transform:cs.transform,display:cs.display}})()`);
  // hover via mouse
  if (ctaInfo) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: ctaInfo.x + ctaInfo.w / 2, y: ctaInfo.y + ctaInfo.h / 2 });
    await sleep(1000);
  }
  const ctaHover = await ev(`(()=>{const run=document.querySelector('.about-cta__run--fire');const t=document.querySelector('.about-cta__tongues--front');if(!run)return null;const cs=getComputedStyle(run);const ct=getComputedStyle(t);return {opacity:cs.opacity,transform:cs.transform,tongueAnim:ct.animationName,tongueDur:ct.animationDuration}})()`);
  if (ctaInfo) await shot('cta-fire-hover', { x: ctaInfo.x - 20, y: ctaInfo.y - 20, width: ctaInfo.w + 40, height: ctaInfo.h + 40 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 10, y: 10 });

  // popup close button: open the popup first
  await ev(`document.querySelector('.about-cta')?.click(); 0`);
  await sleep(1500);
  const closeInfo = await ev(`(()=>{const b=document.querySelector('.popup .close');if(!b)return null;const r=b.getBoundingClientRect();const ring=b.querySelector('.close__ring');return {w:r.width,h:r.height,x:r.x,y:r.y,hasRing:!!ring,ringCls:ring?.className}})()`);
  // focus ring check
  await ev(`document.querySelector('.popup .close')?.focus(); 0`);
  await sleep(400);
  const focusRing = await ev(`(()=>{const b=document.querySelector('.popup .close');const cs=getComputedStyle(b);return {outline:cs.outlineStyle,outlineWidth:cs.outlineWidth,focused:document.activeElement===b}})()`);
  if (closeInfo) await shot('close-focus-fire', { x: closeInfo.x - 30, y: closeInfo.y - 30, width: closeInfo.w + 60, height: closeInfo.h + 60 });
  // hover state for flame ring
  if (closeInfo) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: closeInfo.x + closeInfo.w / 2, y: closeInfo.y + closeInfo.h / 2 });
    await sleep(700);
    await shot('close-hover-fire', { x: closeInfo.x - 30, y: closeInfo.y - 30, width: closeInfo.w + 60, height: closeInfo.h + 60 });
    const ringAnim = await ev(`(()=>{const p=document.querySelector('.close__ring--fire path');if(!p)return null;const cs=getComputedStyle(p);return {anim:cs.animationName}})()`);
    // click centre closes popup
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: closeInfo.x + closeInfo.w / 2, y: closeInfo.y + closeInfo.h / 2, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: closeInfo.x + closeInfo.w / 2, y: closeInfo.y + closeInfo.h / 2, button: 'left', clickCount: 1 });
    await sleep(1000);
    var popupClosed = await ev(`!document.querySelector('.popup')?.classList.contains('open') && getComputedStyle(document.querySelector('.popup')||document.body).visibility !== 'visible' ? true : (document.querySelector('.popup.show, .popup.open, .popup.active') ? false : !document.querySelector('.overlay.show, .overlay.open, .overlay.active'))`);
    var ringAnimFire = ringAnim;
  }

  // contact form edges
  await ev(`document.querySelector('.contact-form-material input')?.scrollIntoView({block:'center'}); 0`);
  await sleep(600);
  const edgeRest = await ev(`(()=>{const fe=document.querySelector('.field-edge');if(!fe)return null;const i=fe.querySelector('i');const cs=getComputedStyle(i,'::before');return {anim:cs.animationName,opacity:getComputedStyle(i).opacity,count:document.querySelectorAll('.field-edge').length}})()`);
  const inp = await ev(`(()=>{const el=document.querySelector('.contact-form-material input');const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
  if (inp) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: inp.x + inp.w / 2, y: inp.y + inp.h / 2 });
    await sleep(700);
    await shot('field-edge-hover', { x: inp.x - 15, y: inp.y - 20, width: inp.w + 30, height: inp.h + 30 });
  }
  const edgeHover = await ev(`(()=>{const fe=document.querySelector('.field-edge');const i=fe.querySelector('i');const cs=getComputedStyle(i,'::before');return {anim:cs.animationName,opacity:getComputedStyle(i).opacity}})()`);

  // toggle water
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 10, y: 10 });
  await ev(`document.querySelector('.theme-toggle__half--water')?.click() ?? document.querySelector('.theme-toggle')?.click(); 0`);
  await sleep(2000);
  const iconsWater = await iconState();

  // reduced motion pass
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.navigate', { url });
  await sleep(4000);
  const rmInfo = await ev(`(()=>{const run=document.querySelector('.about-cta__run--fire');const fe=document.querySelector('.field-edge i');const cs=run?getComputedStyle(run):null;const fi=fe?getComputedStyle(fe,'::before'):null;return {ctaDisplay:cs?.display,ctaOpacity:cs?.opacity,edgeAnim:fi?.animationName}})()`);

  console.log(JSON.stringify({ iconsFire, iconsWater, manifestFire, manifestWater, iconFiles, ctaRest, ctaHover, closeInfo, focusRing, ringAnimFire, popupClosed, edgeRest, edgeHover, reducedMotion: rmInfo }, null, 1));
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400);
}
