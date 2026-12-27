// Focused feature captures: measure and capture atomically in viewport space.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = 'http://localhost:5173/';
const outDir = 'verification/patchapply/shots';
const port = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-'));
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
    if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300));
    return r.result.result?.value;
  };
  await send('Page.enable'); await send('Runtime.enable');
  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.result.data, 'base64'));
  };
  const rectOf = (sel) => ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);

  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  await sleep(4500);

  // --- CTA hover flames (fire) ---
  await ev(`document.querySelector('.about-cta')?.scrollIntoView({block:'center'}); 0`);
  await sleep(800);
  const cta = await rectOf('.about-cta');
  if (cta) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cta.x + cta.w / 2, y: cta.y + cta.h / 2 });
    await sleep(1100);
    await shot('full-cta-fire-hover');
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 });
  }

  // --- popup close button ---
  if (cta) {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: cta.x + cta.w / 2, y: cta.y + cta.h / 2, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: cta.x + cta.w / 2, y: cta.y + cta.h / 2, button: 'left', clickCount: 1 });
  }
  await sleep(1600);
  const closeBtn = await rectOf('.popup .close');
  if (closeBtn) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: closeBtn.x + closeBtn.w / 2, y: closeBtn.y + closeBtn.h / 2 });
    await sleep(800);
    await shot('full-close-hover-fire');
    await ev(`document.querySelector('.popup .close')?.focus(); 0`);
    await sleep(400);
    await shot('full-close-focus-fire');
    // close popup again
    await ev(`document.querySelector('.popup .close')?.click(); 0`);
    await sleep(800);
  }

  // --- contact form field edge ---
  await ev(`document.querySelector('.contact-form-material input')?.scrollIntoView({block:'center'}); 0`);
  await sleep(800);
  const inp = await rectOf('.contact-form-material input');
  if (inp) {
    await shot('full-field-rest');
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: inp.x + inp.w / 2, y: inp.y + inp.h / 2 });
    await sleep(800);
    await shot('full-field-hover-fire');
  }

  // --- water theme variants ---
  await ev(`document.querySelector('.theme-toggle__half--water')?.click() ?? document.querySelector('.theme-toggle')?.click(); 0`);
  await sleep(2200);
  const inp2 = await rectOf('.contact-form-material input');
  if (inp2) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: inp2.x + inp2.w / 2, y: inp2.y + inp2.h / 2 });
    await sleep(800);
    await shot('full-field-hover-water');
  }
  // close ring water
  await ev(`document.querySelector('.about-cta')?.scrollIntoView({block:'center'}); 0`);
  await sleep(600);
  const cta2 = await rectOf('.about-cta');
  if (cta2) {
    await ev(`document.querySelector('.about-cta')?.click(); 0`);
    await sleep(1500);
    const cb2 = await rectOf('.popup .close');
    if (cb2) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cb2.x + cb2.w / 2, y: cb2.y + cb2.h / 2 });
      await sleep(800);
      await shot('full-close-hover-water');
    }
  }
  console.log('DONE', JSON.stringify({ cta, closeBtn, inp }));
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400);
}
