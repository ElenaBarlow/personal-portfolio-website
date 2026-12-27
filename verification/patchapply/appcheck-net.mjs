import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const port = 9700 + Math.floor(Math.random()*200);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'acn-'));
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
  const netlog=[];
  ws.onmessage=(e)=>{const m=JSON.parse(e.data);
    if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}
    if(m.method==='Network.responseReceived'){
      const u=m.params.response.url;
      if(/firestore|appcheck|recaptcha|google/i.test(u)) netlog.push(m.params.response.status+' '+u.slice(0,110));
    }
    if(m.method==='Network.loadingFailed' && /firestore|appcheck|recaptcha/i.test(m.params.errorText||'')) netlog.push('FAIL '+m.params.errorText);
  };
  const send=(method,params={})=>{ws.send(JSON.stringify({id:++id,method,params}));return new Promise(r=>pending.set(id,r));};
  const ev=async(x)=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true})).result.result?.value;
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
  await send('Page.navigate',{url:'http://localhost:5173/'});
  await sleep(6000);
  await ev(`document.querySelector('#contact').scrollIntoView(); 0`);
  await ev(`(()=>{
    const set=(id,v)=>{const el=document.getElementById(id); const proto=el.tagName==='TEXTAREA'?window.HTMLTextAreaElement.prototype:window.HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto,'value').set.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));};
    set('name','TEST-DOC-DELETE-ME'); set('mail','test-delete-me@example.com'); set('message','appcheck net probe');
    document.querySelector('.send-button').click(); return 0;
  })()`);
  await sleep(20000);
  console.log('NETWORK traffic (firebase/recaptcha):');
  netlog.forEach(l=>console.log(' ', l));
  console.log('final state:', await ev(`(document.querySelector('[class*=success__title]')||{}).textContent || (document.querySelector('#error-submit')||{}).textContent || 'neither'`));
} finally { chrome.kill(); }
