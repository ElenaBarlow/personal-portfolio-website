// Headed chrome with explicit window placement via CDP Browser.setWindowBounds.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const url = 'http://localhost:5173/';
const WIN = { x: 100, y: 100, w: 760, h: 480 };
const port = 9900 + Math.floor(Math.random() * 90);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  `--window-position=${WIN.x},${WIN.y}`, `--window-size=${WIN.w},${WIN.h}`, '--force-device-scale-factor=1', 'about:blank'
], { stdio: 'ignore' });
fs.writeFileSync('verification/patchapply/tp-chrome-pid', String(chrome.pid));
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

  // normalize + place window exactly
  const win = await send('Browser.getWindowForTarget', { targetId: target.id });
  const windowId = win.result?.windowId ?? win.windowId;
  await send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal' } });
  await sleep(600);
  const check = await send('Browser.getWindowForTarget', { targetId: target.id });
  console.log('window bounds:', JSON.stringify(check.result?.bounds ?? check.bounds));

  await send('Page.navigate', { url });
  await sleep(5000);
  // bring to front
  await send('Page.bringToFront');
  await sleep(500);
  fs.writeFileSync('verification/patchapply/tp-fire-ready', '1');
  for (let i = 0; i < 150 && !fs.existsSync('verification/patchapply/tp-grabbed-fire'); i++) await sleep(200);
  await ev(`document.querySelector('.theme-toggle__half--water')?.click() ?? document.querySelector('.theme-toggle')?.click(); 0`);
  await sleep(2500);
  await send('Page.bringToFront');
  await sleep(300);
  fs.writeFileSync('verification/patchapply/tp-water-ready', '1');
  for (let i = 0; i < 150 && !fs.existsSync('verification/patchapply/tp-grabbed-water'); i++) await sleep(200);
  console.log('DONE');
  ws.close();
} finally { chrome.kill(); setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400); }
