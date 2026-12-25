// 코테·CS 연습 도우미 점검: node test/kote.test.js
// 컴파일까지 보는 점검은 node tools/kote/check.js
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const data = fs.mkdtempSync(path.join(os.tmpdir(), 'kote-test-'));
process.env.KOTE_DATA = data;
const core = require('../tools/kote/core.js');
const { PROBLEMS } = require('../tools/kote/problems.js');
const { CS } = require('../tools/kote/cs.js');
const { INTERVIEW } = require('../tools/kote/interview.js');
const { UNITS } = require('../tools/kote/grammar.js');
const plan = require('../tools/kote/plan.js');
const io = require('../tools/kote/io.js');
const skill = require('../tools/kote/skill.js');
const assess = require('../tools/kote/assess.js');
const { createServer, judge, usingTips, cleanAnswer } = require('../tools/kote/server.js');

// 문제·질문 묶음
assert.ok(PROBLEMS.length >= 30 && CS.length >= 60);
for (const list of [PROBLEMS, CS]) assert.strictEqual(new Set(list.map(q => q.id)).size, list.length, 'id 가 겹치지 않는다');
assert.ok(PROBLEMS.every(q => q.hints.length === 3 && q.ex.length && q.tests.length));

// 진행 규칙: 힌트 없이 3번 이어 풀면 다음 단계
let s = core.fresh();
assert.strictEqual(core.today(s, PROBLEMS, '2026-01-01').length, 5);
for (const id of s.day.ids.slice(0, 3)) core.finish(s, PROBLEMS.find(q => q.id === id), '2026-01-01', false);
assert.strictEqual(s.level, 2);
// 끝낸 문제를 다시 내도 그대로다
core.finish(s, PROBLEMS[0], '2026-01-02', true);
assert.strictEqual(s.p[PROBLEMS[0].id].due, '');

// 힌트를 많이 보면 3일 뒤, 다시 깨끗이 풀면 7일 뒤, 그 다음은 끝
s = core.fresh();
const q = PROBLEMS[0];
core.rec(s, q.id).hints = 2;
core.finish(s, q, '2026-01-01', false);
assert.strictEqual(s.p[q.id].due, '2026-01-04');
assert.ok(core.today(s, PROBLEMS, '2026-01-04').includes(q.id));
assert.strictEqual(s.p[q.id].hints, 0);
core.finish(s, q, '2026-01-04', false);
assert.strictEqual(s.p[q.id].due, '2026-01-11');
core.today(s, PROBLEMS, '2026-01-11');
core.finish(s, q, '2026-01-11', false);
assert.strictEqual(s.p[q.id].due, '');
assert.strictEqual(core.perDay(1), 3);
assert.strictEqual(core.perDay(99), 10);

// CS: 틀리면 1일, 3일, 7일
const k = core.freshCs();
const days = ['2026-01-01', '2026-01-02', '2026-01-05', '2026-01-12'];
const due = days.map((d, i) => {
  core.today(k, CS, d);
  core.csFinish(k, CS[0].id, d, i > 0);
  return k.p[CS[0].id].due;
});
assert.deepStrictEqual(due, ['2026-01-02', '2026-01-05', '2026-01-12', '']);

// 끝내지 않고 날짜가 바뀌면: 손댄 문제는 다음 날 몫에 남고, 끝내기 전에 복습일이 온 문법은 맞힌 문제를 지우지 않는다
const left = core.freshCs();
core.today(left, CS, '2026-01-01');
core.rec(left, CS[3].id);
Object.assign(core.rec(left, CS[4].id), { due: '2026-01-02', passed: { a: 1 } });
assert.ok([CS[3].id, CS[4].id].every(id => core.today(left, [...CS].reverse(), '2026-01-02').includes(id)));
assert.deepStrictEqual([left.p[CS[4].id].round, left.p[CS[4].id].passed], [1, { a: 1 }]);

// 채점: 결과는 내 출력 뒤 \u0001 다음에 온다
const out = (value, log = '') => ({ code: 0, out: log + '\u0001' + JSON.stringify([value, 0.1, 20]), why: '' });
assert.strictEqual(judge(out([1, 2], '찍어 본 값\n'), [1, 2]).verdict, 'ok');
assert.strictEqual(judge(out([1, 2], '찍어 본 값\n'), [1, 2]).log, '찍어 본 값\n');
assert.strictEqual(judge(out(3), 4).verdict, 'wrong');
assert.strictEqual(judge({ code: 1, out: '', why: 'time' }, 4).verdict, 'time');
assert.strictEqual(judge({ code: 0, out: '', why: '' }, 4).verdict, 'runtime');

