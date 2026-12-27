// Generate the icon PNGs + favicon.ico for the second patch:
// 16/32 from favicon art (zoomed crop), 180/192/512 from icon art (padded).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const port = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gi-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--headless=new', '--window-size=600,600', 'about:blank'
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const jobs = [];
for (const theme of ['fire', 'water']) {
  for (const size of [16, 32]) jobs.push({ svg: `favicon-${theme}`, size, out: `public/icons/icon-${theme}-${size}.png` });
  for (const size of [180, 192, 512]) jobs.push({ svg: `icon-${theme}`, size, out: `public/icons/icon-${theme}-${size}.png` });
}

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

  const pngs = {};
  for (const job of jobs) {
    const svgB64 = fs.readFileSync(`public/icons/${job.svg}.svg`).toString('base64');
    const dataUrl = await ev(`(async () => {
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/svg+xml;base64,${svgB64}'; });
      const c = document.createElement('canvas');
      c.width = ${job.size}; c.height = ${job.size};
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, ${job.size}, ${job.size});
      return c.toDataURL('image/png');
    })()`);
    const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
    fs.writeFileSync(job.out, buf);
    pngs[job.out] = buf;
    console.log('wrote', job.out, buf.length + 'B');
  }

  // favicon.ico: 16 + 32 PNG-compressed entries, fire artwork (the default theme)
  const ico16 = pngs['public/icons/icon-fire-16.png'];
  const ico32 = pngs['public/icons/icon-fire-32.png'];
  const entries = [ico16, ico32];
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(entries.length, 4);
  let offset = 6 + entries.length * 16;
  const dirs = [];
  const sizes = [16, 32];
  entries.forEach((png, i) => {
    const dir = Buffer.alloc(16);
    dir.writeUInt8(sizes[i] === 256 ? 0 : sizes[i], 0);
    dir.writeUInt8(sizes[i] === 256 ? 0 : sizes[i], 1);
    dir.writeUInt8(0, 2); dir.writeUInt8(0, 3);
    dir.writeUInt16LE(1, 4); dir.writeUInt16LE(32, 6);
    dir.writeUInt32LE(png.length, 8);
    dir.writeUInt32LE(offset, 12);
    offset += png.length;
    dirs.push(dir);
  });
  fs.writeFileSync('public/favicon.ico', Buffer.concat([header, ...dirs, ...entries]));
  console.log('wrote public/favicon.ico', (6 + entries.length * 16 + entries.reduce((a, b) => a + b.length, 0)) + 'B');

  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400);
}
