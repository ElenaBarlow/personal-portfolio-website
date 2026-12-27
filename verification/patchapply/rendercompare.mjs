// Render the new icon/favicon SVGs at multiple sizes for visual comparison.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const port = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rc-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--headless=new', '--window-size=600,600', 'about:blank'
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
    if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 500));
    return r.result.result?.value;
  };
  await send('Runtime.enable');

  for (const name of ['favicon-fire', 'favicon-water', 'icon-fire', 'icon-water']) {
    const svgB64 = fs.readFileSync(`public/icons/${name}.svg`).toString('base64');
    for (const size of [512, 64]) {
      const dataUrl = await ev(`(async () => {
        const img = new Image();
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/svg+xml;base64,${svgB64}'; });
        const c = document.createElement('canvas');
        c.width = ${size}; c.height = ${size};
        c.getContext('2d').drawImage(img, 0, 0, ${size}, ${size});
        return c.toDataURL('image/png');
      })()`);
      fs.writeFileSync(`verification/patchapply/render/${name}-${size}.png`, Buffer.from(dataUrl.split(',')[1], 'base64'));
    }
    console.log(name, 'rendered');
  }
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400);
}
