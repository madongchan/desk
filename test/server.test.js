// Code.gs 점검. 구글 서비스를 가짜로 끼워 PC에서 서버 코드를 그대로 돌린다.
// 실행: node test/server.test.js
const assert = require('node:assert');
const { makeContext, fakeFolder } = require('./fake-google');

const PASS = 'correct-horse-battery-staple';
const root = fakeFolder('todo');
const PROPS = { PASS: PASS, TODO_FOLDER: 'folderid0123456789abcdef' };
const logFile = { getBlob: () => ({ getDataAsString: () => '## 2026-11-23 어떤 작업\n고쳤다. 사용자 확인 대기.\n\n## 2026-11-24 다른 작업\n끝냈다.\n' }), setContent() { throw new Error('작업 로그는 읽기만 한다'); } };
const g = makeContext(root, PROPS, { 'logfileid0123456789abcd': logFile });
const ctx = g.ctx;

const post = (action, args, pass) =>
  JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ pass: pass === undefined ? PASS : pass, action, args }) } }).text);
const today = ctx.Utilities.formatDate(new Date());
const daysAgo = n => new Date(Date.parse(today) - n * 86400000).toISOString().slice(0, 10);
const fileOf = name => root._files.find(f => f.getName() === name);
const text = name => fileOf(name).getBlob().getDataAsString();

// 비밀번호: 틀리면 2초 쉬고 거절, 아무 파일도 안 만든다
let r = post('load', {}, 'wrong');
assert.deepStrictEqual([r.ok, r.auth, g.slept(), root._files.length], [false, true, 2000, 0]);
assert.strictEqual(JSON.parse(ctx.doPost({ postData: { contents: 'not json' } }).text).ok, false);
assert.strictEqual(JSON.parse(ctx.doPost({ postData: { contents: 'null' } }).text).ok, false);
// 서버 비밀번호가 9글자보다 짧으면 맞게 넣어도 받지 않는다
PROPS.PASS = '01234567';
assert.match(post('load', {}, '01234567').error, /9글자 이상/);
PROPS.PASS = '012345678';
assert.strictEqual(post('ping', {}, '012345678').ok, true);
PROPS.PASS = PASS;

// 내 계정이 만든 일정만 mine이다(메일 대소문자는 가리지 않는다). 남이 내 캘린더에 적은 일정은 false로 온다
g.ownCalendar(false);
assert.deepStrictEqual(post('load', {}).data.events.map(e => e.mine), [false, false]);
g.ownCalendar(true);

// 모르는 동작, 객체에 원래 있는 이름
assert.match(post('nope', {}).error, /알 수 없는 동작/);
assert.match(post('constructor', {}).error, /알 수 없는 동작/);

// 연결 확인
assert.deepStrictEqual(Object.keys(post('ping', {}).data).sort(), ['account', 'notion', 'v']);

// 처음 읽기: 파일을 만들지 않고 빈 목록을 준다. 화면이 기대하는 칸이 다 있다
r = post('load', {});
assert.strictEqual(r.ok, true, r.error);
assert.strictEqual(root._files.length, 0);
assert.deepStrictEqual([r.data.today, r.data.notion, r.data.tasks, r.data.memos], [today, true, [], []]);
['habits', 'jobs', 'att', 'months', 'leave', 'news', 'logs', 'sorries', 'scans'].forEach(k => assert.deepStrictEqual(r.data[k], [], k));
assert.deepStrictEqual(r.data.events, [
  { id: 'e1', t: '회의', all: false, s: '2026-11-24T05:00:00.000Z', e: '2026-11-24T06:00:00.000Z', cal: '내 캘린더', color: '#0a84ff', loc: '', mine: true },
  { id: 'e2', t: '마감', all: true, s: '2026-11-25', e: '2026-11-25', cal: '내 캘린더', color: '#0a84ff', loc: '', mine: true },
]);

// 추가: 화면이 준 항목 그대로 돌려주고 번호를 붙인다
r = post('add', { kind: 'tasks', fields: { t: '  첫 일\n둘째 줄 ', d: today, s: '시작 전', p: '업무', r: '상' } });
assert.strictEqual(r.ok, true, r.error);
const id = r.data.id;
assert.match(id, /^[a-z0-9]{6}$/);
assert.deepStrictEqual([r.data.t, r.data.d, r.data.s, r.data.p, r.data.r, r.data.u], ['첫 일 둘째 줄', today, '시작 전', '업무', '상', null]);
assert.strictEqual(text('할 일.md'), '- [ ] 첫 일 둘째 줄 ^' + id + '\n    날짜:: ' + today + '\n    프로젝트:: 업무\n    우선순위:: 상\n');
// 거절되는 추가
assert.strictEqual(post('add', { kind: 'gong', fields: { t: 'a' } }).ok, false);
assert.strictEqual(post('add', { kind: 'constructor', fields: { t: 'a' } }).ok, false);
assert.strictEqual(post('add', { kind: 'tasks', fields: { t: 'a', hack: 1 } }).ok, false);
assert.strictEqual(post('add', { kind: 'tasks', fields: { d: today } }).ok, false);
assert.strictEqual(post('add', { kind: 'tasks' }).ok, false);

// 고치기: 보낸 항목만 바뀐다
r = post('update', { kind: 'tasks', id, fields: { s: '완료' } });
assert.deepStrictEqual([r.data.id, r.data.s, r.data.p], [id, '완료', '업무']);
assert.ok(text('할 일.md').startsWith('- [x] 첫 일 둘째 줄 ^' + id + '\n'));
// 없는 번호: 거절하고 파일은 그대로다
const before = text('할 일.md');
r = post('update', { kind: 'tasks', id: 'nope00', fields: { s: '완료' } });
assert.deepStrictEqual([r.ok, r.error], [false, '항목을 찾을 수 없습니다']);
assert.strictEqual(text('할 일.md'), before);

// PC에서 손으로 쓴 줄: 읽을 때 번호가 붙고, 서버가 모르는 글은 그대로 남는다
fileOf('할 일.md').setContent(before + '\n그냥 적은 글\n- [ ] 손으로 쓴 일\n    손 메모\n');
r = post('load', {});
const hand = r.data.tasks.find(t => t.t === '손으로 쓴 일');
assert.match(hand.id, /^[a-z0-9]{6}$/);
assert.ok(text('할 일.md').includes('\n그냥 적은 글\n- [ ] 손으로 쓴 일 ^' + hand.id + '\n    손 메모\n'));
// 바뀐 게 없으면 다시 쓰지 않는다
let wrote = 0;
const f = fileOf('할 일.md'), realSet = f.setContent;
f.setContent = v => { wrote++; realSet(v); };
post('load', {});
assert.strictEqual(wrote, 0);
f.setContent = realSet;

// 읽기 범위: 안 끝난 일 전부 + 최근 60일에 끝낸 일 + 포트폴리오 표시. 완료 기록은 끝낸 일 전부
fileOf('할 일.md').setContent(text('할 일.md')
  + '- [x] 옛날에 끝낸 일 ^old001\n    날짜:: ' + daysAgo(100) + '\n    완료일:: ' + daysAgo(90) + '\n'
  + '- [x] 옛날에 끝낸 자랑 ^old002\n    날짜:: ' + daysAgo(100) + '\n    완료일:: ' + daysAgo(90) + '\n    포트폴리오:: true\n');
post('add', { kind: 'tasks', fields: { t: '옛날부터 밀린 일', d: daysAgo(100) } });
r = post('load', {});
assert.deepStrictEqual(r.data.tasks.map(t => t.t), ['첫 일 둘째 줄', '손으로 쓴 일', '옛날에 끝낸 자랑', '옛날부터 밀린 일']);
r = post('history', {});
assert.deepStrictEqual(r.data.map(t => t.t), ['옛날에 끝낸 일', '옛날에 끝낸 자랑', '첫 일 둘째 줄']);   // 날짜순
assert.deepStrictEqual(Object.keys(r.data[0]).sort(), ['act', 'd', 'id', 'k', 'out', 'p', 'prob', 'r', 's', 'star', 't', 'y']);
// PC가 만든 작업 내역 파일이 있으면 끝낸 일 목록에 커밋을 얹어 준다. 서버는 그 파일을 읽기만 한다
const gitFile = root.createFile('작업 내역.md', '- 2020-01-01 a1b2c3d 게임 | feat : 아주 옛날 커밋\n');
gitFile.setContent = () => { throw new Error('작업 내역은 읽기만 한다'); };
r = post('history', {});
assert.deepStrictEqual(r.data.map(t => t.t), ['아주 옛날 커밋', '옛날에 끝낸 일', '옛날에 끝낸 자랑', '첫 일 둘째 줄']);
assert.deepStrictEqual([r.data[0].git, r.data[0].y, r.data[0].p], [true, '기능', '게임']);
root._files.splice(root._files.indexOf(gitFile), 1);

