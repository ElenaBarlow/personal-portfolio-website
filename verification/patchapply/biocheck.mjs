// Verify hero copy update: subtitle, 4-paragraph bio, Inksert link states, popup answer.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = 'http://localhost:5173/';
const outDir = 'verification/patchapply/shots';
const port = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bio-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--headless=new', '--window-size=1440,1400', '--force-device-scale-factor=1', '--hide-scrollbars', 'about:blank'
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
  const bioProbe = () => ev(`(()=>{const bio=document.querySelector('.introduction-description-h3');const link=document.querySelector('.bio-link');const h2=document.querySelector('.name-h2');return {
    subtitle: h2?.textContent, subtitleData: h2?.dataset.text,
    paraCount: bio?.querySelectorAll('p').length,
    paraText: [...(bio?.querySelectorAll('p')||[])].map(p=>p.textContent.trim().slice(0,60)),
    linkHref: link?.href, linkTarget: link?.target, linkRel: link?.rel,
    linkColor: link ? getComputedStyle(link).color : null,
    emDashInBio: bio?.textContent.includes('\\u2014')
  }})()`);

  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1400, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  await sleep(4500);
  const fire = await bioProbe();

  // capture bio region
  await ev(`document.querySelector('.introduction-description-container')?.scrollIntoView({block:'center'}); 0`);
  await sleep(700);
  await shot('bio-fire');
  // hover the link
  const lk = await ev(`(()=>{const el=document.querySelector('.bio-link');if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
  if (lk) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: lk.x + lk.w / 2, y: lk.y + lk.h / 2 });
    await sleep(600);
    const hoverColor = await ev(`getComputedStyle(document.querySelector('.bio-link')).color`);
    fire.linkHoverColor = hoverColor;
    await shot('bio-fire-linkhover');
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 });
  }

  // popup location answer
  await ev(`document.querySelector('.about-cta')?.click(); 0`);
  await sleep(1500);
  const popupAnswer = await ev(`(()=>{const items=[...document.querySelectorAll('.accordion-item')];const loc=items.find(i=>i.textContent.includes('Where do I live'));return loc ? loc.textContent.replace(/\s+/g,' ').slice(0,200) : null})()`);

  // close popup, toggle water
  await ev(`document.querySelector('.popup .close')?.click(); 0`);
  await sleep(700);
  await ev(`document.querySelector('.theme-toggle__half--water')?.click() ?? document.querySelector('.theme-toggle')?.click(); 0`);
  await sleep(2000);
  const water = await bioProbe();
  await ev(`document.querySelector('.introduction-description-container')?.scrollIntoView({block:'center'}); 0`);
  await sleep(700);
  await shot('bio-water');
  const lk2 = await ev(`(()=>{const el=document.querySelector('.bio-link');if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
  if (lk2) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: lk2.x + lk2.w / 2, y: lk2.y + lk2.h / 2 });
    await sleep(600);
    water.linkHoverColor = await ev(`getComputedStyle(document.querySelector('.bio-link')).color`);
    await shot('bio-water-linkhover');
  }
  console.log(JSON.stringify({ fire, water, popupAnswer }, null, 1));
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400);
}