// using 이 빠진 컴파일 오류는 어떤 줄이 필요한지 알려 준다
assert.ok(usingTips(["Solution.cs(3,9): error CS0246: 'List<>' 형식 또는 네임스페이스 이름을 찾을 수 없습니다."])[0].includes('using System.Collections.Generic;'));
assert.ok(usingTips(["Solution.cs(3,9): error CS1061: 'int[]'에는 'Sum'에 대한 정의가 포함되어 있지 않습니다."])[0].includes('using System.Linq;'));
assert.ok(usingTips(["Solution.cs(3,9): error CS0103: 'Console' 이름이 현재 컨텍스트에 없습니다."])[0].includes('using System;'));
assert.strictEqual(usingTips(["Solution.cs(3,9): error CS1002: ;이 필요합니다."]).length, 0);
// 물어보기 답: 문제 푸는 중의 완성 코드는 가리고 주석은 지운다
assert.strictEqual(cleanAnswer('```csharp\npublic int solution(int n) {\n}\n```', true), '(완성 코드는 가렸다)');
assert.strictEqual(cleanAnswer('```\nint a = 1; // 설명\n```', false), '```\nint a = 1;\n```');

// 입출력형: 같은 문제를 입력 글과 출력 글로 바꾼다
assert.strictEqual(io.toStdin([['int[]', 'a'], ['int', 'k']], [[1, 2], 3]), '2\n1 2\n3');
assert.strictEqual(io.toStdin([['int[][]', 'g'], ['string[]', 's']], [[[1, 2]], ['add 1']]), '1\n1 2\n1\nadd 1');
assert.strictEqual(io.toStdout('int[]', [1, 2]), '1 2');
assert.strictEqual(io.toStdout('bool', true), 'true');
assert.strictEqual(io.normal('a \r\nb\n\n'), 'a\nb');

// 오늘 분량: 다 채운 날이 쌓이면 며칠째·연속이 늘고, 쉰 날은 진도를 밀지 않는다
{
  const lists = { gr: UNITS.map(u => ({ ...u })), code: PROBLEMS, cs: CS, iv: INTERVIEW.map(q => ({ ...q, stage: 1 })) };
  const st = { gr: core.freshCs(), code: core.fresh(), cs: core.freshCs(), iv: core.freshCs() };
  const day = (date, finish) => {
    let p = plan.progress(st, lists, date);
    if (!finish) return p;
    for (const step of p.steps) for (const i of step.items) core.rec(st[step.key], i.id).done = date;
    return plan.progress(st, lists, date);
  };
  let p = day('2026-02-01');
  assert.deepStrictEqual(p.steps.map(x => x.items.length), [1, 3, 5, 1]);
  assert.deepStrictEqual([p.day, p.complete], [1, false]);
  p = day('2026-02-01', true);
  assert.deepStrictEqual([p.complete, p.done], [true, p.total]);
  day('2026-02-02', true);
  p = day('2026-02-03');
  assert.strictEqual(p.day, 3);
  assert.ok(!('streak' in p) && !('calendar' in p));
  plan.setAmount(st, 'light');
  assert.deepStrictEqual(day('2026-02-03').steps.map(x => x.items.length), [1, 2, 3, 1]);
  // 쉰 날은 세지 않는다
  p = day('2026-02-05');
  assert.strictEqual(p.day, 3);
}

