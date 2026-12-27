// Test: does Chrome canvas PNG export reproduce the other editor's PNG bytes?
// Rasterize the OLD icon-fire.svg (first patch) at 512 and compare with the shipped PNG.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const port = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rt-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--headless=new', '--window-size=800,800', 'about:blank'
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
    if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
    return r.result.result?.value;
  };
  await send('Runtime.enable');

  const svgText = fs.readFileSync('public/icons/icon-fire.svg', 'utf-8');
  const svgB64 = Buffer.from(svgText, 'utf-8').toString('base64');

  for (const size of [512, 16]) {
    const dataUrl = await ev(`(async () => {
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/svg+xml;base64,${svgB64}'; });
      const c = document.createElement('canvas');
      c.width = ${size}; c.height = ${size};
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, ${size}, ${size});
      return c.toDataURL('image/png');
    })()`);
    const pngBytes = Buffer.from(dataUrl.split(',')[1], 'base64');
    const ref = fs.readFileSync(`public/icons/icon-fire-${size}.png`);
    fs.writeFileSync(`verification/patchapply/test-canvas-${size}.png`, pngBytes);
    console.log(`size ${size}: canvas=${pngBytes.length}B ref=${ref.length}B bytes-equal=${pngBytes.equals(ref)}`);
    // pixel compare if bytes differ
    if (!pngBytes.equals(ref)) {
      const pxEq = await ev(`(async () => {
        const load = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = src; });
        const a = await load('data:image/png;base64,${pngBytes.toString('base64')}');
        const b = await load('data:image/png;base64,${ref.toString('base64')}');
        const c1 = document.createElement('canvas'); c1.width = c1.height = ${size};
        const c2 = document.createElement('canvas'); c2.width = c2.height = ${size};
        const x1 = c1.getContext('2d'), x2 = c2.getContext('2d');
        x1.drawImage(a, 0, 0); x2.drawImage(b, 0, 0);
        const d1 = x1.getImageData(0, 0, ${size}, ${size}).data, d2 = x2.getImageData(0, 0, ${size}, ${size}).data;
        let diff = 0;
        for (let i = 0; i < d1.length; i++) if (d1[i] !== d2[i]) diff++;
        return { diffCount: diff, total: d1.length };
      })()`);
      console.log(`  pixel diff count: ${pxEq.diffCount}/${pxEq.total}`);
    }
  }
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400);
}
