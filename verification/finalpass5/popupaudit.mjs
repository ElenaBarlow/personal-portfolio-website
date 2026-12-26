import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
// usage: node popupaudit.mjs <url> <theme> <width> <height> <out.json> [shotPrefix]
const [url, theme, widthArg, heightArg, outJson, shot] = process.argv.slice(2);
const width = +widthArg, height = +heightArg, mobile = width < 600;
const port = 9300 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-'));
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
  await sleep(4500);
  await ev(`(()=>{const r=document.querySelector('.about-cta').getBoundingClientRect();window.scrollTo(0,Math.max(0,r.top+scrollY-${Math.round(height * 0.4)}));return 1})()`);
  await sleep(600);
  const pt = await ev(`(()=>{const r=document.querySelector('.about-cta').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  await sleep(1200);
  const M = `(()=>{const c=document.querySelector('.popup .content');const a=document.querySelector('.popup .accordion');const last=[...document.querySelectorAll('.popup .accordion-item')].pop();const cr=c.getBoundingClientRect();const lr=last.getBoundingClientRect();const cs=getComputedStyle(c);return {scrollTop:Math.round(c.scrollTop),scrollHeight:c.scrollHeight,clientHeight:c.clientHeight,max:c.scrollHeight-c.clientHeight,scrollbarWidth:cs.scrollbarWidth,barPx:c.offsetWidth-c.clientWidth,accordionW:Math.round(a.getBoundingClientRect().width*10)/10,contentW:Math.round(cr.width*10)/10,lastBottomGap:Math.round((cr.bottom-lr.bottom)*10)/10,lastVisible:lr.bottom<=cr.bottom+0.5&&lr.top>=cr.top}})()`;
  const out = { theme, width, open: await ev(`!!document.querySelector('.popup')`), initial: await ev(M) };
  const cpt = await ev(`(()=>{const r=document.querySelector('.popup .content').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  if (shot) { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${shot}-${theme}-${width}.png`, Buffer.from(s.result.data, 'base64')); }
  // wheel
  for (let i = 0; i < 30; i++) { await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: cpt.x, y: cpt.y, deltaX: 0, deltaY: 300 }); await sleep(60); }
  await sleep(400);
  out.afterWheel = await ev(M);
  await ev(`document.querySelector('.popup .content').scrollTop=0; 0`);
  await sleep(200);
  // keyboard: focus first accordion header, PageDown repeatedly
  await ev(`document.querySelector('.popup .accordion-item-header').focus(); 0`);
  const key = async (k, code, vk) => { await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };
  for (let i = 0; i < 12; i++) { await key('PageDown', 'PageDown', 34); await sleep(120); }
  await sleep(400);
  out.afterPageDown = await ev(M);
  await ev(`document.querySelector('.popup .content').scrollTop=0; 0`);
  await sleep(200);
  await key('End', 'End', 35); await sleep(600);
  out.afterEnd = await ev(M);
  // Tab to the last accordion header: it must be scrolled into view
  await ev(`document.querySelector('.popup .content').scrollTop=0; document.querySelector('.popup .accordion-item-header').focus(); 0`);
  const headers = await ev(`document.querySelectorAll('.popup .accordion-item-header').length`);
  for (let i = 0; i < headers - 1; i++) { await key('Tab', 'Tab', 9); await sleep(80); }
  await sleep(500);
  out.afterTabToLast = await ev(`(()=>{const c=document.querySelector('.popup .content');const h=document.activeElement.getBoundingClientRect();const cr=c.getBoundingClientRect();return {focusLabel:document.activeElement.textContent.trim().slice(0,30),inView:h.top>=cr.top-1&&h.bottom<=cr.bottom+1,scrollTop:Math.round(c.scrollTop)}})()`);
  // layout shift: expand every accordion, width of the accordion must not change
  const before = await ev(M);
  await ev(`[...document.querySelectorAll('.popup .accordion-item-header')].forEach((b)=>b.click()); 0`);
  await sleep(700);
  const afterExpand = await ev(M);
  out.expandShift = { accordionWBefore: before.accordionW, accordionWAfter: afterExpand.accordionW, scrollHeightBefore: before.scrollHeight, scrollHeightAfter: afterExpand.scrollHeight, barPxAfter: afterExpand.barPx };
  await ev(`document.querySelector('.popup .content').scrollTop=999999; 0`); await sleep(300);
  out.expandedEnd = await ev(M);
  fs.writeFileSync(outJson, JSON.stringify(out, null, 2));
  console.log(outJson, JSON.stringify({ scrollbarWidth: out.initial.scrollbarWidth, bar: out.initial.barPx, max: out.initial.max, wheel: out.afterWheel.scrollTop, pgdn: out.afterPageDown.scrollTop, end: out.afterEnd.scrollTop, tab: out.afterTabToLast, shift: out.expandShift }));
  ws.close();
} finally { chrome.kill(); setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 500); }
