import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const out=process.env.RUN_OUT||'game/verification/task408',port=Number(process.env.CDP_PORT)||9243,profile='/private/tmp/rhythm-task408-'+(Number(process.env.CDP_PORT)||9243)+'-chrome';
await mkdir(out,{recursive:true});
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--mute-audio','--remote-debugging-port='+port,'--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore'});
await writeFile(out+'/process-'+port+'.json',JSON.stringify({pid:chrome.pid,port,profile,mute:true,startedAt:new Date().toISOString()},null,2));
const wait=ms=>new Promise(r=>setTimeout(r,ms));let exit=1;
try{
 let ready=false;for(let i=0;i<100;i++){try{const r=await fetch('http://127.0.0.1:'+port+'/json/version',{signal:AbortSignal.timeout(500)});if(r.ok){ready=true;break;}}catch{}await wait(100);}if(!ready)throw Error('Chrome 준비 실패');
 for(const mode of (process.env.PROBE_MODES||'browser').split(',')){
  const child=spawn(process.execPath,['game/tests/feedback408-'+mode+'.mjs'],{stdio:'inherit',env:{...process.env,CDP_PORT:String(port),GAME_HTML:process.env.GAME_HTML||'game/work/task408/candidate.html',GAME_VERIFY_DIR:out+'/'+mode}});
  const status=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('exit',resolve);});if(status!==0)throw Error(mode+' 종료코드 '+status);
 }
 exit=0;
}finally{
 try{const meta=await(await fetch('http://127.0.0.1:'+port+'/json/version',{signal:AbortSignal.timeout(1000)})).json();const ws=new WebSocket(meta.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});ws.send(JSON.stringify({id:1,method:'Browser.close'}));await Promise.race([new Promise(r=>ws.onclose=r),wait(2000)]);ws.close();}catch(e){console.error('Browser.close 확인:',e.message);}
 await writeFile(out+'/browser-run-'+port+'.json',JSON.stringify({exit,finishedAt:new Date().toISOString()},null,2));
}
process.exitCode=exit;
