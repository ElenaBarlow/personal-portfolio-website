import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const port = 9700 + Math.floor(Math.random()*200);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ac-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`, '--no-first-run',
  '--headless=new', '--window-size=1300,1000', '--hide-scrollbars', 'about:blank'
], { stdio: 'ignore' });
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
try {
  let target;
  for (let i=0;i<100&&!target;i++){ try{const r=await fetch(`http://127.0.0.1:${port}/json/list`); if(r.ok) target=(await r.json()).find(t=>t.type==='page');}catch{} await sleep(100);}
  const ws=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
  let id=0;const pending=new Map();
  const consoleLogs=[];
  ws.onmessage=(e)=>{const m=JSON.parse(e.data);
    if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}
    if(m.method==='Runtime.consoleAPICalled'){consoleLogs.push(m.params.type+': '+m.params.args.map(a=>a.value??a.description??'').join(' ').slice(0,160));}
  };
  const send=(method,params={})=>{ws.send(JSON.stringify({id:++id,method,params}));return new Promise(r=>pending.set(id,r));};
  const ev=async(x)=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true})).result.result?.value;
  await send('Page.enable');await send('Runtime.enable');
  await send('Page.navigate',{url:'http://localhost:5173/'});
  await sleep(6000);

  // app check related console output
  const interesting = consoleLogs.filter(l=>/app check|debug token|recaptcha|VITE_RECAPTCHA/i.test(l));
  console.log('CONSOLE (appcheck-related):');
  interesting.forEach(l=>console.log(' ', l));
  console.log('debug flag state:', await ev('self.FIREBASE_APPCHECK_DEBUG_TOKEN'));

  // send a real message — proves Firestore write path unaffected
  await ev(`document.querySelector('#contact').scrollIntoView(); 0`);
  await sleep(400);
  await ev(`(()=>{
    const set=(id,v)=>{const el=document.getElementById(id); const proto=el.tagName==='TEXTAREA'?window.HTMLTextAreaElement.prototype:window.HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto,'value').set.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));};
    set('name','TEST-DOC-DELETE-ME');
    set('mail','test-delete-me@example.com');
    set('message','App Check integration verification write. Safe to delete.');
    document.querySelector('.send-button').click();
    return 0;
  })()`);
  let res=null;
  for (let i=0;i<90;i++){
    await sleep(700);
    res = await ev(`(()=>{
      const suc=document.querySelector('[class*=success__title]');
      const err=document.querySelector('#error-submit');
      return { success: suc?suc.textContent.slice(0,40):null, err: err?err.textContent.slice(0,60):null };
    })()`);
    if (res && (res.success || res.err)) break;
  }
  console.log('WRITE RESULT after up to 63s:', JSON.stringify(res));
} finally { chrome.kill(); }