// 판정 시험 채점: 다 맞음, 다 틀림, 중간
{
  const run = (pass, hit) => {
    const used = [], now = 1000;
    const cur = assess.start(now);
    let i = 0;
    for (let item = assess.issue(cur, used, now); item; item = assess.issue(cur, used, now)) {
      const q = assess.find(item.section, item.id);
      const ok = pass(item, i);
      assess.record(cur, item.section === 'cs' ? { verdict: 'answered', answer: '답', hits: q.points.map((_, n) => hit(n)) } : { verdict: ok ? 'ok' : 'fail' }, now + 1000);
      i++;
    }
    cur.date = '2026-05-01';
    return cur;
  };
  const all = run(() => true, () => true), none = run(() => false, () => false), mid = run((item, i) => item.section === 'code' ? item.level <= 2 : i % 2 === 0, n => n === 0);
  assert.deepStrictEqual(all.results.filter(r => r.section === 'code').map(r => r.level), [2, 3, 4, 5]);
  assert.deepStrictEqual(none.results.filter(r => r.section === 'code').map(r => r.level), [2, 1, 1, 1]);
  assert.deepStrictEqual(mid.results.filter(r => r.section === 'code').map(r => r.level), [2, 3, 2, 3]);
  assert.deepStrictEqual(assess.score(all).scores, { code: 100, grammar: 100, cs: 100 });
  assert.deepStrictEqual(assess.score(none), { top: 0, scores: { code: 0, grammar: 0, cs: 0 }, grades: { code: 'E', grammar: 'E', cs: 'E' } });
  assert.deepStrictEqual([assess.score(mid).scores.code, assess.score(mid).grades.code], [40, 'C']);
  assert.ok(assess.score(mid).scores.cs > 0 && assess.score(mid).scores.cs < 70);
  assert.match(assess.gaps(all).join(), /통과 기준은 넘었다/);
  assert.match(assess.gaps(none).join(), /통과한 단계가 없다.*못 미친다/s);
  assert.match(assess.gaps(mid).join(), /2단계까지 통과했다/);
  assert.deepStrictEqual([all, none, mid].map(c => [assess.judgeOf(c).stage, assess.judgeOf(c).amount]), [[7, 'light'], [1, 'heavy'], [3, 'heavy']]);
  // 붙여넣기가 있으면 다 맞아도 넘었다고 하지 않는다
  all.flags.pastes = 1;
  assert.doesNotMatch(assess.gaps(all).join(), /넘었다/);
  // 마감이 지난 답은 시간 초과다
  const late = assess.start(0);
  assess.issue(late, [], 0);
  assert.strictEqual(assess.record(late, { verdict: 'ok' }, 60 * 60000).verdict, 'time');
  // 쓴 문제는 다시 내지 않는다. 다 쓰면 더 내지 않는다
  const used = [];
  const seen = [];
  for (let t = 0; t < 6; t++) {
    const cur = assess.start(0);
    for (let item = assess.issue(cur, used, 0); item; item = assess.issue(cur, used, 0)) { seen.push(item.id); assess.record(cur, { verdict: 'fail' }, 1); }
  }
  assert.strictEqual(new Set(seen).size, seen.length);
  // 판정 결과가 연습 단계를 정한다. 그 전 기록은 덮고, 그 뒤 기록은 더한다
  const s = { gr: core.freshCs(), code: core.fresh(), cs: core.freshCs(), iv: core.freshCs(), days: {} };
  const lists = { gr: UNITS, code: PROBLEMS, cs: CS, iv: [] };
  s.judge = { ...assess.judgeOf(mid), before: {} };
  assert.strictEqual(skill.targetStage(skill.levels(s, lists)), 3);
}

