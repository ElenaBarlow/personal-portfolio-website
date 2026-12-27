// Headless CDP capture: navbar logo in fire + water themes, desktop + mobile widths,
// plus runtime favicon/manifest state and reduced-motion variant check.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = 'http://localhost:5173/';
const outDir = 'verification/patchapply/shots';
const port = 9300 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run', '--no-default-browser-check',
  '--headless=new', '--window-size=1440,900', '--force-device-scale-factor=1', '--hide-scrollbars', 'about:blank'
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
    return r.result.result?.value ?? r.result;
  };
  await send('Page.enable'); await send('Runtime.enable');

  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.result.data, 'base64'));
  };
  const state = () => ev(`(()=>{const img=document.querySelector('.nav-logo img');const r=img?.getBoundingClientRect();return {
    theme: document.documentElement.dataset.theme,
    svgIcon: document.getElementById('app-icon-svg')?.getAttribute('href'),
    touchIcon: document.getElementById('app-icon-touch')?.getAttribute('href'),
    logoSrc: img?.src, logoW: r?.width, logoH: r?.height,
    logoComplete: img?.complete, logoNatural: img?.naturalWidth,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }})()`);

  // desktop fire
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  await sleep(4500);
  const fireDesk = await state();
  await shot('nav-fire-1440');

  // toggle to water
  await ev(`document.querySelector('.theme-toggle__half--water')?.click() ?? document.querySelector('.theme-toggle')?.click(); 0`);
  await sleep(2000);
  const waterDesk = await state();
  await shot('nav-water-1440');

  // mobile water
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await sleep(1200);
  const waterMob = await state();
  await shot('nav-water-390');

  // mobile fire
  await ev(`document.querySelector('.theme-toggle__half--fire')?.click() ?? document.querySelector('.theme-toggle')?.click(); 0`);
  await sleep(2000);
  const fireMob = await state();
  await shot('nav-fire-390');

  // reduced motion: emulate and reload, check which source the picture picks
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.navigate', { url });
  await sleep(4000);
  const rm = await ev(`(()=>{const img=document.querySelector('.nav-logo img');return {currentSrc: img?.currentSrc, theme: document.documentElement.dataset.theme}})()`);
  await shot('nav-reduced-motion');

  console.log(JSON.stringify({ fireDesk, waterDesk, waterMob, fireMob, reducedMotion: rm }, null, 1));
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => { try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {} }, 400);
}
