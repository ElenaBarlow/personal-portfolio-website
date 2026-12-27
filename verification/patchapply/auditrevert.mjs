// Verify the partial revert: icons back to first-patch behavior, form edges gone,
// CTA flames + close ring intact.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = 'http://localhost:5173/';
const port = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ar-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--headless=new', '--window-size=1440,900', 'about:blank'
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
    return r.result.result?.value;
  };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url });
  await sleep(4500);

  const probe = () => ev(`(()=>{return {
    theme: document.documentElement.dataset.theme,
    icon32present: !!document.getElementById('app-icon-32'),
    icon16present: !!document.getElementById('app-icon-16'),
    manifestId: !!document.getElementById('app-manifest'),
    manifestHref: (document.getElementById('app-manifest')||document.querySelector('link[rel=manifest]'))?.getAttribute('href'),
    svgIcon: document.getElementById('app-icon-svg')?.getAttribute('href'),
    touchIcon: document.getElementById('app-icon-touch')?.getAttribute('href'),
    fieldEdges: document.querySelectorAll('.field-edge').length,
    tonguesPresent: document.querySelectorAll('.about-cta__tongues').length,
    oldFlamePresent: !!document.querySelector('.about-cta__flame')
  }})()`);
  const fire = await probe();

  // CTA hover check
  await ev(`document.querySelector('.about-cta')?.scrollIntoView({block:'center'}); 0`);
  await sleep(700);
  const cta = await ev(`(()=>{const el=document.querySelector('.about-cta');const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
  if (cta) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cta.x + cta.w / 2, y: cta.y + cta.h / 2 });
  await sleep(900);
  const ctaHover = await ev(`(()=>{const run=document.querySelector('.about-cta__run--fire');const t=document.querySelector('.about-cta__tongues--front');if(!run||!t)return null;const cs=getComputedStyle(run);return {opacity:cs.opacity,tongueAnim:getComputedStyle(t).animationName}})()`);

  // close ring check
  await ev(`document.querySelector('.about-cta')?.click(); 0`);
  await sleep(1400);
  const closeRing = await ev(`(()=>{const b=document.querySelector('.popup .close');if(!b)return null;const r=b.getBoundingClientRect();return {w:r.width,h:r.height,ring:!!b.querySelector('.close__ring--fire'),ringPaths:b.querySelectorAll('.close__ring path').length}})()`);

  // toggle water, re-probe icons
  await ev(`document.querySelector('.theme-toggle__half--water')?.click() ?? document.querySelector('.theme-toggle')?.click(); 0`);
  await sleep(2000);
  const water = await probe();

  console.log(JSON.stringify({ fire, water, ctaHover, closeRing }, null, 1));
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400);
}
