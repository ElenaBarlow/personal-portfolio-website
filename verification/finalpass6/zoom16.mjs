// render each mark at exactly 16px, output pngs for pixel inspection
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const port = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'z16-'));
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
  await send('Page.enable');
  for (const [name, file, bg] of [['fire', 'e-fire.svg', '%23090403'], ['water', 'e-water.svg', '%23eaf7fb']]) {
    await send('Emulation.setDeviceMetricsOverride', { width: 16, height: 16, deviceScaleFactor: 1, mobile: false });
    const svg = fs.readFileSync(file, 'utf8').replace('width="512" height="512" ', '');
    const doc = `<html><head><style>*{margin:0}html,body{width:16px;height:16px;overflow:hidden}${name === 'fire' ? 'body{background:#090403}' : 'body{background:#eaf7fb}'}svg{display:block;width:16px;height:16px}</style></head><body>${svg}</body></html>`;
    await send('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(doc).toString('base64') });
    await sleep(400);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`z16-${name}.png`, Buffer.from(shot.result.data, 'base64'));
    console.log('rendered z16-' + name);
  }
  ws.close();
} finally { chrome.kill(); setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400); }
