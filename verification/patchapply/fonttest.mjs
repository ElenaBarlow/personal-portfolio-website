import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = 'http://localhost:5173/';
const outDir = 'verification/patchapply/shots';
const port = 9600 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ft-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--headless=new', '--window-size=1400,1000', '--force-device-scale-factor=1', '--hide-scrollbars', 'about:blank'
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let target;
  for (let i = 0; i < 100 && !target; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (r.ok) { const list = await r.json(); target = list.find((t) => t.type === 'page'); }
    } catch {}
    await sleep(100);
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    return r.result.result?.value;
  };
  await send('Page.enable'); await send('Runtime.enable');
  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.result.data, 'base64'));
  };

  for (const theme of ['fire', 'water']) {
    await send('Page.navigate', { url });
    await sleep(5000);
    if (theme === 'water') {
      await ev(`document.querySelector('button[aria-label="Water theme"]')?.click(); 0`);
      await sleep(1500);
    }
    // confirm Rowdies actually loaded
    const loaded = await ev(`document.fonts.check('16px Rowdies')`);
    console.log(theme, 'rowdies loaded:', loaded);
    await shot(`font-${theme}-hero`);
    await ev(`document.querySelector('#skills')?.scrollIntoView(); scrollBy(0,-40); 0`);
    await sleep(1000);
    await shot(`font-${theme}-skills`);
    // popup: open the about popup for fontIntro/fontPopup comparison areas
    await ev(`scrollTo(0,0); 0`);
    await sleep(600);
    await ev(`document.querySelector('.about-cta')?.click(); 0`);
    await sleep(1500);
    await shot(`font-${theme}-popup`);
    await ev(`document.querySelector('.popup-close, .close-button, [aria-label*="Close"]')?.click(); 0`);
    await sleep(600);
  }
} finally {
  chrome.kill();
}
