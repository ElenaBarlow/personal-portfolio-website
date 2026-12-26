import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
// usage: node tethercap.mjs <url> <outDir> <theme> <width> <height> <navText> <label> <timesCsv>
const [url, outDir, theme, widthArg, heightArg, navText, label, timesCsv] = process.argv.slice(2);
const width = +widthArg, height = +heightArg, mobile = width < 600;
const port = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tc-'));
fs.mkdirSync(outDir, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let target;
  for (let i = 0; i < 80 && !target; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) target = await r.json(); } catch {} await sleep(100); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  const frames = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else if (m.method === 'Page.screencastFrame') { frames.push({ ts: m.params.metadata.timestamp, data: m.params.data, local: Date.now() }); ws.send(JSON.stringify({ id: ++id, method: 'Page.screencastFrameAck', params: { sessionId: m.params.sessionId } })); } };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  const ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result?.value;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${theme === 'fire'}')` });
  if (process.env.SLOW) await send('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{const rn=performance.now.bind(performance);const t0=rn();const k=${+process.env.SLOW};performance.now=()=>t0+(rn()-t0)*k;const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=(cb)=>raf(()=>cb(performance.now()));})()` });
  await send('Page.navigate', { url });
  await sleep(4500);
  const click = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  };
  if (mobile) {
    const b = await ev(`(()=>{const r=document.querySelector('.hamburger-toggle').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
    await click(b.x, b.y); await sleep(500);
  }
  const pt = await ev(`(()=>{const a=[...document.querySelectorAll('.nav-item')].find(e=>e.textContent.trim().startsWith(${JSON.stringify(navText)}));const r=a.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  const times = timesCsv.split(',').map(Number);
  if (process.env.LOCK) await ev(`document.documentElement.style.overflow='clip'; 0`);
  const tClick = Date.now();
  await click(pt.x, pt.y);
  const shots = [];
  while (Date.now() - tClick < (process.env.SLOW ? 4200 : 1700)) {
    const now = Date.now() - tClick;
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70, optimizeForSpeed: true });
    const info = await ev(`({y:Math.round(scrollY), overlay: !!document.querySelector('body > svg[aria-hidden]')})`);
    shots.push({ t: now, data: shot.result.data, info });
  }
  console.log('shots', shots.map((x) => `${x.t}ms y=${x.info.y} ov=${x.info.overlay}`).join(' | '));
  shots.forEach((x, i) => fs.writeFileSync(path.join(outDir, `${label}-${String(i).padStart(2, '0')}-${x.t}ms-${theme}-${width}.jpg`), Buffer.from(x.data, 'base64')));
  await sleep(1200);
  console.log('after', JSON.stringify(await ev(`({y:Math.round(scrollY),hash:location.hash,overlay:!!document.querySelector('body > svg[aria-hidden]')})`)));
  ws.close();
} finally { chrome.kill(); setTimeout(() => fs.rmSync(userDir, { recursive: true, force: true }), 500); }
