// 모든 문제의 정답 코드가 예제와 숨은 테스트를 통과하는지 실제로 컴파일해 확인한다: node tools/kote/check.js
'use strict';
const { PROBLEMS } = require('./problems.js');
const { CS } = require('./cs.js');
const { UNITS, RELATED } = require('./grammar.js');
const warm = require('./warm.js');
const { INTERVIEW } = require('./interview.js');
const { grade, gradeIo, runExample } = require('./server.js');
const io = require('./io.js');
const bank = require('./assess-bank.js');

// 입출력형 점검용: 함수형 정답 앞에 입력을 읽고 답을 출력하는 Main 을 붙인다
const read = type => ({
  int: 'int.Parse(R())', long: 'long.Parse(R())', string: 'R()',
  'int[]': 'Ints()', 'string[]': 'Enumerable.Range(0, int.Parse(R())).Select(_ => R()).ToArray()',
  'int[][]': 'Enumerable.Range(0, int.Parse(R())).Select(_ => Row()).ToArray()'
})[type];
const program = q => q.sol + `
public class Program {
    static string R() => System.Console.ReadLine();
    static int[] Row() => R().Split(' ', System.StringSplitOptions.RemoveEmptyEntries).Select(int.Parse).ToArray();
    static int[] Ints() { R(); return Row(); }
    public static void Main() {
        var r = new Solution().solution(${q.params.map(([type]) => read(type)).join(', ')});
        System.Console.WriteLine(${q.ret.endsWith('[]') ? `string.Join("${q.ret === 'string[]' ? '\\n' : ' '}", r)` : q.ret === 'bool' ? 'r ? "true" : "false"' : 'r'});
    }
}
`;