// 실력: 가짜 기록 셋(처음, 잘함, 헤맴)에 따라 다음에 나오는 것이 달라진다
{
  const lists = { gr: UNITS, code: PROBLEMS, cs: CS, iv: INTERVIEW.map(q => ({ ...q, stage: 1 })) };
  const stageOne = PROBLEMS.filter(q => q.stage === 1), stageTwo = PROBLEMS.filter(q => q.stage === 2);
  const make = fill => {
    const s = { gr: core.freshCs(), code: core.fresh(), cs: core.freshCs(), iv: core.freshCs(), days: {} };
    fill(s);
    return s;
  };
  const solve = (s, q, extra) => { Object.assign(core.rec(s.code, q.id), extra); core.finish(s.code, q, '2026-03-01', false); };
  const unit = (s, i, score) => Object.assign(core.rec(s.gr, UNITS[i].id), { done: '2026-03-01', scores: Object.fromEntries(UNITS[i].tasks.map(t => [t.id, score])) });
  const fresh = make(() => {});
  const good = make(s => {
    for (const q of stageOne.slice(0, 3)) solve(s, q, { secs: 60 });
    for (const i of [0, 1, 2]) unit(s, i, 3);
    for (const q of CS.filter(q => q.topic === 'C#').slice(0, 2)) Object.assign(core.rec(s.cs, q.id), { verdict: '맞음' }), core.csFinish(s.cs, q.id, '2026-03-01', true);
  });
  const bad = make(s => {
    for (const q of stageOne.slice(0, 2)) solve(s, q, { secs: 60 });
    for (const q of stageTwo.slice(0, 2)) solve(s, q, { hints: 3 });
    unit(s, 0, 2); unit(s, 1, 1);
    core.csFinish(s.cs, CS.find(q => q.topic === '네트워크').id, '2026-03-01', false);
  });
  assert.deepStrictEqual([fresh, good, bad].map(s => skill.levels(s, lists).code[1] >= 2), [false, true, true]);
  const pick = s => {
    const p = plan.progress(s, lists, '2026-03-20');
    return Object.fromEntries(p.steps.map(x => [x.key, x.items]));
  };
  const [a, b, c] = [fresh, good, bad].map(pick);
  const news = (items, s, key) => items.find(i => !(s[key].p[i.id]?.round > 1));
  const firstCode = [news(a.code, fresh, 'code'), news(b.code, good, 'code'), news(c.code, bad, 'code')];
  assert.strictEqual(new Set(firstCode.map(i => i.id)).size, 3);
  assert.strictEqual(PROBLEMS.find(q => q.id === firstCode[0].id).stage, 1);
  assert.strictEqual(PROBLEMS.find(q => q.id === firstCode[1].id).stage, 2);
  assert.strictEqual(PROBLEMS.find(q => q.id === firstCode[2].id).stage, 1, '헤매면 더 쉬운 단계');
  assert.deepStrictEqual([firstCode[0].depth, firstCode[1].depth], ['기본', '응용']);
  assert.strictEqual(a.gr[0].id, UNITS[0].id);
  assert.strictEqual(b.gr[0].id, UNITS[3].id);
  assert.notStrictEqual(news(c.gr, bad, 'gr').id, a.gr[0].id);
  assert.strictEqual(CS.find(q => q.id === news(c.cs, bad, 'cs').id).topic, '네트워크');
  assert.ok(firstCode.every(i => i.why));
  // 옛 기록(점수 칸 없음)도 실력으로 옮겨진다
  assert.deepStrictEqual([{ done: 'x', hints: 0 }, { done: 'x', hints: 1 }, { hints: 1, round: 1, done: '' }].map(skill.itemScore), [2, 1, undefined]);
  // 첫 제출에 빨리 풀면 3, 틀을 본 뒤는 1
  const s = core.fresh();
  solve({ code: s }, PROBLEMS[0], { secs: 30 }); solve({ code: s }, PROBLEMS[1], { frame: true, secs: 30 });
  assert.deepStrictEqual([s.p[PROBLEMS[0].id].score, s.p[PROBLEMS[1].id].score], [3, 1]);
  assert.deepStrictEqual(skill.volume(good, lists).map(v => [v.done > 0, v.helped]), [[true, 0], [true, 0], [true, 0], [false, 0]]);
}

// 면접 질문: 저장소에는 흔한 질문만 있고 답 뼈대는 볼트 파일에서 온다
assert.ok(INTERVIEW.length >= 35);
assert.strictEqual(new Set(INTERVIEW.map(q => q.id)).size, INTERVIEW.length);
fs.writeFileSync(path.join(data, '면접 개인.json'), JSON.stringify({ bones: { 'iv-intro': '시험용 뼈대' }, questions: [{ id: 'my-one', topic: '개인', q: '시험용 질문' }] }));

