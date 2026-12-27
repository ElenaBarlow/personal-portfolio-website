import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const port = 9700 + Math.floor(Math.random()*200);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ff-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run',
  '--headless=new', '--window-size=1300,1000', '--force-device-scale-factor=1', '--hide-scrollbars', 'about:blank'
], { stdio: 'ignore' });
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
try {
  let target;
  for (let i=0;i<100&&!target;i++){ try{const r=await fetch(`http://127.0.0.1:${port}/json/list`); if(r.ok) target=(await r.json()).find(t=>t.type==='page');}catch{} await sleep(100);}
  const ws=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
  let id=0;const pending=new Map();
  ws.onmessage=(e)=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}};
  const send=(method,params={})=>{ws.send(JSON.stringify({id:++id,method,params}));return new Promise(r=>pending.set(id,r));};
  const ev=async(x)=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true})).result.result?.value;
  await send('Page.enable');await send('Runtime.enable');
  await send('Page.navigate',{url:'http://localhost:5173/'});
  await sleep(5000);

  const setFields=`(id,v)=>{const el=document.getElementById(id); const proto=el.tagName==='TEXTAREA'?window.HTMLTextAreaElement.prototype:window.HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto,'value').set.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));}`;

  await ev(`document.querySelector('#contact').scrollIntoView({block:'start'}); 0`);
  await sleep(700);
  // invalid email test
  await ev(`(()=>{const set=${setFields}; set('name','Tester'); set('mail','not-an-email'); set('message','hello there'); return 0;})()`);
  await sleep(200);
  await ev(`document.querySelector('.send-button').click(); 0`);
  await sleep(800);
  console.log('invalid-email error el:', await ev(`document.getElementById('error-emailInvalid')?.textContent`));
  console.log('aria on mail:', await ev(`document.getElementById('mail').getAttribute('aria-invalid') + ' / ' + document.getElementById('mail').getAttribute('aria-describedby')`));
  const shotV = await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync('verification/patchapply/shots/form-validation-fire.png', Buffer.from(shotV.result.data,'base64'));

  // visual state both themes: labels + errors visible
  await ev(`document.querySelector('.theme-toggle__half--water')?.click(); 0`);
  await sleep(2500);
  const shotW = await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync('verification/patchapply/shots/form-validation-water.png', Buffer.from(shotW.result.data,'base64'));
} finally { chrome.kill(); }
