import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [url, theme, widthArg] = process.argv.slice(2);
const width = +widthArg;
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9600 + Math.floor(Math.random() * 250);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hover3c-'));
const chrome = spawn(chromePath, [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let target;
  for (let i = 0; i < 80 && !target; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) target = await r.json(); } catch {}
    await sleep(100);
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  const evalJs = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result?.value;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${theme === 'fire'}')` });
  await send('Page.navigate', { url });
  await sleep(4300);
  await evalJs(`(()=>{const el=document.querySelector('.contact-form-material');window.scrollTo(0,el.getBoundingClientRect().top+scrollY-innerHeight*.08);return 1})()`);
  await sleep(700);
  const measure = async (selector) => evalJs(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});const cs=getComputedStyle(el);const before=getComputedStyle(el,'::before');const motion=el.querySelector('.elemental-motion');return {bg:cs.backgroundImage!=='none'?cs.backgroundImage:cs.backgroundColor,interior:before.backgroundImage!=='none'?before.backgroundImage:before.backgroundColor,transform:cs.transform,color:cs.color,outline:cs.outline,motionOpacity:motion?getComputedStyle(motion).opacity:null,motionDuration:motion?getComputedStyle(motion).animationDuration:null}})()`);
  const point = async (selector) => evalJs(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  const results = {};
  for (const [key, selector] of Object.entries({ send: '.send-button', reset: '.reset-button', social: '.social-material' })) {
    const before = await measure(selector);
    const pt = await point(selector);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
    await sleep(450);
    const hover = await measure(selector);
    results[key] = { before, hover };
  }
  const focusInfo = await evalJs(`(()=>{const out={};for(const [key,sel] of Object.entries({send:'.send-button',reset:'.reset-button',social:'.social-material'})){const el=document.querySelector(sel);el.focus();const cs=getComputedStyle(el);out[key]={active:document.activeElement===el,outline:cs.outline,outlineColor:cs.outlineColor,outlineWidth:cs.outlineWidth};el.blur()}return out})()`);
  console.log(JSON.stringify({ theme, width, results, focusInfo }, null, 2));
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => fs.rmSync(userDir, { recursive: true, force: true }), 500);
}
