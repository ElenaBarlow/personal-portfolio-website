// Verify the restructured Skills section: group order, items, alts, visuals both themes.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = 'http://localhost:5173/';
const outDir = 'verification/patchapply/shots';
const port = 9600 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sk-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--headless=new', '--window-size=1400,1400', '--force-device-scale-factor=1', '--hide-scrollbars', 'about:blank'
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
    if (r.result.exceptionDetails) return 'ERR:' + (r.result.exceptionDetails.exception?.description || 'exc').slice(0, 200);
    return r.result.result?.value;
  };
  await send('Page.enable'); await send('Runtime.enable');
  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.result.data, 'base64'));
  };

  const results = {};
  for (const theme of ['fire', 'water']) {
    await send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 1400, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url });
    await sleep(4500);
    if (theme === 'water') {
      await ev(`document.querySelector('button[aria-label="Water theme"]')?.click(); 0`);
      await sleep(1500);
    }
    const audit = await ev(`(()=>{
      const root=document.querySelector('.theme-root');
      const groups=[...document.querySelectorAll('.skills-group')].map(g=>({
        title:g.querySelector('.skills-group-title')?.textContent,
        items:[...g.querySelectorAll('.skill-name, .credential-name')].map(n=>n.textContent.trim()),
        glyphCount:g.querySelectorAll('.skill-glyph').length,
      }));
      const badImgs=[...document.querySelectorAll('.skills-component-container img')].filter(i=>!i.alt || /git logo/i.test(i.alt) && !/git( |$)/i.test(i.closest('span')?.textContent||'')).map(i=>({alt:i.alt,src:i.src.split('/').pop()}));
      const allImgs=[...document.querySelectorAll('.skills-component-container img')].map(i=>({alt:i.alt,name:(i.closest('span')?.querySelector('.skill-name,.credential-name')?.textContent||'?').trim()}));
      const broken=[...document.querySelectorAll('.skills-component-container img')].filter(i=>!i.complete||i.naturalWidth===0).length;
      return {theme:root?.dataset.theme, groups, allImgs, broken};
    })()`);
    results[theme] = audit;

    // screenshots: scroll through the skills section in slices
    await ev(`document.querySelector('#skills').scrollIntoView(); scrollBy(0,-60); 0`);
    await sleep(1200);
    await shot(`skills-${theme}-1`);
    await ev(`scrollBy(0,1100); 0`);
    await sleep(800);
    await shot(`skills-${theme}-2`);
    await ev(`scrollBy(0,1100); 0`);
    await sleep(800);
    await shot(`skills-${theme}-3`);
    await ev(`scrollBy(0,1100); 0`);
    await sleep(800);
    await shot(`skills-${theme}-4`);
  }

  // mobile width pass
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url });
  await sleep(4500);
  await ev(`document.querySelector('#skills').scrollIntoView(); 0`);
  await sleep(1000);
  await shot('skills-mobile-1');
  await ev(`scrollBy(0,700); 0`);
  await sleep(700);
  await shot('skills-mobile-2');
  const overflow = await ev(`document.documentElement.scrollWidth > document.documentElement.clientWidth ? 'HORIZONTAL-OVERFLOW' : 'no-overflow'`);
  results.mobileOverflow = overflow;

  fs.writeFileSync('verification/patchapply/skills-audit.json', JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 1).slice(0, 3000));
} finally {
  chrome.kill();
}
