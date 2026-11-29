// 사용법 안내 팝업의 그림(help/<화면>-<쪽>.jpg)을 예시 데이터 화면에서 찍는다.
// 무엇을 찍을지는 index.html의 HELP가 정한다(쪽마다 card 또는 sel, 필요하면 go).
// 예시 데이터만 쓰므로 개인 정보가 들어가지 않는다. 화면을 고친 뒤 다시 돌리면 된다.
//
// 실행: node test/dev-server.js 를 켜 둔 채로  node tools/help-shots.mjs [주소]
// 의존성 없음: 설치된 Edge를 머리 없이 띄우고 개발자 도구 연결(Node 내장 WebSocket)로 조종한다.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const URL0 = process.argv[2] || 'http://localhost:5173/';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'help');
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const W = 1440, H = 900, PORT = 9334;
const sleep = ms => new Promise(r => setTimeout(r, ms));

try { await fetch(URL0); } catch { console.error(`${URL0} 에 연결하지 못했다. 먼저 node test/dev-server.js 를 켠다`); process.exit(1); }
if (!EDGE) { console.error('Edge를 찾지 못했다'); process.exit(1); }
mkdirSync(OUT, { recursive: true });

const edge = spawn(EDGE, ['--headless', '--disable-gpu', `--remote-debugging-port=${PORT}`, '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'edge-')), 'about:blank']);
let target;
for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page'); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const wait = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); wait.get(m.id)?.(m.result); };
const send = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;

try {
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: URL0 }); await sleep(1500);
  // 안내가 저절로 뜨지 않게 모든 화면을 본 것으로 두고 예시 데이터로 연다
  const pages = await run(`(()=>{HELP_SEEN.clear();Object.keys(HELP).forEach(v=>HELP_SEEN.add(v));S.demo=true;S.data=demoData();S.help=null;render();
    return Object.entries(HELP).flatMap(([v,P])=>P.map((_,i)=>[v,i]))})()`);
  for (const [v, i] of pages) {
    const rect = await run(`(async()=>{const p=HELP[${JSON.stringify(v)}][${i}];S.view=${JSON.stringify(v)};S.sel=null;S.help=null;if(p.go)p.go();render();
      await new Promise(r=>setTimeout(r,900));render();await new Promise(r=>setTimeout(r,300));
      const el=p.card?[...document.querySelectorAll(".card")].find(c=>(c.querySelector("header h2")||{}).textContent===p.card):document.querySelector(p.sel);
      if(!el)return null;el.scrollIntoView({block:"start"});await new Promise(r=>setTimeout(r,200));
      const b=el.getBoundingClientRect(),x=Math.max(0,b.left-8),y=Math.max(0,b.top-8);
      const w=Math.min(${W}-x,b.width+16);return {x,y,width:w,height:Math.min(${H}-y,Math.max(b.height+16,w*.5))}})()`);
    if (!rect) { console.error('못 찾음', v, i + 1); continue; }
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82, clip: { ...rect, scale: 1 } });
    writeFileSync(join(OUT, `${v}-${i + 1}.jpg`), Buffer.from(data, 'base64'));
    console.log('찍음', `${v}-${i + 1}.jpg`, `${Math.round(rect.width)}x${Math.round(rect.height)}`);
  }
} finally { ws.close(); edge.kill(); }
