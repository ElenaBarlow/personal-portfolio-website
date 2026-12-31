// Consolidated CDP harness.
// usage: node verification/cdp.mjs <url> <mode> [args...]
// modes:
//   eval <theme> <w> <h> <jsFile>   - navigate with theme, eval JS file, print JSON result
//   console <theme>                 - capture console/exceptions for 9s after load
//   shot <theme> <out.png> <w> <h> [scrollSelector] - screenshot after load
//   nojs <theme>                    - load with JavaScript DISABLED, print body text length + snippet
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [url, mode, ...rest] = process.argv.slice(2);
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9800 + Math.floor(Math.random() * 150);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-'));
const chrome = spawn(chromePath, [`--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--headless=new', '--no-first-run', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let target;
  for (let i = 0; i < 80 && !target; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) target = await r.json(); } catch {}
    await sleep(100);
  }
  if (!target) { console.error('no chrome target'); process.exit(1); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') events.push('EXC: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 400));
    if (m.method === 'Runtime.consoleAPICalled') events.push(m.params.type.toUpperCase() + ': ' + m.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 400));
  };
  const send = (method, params = {}) => { ws.send(JSON.stringify({ id: ++id, method, params })); return new Promise((r) => pending.set(id, r)); };
  await send('Page.enable'); await send('Runtime.enable');

  if (mode === 'nojs') {
    await send('Emulation.setScriptExecutionDisabled', { value: true });
    await send('Page.navigate', { url });
    await sleep(3500);
    const res = await send('Runtime.evaluate', { expression: `({textLen: document.body.innerText.trim().length, snippet: document.body.innerText.trim().slice(0,400), htmlLen: document.getElementById('root')?.innerHTML?.length ?? -1, rootTextLen: document.getElementById('root')?.innerText?.trim()?.length ?? -1})`, returnByValue: true });
    console.log(JSON.stringify(res.result.result?.value, null, 1));
  } else if (mode === 'console') {
    const theme = rest[0] || 'fire';
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('isFireTheme','${theme === 'fire'}')}catch(e){}` });
    await send('Page.navigate', { url });
    await sleep(9000);
    console.log('console events:', events.length ? '' : 'NONE');
    console.log(events.join('\n'));
  } else if (mode === 'eval') {
    const [theme, w, h, jsFile] = rest;
    await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 600 });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('isFireTheme','${theme === 'fire'}')}catch(e){}` });
    await send('Page.navigate', { url });
    await sleep(5000);
    const res = await send('Runtime.evaluate', { expression: fs.readFileSync(jsFile, 'utf8'), awaitPromise: true, returnByValue: true });
    console.log(JSON.stringify(res.result.result?.value ?? res.result, null, 1));
  } else if (mode === 'shot') {
    const [theme, outPng, w, h, scrollSel] = rest;
    await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 600 });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('isFireTheme','${theme === 'fire'}')}catch(e){}` });
    await send('Page.navigate', { url });
    await sleep(7000);
    if (scrollSel) {
      await send('Runtime.evaluate', { expression: `document.querySelector('${scrollSel}')?.scrollIntoView(); window.scrollBy(0,-90);` });
      await sleep(800);
    }
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPng, Buffer.from(shot.result.data, 'base64'));
    console.log('saved', outPng);
  }
  ws.close();
} finally {
  chrome.kill();
  setTimeout(() => fs.rmSync(userDir, { recursive: true, force: true }), 500);
}
