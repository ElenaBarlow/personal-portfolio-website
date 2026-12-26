import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const [url, theme] = process.argv.slice(2);
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9700 + Math.floor(Math.random() * 180);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kbd3c-'));
const chrome = spawn(chromePath, [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let target;
  for (let i = 0; i < 80 && !target; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) target = await r.json(); } catch {} await sleep(100); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  const evalJs = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result?.value;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${theme === 'fire'}')` });
  await send('Page.navigate', { url });
  await sleep(4300);
  await evalJs(`(()=>{document.querySelector('.contact-form-material textarea').focus();return 1})()`);
  const tab = async () => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    await sleep(1000);
  };
  const states = [];
  for (let i = 0; i < 8; i++) {
    await tab();
    states.push(await evalJs(`(()=>{const el=document.activeElement;const cs=getComputedStyle(el);return {tag:el.tagName,cls:(el.className.baseVal||el.className||'').toString(),label:el.getAttribute('aria-label')||el.textContent.trim(),focusVisible:el.matches(':focus-visible'),outline:cs.outline,outlineColor:cs.outlineColor,outlineWidth:cs.outlineWidth,outlineStyle:cs.outlineStyle,focusVar:cs.getPropertyValue("--focus"),color:cs.color}})()`));
    if (states.at(-1).cls.includes('card4')) break;
  }
  console.log(JSON.stringify({ theme, states }, null, 2));
  ws.close();
} finally { chrome.kill(); setTimeout(() => fs.rmSync(userDir, { recursive: true, force: true }), 500); }