(async () => {
  // 손풀기: 한 줄 정답, 쉬운 문제 정답, 따라 치기 예제가 전부 컴파일되고 통과한다
  const broken = [];
  for (const x of warm.SETS.line.items) {
    if (x.text) continue;
    const r = await grade({ params: [], ex: [[[], true]], tests: [] }, warm.program(x, x.answer), 'run');
    if (r.verdict !== 'ok') broken.push(x.id + ' ' + JSON.stringify(r).slice(0, 600));
  }
  for (const x of warm.SETS.quick.items) {
    const r = await grade(x, x.sol, 'submit');
    if (r.verdict !== 'ok') broken.push(x.id + ' ' + JSON.stringify(r).slice(0, 600));
  }
  for (const x of warm.SETS.copy.items) {
    const code = warm.compilable(x);
    const r = await runExample(/static\s+void\s+Main|class Snippet/.test(code) ? code : code + '\npublic static class Example { public static void Run() { } }', '1 2');
    if (r.verdict === 'compile') broken.push(x.id + ' ' + r.errors);
    if (/\/\/|\/\*/.test(x.code) || x.code.split('\n').length > 15) broken.push(x.id + ' 주석이 있거나 너무 길다');
  }
  broken.forEach(w => console.log('FAIL 손풀기 ' + w));
  console.log(`손풀기: 한 줄 ${warm.SETS.line.items.length}, 쉬운 문제 ${warm.SETS.quick.items.length}, 따라 치기 ${warm.SETS.copy.items.length}, 실패 ${broken.length}`);
  if (broken.length) process.exitCode = 1;
  if (process.argv[2] === 'warm') return;

  const bad = [];
  for (const q of PROBLEMS) {
    const r = await grade(q, q.sol, 'submit');
    console.log(`${r.verdict === 'ok' ? 'ok  ' : 'FAIL'} ${q.stage} ${q.id} ${r.verdict === 'ok' ? r.total : JSON.stringify(r)}`);
    if (r.verdict !== 'ok') bad.push(q.id);
    const r2 = await gradeIo(program(q), [...q.ex, ...q.tests].map(([args, out]) => [io.toStdin(q.params, args), io.toStdout(q.ret, out)]), true);
    if (r2.verdict !== 'ok') { console.log('FAIL 입출력형 ' + q.id + ' ' + JSON.stringify(r2).slice(0, 600)); bad.push(q.id); }
  }
  console.log(`문제 ${PROBLEMS.length}개 중 실패 ${bad.length}개, CS 질문 ${CS.length}개`);
  if (bad.length) process.exitCode = 1;

  // 판정 시험 문제: C# 풀이가 JavaScript 풀이가 만든 기댓값을 모두 통과한다
  const off = [];
  for (const q of [...bank.CODE, ...bank.GRAMMAR]) {
    const r = await grade(q, q.sol, 'submit');
    if (r.verdict !== 'ok') off.push(q.id + ' ' + JSON.stringify(r).slice(0, 600));
  }
  off.forEach(w => console.log('FAIL 판정 ' + w));
  console.log(`판정 문제: 코테 ${bank.CODE.length}, 문법 ${bank.GRAMMAR.length}, CS ${bank.CSQ.length}, 실패 ${off.length}`);
  if (off.length) process.exitCode = 1;

  // 문법: 예제는 돌아가며 출력이 있고, 정답은 통과하고, 빈 코드 구조는 통과하지 않는다
  const wrong = [];
  for (const u of UNITS) {
    if (u.example) {
      const e = await runExample(u.example, u.stdin);
      if (e.verdict !== 'ok' || e.log !== u.output) wrong.push(u.id + ' 예제 출력이 적어 둔 것과 다르다 ' + JSON.stringify(e));
      if (!u.trace?.length || u.trace.some(r => r.length !== u.trace[0].length)) wrong.push(u.id + ' 과정 표의 칸 수가 다르다');
    }
    for (const x of u.tasks) {
      const q = { ...x, ex: x.cases, tests: [] };
      const run = code => x.kind === 'io' ? gradeIo(code, x.cases) : grade(q, code, 'run');
      const r = await run(x.sol);
      if (r.verdict !== 'ok') wrong.push(x.id + ' 정답 ' + JSON.stringify(r));
      if (!x.frame || (await run(x.frame)).verdict === 'ok') wrong.push(x.id + ' 코드 구조만으로 통과한다');
    }
    console.log('문법 ' + u.id);
  }
  for (const [id, units] of Object.entries(RELATED)) {
    if (!PROBLEMS.some(q => q.id === id) || units.some(n => !UNITS.some(u => u.id === n))) wrong.push(id + ' 연결이 틀렸다');
  }
  for (const q of PROBLEMS) if (!RELATED[q.id]) wrong.push(q.id + ' 관련 문법 없음');
  // 화면에 보이는 코드에는 주석이 없고, 문법에는 빈칸이 없다
  const screen = [
    ...PROBLEMS.map(q => [q.id, [q.desc, q.sol, q.template, ...q.hints].join('\n')]),
    ...UNITS.map(u => [u.id, [u.when, u.example, u.sheet, u.mistake, JSON.stringify(u.trace), ...u.tasks.flatMap(x => [x.q, x.sol, x.frame])].join('\n')]),
    ...[...CS, ...INTERVIEW].map(q => [q.id, [q.q, q.a, ...(q.hints || [])].join('\n')])
  ];
  for (const [id, text] of screen) if (/(^|[^:])\/\/|\/\*/.test(text)) wrong.push(id + ' 화면 코드에 주석이 있다');
  for (const u of UNITS) if (/__|«|»/.test(JSON.stringify(u))) wrong.push(u.id + ' 빈칸 표시가 남았다');
  wrong.forEach(w => console.log('FAIL ' + w));
  console.log(`문법 ${UNITS.length}단원, 문제 ${UNITS.reduce((n, u) => n + u.tasks.length, 0)}개 중 실패 ${wrong.length}개`);
  if (wrong.length) process.exitCode = 1;
  for (const [name, list] of [['문제', PROBLEMS], ['CS', CS], ['문법', UNITS]]) {
    if (new Set(list.map(q => q.id)).size !== list.length) { console.log(name + ' id 가 겹친다'); process.exitCode = 1; }
  }
})();
