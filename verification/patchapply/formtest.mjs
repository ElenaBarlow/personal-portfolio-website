import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const port = 9700 + Math.floor(Math.random()*200);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ft-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run',
  '--headless=new', '--window-size=1300,1100', '--force-device-scale-factor=1', '--hide-scrollbars', 'about:blank'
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
  const ev=async(x)=>{
    const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});
    if(r.result.exceptionDetails) return 'ERR:'+JSON.stringify(r.result.exceptionDetails.exception?.description||'').slice(0,200);
    return r.result.result?.value;
  };
  const enter=async()=>{
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  };
  await send('Page.enable');await send('Runtime.enable');
  await send('Page.navigate',{url:'http://localhost:5173/'});
  await sleep(5000);
  await ev(`document.querySelector('#contact').scrollIntoView(); 0`);
  await sleep(600);
  await ev(`window.__submits=0; document.querySelector('form.form').addEventListener('submit',()=>window.__submits++); 0`);

  // TEST A: Enter in empty name field -> submit fires, validation errors + aria wiring
  await ev(`document.getElementById('name').focus(); 0`);
  await enter();
  await sleep(900);
  const validation = await ev(`(()=>{
    const pick=(id)=>({inv:document.getElementById(id)?.getAttribute('aria-invalid'), desc:document.getElementById(id)?.getAttribute('aria-describedby')});
    return {
      submits: window.__submits,
      errors: [...document.querySelectorAll('.message.error__title, [class*=error__title]')].map(e=>({id:e.id, text:e.textContent.slice(0,40), role:e.getAttribute('role')})),
      name: pick('name'), mail: pick('mail'), message: pick('message'),
    };
  })()`);
  console.log('A. ENTER+VALIDATION:', JSON.stringify(validation));

  // TEST B: invalid email format -> error-email invalid message
  await ev(`(()=>{
    document.querySelectorAll('.message__close').forEach(b=>b.click());
    const set=(id,v)=>{const el=document.getElementById(id); const proto=el.tagName==='TEXTAREA'?window.HTMLTextAreaElement.prototype:window.HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto,'value').set.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));};
    set('name','TEST-DOC-DELETE-ME'); set('mail','not-an-email'); set('message','x'.repeat(15));
    return 0;
  })()`);
  await sleep(300);
  await ev(`document.querySelector('.send-button').click(); 0`);
  await sleep(800);
  console.log('B. INVALID-EMAIL error:', await ev(`document.getElementById('error-email')?.textContent`));

  // TEST C: full valid send via Enter from email field
  await ev(`(()=>{
    document.querySelectorAll('.message__close').forEach(b=>b.click());
    const el=document.getElementById('mail');
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(el,'test-delete-me@example.com');
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.focus();
    return 0;
  })()`);
  await sleep(300);
  await enter();
  await sleep(500);
  console.log('C1. mid-flight:', await ev(`(document.querySelector('.send-button .elemental-action__label')?.textContent) + ' | disabled:' + document.querySelector('.send-button').disabled`));
  let result=null;
  for (let i=0;i<40;i++) {
    await sleep(700);
    result = await ev(`(()=>{
      const suc=document.querySelector('[class*=success__title]');
      const err=document.querySelector('#error-submit');
      return {
        success: suc ? suc.textContent.slice(0,55) : null,
        submitErr: err ? err.textContent.slice(0,60) : null,
        nameVal: document.getElementById('name').value,
        emailVal: document.getElementById('mail').value,
        msgVal: document.getElementById('message').value,
        activeEl: (document.activeElement?.className||'').toString().slice(0,45),
        label: document.querySelector('.send-button .elemental-action__label')?.textContent,
        ariaLive: document.querySelector('.form-errors-container')?.getAttribute('aria-live'),
      };
    })()`);
    if (result && (result.success || result.submitErr)) break;
  }
  console.log('C2. SEND-RESULT:', JSON.stringify(result, null, 1));
  const shot = await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync('verification/patchapply/shots/form-after-send.png', Buffer.from(shot.result.data,'base64'));
} finally { chrome.kill(); }
