import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = 'http://localhost:5173/';
const outDir = 'verification/patchapply/shots';
const port = 9600 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'svc-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--headless=new', '--window-size=1500,1200', '--force-device-scale-factor=1', '--hide-scrollbars', 'about:blank'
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
    if (r.result.exceptionDetails) return 'ERR';
    return r.result.result?.value;
  };
  await send('Page.enable'); await send('Runtime.enable');
  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.result.data, 'base64'));
  };

  const report = {};
  for (const width of [1440, 1024, 768, 390]) {
    for (const theme of ['fire', 'water']) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 500 });
      await send('Page.navigate', { url });
      await sleep(4500);
      if (theme === 'water') {
        await ev(`document.querySelector('button[aria-label="Water theme"]')?.click(); 0`);
        await sleep(1200);
      }
      const audit = await ev(`(()=>{
        const out={};
        out.overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
        out.arrows = document.querySelectorAll('.slider-arrow').length;
        const grids=[...document.querySelectorAll('.services-grid')];
        out.grids = grids.map(g=>{
          const cards=[...g.querySelectorAll('.service-card')];
          const rows={};
          cards.forEach(c=>{
            const top=Math.round(c.getBoundingClientRect().top + scrollY);
            (rows[top]=rows[top]||[]).push(c);
          });
          const rowInfo=Object.values(rows).map(rc=>{
            const hs=rc.map(c=>c.offsetHeight);
            // dead space: distance from body text bottom to card inner bottom
            const dead=rc.map(c=>{
              const body=c.querySelector('.service-card-body');
              const cPad=parseFloat(getComputedStyle(c).paddingBottom);
              return Math.round(c.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom - cPad);
            });
            return {count:rc.length, heights:hs, uniform:new Set(hs).size===1, maxDead:Math.max(...dead)};
          });
          return {cards:cards.length, rows:rowInfo};
        });
        // clipped text check: any card whose content scrollHeight exceeds clientHeight
        out.clipped=[...document.querySelectorAll('.service-card')].filter(c=>{
          const b=c.querySelector('.service-card-body');
          return b.scrollHeight > b.clientHeight + 2 || c.scrollHeight > c.clientHeight + 2;
        }).length;
        return out;
      })()`);
      report[`${width}-${theme}`] = audit;
      // screenshots: scroll to services, capture 3 slices
      await ev(`document.querySelector('#services').scrollIntoView(); scrollBy(0,-30); 0`);
      await sleep(900);
      await shot(`svc-${width}-${theme}-1`);
      await ev(`scrollBy(0,850); 0`);
      await sleep(500);
      await shot(`svc-${width}-${theme}-2`);
      await ev(`scrollBy(0,850); 0`);
      await sleep(500);
      await shot(`svc-${width}-${theme}-3`);
    }
  }
  fs.writeFileSync('verification/patchapply/services-audit.json', JSON.stringify(report, null, 1));
  for (const [k, v] of Object.entries(report)) {
    const g = v.grids?.map(x => `${x.cards}c/${x.rows.length}r rows:${x.rows.map(r=>r.count).join(',')} uniform:${x.rows.every(r=>r.uniform)} maxDead:${Math.max(...x.rows.map(r=>r.maxDead))}`).join(' || ');
    console.log(k, 'overflow:'+v.overflow, 'arrows:'+v.arrows, 'clipped:'+v.clipped, g);
  }
} finally {
  chrome.kill();
}
