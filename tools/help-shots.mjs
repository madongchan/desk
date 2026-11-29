// 사용법 안내 팝업의 그림(help/<화면>-<쪽>.jpg)을 찍는다.
// 무엇을 찍을지는 index.html의 HELP가 정한다(쪽마다 card 또는 sel, 필요하면 go. noShot이면 찍지 않는다).
// 빈 임시 폴더로 개발용 서버를 따로 띄우고 아래 예시 기록을 넣은 뒤 찍는다. 실제 노트와 개인 정보는 들어가지 않는다.
//
// 실행: node tools/help-shots.mjs
// 의존성 없음: 설치된 Edge를 머리 없이 띄우고 개발자 도구 연결(Node 내장 WebSocket)로 조종한다.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'help');
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const W = 1440, H = 900, WEB = 5191, CDP = 9334, PASS = 'local-dev-only-password';
const URL0 = `http://localhost:${WEB}/`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
if (!EDGE) { console.error('Edge를 찾지 못했다'); process.exit(1); }
mkdirSync(OUT, { recursive: true });

// 예시 기록. 날짜는 오늘 기준으로 잡는다
const day = n => { const d = new Date(Date.now() + n * 864e5); return d.toISOString().slice(0, 10); };
const SEED = [
  ['tasks', { t: '예시) 빌드 올리기', d: day(0), p: '업무', y: '기능', r: '상' }],
  ['tasks', { t: '예시) 설정 화면 글자 겹침 고치기', d: day(-1), p: '업무', y: 'UI', r: '중' }],
  ['tasks', { t: '예시) 주간 정리', d: day(3), p: '업무', y: '문서' }],
  ['tasks', { t: '예시) 데모 마감', d: day(5), p: '업무', y: '기능', r: '상' }],
  ['tasks', { t: '예시) 운동 계획 세우기', p: '개인' }],
  ['tasks', { t: '예시) 저장 기능 점검', d: day(-20), s: '완료', fin: day(-20), p: '업무', y: '버그', r: '상', star: true,
    prob: '저장한 설정이 다시 열면 사라짐', act: '저장 순서를 의심해 로그로 확인하고, 버전 칸을 넣어 고침', out: '저장·다시 열기 20회 반복, 재발 없음' }],
  ['tasks', { t: '예시) 인벤토리 UI 정리', d: day(-40), s: '완료', fin: day(-40), p: '업무', y: 'UI', star: true, out: '슬롯 배치 3종 정리' }],
  ['tasks', { t: '예시) 로딩 시간 줄이기', d: day(-60), s: '완료', fin: day(-60), p: '업무', y: '기능', r: '상', out: '첫 화면 로딩 4.1초 → 2.6초' }],
  ['memo', { t: '예시) 다음 회의 때 물어볼 것', k: '메모' }],
  ['habit', { n: '물 마시기', i: '💧', o: 1, on: true, g: 7 }],
  ['habit', { n: '30분 걷기', i: '🚶', o: 2, on: true, g: 5 }],
  ['att', { type: '야근', d: day(-2), h: 2, reason: '예시) 빌드 마감', taxi: 18000 }],
  ['att', { type: '연차', d: day(-9), days: 1 }],
  ['job', { n: '예시) 어느 게임 회사', role: '클라이언트 프로그래머', st: '서류 준비', d: day(9),
    post: '주요 업무\n- Unity C# 클라이언트 개발\n- 인게임 UI 구현\n자격 요건\n- 버그를 재현하고 원인을 찾아 고친 경험\n우대 사항\n- Steam 출시 경험\n- 프로파일러로 성능을 개선한 경험' }],
  ['job', { n: '예시) 다른 스튜디오', role: '게임 클라이언트', st: '관심', d: day(20) }],
];

const web = spawn(process.execPath, [join(ROOT, 'test', 'dev-server.js'), mkdtempSync(join(tmpdir(), 'desk-help-'))], { env: { ...process.env, PORT: String(WEB) }, stdio: 'ignore' });
const edge = spawn(EDGE, ['--headless', '--disable-gpu', `--remote-debugging-port=${CDP}`, '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'edge-')), 'about:blank']);
try {
  for (let i = 0; i < 50; i++) { await sleep(200); try { await fetch(URL0); break; } catch {} }
  let target;
  for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${CDP}/json`)).json()).find(t => t.type === 'page'); } catch {} }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const wait = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); wait.get(m.id)?.(m.result); };
  const send = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const run = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };

  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: URL0 }); await sleep(1200);
  for (let i = 0; i < 40 && !(await run(`typeof HELP==="object"`)); i++) await sleep(250);
  // 시험용 비밀번호로 연결하고, 안내가 저절로 뜨지 않게 모든 화면을 본 것으로 둔다
  await run(`localStorage.setItem("desk:cfg",JSON.stringify({url:"/api",pass:${JSON.stringify(PASS)}}));localStorage.setItem("desk:helpSeen",JSON.stringify(Object.keys(HELP)))`);
  await send('Page.reload'); await sleep(2500);
  await run(`(async()=>{for(const [kind,fields] of ${JSON.stringify(SEED)})await api("add",{kind,fields});await refresh();PF.hist=null;})()`);
  await sleep(1500);
  const pages = await run(`Object.entries(HELP).flatMap(([v,P])=>P.map((p,i)=>p.noShot?null:[v,i]).filter(Boolean))`);
  for (const [v, i] of pages) {
    const rect = await run(`(async()=>{const p=HELP[${JSON.stringify(v)}][${i}];S.view=${JSON.stringify(v)};S.sel=null;S.help=null;S.f.p="";if(p.go)p.go();render();
      await new Promise(r=>setTimeout(r,1200));render();await new Promise(r=>setTimeout(r,300));
      const el=p.card?[...document.querySelectorAll(".card")].find(c=>(c.querySelector("header h2")||{}).textContent===p.card):document.querySelector(p.sel);
      if(!el)return null;el.scrollIntoView({block:"start"});await new Promise(r=>setTimeout(r,200));
      const b=el.getBoundingClientRect(),x=Math.max(0,b.left-8),y=Math.max(0,b.top-8);
      const w=Math.min(${W}-x,b.width+16);return {x,y,width:w,height:Math.min(${H}-y,Math.max(b.height+16,w*.5))}})()`);
    if (!rect) { console.error('못 찾음', v, i + 1); continue; }
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82, clip: { ...rect, scale: 1 } });
    writeFileSync(join(OUT, `${v}-${i + 1}.jpg`), Buffer.from(data, 'base64'));
    console.log('찍음', `${v}-${i + 1}.jpg`, `${Math.round(rect.width)}x${Math.round(rect.height)}`);
  }
  ws.close();
} finally { edge.kill(); web.kill(); }
