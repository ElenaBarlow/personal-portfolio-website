// Sweep viewport widths continuously; find every width where any skills card content overflows its box.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = 'http://localhost:5173/';
const port = 9600 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ov-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--headless=new', '--window-size=1500,1100', '--force-device-scale-factor=1', 'about:blank'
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

  const theme = process.argv[2] || 'fire';
  const failures = [];
  for (let width = 320; width <= 1920; width += 20) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 1100, deviceScaleFactor: 1, mobile: width < 500 });
    if (width === 320) {
      await send('Page.navigate', { url });
      await sleep(4500);
      if (theme === 'water') {
        await ev(`document.querySelector('button[aria-label="Water theme"]')?.click(); 0`);
        await sleep(1000);
      }
    } else {
      await sleep(120);
    }
    const res = await ev(`(()=>{
      const bad=[];
      document.querySelectorAll('.skill-logo-name-flex, .credential-card').forEach(card=>{
        const cr=card.getBoundingClientRect();
        card.querySelectorAll('.skill-name,.skill-sub,.credential-name').forEach(el=>{
          // text escaping its own element box
          if(el.scrollWidth > el.clientWidth + 1){
            bad.push({card:el.textContent.slice(0,24), kind:'scroll', over:el.scrollWidth-el.clientWidth});
            return;
          }
          // element box spilling outside the card's border box
          const r=el.getBoundingClientRect();
          if(r.right > cr.right + 0.5 || r.left < cr.left - 0.5){
            bad.push({card:el.textContent.slice(0,24), kind:'spill', over:Math.round(Math.max(r.right-cr.right, cr.left-r.left))});
          }
        });
      });
      return bad.slice(0,4);
    })()`);
    if (res && res.length) {
      failures.push({ width, bad: res });
    }
  }
  if (!failures.length) {
    console.log(theme + ': NO OVERFLOW anywhere 320-1920');
  } else {
    // collapse contiguous widths into bands
    const bands = [];
    for (const f of failures) {
      const last = bands[bands.length - 1];
      if (last && f.width === last.to + 20 && JSON.stringify(last.bad[0].card) === JSON.stringify(f.bad[0].card)) {
        last.to = f.width;
      } else {
        bands.push({ from: f.width, to: f.width, bad: f.bad });
      }
    }
    console.log(theme + ' OVERFLOW BANDS:');
    for (const b of bands) console.log(`  ${b.from}-${b.to}px:`, JSON.stringify(b.bad.slice(0, 2)));
  }
} finally {
  chrome.kill();
}
