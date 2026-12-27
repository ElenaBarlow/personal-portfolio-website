// Launched HEADED chrome (visible window), capture runtime state in both themes.
// Tab strip screenshots are taken separately via PIL ImageGrab.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const [url] = process.argv.slice(2);
const port = 9700 + Math.floor(Math.random() * 200);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--window-position=0,0', '--window-size=760,480', '--force-device-scale-factor=1', 'about:blank'
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let target;
  for (let i = 0; i < 100 && !target; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/json/list`); if (r.ok) { const list = await r.json(); target = list.find((t) => t.type === 'page'); } } catch {} await sleep(100); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); return r.result.result?.value ?? r.result; };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url });
  await sleep(5000);
  const state = () => ev(`(()=>{return {theme: document.documentElement.dataset.theme, favicon: document.getElementById('theme-favicon')?.href, manifest: document.getElementById('theme-manifest')?.href, themeColor: document.getElementById('theme-color-meta')?.content, title: document.title, iconLinks: [...document.querySelectorAll('link[rel~=icon]')].map(l=>l.href)}})()`);
  const fire = await state();
  fs.writeFileSync('tabproof-fire-ready', '1');
  console.log('FIRE-READY');
  // wait for the python capture to signal, then toggle
  for (let i = 0; i < 100 && !fs.existsSync('tabproof-grabbed-fire'); i++) await sleep(200);
  await ev(`document.querySelector('.theme-toggle__half--water').click(); 0`);
  await sleep(2500);
  const water = await state();
  fs.writeFileSync('tabproof-water-ready', '1'); console.log('WATER-READY');
  for (let i = 0; i < 100 && !fs.existsSync('tabproof-grabbed-water'); i++) await sleep(200);
  console.log(JSON.stringify({ fire, water }));
  ws.close();
} finally { chrome.kill(); setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400); }
