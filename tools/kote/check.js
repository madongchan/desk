// 모든 문제의 정답 코드가 예제와 숨은 테스트를 통과하는지 실제로 컴파일해 확인한다: node tools/kote/check.js
'use strict';
const { PROBLEMS } = require('./problems.js');
const { CS } = require('./cs.js');
const { UNITS, RELATED } = require('./grammar.js');
const { grade, runExample } = require('./server.js');

(async () => {
  const bad = [];
  for (const q of PROBLEMS) {
    const r = await grade(q, q.sol, 'submit');
    console.log(`${r.verdict === 'ok' ? 'ok  ' : 'FAIL'} ${q.stage} ${q.id} ${r.verdict === 'ok' ? r.total : JSON.stringify(r)}`);
    if (r.verdict !== 'ok') bad.push(q.id);
  }
  console.log(`문제 ${PROBLEMS.length}개 중 실패 ${bad.length}개, CS 질문 ${CS.length}개`);
  if (bad.length) process.exitCode = 1;

  // 문법: 예제는 돌아가며 출력이 있고, 정답은 통과하고, 빈칸 틀은 그대로는 통과하지 않는다
  const wrong = [];
  for (const u of UNITS) {
    const e = await runExample(u.example);
    if (e.verdict !== 'ok' || !e.log) wrong.push(u.id + ' 예제 ' + JSON.stringify(e));
    for (const x of u.tasks) {
      const q = { ...x, ex: x.cases, tests: [] };
      const r = await grade(q, x.sol, 'run');
      if (r.verdict !== 'ok') wrong.push(x.id + ' 정답 ' + JSON.stringify(r));
      if (!x.template.includes('___') || (await grade(q, x.template, 'run')).verdict === 'ok') wrong.push(x.id + ' 빈칸 없음');
    }
    console.log('문법 ' + u.id);
  }
  for (const [id, units] of Object.entries(RELATED)) {
    if (!PROBLEMS.some(q => q.id === id) || units.some(n => !UNITS.some(u => u.id === n))) wrong.push(id + ' 연결이 틀렸다');
  }
  for (const q of PROBLEMS) if (!RELATED[q.id]) wrong.push(q.id + ' 관련 문법 없음');
  wrong.forEach(w => console.log('FAIL ' + w));
  console.log(`문법 ${UNITS.length}단원, 문제 ${UNITS.reduce((n, u) => n + u.tasks.length, 0)}개 중 실패 ${wrong.length}개`);
  if (wrong.length) process.exitCode = 1;
  for (const [name, list] of [['문제', PROBLEMS], ['CS', CS], ['문법', UNITS]]) {
    if (new Set(list.map(q => q.id)).size !== list.length) { console.log(name + ' id 가 겹친다'); process.exitCode = 1; }
  }
})();