// 끝낸 날을 적고 그 날 기준으로 60일을 센다. 날짜가 없거나 오래 밀린 일을 오늘 끝내도 화면에서 사라지지 않는다
r = post('add', { kind: 'tasks', fields: { t: '날짜 없는 일' } });
const nd = r.data.id, late = post('load', {}).data.tasks.find(t => t.t === '옛날부터 밀린 일').id;
assert.strictEqual(post('update', { kind: 'tasks', id: nd, fields: { s: '완료' } }).data.fin, today);
post('update', { kind: 'tasks', id: late, fields: { s: '완료' } });
r = post('load', {});
assert.ok(r.data.tasks.some(t => t.id === nd && t.s === '완료') && r.data.tasks.some(t => t.id === late));
assert.strictEqual(post('update', { kind: 'tasks', id: nd, fields: { s: '시작 전' } }).data.fin, null);
post('trash', { kind: 'tasks', id: nd });
post('update', { kind: 'tasks', id: late, fields: { s: '시작 전' } });

// PC에서 방금 고친 파일에는 번호를 붙여 쓰지 않는다(옵시디언이 아직 쓰는 중일 수 있다). 2분 지나면 붙인다
const hf = fileOf('할 일.md'), mid0 = text('할 일.md');
hf.setContent(mid0 + '- [ ] 치는 중');
hf.getLastUpdated = () => new Date();
r = post('load', {});
assert.strictEqual(text('할 일.md'), mid0 + '- [ ] 치는 중');
assert.strictEqual(r.data.tasks.find(t => t.t === '치는 중').id, '');
hf.getLastUpdated = () => new Date(Date.now() - 5 * 60000);
assert.match(post('load', {}).data.tasks.find(t => t.t === '치는 중').id, /^[a-z0-9]{6}$/);
post('trash', { kind: 'tasks', id: post('load', {}).data.tasks.find(t => t.t === '치는 중').id });

// 지우기: 노트에서 빼서 휴지통 노트로 옮긴다(되살릴 수 있다)
r = post('trash', { kind: 'tasks', id: hand.id });
assert.deepStrictEqual(r.data, { id: hand.id });
assert.ok(!text('할 일.md').includes(hand.id) && text('할 일.md').includes('\n그냥 적은 글\n'));
assert.ok(text('휴지통.md').includes('- [ ] 손으로 쓴 일 ^' + hand.id + '\n    손 메모\n'));
assert.strictEqual(post('trash', { kind: 'tasks', id: hand.id }).ok, false);
assert.strictEqual(post('trash', { kind: 'nope', id }).ok, false);

// 메모, 메모를 할 일로
r = post('add', { kind: 'memo', fields: { t: '생각난 것', k: '아이디어' } });
const mid = r.data.id;
assert.ok(!isNaN(Date.parse(r.data.at)));
r = post('memoToTask', { id: mid, text: '생각난 것', date: today });
assert.deepStrictEqual([r.data.t, r.data.d, r.data.s], ['생각난 것', today, '시작 전']);
assert.deepStrictEqual(post('load', {}).data.memos, []);
assert.ok(text('메모.md').includes('    상태:: 옮김\n'));
// 없는 메모면 할 일을 만들기 전에 거절한다(다시 누르면 할 일이 겹치지 않게)
const tasksBefore = text('할 일.md');
assert.strictEqual(post('memoToTask', { id: 'nope00', text: '겹치면 안 됨', date: today }).ok, false);
assert.strictEqual(text('할 일.md'), tasksBefore);
// 휴지통 끝줄에 줄바꿈이 없어도 머리말이 그 줄에 붙지 않는다
fileOf('휴지통.md').setContent(text('휴지통.md') + '손으로 쓴 끝줄');
post('trash', { kind: 'memo', id: mid });
assert.ok(text('휴지통.md').includes('손으로 쓴 끝줄\n%% '));

// 습관: 추가, 읽기, 날짜 체크와 해제, 숨기기
r = post('add', { kind: 'habit', fields: { n: '운동', i: '운', g: 3, on: true } });
assert.strictEqual(r.ok, true, r.error);
const hid = r.data.id;
assert.deepStrictEqual([r.data.n, r.data.g, r.data.on, r.data.u], ['운동', 3, true, null]);
assert.strictEqual(post('habitToggle', { id: hid, date: today }).data.dates, today);
assert.strictEqual(post('habitToggle', { id: hid, date: daysAgo(1) }).data.dates, daysAgo(1) + ',' + today);
assert.strictEqual(post('habitToggle', { id: hid, date: today }).data.dates, daysAgo(1));
assert.strictEqual(post('habitToggle', { id: hid, date: '11/24' }).ok, false);
assert.strictEqual(post('habitToggle', { id: 'nope00', date: today }).ok, false);
// on을 보내면 그 상태로 맞춘다. 화면이 같은 체크를 다시 보내도 뒤집히지 않는다
assert.strictEqual(post('habitToggle', { id: hid, date: today, on: true }).data.dates, daysAgo(1) + ',' + today);
assert.strictEqual(post('habitToggle', { id: hid, date: today, on: true }).data.dates, daysAgo(1) + ',' + today);
assert.strictEqual(post('habitToggle', { id: hid, date: today, on: false }).data.dates, daysAgo(1));
post('habitToggle', { id: hid, date: daysAgo(500) });
assert.strictEqual(post('load', {}).data.habits[0].dates, daysAgo(1));          // 400일 넘은 체크는 버린다
assert.strictEqual(post('update', { kind: 'habit', id: hid, fields: { on: false } }).data.on, false);
assert.strictEqual(post('load', {}).data.habits[0].on, false);
assert.deepStrictEqual(post('trash', { kind: 'habit', id: hid }).data, { id: hid });
assert.deepStrictEqual(post('load', {}).data.habits, []);

// 근태: 야근과 휴가를 적으면 월별 합계와 남은 연차를 서버가 센다. 포괄임금 기준이라 수당은 없다
r = post('load', {});
assert.deepStrictEqual([r.data.att, r.data.months, r.data.leave], [[], [], []]);
r = post('add', { kind: 'att', fields: { type: '야근', d: today, h: 2.5, reason: '빌드', taxi: 18000 } });
const taxiId = r.data.id;
assert.deepStrictEqual([r.data.taxi, r.data.paid], [18000, null]);
assert.strictEqual(r.ok, true, r.error);
assert.deepStrictEqual([r.data.t, r.data.type, r.data.h, r.data.reason], ['야근', '야근', 2.5, '빌드']);
post('add', { kind: 'att', fields: { type: '야근', d: today, h: 1, taxi: 12000 } });                  // 같은 날 두 번 적어도 야근한 날은 하루다
post('add', { kind: 'att', fields: { type: '반차', d: today, days: 0.5 } });
post('add', { kind: 'att', fields: { type: '특별휴가', d: today, days: 1 } });
post('add', { kind: 'att', fields: { type: '대체휴가', d: today, days: 1 } });              // 연차에서 빼지 않는다
assert.strictEqual(post('add', { kind: 'att', fields: { type: '결근', d: today, days: 1 } }).ok, false);
assert.strictEqual(post('add', { kind: 'att', fields: { type: '야근', d: '11/24', h: 1 } }).ok, false);
assert.strictEqual(post('add', { kind: 'att', fields: { type: '야근', d: today } }).ok, false);          // 시간이 없다
assert.strictEqual(post('add', { kind: 'att', fields: { type: '야근', d: today, h: 30 } }).ok, false);   // 하루는 24시간
assert.strictEqual(post('add', { kind: 'att', fields: { type: '연차', d: today, days: -1 } }).ok, false);
r = post('load', {});
assert.strictEqual(r.data.att.length, 5);
const monthRow = { id: today.slice(0, 7), m: today.slice(0, 7).replace('-', '.'), days: 1, hours: 3.5, used: 2.5, taxi: 30000, unpaid: 30000 };
assert.deepStrictEqual(r.data.months, [monthRow]);
// 택시비: 내가 내고 회사에 청구한다. 받은 것을 표시하면 못 받은 합계에서 빠진다
assert.strictEqual(post('update', { kind: 'att', id: taxiId, fields: { paid: true } }).data.paid, true);
assert.deepStrictEqual(post('load', {}).data.months, [{ ...monthRow, unpaid: 12000 }]);
assert.strictEqual(post('add', { kind: 'att', fields: { type: '야근', d: today, h: 1, taxi: -5 } }).ok, false);
assert.strictEqual(post('add', { kind: 'att', fields: { type: '연차', d: today, days: 1, taxi: 5000 } }).data.taxi, null);   // 휴가에는 택시비가 없다
post('trash', { kind: 'att', id: post('load', {}).data.att.filter(x => x.type === '연차')[0].id });

