// 모든 문제의 정답 코드가 예제와 숨은 테스트를 통과하는지 실제로 컴파일해 확인한다: node tools/kote/check.js
'use strict';
const { PROBLEMS } = require('./problems.js');
const { CS } = require('./cs.js');
const { grade } = require('./server.js');

(async () => {
  const bad = [];
  for (const q of PROBLEMS) {
    const r = await grade(q, q.sol, 'submit');
    console.log(`${r.verdict === 'ok' ? 'ok  ' : 'FAIL'} ${q.stage} ${q.id} ${r.verdict === 'ok' ? r.total : JSON.stringify(r)}`);
    if (r.verdict !== 'ok') bad.push(q.id);
  }
  console.log(`문제 ${PROBLEMS.length}개 중 실패 ${bad.length}개, CS 질문 ${CS.length}개`);
  if (bad.length) process.exitCode = 1;
  for (const [name, list] of [['문제', PROBLEMS], ['CS', CS]]) {
    if (new Set(list.map(q => q.id)).size !== list.length) { console.log(name + ' id 가 겹친다'); process.exitCode = 1; }
  }
})();
