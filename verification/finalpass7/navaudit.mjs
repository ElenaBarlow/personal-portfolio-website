import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const [url] = process.argv.slice(2);
const port = 9100 + Math.floor(Math.random() * 400);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nv-'));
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
  const out = {};
  for (const width of [1440, 390]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 500 });
    await send('Page.navigate', { url });
    await sleep(4500);
    for (const theme of ['fire', 'water']) {
      const cur = await ev(`document.documentElement.dataset.theme`);
      if (cur !== theme) { await ev(`document.querySelector('.theme-toggle__half--${theme}')?.click(); 0`); await sleep(1200); }
      const m = await ev(`(()=>{
        const home = document.querySelector('.nav-home');
        const svg = home.querySelector('svg');
        const r = svg.getBoundingClientRect();
        const nav = document.querySelector('.navbar-nav').getBoundingClientRect();
        const links = [...document.querySelectorAll('.nav-item')].map(a => a.getBoundingClientRect());
        const cs = getComputedStyle(home);
        const overlap = links.some(l => l.width > 0 && r.right > l.left + 1 && r.left < l.right - 1);
        return {
          theme: document.documentElement.dataset.theme,
          svgW: Math.round(r.width * 10) / 10, svgH: Math.round(r.height * 10) / 10,
          color: cs.color, ariaLabel: home.getAttribute('aria-label'), href: home.getAttribute('href'),
          overlap, scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth,
          paths: home.querySelectorAll('path').length
        };
      })()`);
      // hover color
      await ev(`document.querySelector('.nav-home').dispatchEvent(new MouseEvent('mouseover', {bubbles:true})); 0`);
      const hoverColor = await ev(`getComputedStyle(document.querySelector('.nav-home')).color`);
      // keyboard focus check
      const focusInfo = await ev(`(()=>{
        const home = document.querySelector('.nav-home');
        home.focus();
        const cs = getComputedStyle(home);
        return { focused: document.activeElement === home, outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor };
      })()`);
      m.hoverColor = hoverColor;
      m.focus = focusInfo;
      out[`${theme}-${width}`] = m;
      const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width, height: 130, scale: 1 } });
      fs.writeFileSync(`nav-${theme}-${width}.png`, Buffer.from(shot.result.data, 'base64'));
    }
  }
  fs.writeFileSync('navaudit.json', JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 1).slice(0, 3000));
  ws.close();
} finally { chrome.kill(); setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400); }
