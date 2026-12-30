import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Blocks the Google Fonts stylesheet request forever so window 'load' never fires,
// then checks whether the loading curtain still clears via the timeout failsafe.
const url = 'http://localhost:5173/';
const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9800 + Math.floor(Math.random() * 150);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hang-'));
const chrome = spawn(chromePath, [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', '--window-size=1280,900', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
  let hangCount = 0;
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === 'Fetch.requestPaused') {
      const u = m.params.request.url;
      if (u.includes('/hang-me')) {
        hangCount++; // never respond -> request hangs forever
      } else {
        ws.send(JSON.stringify({ id: ++id, method: 'Fetch.continueRequest', params: { requestId: m.params.requestId } }));
      }
    }
  };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "const i = new Image(); i.src = '/hang-me'; document.documentElement.appendChild(i);" });
  await send('Page.navigate', { url });

  const probe = async (label) => {
    const r = await send('Runtime.evaluate', { expression: `({
      label: '${label}',
      readyState: document.readyState,
      curtainPresent: !!document.querySelector('.loading-curtain'),
      appContentPresent: !!document.querySelector('.navbar, nav, [class*="nav"]'),
      curtainRole: document.querySelector('.loading-curtain')?.getAttribute('role') || null,
      curtainAriaLabel: document.querySelector('.loading-curtain')?.getAttribute('aria-label') || null,
    })`, returnByValue: true });
    console.log(JSON.stringify(r.result.result.value));
  };

  await sleep(2000); await probe('t=2s (should still be loading, curtain up)');
  await sleep(3000); await probe('t=5s (load NEVER fires, still pre-failsafe)');
  await sleep(2500); await probe('t=7.5s (failsafe fired at 6s, curtain must be gone)');

  // interactivity check: is a real clickable control present and is anything focusable?
  const r = await send('Runtime.evaluate', { expression: `(() => {
    const btns = [...document.querySelectorAll('button, a')].filter(el => el.offsetParent !== null);
    return { visibleInteractiveControls: btns.length, firstFew: btns.slice(0,4).map(b => b.tagName + ':' + (b.textContent.trim().slice(0,20) || b.getAttribute('aria-label'))) };
  })()`, returnByValue: true });
  console.log(JSON.stringify(r.result.result.value));
  console.log('hangedRequests:', hangCount);
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => fs.rmSync(userDir, { recursive: true, force: true }), 500);
}
