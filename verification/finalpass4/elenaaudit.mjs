import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
// usage: node elenaaudit.mjs <url> <theme> <width> <height> <out> [reduced]
const [url, theme, widthArg, heightArg, outJson, reduced] = process.argv.slice(2);
const width = +widthArg, height = +heightArg, mobile = width < 600;
const port = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ea-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let target;
  for (let i = 0; i < 80 && !target; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) target = await r.json(); } catch {} await sleep(100); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  const ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result?.value;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  if (reduced) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${theme === 'fire'}')` });
  await send('Page.navigate', { url });
  await sleep(4500);
  await ev(`window.scrollTo(0,0); 0`);
  await sleep(400);
  const SNAP = `(()=>{const q=(s)=>{const r=document.querySelector(s).getBoundingClientRect();return [Math.round(r.left*10)/10,Math.round(r.top*10)/10,Math.round(r.width*10)/10,Math.round(r.height*10)/10]};return {ul:q('.name-ul'),row:q('.name-h1-name-li-flex'),h2:q('.name-h2'),panel:q('.introduction-description-container'),sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight}})()`;
  const rest = await ev(SNAP);
  const pt = await ev(`(()=>{const r=document.querySelector('.name-ul').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
  await sleep(500);
  const mid = await ev(SNAP);
  const info = await ev(`(()=>{
    const anims = document.getAnimations().filter((a)=>a.effect?.target?.closest?.('.name-ul'));
    const props = new Set(); const names = new Set();
    anims.forEach((a)=>{ names.add(a.animationName); a.effect.getKeyframes().forEach((k)=>Object.keys(k).forEach((p)=>{ if(!['offset','easing','composite','computedOffset'].includes(p)) props.add(p); })); });
    const glyph = document.querySelector('.name-glyph');
    const flecks = [...document.querySelectorAll('.name-fleck')];
    return { running: anims.filter((a)=>a.playState==='running').length, animNames: [...names], keyframeProps: [...props], filters: [...document.querySelectorAll('.name-ul *')].map((e)=>getComputedStyle(e).filter).filter((f)=>f!=='none').length, fleckCount: flecks.length, perLetter: flecks.length/5, fleckDisplay: getComputedStyle(flecks[0]).display, burstClass: document.querySelector('.name-ul').className, srText: document.querySelector('.name-sr').textContent, liAriaHidden: [...document.querySelectorAll('.name-li')].every((e)=>e.getAttribute('aria-hidden')==='true') };
  })()`);
  await sleep(2600);
  const after = await ev(SNAP);
  const end = await ev(`document.querySelector('.name-ul').className + ' | running=' + document.getAnimations().filter((a)=>a.effect?.target?.closest?.('.name-ul') && a.playState==='running').length`);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const out = { theme, width, reduced: !!reduced, rest, mid, after, layoutUnchangedMid: same(rest, mid), layoutUnchangedAfter: same(rest, after), info, end };
  fs.writeFileSync(outJson, JSON.stringify(out, null, 2));
  console.log(outJson, out.layoutUnchangedMid, out.layoutUnchangedAfter, JSON.stringify(info.keyframeProps), info.running, end);
  ws.close();
} finally { chrome.kill(); setTimeout(() => fs.rmSync(userDir, { recursive: true, force: true }), 500); }
