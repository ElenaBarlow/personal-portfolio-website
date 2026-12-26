import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// usage: node shoot.mjs <url> <outDir> <theme:fire|water> <width> <height> <selector|y> [more...]
const [url, outDir, theme, widthArg, heightArg, ...targets] = process.argv.slice(2);
const width = +widthArg;
const height = +heightArg;
const mobile = width < 600;
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9400 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'shoot-'));
fs.mkdirSync(outDir, { recursive: true });
const chrome = spawn(chromePath, [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shotSleep = +(process.env.SHOT_SLEEP || 2200);

async function endpoint() {
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
      if (r.ok) return await r.json();
    } catch {}
    await sleep(100);
  }
  throw new Error('no chrome');
}

try {
  const target = await endpoint();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  const logs = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push(m.params.args.map((a) => a.value || a.description).join(' '));
    else if (m.method === 'Runtime.exceptionThrown') logs.push(m.params.exceptionDetails.text + ' ' + (m.params.exceptionDetails.exception?.description || ''));
  };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  const evalJs = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result?.value;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${theme === 'fire'}')` });
  if (process.env.REDUCED) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.navigate', { url });
  await sleep(4500);
  await evalJs(`Promise.race([Promise.all([document.fonts.ready, ...[...document.images].map((img) => img.complete ? 1 : new Promise((resolve) => { img.onload = img.onerror = resolve; }))]), new Promise((resolve) => setTimeout(resolve, 3000))])`);
  if (process.env.INJECT_CSS) await evalJs(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(process.env.INJECT_CSS)};document.head.appendChild(s);return 1})()`);
  if (process.env.CLICK) await evalJs(`document.querySelector(${JSON.stringify(process.env.CLICK)}).click(); 0`);
  if (process.env.FOCUS) await evalJs(`document.querySelector(${JSON.stringify(process.env.FOCUS)}).focus(); 0`);
  for (const t of targets) {
    const [name, spec] = t.split('=');
    const y = /^\d+$/.test(spec)
      ? +spec
      : await evalJs(`(()=>{const el=document.querySelector(${JSON.stringify(spec)});if(!el)return -1;const r=el.getBoundingClientRect();return Math.max(0,Math.round(r.top+scrollY-${Math.round(height * 0.18)}))})()`);
    if (y < 0) { console.log('missing', spec); continue; }
    await evalJs(`window.scrollTo(0, ${y}); 0`);
    if (process.env.HOVER) {
      const pt = await evalJs(`(()=>{const el=document.querySelector(${JSON.stringify(process.env.HOVER)});if(!el)return null;const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
      if (pt) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y }); }
    }
    await sleep(shotSleep);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, `${name}-${theme}-${width}.png`), Buffer.from(shot.result.data, 'base64'));
    console.log('saved', name, y);
  }
  if (logs.length) console.log('PAGE ERRORS:', logs.slice(0, 5));
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => fs.rmSync(userDir, { recursive: true, force: true }), 500);
}