// 급여: 평소 읽기(load)에는 넣지 않는다. 보기를 누를 때만 따로 받아 가고, 화면은 기기에 저장하지 않는다
r = post('add', { kind: 'pay', fields: { m: '2026.11', d: today, g: 3000000, ded: 400000, net: 2600000 } });
assert.strictEqual(r.ok, true, r.error);
assert.deepStrictEqual([r.data.m, r.data.net], ['2026.11', 2600000]);
post('add', { kind: 'pay', fields: { m: '2026.10', g: 3000000, ded: 400000, net: 2600000 } });
assert.strictEqual(post('add', { kind: 'pay', fields: { m: '11월', net: 1 } }).ok, false);
assert.strictEqual(post('add', { kind: 'pay', fields: { m: '2026.12', net: -1 } }).ok, false);
const loaded = JSON.stringify(post('load', {}).data);
assert.ok(!('pays' in post('load', {}).data) && !loaded.includes('2600000'));
assert.deepStrictEqual(post('pays', {}).data.map(p => p.m), ['2026.11', '2026.10']);
assert.deepStrictEqual(post('load', {}).data.leave, []);                                   // 총 연차를 아직 안 넣었다
const yy = today.slice(0, 4);
assert.strictEqual(post('leaveSet', { y: yy, total: 15, special: 3 }).ok, true);
r = post('load', {});
assert.deepStrictEqual(r.data.leave.map(l => [l.y, l.total, l.special, l.used, l.left]), [[yy, 15, 3, 1.5, 16.5]]);
post('leaveSet', { y: yy, total: 16, special: 3 });                                        // 다시 넣으면 그 해 줄을 고친다
r = post('load', {});
assert.deepStrictEqual(r.data.leave.map(l => [l.total, l.left]), [[16, 17.5]]);
assert.strictEqual(post('leaveSet', { y: '올해', total: 15 }).ok, false);
assert.strictEqual(post('leaveSet', { y: yy, total: -1 }).ok, false);
assert.strictEqual(post('leaveSet', { y: yy, total: 400 }).ok, false);

// 커리어: 지원처와 지원 서류
r = post('add', { kind: 'job', fields: { n: '어느 게임 회사', role: '클라이언트', st: '관심', d: today, post: 'Unity C# 클라이언트 개발\n우대: Steam 출시 경험' } });
assert.strictEqual(r.ok, true, r.error);
const jid = r.data.id;
assert.deepStrictEqual([r.data.n, r.data.st, r.data.post], ['어느 게임 회사', '관심', 'Unity C# 클라이언트 개발\n우대: Steam 출시 경험']);
r = post('add', { kind: 'doc', fields: { t: '이력서', kind: '이력서', st: '미착수', job: [jid], o: 1 } });
assert.deepStrictEqual([r.data.t, r.data.job, r.data.o], ['이력서', [jid], 1]);
post('add', { kind: 'doc', fields: { t: '공통 포트폴리오', kind: '포트폴리오', st: '초안', job: [] } });
assert.strictEqual(post('update', { kind: 'job', id: jid, fields: { st: '서류 준비', chk: '0,1' } }).data.st, '서류 준비');
r = post('load', {});
assert.deepStrictEqual(r.data.jobs.map(j => [j.n, j.st, j.chk]), [['어느 게임 회사', '서류 준비', '0,1']]);
assert.deepStrictEqual(r.data.docs.map(d => [d.t, d.job]), [['이력서', [jid]], ['공통 포트폴리오', []]]);
assert.deepStrictEqual(post('trash', { kind: 'job', id: jid }).data, { id: jid });
assert.deepStrictEqual(post('load', {}).data.jobs, []);