// 서버: 다른 사이트가 부르지 못한다. 정답과 모범 답은 때가 되기 전에 안 나온다
const server = createServer().listen(0, '127.0.0.1', async () => {
  const port = server.address().port, self = `127.0.0.1:${port}`;
  const call = (method, url, headers, body) => new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: url, headers }, res => {
      let text = '';
      res.setEncoding('utf8').on('data', d => { text += d; }).on('end', () => resolve({ status: res.statusCode, text, headers: res.headers }));
    });
    req.on('error', reject).end(body);
  });
  const api = (name, body, extra = {}) => call('POST', '/api/' + name,
    { host: self, origin: 'http://' + self, 'content-type': 'application/json', ...extra }, JSON.stringify(body));
  try {
    const page = await call('GET', '/', { host: self });
    assert.strictEqual(page.status, 200);
    assert.ok(page.text.includes(':root[data-theme="dark"]'), 'desk 색 토큰을 가져온다');
    assert.strictEqual((await call('GET', '/', { host: 'evil.example:' + port })).status, 403);
    assert.strictEqual((await api('state', {}, { origin: 'https://evil.example' })).status, 403);
    // desk 만 켜짐을 묻고 창 안에 담을 수 있다. API 는 desk 출처라도 직접 못 부른다
    const desk = 'https://madongchan.github.io';
    const ping = await call('GET', '/ping', { host: self, origin: desk });
    assert.strictEqual(ping.status, 204);
    assert.strictEqual(ping.headers['access-control-allow-origin'], desk);
    assert.strictEqual((await call('GET', '/ping', { host: self, origin: 'https://evil.example' })).status, 403);
    assert.strictEqual((await call('GET', '/ping', { host: 'evil.example:' + port, origin: desk })).status, 403);
    assert.strictEqual((await api('state', {}, { origin: desk })).status, 403);
    const framed = await call('GET', '/?embed&theme=dark', { host: self });
    assert.strictEqual(framed.status, 200);
    assert.ok(framed.headers['content-security-policy'].endsWith('frame-ancestors ' + desk));
    assert.strictEqual((await api('state', {}, { 'content-type': 'text/plain' })).status, 403);
    assert.strictEqual((await call('POST', '/api/run', { host: self, 'content-type': 'application/json' }, '{}')).status, 403);
    assert.strictEqual((await api('constructor', {})).status, 404);

    const state = JSON.parse((await api('state', {})).text);
    assert.strictEqual(state.today.length, 3);
    assert.strictEqual(state.cs.today.length, 5);
    assert.deepStrictEqual([state.progress.total, state.progress.done], [10, 0]);
    const today = await call('GET', '/today', { host: self, origin: desk });
    assert.strictEqual(today.status, 200);
    assert.strictEqual(JSON.parse(today.text).total, 10);
    assert.strictEqual(today.headers['access-control-allow-origin'], desk);
    assert.strictEqual((await call('GET', '/today', { host: self, origin: 'https://evil.example' })).status, 403);
    assert.strictEqual((await api('quit', {}, { origin: 'https://evil.example' })).status, 403);
    const id = state.today[0].id;
    let view = JSON.parse((await api('problem', { id })).text);
    assert.strictEqual(view.solution, null);
    assert.strictEqual(view.hints.length, 0);
    assert.strictEqual(view.tests, undefined);
    view = JSON.parse((await api('hint', { id })).text);
    assert.strictEqual(view.hints.length, 1);
    view = JSON.parse((await api('giveup', { id })).text);
    assert.ok(view.solution.includes('class Solution'));
    assert.ok(view.frame.includes('solution(') && view.ioFrame.includes('Main') && view.params.length);

    assert.strictEqual(state.iv.today.length, 1);
    assert.strictEqual(state.iv.all.length, INTERVIEW.length + 1);
    const iv = { id: 'iv-intro', set: 'iv' };
    assert.strictEqual(JSON.parse((await api('cs/get', iv)).text).answer, null);
    assert.ok(JSON.parse((await api('cs/reveal', { ...iv, text: '내 답' })).text).answer.includes('시험용 뼈대'));
    assert.strictEqual(JSON.parse((await api('cs/mark', { ...iv, ok: false })).text).done, true);
    assert.ok(JSON.parse((await api('cs/reveal', { id: 'my-one', set: 'iv', text: '내 답' })).text).answer.includes('직접 채우기'));

    const csId = state.cs.today[0].id;
    assert.strictEqual(JSON.parse((await api('cs/get', { id: csId })).text).answer, null);
    assert.strictEqual((await api('cs/reveal', { id: csId, text: ' ' })).status, 400);
    assert.strictEqual((await api('cs/mark', { id: csId, ok: true })).status, 400);
    assert.ok(JSON.parse((await api('cs/reveal', { id: csId, text: '내 답' })).text).answer);

    // 문법: 정답은 맞히기 전엔 안 나오고, 보면 1일 뒤 복습 대상이 된다
    assert.ok(UNITS.length >= 30 && UNITS.every(u => u.tasks.length === 3 && u.when && u.output && u.mistake));
    assert.strictEqual(state.gr.today.length, 1);
    const unit = { id: state.gr.today[0].id };
    let gr = JSON.parse((await api('gr/get', unit)).text);
    assert.ok(gr.tasks.every(t => t.solution === null && t.frame.includes('class ') && !t.template));
    // 손풀기: 오늘 몫은 8 + 3 + 1, 정답은 보내지 않고, 틀리면 정답 한 줄을 알려 준다
    assert.deepStrictEqual(state.warm, { done: false, count: 0, total: 12 });
    const drill = JSON.parse((await api('drill/start', { set: 'day' })).text);
    assert.strictEqual(drill.items.length, 12);
    assert.ok(drill.items.every(x => !x.answer && !x.sol && !x.check));
    const copyItem = drill.items.find(x => x.kind === 'copy');
    assert.strictEqual(JSON.parse((await api('drill/submit', { id: copyItem.id, code: 'x', day: true })).text).ok, false);
    assert.strictEqual(JSON.parse((await api('drill/submit', { id: copyItem.id, code: copyItem.code.replace(/^ +/gm, ''), sec: 30, day: true })).text).ok, true);
    const text = JSON.parse((await api('drill/submit', { id: 'using-System', code: 'using  System ;', day: true })).text);
    assert.strictEqual(text.ok, true);
    assert.strictEqual(JSON.parse((await api('drill/submit', { id: 'using-System.Linq', code: 'using Linq;' })).text).answer, 'using System.Linq;');
    assert.strictEqual(JSON.parse((await api('drill/start', { set: 'day' })).text).items.some(x => x.id === copyItem.id), false);
    assert.strictEqual(JSON.parse((await api('drill/start', { set: 'quick' })).text).items.length, 3);
    assert.strictEqual((await api('drill/start', { set: 'no' })).status, 400);
    assert.strictEqual((await api('ask', { kind: 'gr', question: ' ' })).status, 400);
    gr = JSON.parse((await api('gr/answer', { ...unit, task: gr.tasks[0].id })).text);
    assert.ok(gr.tasks[0].solution && gr.due && !gr.done);
    assert.strictEqual(JSON.parse((await api('gr/sheet', {})).text).units.length, UNITS.length);

    // 틀 보기 기록
    assert.deepStrictEqual([state.assess.last, state.assess.due, state.assess.running], [null, true, false]);
    await api('frame', { kind: 'code', id: state.today[1].id });
    assert.strictEqual(JSON.parse(fs.readFileSync(path.join(data, '기록.json'), 'utf8')).code.p[state.today[1].id].frame, true);

    // 판정 시험: 시험 중에는 연습 기능이 잠기고, 요점과 정답은 보내지 않는다
    const json = async (name, body = {}) => JSON.parse((await api(name, body)).text);
    const before = JSON.parse(fs.readFileSync(path.join(data, '기록.json'), 'utf8'));
    let exam = await json('assess/start');
    assert.deepStrictEqual([exam.current.section, exam.current.level], ['code', 2]);
    for (const [name, body] of [['ask', { question: '정답?' }], ['hint', { id: state.today[0].id }], ['giveup', { id: state.today[0].id }], ['gr/answer', unit], ['cs/reveal', { id: CS[0].id, text: '답' }]]) {
      assert.strictEqual((await api(name, body)).status, 409, name);
    }
    assert.ok(!('tests' in exam.current) && !('sol' in exam.current));
    await api('assess/flag', { kind: 'paste', chars: 30 });
    await api('assess/flag', { kind: 'leave' });
    const shown = [];
    while (exam.current) {
      shown.push(exam.current.itemId);
      exam = await json('assess/submit', { id: exam.current.itemId, skip: true });
    }
    assert.strictEqual(shown.length, 15);
    assert.strictEqual(new Set(shown).size, 15);
    const done = exam.history[0];
    assert.deepStrictEqual([done.scores, done.flags.pastes, done.flags.leaves], [{ code: 0, grammar: 0, cs: 0 }, 1, 1]);
    const saved = JSON.parse(fs.readFileSync(path.join(data, '기록.json'), 'utf8'));
    assert.deepStrictEqual(saved.code.p, before.code.p, '연습 기록은 그대로다');
    assert.deepStrictEqual([saved.judge.stage, saved.amount, saved.assess.used.length], [1, 'heavy', 15]);
    // 두 번째 시험은 다른 문제를 내고, 그만두면 중단으로 남는다
    exam = await json('assess/start');
    assert.ok(!shown.includes(exam.current.itemId));
    exam = await json('assess/quit');
    assert.deepStrictEqual([exam.current, exam.history[1].flags.quit, exam.history[1].scores.cs], [null, true, 0]);

    // 깨진 기록 파일은 덮어쓰지 않는다
    const file = path.join(data, '기록.json');
    fs.writeFileSync(file, '{깨짐');
    assert.strictEqual((await api('state', {})).status, 500);
    assert.strictEqual(fs.readFileSync(file, 'utf8'), '{깨짐');
    console.log('kote 점검 통과');
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    server.close();
    fs.rmSync(data, { recursive: true, force: true });
  }
});
