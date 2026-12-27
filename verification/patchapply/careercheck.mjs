// Verify the career-goals accordion item renders three clean paragraphs.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = 'http://localhost:5173/';
const outDir = 'verification/patchapply/shots';
const port = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cg-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--headless=new', '--window-size=1200,1200', '--force-device-scale-factor=1', '--hide-scrollbars', 'about:blank'
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
    return r.result.result?.value;
  };
  await send('Page.enable'); await send('Runtime.enable');
  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.result.data, 'base64'));
  };

  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 1200, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  await sleep(4500);
  await ev(`document.querySelector('.about-cta')?.click(); 0`);
  await sleep(1500);
  // expand the career goals item
  const expanded = await ev(`(()=>{
    const items=[...document.querySelectorAll('.accordion-item')];
    const cg=items.find(i=>i.textContent.includes('career goals'));
    if(!cg) return 'not found';
    cg.querySelector('.accordion-item-header').click();
    cg.scrollIntoView({block:'center'});
    return 'ok';
  })()`);
  await sleep(1200);
  const probe = () => ev(`(()=>{
    const items=[...document.querySelectorAll('.accordion-item')];
    const cg=items.find(i=>i.textContent.includes('career goals'));
    const rich=cg.querySelector('.accordion-item-description-rich');
    const ps=[...rich.querySelectorAll(':scope > div > p, :scope > p')];
    const all = [...rich.querySelectorAll('p')];
    return {
      pCount: all.length,
      texts: all.map(p=>p.textContent),
      gaps: all.map(p=>{const cs=getComputedStyle(p);return cs.paddingTop+'/'+cs.paddingBottom+'/m'+cs.marginTop}),
      oldCopyPresent: rich.textContent.includes('build connections') || rich.textContent.includes(' endeavour'),
      isOpen: cg.classList.contains('open')
    };
  })()`);
  const fire = await probe();
  await shot('career-fire');

  await ev(`document.querySelector('.popup .close')?.click(); 0`);
  await sleep(700);
  await ev(`document.querySelector('.theme-toggle__half--water')?.click() ?? document.querySelector('.theme-toggle')?.click(); 0`);
  await sleep(2000);
  await ev(`document.querySelector('.about-cta')?.click(); 0`);
  await sleep(1500);
  await ev(`(()=>{const items=[...document.querySelectorAll('.accordion-item')];const cg=items.find(i=>i.textContent.includes('career goals'));cg.querySelector('.accordion-item-header').click();cg.scrollIntoView({block:'center'});})()`);
  await sleep(1200);
  const water = await probe();
  await shot('career-water');

  console.log(JSON.stringify({ fire, water }, null, 1));
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400);
}
