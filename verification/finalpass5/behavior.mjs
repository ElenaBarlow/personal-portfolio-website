import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
// usage: node behavior.mjs <url> <theme> <width> <height> <out.json> [reduced]
const [url, theme, widthArg, heightArg, outJson, reduced] = process.argv.slice(2);
const width = +widthArg, height = +heightArg, mobile = width < 600;
const port = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bh-'));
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
  if (reduced) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${theme === 'fire'}')` });
  await send('Page.navigate', { url });
  await sleep(4500);
  const click = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  };
  const key = async (k, code, vk) => { await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, text: k === 'Enter' ? '\r' : undefined }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };
  const openMenu = async () => { if (mobile && await ev(`getComputedStyle(document.querySelector('.nav-link')).display`) === 'none') { const b = await ev(`(()=>{const r=document.querySelector('.hamburger-toggle').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`); await click(b.x, b.y); await sleep(500); } };
  const navPt = (label) => ev(`(()=>{const a=[...document.querySelectorAll('.nav-item')].find(e=>e.textContent.trim().startsWith(${JSON.stringify(label)}));const r=a.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  const overlay = () => ev(`(()=>{const s=document.querySelector('body > svg[aria-hidden]');return s?{present:true,pe:getComputedStyle(s).pointerEvents,z:getComputedStyle(s).zIndex,children:s.children.length}:{present:false}})()`);
  const out = { theme, width, reduced: !!reduced };

  // 1. mouse click: tether present, native smooth scroll, hash
  await openMenu();
  let p = await navPt('Skills');
  const y0 = await ev('scrollY');
  await click(p.x, p.y);
  await sleep(60);
  const early = await overlay();
  const earlyY = await ev('scrollY');
  const hit = await ev(`(()=>{const el=document.elementFromPoint(${p.x},${p.y});return el?el.className||el.tagName:null})()`);
  await sleep(120);
  const mid = await overlay();
  await sleep(1500);
  out.mouse = { startY: y0, yAt60ms: earlyY, overlayEarly: early, overlayMid: mid, hitBeneathCord: hit, finalY: Math.round(await ev('scrollY')), overlayAfter: await overlay(), hash: await ev('location.hash'), sectionTop: await ev(`Math.round(document.getElementById('skills').getBoundingClientRect().top)`) };

  // 2. duration of overlay presence (poll)
  await ev(`window.scrollTo({top:0,behavior:'instant'}); history.replaceState(null,'',location.pathname); 0`);
  for (let i = 0; i < 30 && (await ev('scrollY')) > 2; i++) { await ev(`window.scrollTo({top:0,behavior:'instant'}); 0`); await sleep(150); }
  await sleep(400);
  await openMenu();
  p = await navPt('Projects');
  await click(p.x, p.y);
  const tc = Date.now();
  let last = tc; let seen = false;
  while (Date.now() - tc < 2500) { const o = await ev(`!!document.querySelector('body > svg[aria-hidden]')`); if (o) { seen = true; last = Date.now(); } else if (seen) break; await sleep(25); }
  out.lifetimeMs = seen ? last - tc : 0;

  // 3. cancel mid-flight by wheel
  await ev(`window.scrollTo(0,0); 0`);
  await sleep(1200);
  await openMenu();
  p = await navPt('Services');
  await click(p.x, p.y);
  await sleep(150);
  const beforeCancel = await overlay();
  await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 200, y: 400, deltaX: 0, deltaY: 40 });
  await sleep(350);
  out.cancelByWheel = { before: beforeCancel, after: await overlay() };

  // 4. cancel by clicking elsewhere
  for (let i = 0; i < 10; i++) { await ev(`window.scrollTo(0,0); 0`); await sleep(400); if ((await ev('scrollY')) === 0) break; }
  await sleep(600);
  await openMenu();
  p = await navPt('Contact');
  await click(p.x, p.y);
  await sleep(150);
  const b2 = await overlay();
  await click(width / 2, height / 2);
  await sleep(350);
  out.cancelByClick = { before: b2, after: await overlay() };

  // 5. keyboard activation
  await ev(`window.scrollTo({top:0,behavior:'instant'}); history.replaceState(null,'',location.pathname); 0`);
  for (let i = 0; i < 30 && (await ev('scrollY')) > 2; i++) { await ev(`window.scrollTo({top:0,behavior:'instant'}); 0`); await sleep(150); }
  await sleep(400);
  await openMenu();
  const dbgMenu = await ev(`getComputedStyle(document.querySelector('.nav-link')).display + '|' + scrollY`);
  await ev(`[...document.querySelectorAll('.nav-item')].find(e=>e.textContent.trim().startsWith('About')).focus(); 0`);
  const dbgFocus = await ev(`document.activeElement.className + '|' + scrollY`);
  for (let i = 0; i < 20; i++) { const ok = await ev(`(()=>{const open=getComputedStyle(document.querySelector('.nav-link')).display!=='none';if(!open)return false;const a=[...document.querySelectorAll('.nav-item')].find(e=>e.textContent.trim().startsWith('About'));a.focus();return document.activeElement===a})()`); if (ok) break; await sleep(200); }
  await key('Enter', 'Enter', 13);
  const dbgAfter = await ev(`location.hash + '|' + document.activeElement.className + '|' + scrollY`);
  console.log('DBG', dbgMenu, dbgFocus, dbgAfter);
  await sleep(150);
  const kb = await overlay();
  await sleep(1500);
  out.keyboard = { overlayEarly: kb, hash: await ev('location.hash'), finalY: Math.round(await ev('scrollY')), activeIsNav: await ev(`document.activeElement.className`) };

  // 6. scroll-to-top button unaffected: pointer-events + still clickable while tether is up
  await ev(`window.scrollTo(0,1200); 0`);
  await sleep(800);
  out.scrollTopBtn = await ev(`(()=>{const b=document.querySelector('.back-to-top-button');if(!b)return null;const r=b.getBoundingClientRect();const el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {present:true,hitIsButton:el===b||b.contains(el),z:getComputedStyle(b).zIndex}})()`);
  out.stickyNavNote = await ev(`getComputedStyle(document.querySelector('.site-header')).position`);
  fs.writeFileSync(outJson, JSON.stringify(out, null, 2));
  console.log(outJson, JSON.stringify({ early: out.mouse.overlayEarly.present, y60: out.mouse.yAt60ms, finalY: out.mouse.finalY, hash: out.mouse.hash, hit: out.mouse.hitBeneathCord, life: out.lifetimeMs, wheel: out.cancelByWheel, click: out.cancelByClick.after, kb: out.keyboard }));
  ws.close();
} finally { chrome.kill(); setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 500); }
