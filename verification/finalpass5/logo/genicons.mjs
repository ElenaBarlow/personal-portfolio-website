// Renders final logo assets: transparent favicons + solid maskable app icons.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const port = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gi-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fireSvg = fs.readFileSync('candidates/fire-A.svg', 'utf8');
const waterSvg = fs.readFileSync('candidates/water-A.svg', 'utf8');
// jobs: [outFile, svg, size, background(null=transparent), scale(0..1 of canvas)]
const pub = 'C:/Users/Elena/Desktop/personal-portfolio-website/public';
const jobs = [];
for (const [name, svg] of [['fire', fireSvg], ['water', waterSvg]]) {
  for (const size of [16, 32]) jobs.push([`${pub}/favicon-${name}-${size}.png`, svg, size, null, 1]);
  for (const size of [192, 512]) jobs.push([`${pub}/icon-${name}-${size}.png`, svg, size, name === 'fire' ? '#090403' : '#eaf7fb', 0.62]);
  jobs.push([`${pub}/apple-touch-icon-${name}.png`, svg, 180, name === 'fire' ? '#090403' : '#eaf7fb', 0.72]);
}
try {
  let target;
  for (let i = 0; i < 80 && !target; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) target = await r.json(); } catch {} await sleep(100); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  await send('Page.enable'); await send('Runtime.enable');
  for (const [out, svg, size, bg, scale] of jobs) {
    await send('Emulation.setDeviceMetricsOverride', { width: size, height: size, deviceScaleFactor: 1, mobile: false });
    const inner = Math.round(size * scale);
    const htmlDoc = `<html><head><style>*{margin:0}html,body{width:${size}px;height:${size}px;overflow:hidden}${bg ? `body{background:${bg}}` : ''}svg{display:block;width:${inner}px;height:${inner}px;margin:${Math.round((size - inner) / 2)}px auto}</style></head><body>${svg}</body></html>`;
    const html = 'data:text/html;base64,' + Buffer.from(htmlDoc).toString('base64');
    await send('Page.navigate', { url: html });
    await sleep(350);
    if (!bg) await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    if (!bg) await send('Emulation.setDefaultBackgroundColorOverride', {});
    fs.writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
    console.log('rendered', path.basename(out), size);
  }
  ws.close();
} finally { chrome.kill(); setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400); }
