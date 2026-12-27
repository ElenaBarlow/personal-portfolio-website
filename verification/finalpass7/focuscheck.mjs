import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const [url] = process.argv.slice(2);
const port = 9100 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-'));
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
  const out = {};
  for (const theme of ['fire', 'water']) {
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url });
    await sleep(4000);
    const cur = await ev(`document.documentElement.dataset.theme`);
    if (cur !== theme) { await ev(`document.querySelector('.theme-toggle__half--${theme}')?.click(); 0`); await sleep(1200); }
    // real hover: move mouse over the mark
    const pos = await ev(`(()=>{const r = document.querySelector('.nav-home svg').getBoundingClientRect(); return {x: r.x + r.width/2, y: r.y + r.height/2}})()`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pos.x, y: pos.y });
    await sleep(500);
    const hoverColor = await ev(`getComputedStyle(document.querySelector('.nav-home')).color`);
    const matchesHover = await ev(`document.querySelector('.nav-home').matches(':hover')`);
    // move away, then real keyboard Tab
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 700, y: 500 });
    await sleep(300);
    let focusResult = null;
    for (let t = 0; t < 15; t++) {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab' });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab' });
      await sleep(200);
      focusResult = await ev(`(()=>{
        const el = document.activeElement;
        if (!el) return null;
        const cs = getComputedStyle(el);
        return { cls: el.className, fv: el.matches(':focus-visible'), outline: cs.outlineStyle + '/' + cs.outlineWidth + '/' + cs.outlineColor, color: cs.color };
      })()`);
      if (focusResult && focusResult.cls.includes('nav-home')) break;
    }
    out[theme] = { hoverColor, matchesHover, focusResult };
    // screenshot with focus ring
    const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 500, height: 130, scale: 1 } });
    fs.writeFileSync(`focus-${theme}.png`, Buffer.from(shot.result.data, 'base64'));
  }
  console.log(JSON.stringify(out, null, 1));
  ws.close();
} finally { chrome.kill(); setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400); }
