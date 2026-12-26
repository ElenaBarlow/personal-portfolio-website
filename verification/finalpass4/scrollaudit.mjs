import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
// usage: node scrollaudit.mjs <url> <theme> <width> <height> <out> [reduced]
const [url, theme, widthArg, heightArg, outJson, reduced] = process.argv.slice(2);
const width = +widthArg, height = +heightArg, mobile = width < 600;
const port = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sa-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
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
  if (reduced) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${theme === 'fire'}')` });
  await send('Page.navigate', { url });
  await sleep(4500);
  const SEL = '.project-card:has(img[src*="cafe"])';
  await ev(`(()=>{const r=document.querySelector(${JSON.stringify(SEL)}).getBoundingClientRect();window.scrollTo(0,Math.max(0,r.top+scrollY-${Math.round(height * 0.3)}));return 1})()`);
  await sleep(1500);
  const pt = await ev(`(()=>{const r=document.querySelector(${JSON.stringify(SEL)}).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  const sample = () => ev(`(()=>{const c=document.querySelector(${JSON.stringify(SEL)});const img=c.querySelector('.card-image__shot');const box=c.querySelector('.card-image');const m=new DOMMatrix(getComputedStyle(img).transform);return {ty:Math.round(m.m42*10)/10,boxH:Math.round(box.getBoundingClientRect().height*10)/10,imgH:Math.round(img.getBoundingClientRect().height*10)/10,target:Math.round((box.getBoundingClientRect().height-img.getBoundingClientRect().height)*10)/10,natural:[img.naturalWidth,img.naturalHeight]}})()`);
  const out = { rest: await sample(), hover: [], leave: [] };
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
  let t0 = Date.now();
  for (const t of [500, 1500, 2500, 3500, 4500, 5600, 7000]) { await sleep(Math.max(0, t - (Date.now() - t0))); out.hover.push({ t, ...(await sample()) }); }
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 3, y: 3 });
  t0 = Date.now();
  for (const t of [200, 500, 900, 1500]) { await sleep(Math.max(0, t - (Date.now() - t0))); out.leave.push({ t, ...(await sample()) }); }
  fs.writeFileSync(outJson, JSON.stringify(out, null, 2));
  console.log(outJson, 'rest', out.rest.ty, 'end', out.hover.at(-1).ty, 'target', out.rest.target);
  ws.close();
} finally { chrome.kill(); setTimeout(() => fs.rmSync(userDir, { recursive: true, force: true }), 500); }