// 카테고리: 처음엔 빈 목록. 만들고 즐겨찾기를 켜고 끄면 카테고리.md에 그 줄만 적힌다
assert.deepStrictEqual(post('load', {}).data.cats, []);
r = post('add', { kind: 'cat', fields: { n: '공부', fav: true } });
assert.deepStrictEqual([r.data.n, r.data.fav], ['공부', true]);
assert.match(text('카테고리.md'), /^- \[ \] 공부 \^[a-z0-9]{6}\n {4}즐겨찾기:: true\n$/);
post('update', { kind: 'cat', id: r.data.id, fields: { fav: false } });
assert.deepStrictEqual(post('load', {}).data.cats.map(c => [c.n, c.fav]), [['공부', null]]);
assert.ok(!text('카테고리.md').includes('즐겨찾기'));
assert.match(post('add', { kind: 'cat', fields: { n: '이상한', color: 'x' } }).error, /알 수 없는 항목/);
// 카테고리 순서: 화면에서 끌어 옮긴 순서를 숫자로 적는다
post('update', { kind: 'cat', id: r.data.id, fields: { o: 2 } });
assert.deepStrictEqual(post('load', {}).data.cats.map(c => [c.n, c.o]), [['공부', 2]]);
assert.match(text('카테고리.md'), / {4}순서:: 2\n/);
// 카테고리 지우기: 노트에서 빼서 휴지통으로 옮긴다
assert.strictEqual(post('trash', { kind: 'cat', id: r.data.id }).ok, true);
assert.deepStrictEqual(post('load', {}).data.cats, []);
assert.match(text('휴지통.md'), /카테고리\.md에서 지움 %%\n- \[ \] 공부 \^/);
// 같은 이름은 두 번 적지 않는다. 이미 있으면 있는 것을 돌려준다(저장이 겹쳐 두 번 청해도 하나만 남게)
const c1 = post('add', { kind: 'cat', fields: { n: '겹침', o: 3 } }).data, c2 = post('add', { kind: 'cat', fields: { n: '겹침', o: 4 } }).data;
assert.strictEqual(c1.id, c2.id);
assert.strictEqual((text('카테고리.md').match(/겹침/g) || []).length, 1);
// 카테고리 지우기는 한 번의 요청으로: 그 이름의 카테고리를 모두 휴지통으로, 그 이름을 쓰던 업무는 카테고리만 비운다
fileOf('카테고리.md').setContent(text('카테고리.md') + '- [ ] 겹침 ^dup001\n    순서:: 9\n');   // 예전에 생긴 같은 이름 두 줄
const u1 = post('add', { kind: 'tasks', fields: { t: '겹침을 쓰는 업무 하나', p: '겹침' } }).data.id, u2 = post('add', { kind: 'tasks', fields: { t: '겹침을 쓰는 업무 둘', p: '겹침' } }).data.id;
r = post('catDelete', { n: '겹침' });
assert.deepStrictEqual([r.ok, r.data.cats, r.data.tasks], [true, 2, 2]);
r = post('load', {});
assert.ok(!r.data.cats.some(c => c.n === '겹침'));
assert.deepStrictEqual(r.data.tasks.filter(t => t.id === u1 || t.id === u2).map(t => [t.t, t.p || null]), [['겹침을 쓰는 업무 하나', null], ['겹침을 쓰는 업무 둘', null]]);
assert.match(post('catDelete', { n: '' }).error, /카테고리 이름/);
post('trash', { kind: 'tasks', id: u1 }); post('trash', { kind: 'tasks', id: u2 });
// 업무 하나에 카테고리 여럿(「업무, wpc」). 하나를 지우면 그 이름만 빠진다
const m1 = post('add', { kind: 'tasks', fields: { t: '두 카테고리 업무', p: '업무, wpc' } }).data.id;
r = post('catDelete', { n: 'wpc' });
assert.strictEqual(r.data.tasks, 1);
assert.strictEqual(post('load', {}).data.tasks.find(t => t.id === m1).p, '업무');
post('trash', { kind: 'tasks', id: m1 });
// 카테고리 이름의 쉼표는 빈칸으로 바꾼다(업무에서 쉼표가 이름을 나누므로)
assert.strictEqual(post('add', { kind: 'cat', fields: { n: '가,나' } }).data.n, '가 나');
post('catDelete', { n: '가 나' });
// 같은 요청 번호(cid)로 두 번 오면 한 건만 적고 처음 결과를 돌려준다(화면이 끊긴 저장을 다시 보낼 때)
const k1 = post('add', { kind: 'tasks', fields: { t: '다시 보낸 업무' }, cid: 'resend-0001' }).data, k2 = post('add', { kind: 'tasks', fields: { t: '다시 보낸 업무' }, cid: 'resend-0001' }).data;
assert.strictEqual(k1.id, k2.id);
assert.strictEqual((text('할 일.md').match(/다시 보낸 업무/g) || []).length, 1);
post('trash', { kind: 'tasks', id: k1.id });
// 되돌리기: 지운 건을 휴지통에서 빼서 원래 노트에 다시 붙인다(손으로 쓴 줄까지). 휴지통의 다른 건은 그대로다
const z1 = post('add', { kind: 'tasks', fields: { t: '되살릴 업무', detail: '세부 줄' } }).data.id;
const z2 = post('add', { kind: 'tasks', fields: { t: '지운 채로 둘 업무' } }).data.id;
post('trash', { kind: 'tasks', id: z1 }); post('trash', { kind: 'tasks', id: z2 });
assert.strictEqual(post('restore', { kind: 'memo', id: z1 }).ok, false);   // 다른 노트에서 지운 건은 옮기지 않는다
r = post('restore', { kind: 'tasks', id: z1 });
assert.deepStrictEqual([r.ok, r.data.t, r.data.detail], [true, '되살릴 업무', '세부 줄']);
assert.ok(text('할 일.md').includes('^' + z1) && !text('휴지통.md').includes('^' + z1) && text('휴지통.md').includes('^' + z2));
assert.strictEqual((text('휴지통.md').match(/할 일\.md에서 지움/g) || []).length, (text('휴지통.md').match(/할 일\.md에서 지움 %%\r?\n- \[/g) || []).length);   // 머리말만 남지 않는다
assert.strictEqual(post('restore', { kind: 'tasks', id: z1 }).ok, false);
r = post('batch', { ops: [{ cid: 'batch-rs01', a: 'restore', x: { kind: 'tasks', id: z2 } }, { cid: 'batch-rs02', a: 'trash', x: { kind: 'tasks', id: z2 } }] });
assert.deepStrictEqual(r.data.results.map(x => x.ok), [true, true]);
post('trash', { kind: 'tasks', id: z1 });

// 묶음: 쌓인 저장 여러 건을 한 번의 요청으로. 파일마다 한 번만 쓰고, 일마다 결과(또는 오류)를 돌려준다. 한 건이 거절돼도 나머지는 적힌다
const tf = fileOf('할 일.md'), tfSet = tf.setContent;
let writes = 0; tf.setContent = v => { writes++; return tfSet(v); };
const b0 = post('add', { kind: 'tasks', fields: { t: '묶음 대상' } }).data.id;
writes = 0;
const pack = [
  { cid: 'batch-0001', a: 'update', x: { kind: 'tasks', id: b0, fields: { s: '진행 중' } } },
  { cid: 'batch-0002', a: 'update', x: { kind: 'tasks', id: b0, fields: { r: '상' } } },
  { cid: 'batch-0003', a: 'update', x: { kind: 'tasks', id: 'zz9999', fields: { r: '상' } } },
  { cid: 'batch-0004', a: 'add', x: { kind: 'tasks', fields: { t: '묶음으로 추가' } } },
];
r = post('batch', { ops: pack });
assert.strictEqual(r.ok, true, r.error);
assert.deepStrictEqual(r.data.results.map(x => [x.cid, x.ok]), [['batch-0001', true], ['batch-0002', true], ['batch-0003', false], ['batch-0004', true]]);
assert.match(r.data.results[2].error, /찾을 수 없/);
assert.strictEqual(writes, 1);
let lt = post('load', {}).data.tasks, bt = lt.find(t => t.id === b0);
assert.deepStrictEqual([bt.s, bt.r], ['진행 중', '상']);
// 같은 묶음을 다시 보내도(끊겨서 다시 보낸 경우) 두 번 적지 않고 처음 결과를 돌려준다
writes = 0;
const again = post('batch', { ops: pack }).data.results;
assert.strictEqual(again[3].data.id, r.data.results[3].data.id);
assert.strictEqual((text('할 일.md').match(/묶음으로 추가/g) || []).length, 1);
assert.strictEqual(writes, 0);
// 묶을 수 없는 동작과 빈 묶음은 거절
assert.strictEqual(post('batch', { ops: [{ cid: 'batch-0009', a: 'load', x: {} }] }).data.results[0].ok, false);
assert.strictEqual(post('batch', { ops: [] }).ok, false);
tf.setContent = tfSet;
post('trash', { kind: 'tasks', id: b0 }); post('trash', { kind: 'tasks', id: r.data.results[3].data.id });
// 지메일: 받은편지함 목록은 읽기에 딸려 오고, 본문과 처리와 공고 검색은 따로 요청한다
r = post('load', {});
assert.deepStrictEqual(r.data.mail.map(m => [m.id, m.subj, m.from, m.unread, m.n]), [['t1', '채용 공고 안내', '어느 회사', true, 1], ['t2', '(제목 없음)', 'f@example.com', false, 1]]);
assert.strictEqual(r.data.mail[0].snip, '본문 채용 공고 안내 끝');
assert.strictEqual(r.data.mailError, null);
assert.deepStrictEqual(post('mailAct', { id: 't1', op: 'read' }).data, { id: 't1', op: 'read' });
assert.strictEqual(post('load', {}).data.mail[0].unread, false);
post('mailAct', { id: 't1', op: 'star' });
assert.strictEqual(post('load', {}).data.mail[0].star, true);
assert.strictEqual(post('mailAct', { id: 't1', op: 'delete' }).ok, false);          // 지우기는 없다
assert.strictEqual(post('mailAct', { id: 'nope', op: 'read' }).ok, false);
r = post('mailBody', { id: 't1' });
assert.deepStrictEqual([r.data.length, r.data[0].subject, r.data[0].body], [1, '채용 공고 안내', '본문   채용 공고 안내\n\n끝']);
assert.strictEqual(post('mailBody', { id: 'nope' }).ok, false);
post('jobMail', {});
assert.match(g.searches().slice(-1)[0], /^newer_than:30d subject:\(/);
post('jobMail', { q: '채용\n' + 'x'.repeat(500) });
assert.ok(g.searches().slice(-1)[0].length <= 220 && !g.searches().slice(-1)[0].includes('\n'));
post('mailAct', { id: 't2', op: 'archive' });
assert.deepStrictEqual(post('load', {}).data.mail.map(m => m.id), ['t1']);
// 화면이 nomail을 보내면 load는 메일을 읽지 않고, mail 동작이 같은 목록을 준다
const searched = g.searches().length;
r = post('load', { nomail: true });
assert.ok(r.ok && r.data.mail === null && r.data.mailError === null);
assert.strictEqual(g.searches().length, searched);
assert.deepStrictEqual(post('mail', {}).data.map(m => m.id), ['t1']);
// 메일을 못 읽어도 할 일은 나온다
g.breakMail(true);
assert.match(post('mail', {}).error, /권한/);
r = post('load', {});
assert.ok(r.ok && r.data.tasks.length > 0 && r.data.mail === null && /권한/.test(r.data.mailError));
g.breakMail(false);

// 작업 기록: 옵시디언 작업 로그를 읽기만 한다. 평소 읽기(load)에는 넣지 않는다
assert.match(post('worklog', {}).error, /LOG_FILE/);                               // 설정 전에는 안내만 한다
PROPS.LOG_FILE = 'logfileid0123456789abcd';
r = post('worklog', {});
assert.strictEqual(r.ok, true, r.error);
assert.deepStrictEqual(r.data.entries.map(e => [e.d, e.t, e.open]), [['2026-11-24', '다른 작업', []], ['2026-11-23', '어떤 작업', ['사용자 확인 대기.']]]);
assert.ok(!JSON.stringify(post('load', {}).data).includes('어떤 작업'));
PROPS.LOG_FILE = 'nope';
assert.strictEqual(post('worklog', {}).ok, false);
delete PROPS.LOG_FILE;

// 스크립트 속성에 번호 대신 경로를 적어도 된다. PC에서 보이는 경로(Z:\\...)를 그대로 적어도 된다
const before2 = JSON.stringify(post('load', {}).data.tasks);
['ObsidianFolder/todo', 'Z:\\ObsidianFolder\\todo', ' /ObsidianFolder/todo/ '].forEach(p => {
  PROPS.TODO_FOLDER = p;
  r = post('load', {});
  assert.strictEqual(r.ok, true, p + ' -> ' + r.error);
  assert.strictEqual(JSON.stringify(r.data.tasks), before2, p);
});
// 한 번 찾은 경로는 기억해 두고 다음부터는 번호로 바로 연다(이름으로 찾아 들어가는 것은 느리다)
const n0 = g.lookups().filter(x => x === 'root').length;
post('load', {}); post('load', {});
assert.strictEqual(g.lookups().filter(x => x === 'root').length, n0);
PROPS.TODO_FOLDER = 'ObsidianFolder/없는 폴더';
assert.match(post('load', {}).error, /찾을 수 없습니다: 없는 폴더/);
g.top.createFolder('ObsidianFolder');                                             // 같은 이름 폴더가 둘이면 고르지 않는다
PROPS.TODO_FOLDER = 'ObsidianFolder/todo2';
assert.match(post('load', {}).error, /둘 이상/);
g.top._subs.pop();
PROPS.TODO_FOLDER = 'folderid0123456789abcdef';
PROPS.LOG_FILE = 'Z:\\ObsidianFolder\\log.md';
assert.deepStrictEqual(post('worklog', {}).data.entries.map(e => e.t), ['다른 작업', '어떤 작업']);
PROPS.LOG_FILE = 'ObsidianFolder/없는 파일.md';
assert.match(post('worklog', {}).error, /찾을 수 없습니다/);
delete PROPS.LOG_FILE;

// 작업 화면: PC가 만든 목록을 주고, 목록에 적힌 노트와 그림만 읽어 준다. 볼트는 읽기만 한다
assert.match(post('works', {}).error, /작업 목록이 없습니다/);
const wk = g.vault.createFolder('entities').createFolder('게임');
wk.createFile('저장 수정.md', '# 저장 수정\n![[구조.svg]]\n').setContent = () => { throw new Error('노트는 읽기만 한다'); };
wk.createFolder('Docs').createFile('구조.svg', '<svg/>');
wk.createFile('목록에 없는 노트.md', '비밀');
const idx = root.createFile('작업 목록.json', JSON.stringify({ at: 'T', notes: [
  { p: '게임', s: '', t: '저장 수정', d: '2026-11-20', path: 'entities/게임/저장 수정.md', sum: '요약', heads: [], imgs: ['entities/게임/Docs/구조.svg'], m: 1, z: 2 }] }));
r = post('works', {});
assert.deepStrictEqual([r.data.at, r.data.notes.length, r.data.notes[0].t, 'm' in r.data.notes[0]], ['T', 1, '저장 수정', false]);
assert.strictEqual(post('workNote', { path: 'entities/게임/저장 수정.md' }).data.text, '# 저장 수정\n![[구조.svg]]\n');
// 한 번 찾은 노트는 번호를 기억해, 다음에는 폴더를 이름으로 찾아 내려가지 않는다
const walk = wk.getFilesByName;
wk.getFilesByName = () => { throw new Error('다시 찾아 내려갔다'); };
assert.strictEqual(post('workNote', { path: 'entities/게임/저장 수정.md' }).data.text, '# 저장 수정\n![[구조.svg]]\n');
wk.getFilesByName = walk;
// 볼트의 노트는 목록에 없어도 읽는다(문서 탭). 데이터 폴더(여기서는 todo), graphify-out, 숨김 폴더, ..은 읽지 않는다
assert.strictEqual(post('docNote', { path: 'entities/게임/목록에 없는 노트.md' }).data.text, '비밀');
root.createFile('급여.md', '급여 기록');
['todo/급여.md', '../todo/급여.md', 'entities/../todo/급여.md', 'graphify-out/x.md', '.obsidian/app.md', 'entities/.숨김/a.md', '', 'entities//a.md']
  .forEach(p => assert.match(post('docNote', { path: p }).error, /볼 수 없는 위치/, p));
assert.match(post('docNote', { path: 'entities/게임/Docs/구조.svg' }).error, /노트 파일이 아닙니다/);
// 문서 목록: PC가 쓴 파일에서 경로, 링크, 그림만 준다
assert.match(post('docs', {}).error, /문서 목록이 없습니다/);
const dfile = root.createFile('문서 목록.json', JSON.stringify({ at: 'T', docs: [{ path: 'entities/게임/저장 수정.md', m: 1, z: 2, refs: ['구조.svg'], links: [], imgs: ['entities/게임/Docs/구조.svg'] }] }));
assert.deepStrictEqual(post('docs', {}).data, { at: 'T', ver: new Date(0).toISOString(), docs: [{ path: 'entities/게임/저장 수정.md', links: [], imgs: ['entities/게임/Docs/구조.svg'], m: 1 }] });
// 목록의 판: 파일을 읽지 않고 드라이브에서 고친 시각만 준다. 목록 파일이 없으면 빈 글자
dfile.getLastUpdated = () => new Date('2026-11-27T07:40:00Z');
dfile.getBlob = () => { throw new Error('판만 물을 때는 글을 읽지 않는다'); };
const lv = post('listVer', {}).data;
assert.deepStrictEqual([lv.works, lv.docs], [new Date(0).toISOString(), '2026-11-27T07:40:00.000Z']);
// data: 데이터 폴더 노트(.md)를 가장 최근에 고친 시각. load도 같은 값을 실어 화면이 둘을 견준다
const pnote = root._files.find(f => f.getName() === '급여.md');
pnote.getLastUpdated = () => new Date('2099-01-01T00:00:00Z');
assert.strictEqual(post('listVer', {}).data.data, '2099-01-01T00:00:00.000Z');
assert.strictEqual(post('load', {}).data.dataVer, '2099-01-01T00:00:00.000Z');
pnote.getLastUpdated = () => new Date(0);
root._files.splice(root._files.indexOf(dfile), 1);
assert.strictEqual(post('listVer', {}).data.docs, '');
r = post('workImg', { path: 'entities/게임/Docs/구조.svg' });
assert.deepStrictEqual([r.data.mime, Buffer.from(r.data.b64, 'base64').toString()], ['image/svg+xml', '<svg/>']);
assert.match(post('workImg', { path: 'entities/게임/저장 수정.md' }).error, /그림 파일이 아닙니다/);   // 노트를 그림으로 읽을 수 없다
assert.match(post('workImg', { path: 'todo/급여.png' }).error, /볼 수 없는 위치/);                   // 데이터 폴더는 읽지 않는다
assert.match(post('workImg', { path: 'entities/../todo/급여.png' }).error, /볼 수 없는 위치/);
assert.deepStrictEqual(post('works', {}).data.imgs, []);                                            // 그림 목록이 없던 옛 파일도 읽는다
// 그림 탭: 노트에 넣지 않은 그림도 PC가 적은 그림 목록에 있으면 읽어 준다
wk.getFoldersByName('Docs').next().createFile('따로 그린 것.svg', '<svg id="b"/>');
idx.setContent(JSON.stringify(Object.assign(JSON.parse(idx.getBlob().getDataAsString()), { imgs: ['entities/게임/Docs/구조.svg', 'entities/게임/Docs/따로 그린 것.svg'] })));
assert.deepStrictEqual(post('works', {}).data.imgs, ['entities/게임/Docs/구조.svg', 'entities/게임/Docs/따로 그린 것.svg']);
assert.strictEqual(Buffer.from(post('workImg', { path: 'entities/게임/Docs/따로 그린 것.svg' }).data.b64, 'base64').toString(), '<svg id="b"/>');
assert.match(post('workImg', { path: 'entities/게임/목록에 없는 노트.md' }).error, /그림 파일이 아닙니다/);
// 여러 장 한 번에: 받을 수 있는 것은 주고, 목록 밖은 그 장만 거절한다
r = post('workImgs', { paths: ['entities/게임/Docs/구조.svg', 'entities/게임/목록에 없는 노트.md', 'entities/게임/Docs/따로 그린 것.svg'] }).data.imgs;
assert.deepStrictEqual([Buffer.from(r['entities/게임/Docs/구조.svg'].b64, 'base64').toString(), r['entities/게임/Docs/따로 그린 것.svg'].mime], ['<svg/>', 'image/svg+xml']);
assert.match(r['entities/게임/목록에 없는 노트.md'].err, /그림 파일이 아닙니다/);
assert.strictEqual(Object.keys(post('workImgs', { paths: Array(20).fill('entities/게임/Docs/구조.svg').map((p, i) => p + i) }).data.imgs).length, 8);   // 한 번에 8장까지
assert.deepStrictEqual(post('workImgs', {}).data.imgs, {});
root._files.splice(root._files.indexOf(idx), 1);

// 지원 서류(이력서, 포트폴리오): PC가 desk 폴더에 써 둔 한 파일짜리 HTML을 읽기만 해서 준다. 비공개라 load에는 넣지 않는다
assert.match(post('doc', { name: '이력서' }).error, /이력서 파일이 없습니다/);
const cvFile = root.createFile('이력서.html', '<!doctype html><p>이력서 본문</p>');
const pfFile = root.createFile('포트폴리오.html', '<!doctype html><p>포트폴리오 본문</p>');
cvFile.setContent = pfFile.setContent = () => { throw new Error('지원 서류는 읽기만 한다'); };
assert.strictEqual(post('doc', { name: '이력서' }).data.html, '<!doctype html><p>이력서 본문</p>');
assert.strictEqual(post('doc', { name: '포트폴리오' }).data.html, '<!doctype html><p>포트폴리오 본문</p>');
assert.match(post('doc', { name: '급여.md' }).error, /모르는 문서/);            // 정해 둔 두 이름 말고는 읽지 않는다
assert.match(post('doc', { name: '../이력서' }).error, /모르는 문서/);
assert.ok(!/이력서 본문|포트폴리오 본문/.test(JSON.stringify(post('load', {}).data)));
root._files.splice(root._files.indexOf(cvFile), 1);
root._files.splice(root._files.indexOf(pfFile), 1);

// 공고 주소 하나 가져오기: 게임잡 공고 주소만 받고, 번호만 뽑아 서버가 주소를 다시 만든다(아무 주소나 읽어 주는 길이 되지 않게)
['https://evil.example/Recruit/GI_Read/View?GI_No=1', 'https://www.gamejob.co.kr.evil.example/Recruit/GI_Read/View?GI_No=1',
  'https://www.gamejob.co.kr/Login/x?GI_No=1', 'file:///etc/passwd', '', 'https://www.gamejob.co.kr/Recruit/GI_Read/View?GI_No=abc'].forEach(u =>
  assert.match(post('jobFetch', { url: u }).error, /잡코리아 공고 주소만/, u));
const GJ = 'https://www.gamejob.co.kr';
g.web[GJ + '/Recruit/GI_Read/View?GI_No=77'] = { text: '<meta property="og:title" content="[어느게임즈] 클라이언트 프로그래머"><dl><dt class="recruit-data-title">마감일</dt><dd class="recruit-data-text">2026.12.05</dd></dl>' };
g.web[GJ + '/Recruit/GI_Read_Comt_Ifrm?gno=77'] = { text: '<body><p>글로 적은 본문</p></body>' };
r = post('jobFetch', { url: ' http://gamejob.co.kr/Recruit/GI_Read/View?utm=x&GI_No=77&from=mail ' });   // 꼬리표가 붙은 주소도 번호만 쓴다
assert.strictEqual(r.ok, true, r.error);
assert.deepStrictEqual(r.data.fields, { n: '어느게임즈', role: '클라이언트 프로그래머', d: '2026-12-05', link: GJ + '/Recruit/GI_Read/View?GI_No=77',
  memo: '마감일: 2026.12.05', post: '글로 적은 본문', st: '관심' });
assert.deepStrictEqual([r.data.read.images, r.data.read.failed, g.ocr.made.length], [0, 0, 0]);
// 그림으로 올린 공고: 그림에서 읽은 글을 앞에, 글로 적힌 부분을 뒤에 둔다. 작은 그림(로고, 배너)은 읽지 않는다
const big = Buffer.alloc(50 * 1024); big[0] = 0xFF; big[1] = 0xD8;   // JPEG 앞머리
g.web[GJ + '/Recruit/GI_Read_Comt_Ifrm?gno=77'] = { text: '<body><img src="https://cdn.example/poster.jpg"><img src="//cdn.example/logo.png"><img src="https://cdn.example/없는그림.jpg"><p>바로 지원하기</p></body>' };
g.web['https://cdn.example/poster.jpg'] = { bytes: big, type: 'binary/octet-stream' };   // 그림이라고 표시하지 않고 보내는 서버가 있다. 앞머리로 가린다
g.web['https://cdn.example/logo.png'] = { bytes: Buffer.alloc(900), type: 'image/png' };
g.ocr.text = '담당 업무\n  전투 시스템 개발  \n\n자격 요건\nUnity 3년';
r = post('jobFetch', { url: GJ + '/Recruit/GI_Read/View?GI_No=77' });
assert.strictEqual(r.data.fields.post, '담당 업무\n전투 시스템 개발\n자격 요건\nUnity 3년\n\n── 글로 적힌 부분 ──\n바로 지원하기');
assert.deepStrictEqual([r.data.read.images, r.data.read.failed], [1, 1]);                      // 없는 그림 하나는 실패로 센다
assert.deepStrictEqual(g.ocr.made, [['application/vnd.google-apps.document', 50 * 1024, 'ko']]);
assert.deepStrictEqual(g.ocr.types, ['image/jpeg']);                                          // 드라이브에는 그림이라고 표시해서 올린다
g.web['https://cdn.example/notimage.jpg'] = { bytes: Buffer.alloc(50 * 1024), type: 'image/jpeg' };   // 표시는 그림인데 내용이 그림이 아니면 읽지 않는다
g.web[GJ + '/Recruit/GI_Read_Comt_Ifrm?gno=78'] = { text: '<body><img src="https://cdn.example/notimage.jpg"></body>' };
g.web[GJ + '/Recruit/GI_Read/View?GI_No=78'] = g.web[GJ + '/Recruit/GI_Read/View?GI_No=77'];
assert.match(post('jobFetch', { url: GJ + '/Recruit/GI_Read/View?GI_No=78' }).data.read.error, /그림 파일이 아닙니다/);
assert.deepStrictEqual(g.ocr.removed, ['ocr-doc-1']);                                         // 읽으려고 만든 임시 문서는 지운다
g.ocr.fail = true;                                                                            // 글자 읽기가 실패해도 기본 정보는 준다
r = post('jobFetch', { url: GJ + '/Recruit/GI_Read/View?GI_No=77' });
assert.deepStrictEqual([r.ok, r.data.fields.n, r.data.fields.post, r.data.read.images, r.data.read.failed], [true, '어느게임즈', '바로 지원하기', 0, 2]);
assert.match(r.data.read.error, /Request Too Large/);
g.ocr.fail = false;
assert.match(post('jobFetch', { url: GJ + '/Recruit/GI_Read/View?GI_No=404' }).error, /공고를 읽지 못했습니다/);

// 공고 보관: 지원처 링크의 본문 틀과 그림을 받아 「공고 보관」 폴더에 지원처 번호.html로 남기고, 지원처에 보관한 날을 적는다
r = post('add', { kind: 'job', fields: { n: '보관게임즈', role: '클라이언트', link: GJ + '/Recruit/GI_Read/View?GI_No=79', st: '지원 완료' } });
const arcId = r.data.id;
assert.match(post('jobSave', { id: 'nope00' }).error, /지원처를 찾지 못했습니다/);
assert.match(post('jobSave', { id: '../x.md' }).error, /지원처 번호가 잘못되었습니다/);   // 번호 모양이 아니면 파일 이름으로 쓰지 않는다
assert.match(post('jobSave', { id: arcId }).error, /공고 본문을 읽지 못했습니다/);
g.web[GJ + '/Recruit/GI_Read_Comt_Ifrm?gno=79'] = { text: '<html><head><style>.a{color:red}</style><script>alert(1)</script></head><body><p class="a" onclick="x()">담당 업무: 클라이언트 개발</p>' +
  '<img src="https://cdn.example/poster.jpg"><img src="https://file.example/View?FN=\\Tong_1.png"><img src="https://cdn.example/없는그림.jpg"><iframe src="https://evil.example"></iframe></body></html>' };
const png = Buffer.alloc(40); png[0] = 0x89; png[1] = 0x50;
g.web['https://file.example/View?FN=%5CTong_1.png'] = { bytes: png, type: 'image/png' };   // 역슬래시는 %5C로 바꿔 받는다
g.ocr.text = '모집 분야\n  클라이언트 개발 ';
r = post('jobSave', { id: arcId });
assert.strictEqual(r.ok, true, r.error);
assert.strictEqual(r.data.read, 1);                                                            // 큰 그림만 글자를 읽는다(작은 그림은 넘긴다)
assert.strictEqual(r.data.imgs, 2);
const arc = post('jobArc', { id: arcId }).data.html;
assert.match(arc, /보관게임즈/); assert.match(arc, /담당 업무: 클라이언트 개발/); assert.match(arc, /\.a\{color:red\}/);
assert.match(arc, /src="data:image\/jpeg;base64,/); assert.match(arc, /src="data:image\/png;base64,/);
assert.match(arc, /src="https:\/\/cdn\.example\/없는그림\.jpg"/);                                   // 못 받은 그림은 원래 주소로 남긴다
assert.doesNotMatch(arc, /<script|onclick|<iframe/i);                                          // 보관본은 읽기만 한다
assert.match(post('load', {}).data.jobs.find(j => j.id === arcId).arc, /^\d{4}-\d{2}-\d{2}$/);
assert.match(arc, /그림에서 읽은 글<\/b><pre>모집 분야\n클라이언트 개발<\/pre>/);                 // 그림에서 읽은 글도 보관본에 붙인다
assert.strictEqual(post('load', {}).data.jobs.find(j => j.id === arcId).post, '모집 분야\n클라이언트 개발\n\n── 글로 적힌 부분 ──\n담당 업무: 클라이언트 개발');
assert.match(post('jobArc', { id: 'nope00' }).error, /보관한 공고가 없습니다/);
post('update', { kind: 'job', id: arcId, fields: { link: 'https://evil.example/x' } });
assert.match(post('jobSave', { id: arcId }).error, /공고 주소가 있어야/);                         // 지원처 링크가 세 사이트 공고일 때만 읽는다

// 공고 목록: 목록 한 장을 읽고, 공고별 조건 요약은 다섯 장씩 끊어 받아 기억해 둔다. 저장은 하지 않는다
assert.match(post('jobList', {}).error, /목록을 읽지 못했습니다/);
const row = no => '<a href="/Recruit/GI_Read/View?GI_No=' + no + '" onclick="GA_Application_Prdt(\'02_공고클릭\', \'Y\', \'공고 ' + no + '\', \'' + no + '\', \'회사 ' + no + '\', \'관\', ' +
  'IsNullOrWhiteSpace(\'게임개발(클라이언트)\'), IsNullOrWhiteSpace(\'모바일게임\'), \'없음\', IsNullOrWhiteSpace(\'서울 &gt; 강남구, \'));" target="_blank">공고</a> <span class="dday">~12/20</span>';
const nos = [101, 102, 103, 104, 105, 106, 107];
g.web[GJ + '/Recruit/joblist?menucode=duty&duty=1'] = { text: nos.map(row).join('') };
nos.slice(0, 6).forEach(no => { g.web[GJ + '/Recruit/GI_Read/View?GI_No=' + no] = { text: '<dl><dt class="recruit-data-title">경력</dt><dd class="recruit-data-text">경력 ' + (no - 100) + '년 이상</dd></dl>' }; });
g.ocr.batches.length = 0;
r = post('jobList', {});
assert.strictEqual(r.ok, true, r.error);
assert.deepStrictEqual(r.data.rows.map(x => [x.no, x.n, x.area, x.end, x.info['경력'] || null]).slice(0, 2), [['101', '회사 101', '서울 > 강남구', '~12/20', '경력 1년 이상'], ['102', '회사 102', '서울 > 강남구', '~12/20', '경력 2년 이상']]);
assert.deepStrictEqual([r.data.rows.length, r.data.rows[6].info, r.data.rows[0].link], [7, {}, GJ + '/Recruit/GI_Read/View?GI_No=101']);   // 못 읽은 공고도 목록에는 남긴다
assert.deepStrictEqual(g.ocr.batches, [10, 4]);                                                // 다섯 공고씩 끊어 받는다(공고 페이지와 본문 틀 두 장씩)
g.ocr.batches.length = 0;
post('jobList', {});
assert.deepStrictEqual(g.ocr.batches, [2]);                                                    // 읽은 것은 기억해 두고, 못 읽은 공고 하나만 다시 청한다
// 직무를 골라 읽는다. 정해 둔 직무 번호만 받고, 그 밖의 값은 클라이언트(1)로 본다(주소에 아무 글자나 끼워 넣지 못하게)
g.web[GJ + '/Recruit/joblist?menucode=duty&duty=16'] = { text: row(201) };
assert.deepStrictEqual(post('jobList', { duty: 16 }).data.rows.map(x => x.no), ['201']);
['999', '1&x=1', null, 'duty'].forEach(d => assert.strictEqual(post('jobList', { duty: d }).data.rows.length, 7, String(d)));
// 사람인·잡코리아: 직무 번호마다 서버가 정한 검색어로 검색 결과 한 장만 읽는다. 번호에 sr-, jk-를 붙이고 공고 주소는 서버가 만든다
const SR = 'https://www.saramin.co.kr', JK = 'https://www.jobkorea.co.kr';
g.web[SR + '/zf_user/search/recruit?recruitPageCount=40&searchword=' + encodeURIComponent('게임 클라이언트')] = { text:
  '<div class="item_recruit" value="555"><h2 class="job_tit"><a title="Unity 클라이언트 개발자" href="/x">x</a></h2><div class="job_date"><span class="date">~ 12/31(목)</span></div>' +
  '<div class="job_condition"><span><a>서울</a> <a>강남구</a></span><span>경력 1~3년</span><span>대졸↑</span><span>정규직</span></div>' +
  '<div class="job_sector"><b><a>Unity</a></b>, <a>게임개발</a> 외 <span class="job_day">등록일 26/12/01</span></div><strong class="corp_name"><a href="/c">어느게임즈</a></strong></div>' };
r = post('jobList', { site: 'saramin' });
assert.strictEqual(r.ok, true, r.error);
assert.deepStrictEqual(r.data.rows, [{ no: 'sr-555', n: '어느게임즈', role: 'Unity 클라이언트 개발자', duty: 'Unity, 게임개발', plat: '', area: '서울 강남구', end: '~ 12/31(목)',
  info: { '경력': '경력 1~3년', '고용형태': '정규직', '키워드': 'Unity, 게임개발', '근무지역': '서울 강남구' }, link: SR + '/zf_user/jobs/relay/view?rec_idx=555' }]);
// 공고 본문에 적힌 엔진을 뽑아 둔다. 글이 거의 없는 본문(그림 공고)은 모른다고 보고 넣지 않는다
g.web[SR + '/zf_user/jobs/relay/view-detail?rec_idx=555'] = { text: '<div><p>담당 업무: 클라이언트 유지 보수</p><p>자격 요건: C++와 Unreal Engine 5로 출시 경험</p>' + '<p>근무 안내</p>'.repeat(40) + '</div>' };
assert.strictEqual(post('jobList', { site: 'saramin' }).data.rows[0].info['엔진'], 'Unreal, C++');
// 사람인 회사 정보는 목록의 회사 번호로 회사 페이지를 읽는다. 같은 회사 공고가 둘이어도 한 번만 읽는다
g.web[SR + '/zf_user/search/recruit?recruitPageCount=40&searchword=' + encodeURIComponent('게임 AI')] = { text: [601, 602].map(n =>
  '<div class="item_recruit" value="' + n + '"><h2 class="job_tit"><a title="게임 클라이언트 ' + n + '" href="/x">x</a></h2>' +
  '<strong class="corp_name"><a href="/zf_user/company-info/view?csn=QUJD%3D&amp;popup_yn=y">작은게임즈</a></strong></div>').join('') };
let coReads = 0;
g.web[SR + '/zf_user/company-info/view?csn=' + encodeURIComponent('QUJD=')] = { get text() { coReads++; return '<p>2025년 3월 1일 설립</p><p>12 명</p><p>출처: 국민연금</p><p>사원수</p>'; } };
r = post('jobList', { site: 'saramin', duty: 3 });
assert.strictEqual(r.ok, true, r.error);
assert.deepStrictEqual(r.data.rows.map(x => [x.info['설립'], x.info['사원수'], x.csn]), [['2025년', '12명', undefined], ['2025년', '12명', undefined]]);
assert.strictEqual(coReads, 1);
assert.match(post('jobList', { site: 'jobkorea', duty: 16 }).error, /잡코리아 목록을 읽지 못했습니다/);
g.web[JK + '/Search/?tabType=recruit&stext=' + encodeURIComponent('게임 서버')] = { text: '<div data-sentry-component="CardJob"><a href="https://www.jobkorea.co.kr/Recruit/GI_Read/321?x=1">' +
  '<span>탄탄한 중견기업</span><span>스크랩</span><span>서버 프로그래머</span></a><span>다른게임즈</span><span>경기 성남시</span><span>게임개발자</span><span>즉시 지원</span><span>경력2년↑</span></div>' };
assert.deepStrictEqual(post('jobList', { site: 'jobkorea', duty: 16 }).data.rows.map(x => [x.no, x.n, x.role, x.area, x.info['경력'], x.link]),
  [['jk-321', '다른게임즈', '서버 프로그래머', '경기 성남시', '경력2년↑', JK + '/Recruit/GI_Read/321']]);
// 사이트가 연결을 받지 않으면 진짜 UrlFetchApp은 상태 번호 대신 예외(「사용할 수 없는 주소」)를 던지고, fetchAll은 한 곳만 안 돼도 통째로 예외다.
// 공고 하나가 안 되어도 목록은 남기고 그 공고만 비운다. 목록 주소가 잠깐 끊기면 한 번 더 받아 보고, 계속 안 되면 목록을 못 읽었다고 알린다
const JKQ = JK + '/Search/?tabType=recruit&stext=' + encodeURIComponent('게임 AI');
const jkCard = n => '<div data-sentry-component="CardJob"><a href="https://www.jobkorea.co.kr/Recruit/GI_Read/' + n + '">' +
  '<span>탄탄한 중견기업</span><span>스크랩</span><span>클라이언트 ' + n + '</span></a><span>회사 ' + n + '</span><span>서울 강남구</span><span>게임개발자</span><span>즉시 지원</span><span>경력무관</span></div>';
g.web[JKQ] = { text: jkCard(701) + jkCard(702), down: 1 };
g.web[JK + '/Recruit/GI_Read_Comt_Ifrm?Gno=701'] = { text: '<div><p>자격 요건: Unity로 출시 경험</p>' + '<p>근무 안내</p>'.repeat(40) + '</div>' };
g.web[JK + '/Recruit/GI_Read/702'] = { down: true };
r = post('jobList', { site: 'jobkorea', duty: 3 });
assert.strictEqual(r.ok, true, r.error);
assert.deepStrictEqual(r.data.rows.map(x => [x.no, x.info['엔진'] || null]), [['jk-701', 'Unity'], ['jk-702', null]]);
g.web[JKQ].down = true;
assert.match(post('jobList', { site: 'jobkorea', duty: 3 }).error, /잡코리아 목록을 읽지 못했습니다/);
// 사람인 공고 한 장: 공유용 요약에서 회사·제목·조건을, 본문 틀에서 글을 읽는다
g.web[SR + '/zf_user/jobs/relay/view?rec_idx=555'] = { text: '<meta property="og:title" content="[어느게임즈] Unity 클라이언트 개발자(D-3) - 사람인">' +
  '<meta property="og:description" content="어느게임즈, Unity 클라이언트 개발자, 경력:경력 1~3년, 학력:대학교졸업, 마감일:2026-12-31, 홈페이지:">' };
g.web[SR + '/zf_user/jobs/relay/view-detail?rec_idx=555'] = { text: '<div><p>주요 업무</p><p>Unity 클라이언트</p></div>' };
r = post('jobFetch', { url: 'https://www.saramin.co.kr/zf_user/jobs/relay/view?view_type=search&rec_idx=555&searchword=x' });
assert.strictEqual(r.ok, true, r.error);
assert.deepStrictEqual(r.data.fields, { n: '어느게임즈', role: 'Unity 클라이언트 개발자', d: '2026-12-31', link: SR + '/zf_user/jobs/relay/view?rec_idx=555',
  memo: '경력: 경력 1~3년 · 학력: 대학교졸업 · 마감일: 2026-12-31', post: '주요 업무\nUnity 클라이언트', st: '관심' });
['https://www.saramin.co.kr.evil.example/zf_user/jobs/relay/view?rec_idx=1', 'https://www.jobkorea.co.kr/Recruit/GI_Read/abc'].forEach(u =>
  assert.match(post('jobFetch', { url: u }).error, /잡코리아 공고 주소만/, u));

// 일정 추가: 입력을 검사한 뒤 캘린더에 쓴다
assert.strictEqual(post('eventAdd', { title: '회의', date: '11/25' }).ok, false);
assert.strictEqual(post('eventAdd', { title: ' ', date: today }).ok, false);
assert.strictEqual(post('eventAdd', { title: '회의', date: today, start: '3시' }).ok, false);
assert.strictEqual(g.created().length, 0);
assert.strictEqual(post('eventAdd', { title: '종일 행사', date: '2026-11-25' }).ok, true);
assert.strictEqual(post('eventAdd', { title: '회의', date: '2026-11-25', start: '15:00', end: '16:00' }).ok, true);
assert.deepStrictEqual(g.created(), [
  ['allDay', '종일 행사', '2026-11-24T15:00:00.000Z'],
  ['timed', '회의', '2026-11-25T06:00:00.000Z', '2026-11-25T07:00:00.000Z'],
]);
// 밤 11시대 일정: 화면이 끝 시각을 00:30으로 보낸다. 끝이 시작보다 앞서면 다음 날로 본다
post('eventAdd', { title: '늦은 일', date: '2026-11-25', start: '23:30', end: '00:30' });
assert.deepStrictEqual(g.created()[2], ['timed', '늦은 일', '2026-11-25T14:30:00.000Z', '2026-11-25T15:30:00.000Z']);
// 세부 내역은 일정 설명으로 들어간다
post('eventAdd', { title: '설명 있는 일', date: '2026-11-26', desc: '준비물: 노트북' });
assert.deepStrictEqual(g.created()[3], ['allDay', '설명 있는 일', '2026-11-25T15:00:00.000Z', '준비물: 노트북']);

// 일정 고치기·지우기: 캘린더 이름, 번호, 시작이 모두 맞는 한 건만 바꾼다
const e1 = { id: 'e1', cal: '내 캘린더', s: '2026-11-24T05:00:00.000Z' }, e2 = { id: 'e2', cal: '내 캘린더', s: '2026-11-25' };
r = post('eventUpdate', Object.assign({ title: '새 회의' }, e1));
assert.strictEqual(r.ok, true, r.error);
assert.deepStrictEqual(g.changed().splice(0), [['title', 'e1', '새 회의']]);   // 날짜를 안 보내면 시각은 그대로
post('eventUpdate', Object.assign({ title: '회의', date: '2026-11-30', start: '10:00', end: '11:30' }, e1));
assert.deepStrictEqual(g.changed().splice(0), [['time', 'e1', '2026-11-30T01:00:00.000Z', '2026-11-30T02:30:00.000Z']]);
post('eventUpdate', Object.assign({ title: '마감', date: '2026-12-01', start: '' }, e2));
assert.deepStrictEqual(g.changed().splice(0), [['allDay', 'e2', '2026-11-30T15:00:00.000Z']]);
post('eventUpdate', Object.assign({ title: '마감', date: '2026-12-01', start: '23:30' }, e2));   // 종일 → 시간: 끝을 안 적으면 1시간
assert.deepStrictEqual(g.changed().splice(0), [['time', 'e2', '2026-12-01T14:30:00.000Z', '2026-12-01T15:30:00.000Z']]);
assert.strictEqual(post('eventUpdate', Object.assign({ title: ' ' }, e1)).ok, false);
assert.strictEqual(post('eventUpdate', Object.assign({ title: '회의', date: '12/1' }, e1)).ok, false);
assert.match(post('eventDel', { id: 'e1', cal: '내 캘린더', s: '2026-12-01T05:00:00.000Z' }).error, /찾지 못했/);   // 시작이 다르면(다른 회차) 안 지운다
assert.match(post('eventDel', Object.assign({}, e1, { cal: '다른 캘린더' })).error, /찾지 못했/);
assert.strictEqual(g.changed().length, 0);
assert.strictEqual(post('eventDel', e1).ok, true);
assert.deepStrictEqual(g.changed().splice(0), [['del', 'e1']]);
g.overnightEvent(true);   // 밤 11시~새벽 1시 일정을 낮으로 옮기면 그날 안에서 끝난다
post('eventUpdate', { id: 'e3', cal: '내 캘린더', s: '2026-11-24T14:00:00.000Z', title: '밤샘', date: '2026-11-24', start: '20:00', end: '21:00' });
assert.deepStrictEqual(g.changed().splice(0), [['time', 'e3', '2026-11-24T11:00:00.000Z', '2026-11-24T12:00:00.000Z']]);
g.overnightEvent(false);
g.readonlyCalendar(true);
assert.match(post('eventDel', e2).error, /바꿀 수 없습니다/);
g.readonlyCalendar(false);

// 캘린더를 못 읽어도 할 일은 나온다
g.breakCalendar(true);
r = post('load', {});
assert.ok(r.ok && r.data.tasks.length > 0 && r.data.events.length === 0 && /권한/.test(r.data.calError));
g.breakCalendar(false);

// 같은 이름 노트가 둘이면 고르지 않고 거절한다
root.createFile('할 일.md', '');
assert.match(post('load', {}).error, /둘 이상/);
root._files.pop();

// 편집기용 점검: _점검 하위 폴더 안에서만 돌고 실제 노트는 안 건드린다
const snapshot = root._files.map(x => x.getName() + x.getBlob().getDataAsString()).join('\u0000');
ctx.selfCheck();
assert.strictEqual(root._files.map(x => x.getName() + x.getBlob().getDataAsString()).join('\u0000'), snapshot);
assert.ok(root._subs.some(s => s.getName() === '_점검'));   // 공고 보관 폴더도 있어 이름으로 찾는다

console.log('server.test.js 통과');
