import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// usage: node framelevels.mjs <url> <theme> <width> <height> <outJson>
const [url, theme, widthArg, heightArg, outJson] = process.argv.slice(2);
const width = +widthArg, height = +heightArg, mobile = width < 600;
const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fl-'));
const chrome = spawn(chromePath, [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TARGETS = {
  'hero-orb': '#intro-profile-pic',
  'hero-panel': '.introduction-description-container',
  'project-card': '.project-card',
  'service-card': '.service-card',
  'skill-tile': '.skill-logo-name-flex',
  'certificate': '.certificate-logo-name-flex',
  'social': '.social-material',
  'contact-form': '.form-container',
};
const MEASURE = `(sel) => {
  const host = document.querySelector(sel);
  const frame = host.querySelector(':scope > .cartoon-frame');
  const fs = getComputedStyle(frame);
  const num = (v) => Math.round(parseFloat(v) * 1000) / 1000;
  const out = { level: num(fs.getPropertyValue('--fx-level')), tempo: num(fs.getPropertyValue('--fx-tempo')) };
  const hot = frame.querySelector('.cartoon-frame__hot-core');
  if (hot) out.hotCoreOpacity = num(getComputedStyle(hot).opacity);
  const core = frame.querySelector('.cartoon-frame__core');
  if (core) out.coreOpacity = num(getComputedStyle(core).opacity);
  const layer = frame.querySelector('.cartoon-frame__layer--variant-0');
  out.layerCrossfadeS = num(getComputedStyle(layer).animationDuration.split(',')[0]);
  const flick = frame.querySelector('.cartoon-frame__tongue-flicker');
  if (flick) {
    const a = flick.getAnimations()[0];
    const kf = a.effect.getKeyframes();
    out.flickerDurS = num(getComputedStyle(flick).animationDuration);
    out.flickerCount = frame.querySelectorAll('.cartoon-frame__tongue-flicker').length;
    out.flickerPeakOpacity = num(kf[1].opacity);
    out.flickerPeakTransform = kf[1].transform;
  }
  const hl = frame.querySelector('.cartoon-frame__highlights');
  if (hl) {
    out.highlightOpacity = num(getComputedStyle(hl).opacity);
    out.highlightDurS = num(getComputedStyle(hl).animationDuration);
    const crestPath = frame.querySelector('.cartoon-frame__crests path');
    if (crestPath) {
      out.crestOpacity = num(getComputedStyle(crestPath).opacity);
      const bob = frame.querySelector('.cartoon-frame__crest-bob');
      const kf = bob.getAnimations()[0].effect.getKeyframes();
      out.crestBobBaseCssPx = bob.style.getPropertyValue('--crest-bob');
      out.crestBobTransform = [kf[0].transform, kf[1].transform];
    }
    const rip = frame.querySelector('.cartoon-frame__ripple');
    const rk = rip.getAnimations()[0].effect.getKeyframes();
    out.rippleStartOpacity = num(rk[0].opacity);
    out.rippleEndTransform = rk[rk.length - 1].transform;
    out.rippleDurS = num(getComputedStyle(rip).animationDuration);
  }
  return out;
}`;
try {
  let target;
  for (let i = 0; i < 80 && !target; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) target = await r.json(); } catch {} await sleep(100); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); return r.result.result?.value ?? r.result; };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${theme === 'fire'}')` });
  await send('Page.navigate', { url });
  await sleep(4500);
  const results = {};
  for (const [name, sel] of Object.entries(TARGETS)) {
    await ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});const r=el.getBoundingClientRect();window.scrollTo(0, Math.max(0, r.top+scrollY-${Math.round(height * 0.3)}));return 1})()`);
    await sleep(900);
    const pt = await ev(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 3, y: 3 });
    await sleep(700);
    const rest = await ev(`(${MEASURE})(${JSON.stringify(sel)})`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
    await sleep(900);
    const hover = await ev(`(${MEASURE})(${JSON.stringify(sel)})`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 3, y: 3 });
    results[name] = { rest, hover };
  }
  fs.writeFileSync(outJson, JSON.stringify(results, null, 2));
  console.log('ok', outJson);
  ws.close();
} finally { chrome.kill(); setTimeout(() => fs.rmSync(userDir, { recursive: true, force: true }), 500); }
