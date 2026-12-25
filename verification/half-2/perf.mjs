import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// usage: node perf.mjs <url> <label> <runs> <cpuRate>
const [url, label, runsArg = '3', cpuArg = '4'] = process.argv.slice(2);
const runs = +runsArg;
const cpuRate = +cpuArg;
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9500 + Math.floor(Math.random() * 300);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'perf-'));
const chrome = spawn(chromePath, [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, ...(process.env.HEADED ? ['--window-position=-1900,0', '--window-size=1500,1000'] : ['--headless=new']), '--no-first-run', '--autoplay-policy=no-user-gesture-required', ...(process.env.CHROME_FLAGS ? process.env.CHROME_FLAGS.split(' ') : []), 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const measure = `new Promise(resolve => {
  scrollTo(0, 0);
  const longTasks = [];
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) longTasks.push(e.duration); }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const start = performance.now();
  const gaps = [];
  let last = start, frames = 0;
  function tick(now) {
    frames++;
    gaps.push(now - last); last = now;
    const elapsed = now - start;
    const p = Math.min(1, elapsed / 5000);
    scrollTo(0, max * p);
    if (p < 1) requestAnimationFrame(tick);
    else {
      gaps.sort((a, b) => a - b);
      resolve({
        fps: +(frames / (elapsed / 1000)).toFixed(1),
        p95FrameMs: +gaps[Math.floor(gaps.length * 0.95)].toFixed(1),
        longTasks: longTasks.length,
        tbt: Math.round(longTasks.reduce((s, d) => s + Math.max(0, d - 50), 0)),
        canvases: document.querySelectorAll('canvas').length,
        videos: document.querySelectorAll('video').length,
      });
    }
  }
  requestAnimationFrame(tick);
})`;

const idle = `new Promise(resolve => {
  scrollTo(0, 0);
  const start = performance.now(); const gaps = []; let last = start, frames = 0;
  function tick(now) {
    frames++; gaps.push(now - last); last = now;
    if (now - start < 4000) requestAnimationFrame(tick);
    else { gaps.sort((a, b) => a - b); resolve({ fps: +(frames / ((now - start) / 1000)).toFixed(1), p95: +gaps[Math.floor(gaps.length * 0.95)].toFixed(1) }); }
  }
  requestAnimationFrame(tick);
})`;

const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

try {
  let target;
  for (let i = 0; i < 80 && !target; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) target = await r.json(); } catch {}
    await sleep(100);
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  const loadWaiters = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    else if (m.method === 'Page.loadEventFired') loadWaiters.splice(0).forEach((w) => w());
  };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  await send('Page.enable'); await send('Runtime.enable');
  const configs = [
    { name: 'desktop-fire', width: 1440, height: 900, mobile: false, fire: true },
    { name: 'desktop-water', width: 1440, height: 900, mobile: false, fire: false },
    { name: 'mobile-fire', width: 390, height: 844, mobile: true, fire: true },
    { name: 'mobile-water', width: 390, height: 844, mobile: true, fire: false },
  ];
  const results = {};
  for (const c of configs.filter((c) => !process.env.ONLY || process.env.ONLY.split(',').includes(c.name))) {
    const samples = [];
    for (let r = 0; r < runs; r++) {
      await send('Emulation.setDeviceMetricsOverride', { width: c.width, height: c.height, deviceScaleFactor: 1, mobile: c.mobile });
      await send('Emulation.setCPUThrottlingRate', { rate: cpuRate });
      const { result } = await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('isFireTheme','${c.fire}')` });
      const loaded = new Promise((res) => loadWaiters.push(res));
      await send('Page.navigate', { url });
      await Promise.race([loaded, sleep(15000)]);
      await sleep(2500);
      if (process.env.INJECT_CSS) await send('Runtime.evaluate', { expression: `(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(process.env.INJECT_CSS)};document.head.appendChild(s);return 1})()` });
      if (process.env.INJECT_CSS) await sleep(800);
      const i = await send('Runtime.evaluate', { expression: idle, awaitPromise: true, returnByValue: true });
      const m = await send('Runtime.evaluate', { expression: measure, awaitPromise: true, returnByValue: true });
      samples.push({ ...m.result.result.value, idleFps: i.result.result.value.fps, idleP95: i.result.result.value.p95 });
      await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: result.identifier });
    }
    results[c.name] = {
      fps: median(samples.map((s) => s.fps)),
      p95FrameMs: median(samples.map((s) => s.p95FrameMs)),
      longTasks: median(samples.map((s) => s.longTasks)),
      tbt: median(samples.map((s) => s.tbt)),
      idleFps: median(samples.map((s) => s.idleFps)),
      idleP95FrameMs: median(samples.map((s) => s.idleP95)),
      canvases: samples[0].canvases,
      videos: samples[0].videos,
      allFps: samples.map((s) => s.fps),
    };
    console.error(label, c.name, JSON.stringify(results[c.name]));
  }
  console.log(JSON.stringify({ label, cpuRate, runs, results }, null, 2));
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => fs.rmSync(userDir, { recursive: true, force: true }), 500);
}
