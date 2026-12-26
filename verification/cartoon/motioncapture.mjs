import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [url, outDir, theme = 'fire'] = process.argv.slice(2);
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9600 + Math.floor(Math.random() * 250);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'motioncap-'));
fs.mkdirSync(outDir, { recursive: true });
const chrome = spawn(chromePath, [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
try {
  let target;
  for (let i = 0; i < 80 && !target; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) target = await r.json(); } catch {}
    await sleep(100);
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (event) => { const message = JSON.parse(event.data); if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); } };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((resolve) => pending.set(id, resolve)); };
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result?.value;
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${theme === 'fire'}')` });
  await send('Page.navigate', { url });
  await sleep(4500);
  await evaluate(`(()=>{const el=document.querySelector('.projects-component-container');const r=el.getBoundingClientRect();window.scrollTo(0,Math.max(0,Math.round(r.top+scrollY-180)));return scrollY})()`);
  await sleep(900);
  const first = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(outDir, `motion-${theme}-t0.png`), Buffer.from(first.result.data, 'base64'));
  await sleep(1600);
  const second = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(outDir, `motion-${theme}-t1.png`), Buffer.from(second.result.data, 'base64'));
  const state = await evaluate(`(() => ({
    layers: document.querySelector('.project-card')?.querySelectorAll('.cartoon-frame__layer').length,
    animations: document.getAnimations().filter((a) => ((a.effect?.target?.className?.baseVal || a.effect?.target?.className || '').toString()).includes('cartoon-frame') && a.playState === 'running').length
  }))()`);
  console.log(JSON.stringify(state));
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => fs.rmSync(userDir, { recursive: true, force: true }), 500);
}
