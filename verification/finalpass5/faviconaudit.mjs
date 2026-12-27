import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const [url, widthArg, heightArg] = process.argv.slice(2);
const width = +widthArg, height = +heightArg, mobile = width < 600;
const port = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fv-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
  await send('Page.navigate', { url });
  await sleep(4000);
  const state = () => ev(`(()=>{return {theme: document.documentElement.dataset.theme, favicon: document.getElementById('theme-favicon')?.href, apple: document.getElementById('theme-apple-touch-icon')?.href, title: document.title, logoSrc: document.querySelector('.nav-logo img')?.getAttribute('src'), logoBox: (()=>{const r=document.querySelector('.nav-logo img').getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})(), scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth}})()`);
  const fire = await state();
  // switch to water
  await ev(`document.querySelector('.theme-toggle__half--water').click(); 0`);
  await sleep(1200);
  const water = await state();
  // fetch the favicon URLs to confirm they exist
  const fireFetch = await ev(`fetch('/favicon-fire-32.png').then(r=>r.status)`);
  const waterFetch = await ev(`fetch('/favicon-water-32.png').then(r=>r.status)`);
  const iconFetch = await ev(`fetch('/icon-fire-512.png').then(r=>r.status)`);
  console.log(JSON.stringify({ width, fire, water, fireFetch, waterFetch, iconFetch }));
} finally { chrome.kill(); setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400); }
