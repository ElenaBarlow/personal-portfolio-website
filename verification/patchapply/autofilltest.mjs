import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const port = 9700 + Math.floor(Math.random()*200);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'af-'));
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
  await ev(`document.querySelector('#contact').scrollIntoView({block:'start'}); 0`);
  await sleep(600);

  // trigger all 3 errors
  await ev(`document.querySelector('.send-button').click(); 0`);
  await sleep(800);
  console.log('errors before autofill:', await ev(`[...document.querySelectorAll('.message.error__title, [class*=error__title]')].map(e=>e.id).join(',')`));

  // simulate autofill: input events on name+email WITHOUT any clicks
  await ev(`(()=>{
    const set=(id,v)=>{const el=document.getElementById(id); Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));};
    set('name','Elena Barlow');
    set('mail','elena.barlow1998@gmail.com');
    return 0;
  })()`);
  await sleep(800);
  const after = await ev(`(()=>{
    const errs=[...document.querySelectorAll('.message.error__title, [class*=error__title]')].map(e=>e.id);
    const cls=(id)=>document.getElementById(id).className;
    return {
      remainingErrors: errs,
      nameClass: cls('name'),
      mailClass: cls('mail'),
      nameAriaInvalid: document.getElementById('name').getAttribute('aria-invalid'),
      mailAriaInvalid: document.getElementById('mail').getAttribute('aria-invalid'),
    };
  })()`);
  console.log('after autofill:', JSON.stringify(after, null, 1));

  const shot = await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync('verification/patchapply/shots/form-autofill-fixed.png', Buffer.from(shot.result.data,'base64'));
} finally { chrome.kill(); }
