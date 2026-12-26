import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const [url, theme, widthArg, heightArg] = process.argv.slice(2);
const width = +widthArg, height = +heightArg, mobile = width < 600;
const port = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-'));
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
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${theme === 'fire'}')` });
  await send('Page.navigate', { url });
  await sleep(4000);
  const key = async (k, code, vk) => { await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, text: k === 'Enter' ? '\r' : undefined }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };
  const click = async (x, y) => { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); };
  // open menu once
  const b = await ev(`(()=>{const r=document.querySelector('.hamburger-toggle').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  await click(b.x, b.y); await sleep(600);
  const menuOpen = await ev(`getComputedStyle(document.querySelector('.nav-link')).display`);
  // focus the About item
  const foc = await ev(`(()=>{const a=[...document.querySelectorAll('.nav-item')].find(e=>e.textContent.trim().startsWith('About'));a.focus();return {active:document.activeElement.className, scrollY:Math.round(scrollY)}})()`);
  await key('Enter', 'Enter', 13);
  await sleep(150);
  const overlay = await ev(`(()=>{const s=document.querySelector('body > svg[aria-hidden]');return s?{present:true,children:s.children.length}:{present:false}})()`);
  const after = { hash: await ev('location.hash'), y: Math.round(await ev('scrollY')), active: await ev(`document.activeElement ? document.activeElement.className.toString() : ''`) };
  await sleep(1500);
  const late = { hash: await ev('location.hash'), y: Math.round(await ev('scrollY')) };
  console.log(JSON.stringify({ theme, width, menuOpen, foc, overlay, after, late }));
} finally { chrome.kill(); setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400); }
