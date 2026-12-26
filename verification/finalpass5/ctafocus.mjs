import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
// usage: node ctafocus.mjs <url> <theme> <width> <height> [shotPrefix]
const [url, theme, widthArg, heightArg, shot] = process.argv.slice(2);
const width = +widthArg, height = +heightArg, mobile = width < 600;
const port = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-'));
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
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${theme === 'fire'}')` });
  await send('Page.navigate', { url });
  await sleep(4000);
  const key = async () => { await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); };
  let found = null;
  for (let i = 0; i < 40; i++) {
    await key(); await sleep(90);
    const cls = await ev(`document.activeElement ? document.activeElement.className.toString() : ''`);
    if (cls.includes('about-cta')) { found = i + 1; break; }
  }
  const measured = await ev(`(() => { const c = document.querySelector('.about-cta'); const cs = getComputedStyle(c); return { focused: document.activeElement === c, focusVisible: c.matches(':focus-visible'), outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor, offset: cs.outlineOffset }; })()`);
  if (shot) {
    await ev(`(()=>{const r=document.querySelector('.about-cta').getBoundingClientRect();window.scrollTo(0,Math.max(0,r.top+scrollY-${Math.round(height * 0.4)}));return 1})()`);
    await sleep(400);
    const s = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${shot}-${theme}-${width}.png`, Buffer.from(s.result.data, 'base64'));
  }
  console.log(JSON.stringify({ theme, width, tabStops: found, measured }));
} finally { chrome.kill('SIGKILL'); try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }
