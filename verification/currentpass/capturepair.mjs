import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// usage: node capturepair.mjs <url> <outDir> <theme> <width> <height> <label>
const [url,outDir,theme,widthArg,heightArg,label='ambient'] = process.argv.slice(2);
const width=+widthArg,height=+heightArg,mobile=width<600;
const chromePath=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port=9300+Math.floor(Math.random()*400);
const userDir=fs.mkdtempSync(path.join(os.tmpdir(),'pair-'));
fs.mkdirSync(outDir,{recursive:true});
const chrome=spawn(chromePath,[`--remote-debugging-port=${port}`,`--user-data-dir=${userDir}`,'--headless=new','--no-first-run','--force-device-scale-factor=1','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 let target;
 for(let i=0;i<80&&!target;i++){try{const r=await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'});if(r.ok)target=await r.json()}catch{};await sleep(100)}
 const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
 let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}};
 const send=(method,params={})=>{ws.send(JSON.stringify({id:++id,method,params}));return new Promise(r=>pending.set(id,r))};
 await send('Page.enable');await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('isFireTheme','${theme==='fire'}')`});
 await send('Page.navigate',{url});await sleep(4600);
 const capture=async suffix=>{
   const shot=await send('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(outDir,`${label}-${suffix}-${theme}-${width}.png`),Buffer.from(shot.result.data,'base64'));
 };
 await capture('t0');await sleep(1500);await capture('t1');
 ws.close();
}finally{chrome.kill();setTimeout(()=>fs.rmSync(userDir,{recursive:true,force:true}),500)}
