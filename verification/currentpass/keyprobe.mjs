import { spawn } from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const [url,theme='fire',widthArg='1440',heightArg='1000']=process.argv.slice(2);const width=+widthArg,height=+heightArg;
const port=9700+Math.floor(Math.random()*300),userDir=fs.mkdtempSync(path.join(os.tmpdir(),'keyp-'));
const chrome=spawn(process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',[`--remote-debugging-port=${port}`,`--user-data-dir=${userDir}`,'--headless=new','--no-first-run','--force-device-scale-factor=1','about:blank'],{stdio:'ignore'});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
async function endpoint(){for(let i=0;i<80;i++){try{const r=await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'});if(r.ok)return await r.json()}catch{}await sleep(100)}throw new Error('no chrome')}
try{
 const target=await endpoint(),ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
 let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}};
 const send=(method,params={})=>{ws.send(JSON.stringify({id:++id,method,params}));return new Promise(r=>pending.set(id,r))};
 const evalJs=async(expression)=>(await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result.result?.value;
 await send('Page.enable');await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('isFireTheme','${theme==='fire'}')`});await send('Page.navigate',{url});await sleep(4500);
 let result=null;
 for(let i=0;i<30;i++){
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
  await sleep(80);
  result=await evalJs(`(()=>{const el=document.activeElement;if(!el?.classList?.contains('theme-toggle__half'))return null;const cs=getComputedStyle(el);return {i:${i},cls:el.className,label:el.getAttribute('aria-label'),matches:el.matches(':focus-visible'),outline:cs.outline,style:cs.outlineStyle,width:cs.outlineWidth,color:cs.outlineColor,focusVar:getComputedStyle(document.documentElement).getPropertyValue('--focus')}})()`);
  if(result)break;
 }
 console.log(JSON.stringify(result||{error:'toggle not reached'},null,2));ws.close();
}finally{chrome.kill();setTimeout(()=>fs.rmSync(userDir,{recursive:true,force:true}),500)}
