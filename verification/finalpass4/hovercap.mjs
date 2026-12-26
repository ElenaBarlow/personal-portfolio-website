import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// usage: node hovercap.mjs <url> <outDir> <theme> <width> <height> <scrollSel> <hoverSel> <label> <timesCsv> [clipSel]
const [url, outDir, theme, widthArg, heightArg, scrollSel, hoverSel, label, timesCsv, clipSel] = process.argv.slice(2);
const width = +widthArg, height = +heightArg, mobile = width < 600;
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hc-'));
fs.mkdirSync(outDir, { recursive: true });
const chrome = spawn(chromePath, [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let target;
  for (let i = 0; i < 80 && !target; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) target = await r.json(); } catch {} await sleep(100); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  const ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result?.value;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${theme === 'fire'}')` });
  await send('Page.navigate', { url });
  await sleep(4500);
  const y = await ev(`(()=>{const el=document.querySelector(${JSON.stringify(scrollSel)});const r=el.getBoundingClientRect();return Math.max(0,Math.round(r.top+scrollY-${Math.round(height * 0.3)}))})()`);
  await ev(`window.scrollTo(0, ${y}); 0`);
  await sleep(800);
  const pt = await ev(`(()=>{const el=document.querySelector(${JSON.stringify(hoverSel)});const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  let clip;
  if (clipSel) { clip = await ev(`(()=>{const r=document.querySelector(${JSON.stringify(clipSel)}).getBoundingClientRect();return {x:Math.max(0,r.left-60),y:Math.max(0,r.top-200),width:r.width+120,height:r.height+280,scale:1}})()`); console.log(JSON.stringify(clip)); }
  const times = timesCsv.split(',').map(Number);
  if (times[0] < 0) { // negative first entry = rest shot
    const shot = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, y: clip.y + (await ev('scrollY')) } } : {}) });
    fs.writeFileSync(path.join(outDir, `${label}-rest-${theme}-${width}.png`), Buffer.from(shot.result.data, 'base64'));
    times.shift();
  }
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x - 40, y: pt.y - 40 });
  await sleep(150);
  const t0 = Date.now();
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
  for (const t of times) {
    const wait = t - (Date.now() - t0);
    if (wait > 0) await sleep(wait);
    const shot = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, y: clip.y + (await ev('scrollY')) } } : {}) });
    fs.writeFileSync(path.join(outDir, `${label}-${t}ms-${theme}-${width}.png`), Buffer.from(shot.result.data, 'base64'));
    console.log('saved', label, t, 'actual', Date.now() - t0);
  }
  ws.close();
} finally { chrome.kill(); setTimeout(() => fs.rmSync(userDir, { recursive: true, force: true }), 500); }
