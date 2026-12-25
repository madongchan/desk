// 판정 시험의 진행·채점 규칙. 파일·화면·AI 를 모르는 순수 함수라 점검이 쉽다
'use strict';
const core = require('./core.js');
const { LEVEL_NAMES, CS_AREAS, SLOT_NAMES, CODE, GRAMMAR, CSQ } = require('./assess-bank.js');

const CODE_COUNT = 4, START_LEVEL = 2;
const CODE_MINUTES = [6, 8, 10, 13, 15];
const CODE_BUDGET = 35 * 60000;
const GR_SECONDS = 240, CS_SECONDS = 100, CS_PER_AREA = 2;
const GRACE = 5000;
const ABANDONED = 80 * 60000;
const AGAIN_DAYS = 14;
const TARGET = { code: 80, grammar: 100, cs: 70 };
const GRADES = [['A', 80], ['B', 60], ['C', 40], ['D', 20], ['E', 0]];
const CRITERIA = [
  '코테 점수 = 제한 시간 안에 통과한 가장 높은 단계 × 20. 단계: ' + LEVEL_NAMES.map((n, i) => `${i + 1} ${n}(${CODE_MINUTES[i]}분)`).join(', '),
  `문법 점수 = 제한 시간(문제당 ${GR_SECONDS / 60}분) 안에 통과한 문제 비율. 문제: ${SLOT_NAMES.join(' / ')}`,
  `CS 점수 = 문항마다 (답에 들어간 요점 수 ÷ 정해 둔 요점 수)의 평균. 문항당 ${CS_SECONDS}초`,
  '등급: A 80 이상, B 60 이상, C 40 이상, D 20 이상, E 20 미만',
  `통과 기준: 코테 ${TARGET.code}(4단계), 문법 ${TARGET.grammar}, CS ${TARGET.cs}`,
  '판정 뒤 하루 분량: 통과 기준에 못 미친 영역이 3개면 많이, 1~2개면 보통, 없으면 가볍게. 「오늘」에서 바꿀 수 있다',
  '이 점수와 기준은 이 도구가 정한 것이다. 외부 시험이나 채용 결과와 맞춰 본 적이 없다.'
];

const bank = { code: CODE, grammar: GRAMMAR, cs: CSQ };
const find = (section, id) => bank[section].find(q => q.id === id);
const gradeOf = score => score === null ? null : GRADES.find(([, min]) => score >= min)[0];

const start = now => ({ id: 't' + now, startedAt: now, level: START_LEVEL, codeStart: now, item: null, results: [], flags: { leaves: 0, pastes: 0, pasteChars: 0, quit: false } });

// 다음 문제를 낸다. used 에 있는 문제는 다시 내지 않는다. 더 낼 것이 없으면 null
function issue(cur, used, now) {
  const fresh = list => list.filter(q => !used.includes(q.id));
  const give = (section, q, ms) => {
    used.push(q.id);
    cur.item = { section, id: q.id, level: q.level, issuedAt: now, deadline: now + ms };
    return cur.item;
  };
  const done = section => cur.results.filter(r => r.section === section);
  if (done('code').length < CODE_COUNT && !done('grammar').length && !done('cs').length) {
    const left = cur.codeStart + CODE_BUDGET - now;
    // 그 단계 문제가 떨어졌으면 가까운 단계(아래 먼저)에서 낸다
    const q = [0, -1, 1, -2, 2, -3, 3, -4, 4].map(d => fresh(CODE).find(p => p.level === cur.level + d)).find(Boolean);
    if (q && left >= 60000) return give('code', q, Math.min(CODE_MINUTES[q.level - 1] * 60000, left));
  }
  if (!done('cs').length) {
    for (let slot = done('grammar').length; slot < SLOT_NAMES.length; slot++) {
      const q = fresh(GRAMMAR).find(p => p.slot === slot);
      if (q) return give('grammar', q, GR_SECONDS * 1000);
    }
  }
  const asked = done('cs').map(r => find('cs', r.id).area);
  for (let area = 0; area < CS_AREAS.length; area++) {
    if (asked.filter(a => a === area).length >= CS_PER_AREA) continue;
    const q = fresh(CSQ).find(p => p.area === area);
    if (q) return give('cs', q, CS_SECONDS * 1000);
  }
  return (cur.item = null);
}

// 낸 문제의 결과를 적는다. verdict: ok | fail | time | skip. 마감이 지났으면 무엇을 보냈든 시간 초과다
function record(cur, outcome, now) {
  const item = cur.item;
  if (!item) return null;
  const late = now > item.deadline + GRACE;
  const r = {
    section: item.section, id: item.id, level: item.level,
    secs: Math.round((Math.min(now, item.deadline) - item.issuedAt) / 1000), limit: Math.round((item.deadline - item.issuedAt) / 1000),
    ...outcome
  };
  if (late) {
    r.verdict = 'time';
    delete r.answer;
  }
  cur.results.push(r);
  if (item.section === 'code') cur.level = Math.max(1, Math.min(5, cur.level + (r.verdict === 'ok' ? 1 : -1)));
  cur.item = null;
  return r;
}

// 화면을 비운 사이 마감이 지난 문제를 시간 초과로 적고 다음을 낸다. 너무 오래 비웠으면 중단이다
function expire(cur, used, now) {
  if (now - cur.startedAt > ABANDONED) { cur.flags.quit = true; cur.item = null; return true; }
  if (cur.item && now > cur.item.deadline + GRACE) {
    record(cur, { verdict: 'time' }, now);
    issue(cur, used, now);
  }
  return !cur.item;
}

// 점수. CS 의 r.hits(요점마다 true/false)가 아직 없으면 CS 점수는 null 이다
function score(cur) {
  const of = section => cur.results.filter(r => r.section === section);
  const code = of('code'), gr = of('grammar'), cs = of('cs');
  const top = Math.max(0, ...code.filter(r => r.verdict === 'ok').map(r => r.level));
  const short = cur.flags.quit;
  const csTotal = CS_AREAS.length * CS_PER_AREA;
  const pending = cs.some(r => r.answer && !r.hits);
  const csSum = cs.reduce((n, r) => n + (r.hits ? r.hits.filter(Boolean).length / find('cs', r.id).points.length : 0), 0);
  const scores = {
    code: code.length || short ? top * 20 : null,
    grammar: gr.length || short ? Math.round(gr.filter(r => r.verdict === 'ok').length / (short ? SLOT_NAMES.length : gr.length) * 100) : null,
    cs: pending || !cs.length && !short ? null : Math.round(csSum / (short ? csTotal : cs.length) * 100)
  };
  const grades = Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, gradeOf(v)]));
  return { top, scores, grades };
}

// 게임회사 신입~주니어 코테 기준에 무엇이 모자란지
function gaps(cur) {
  const { top, scores } = score(cur);
  const out = [];
  const of = section => cur.results.filter(r => r.section === section);
  if (cur.flags.quit) out.push('시험을 중간에 그만뒀다. 풀지 않은 문제는 0점으로 셌다.');
  if (cur.flags.pastes) out.push(`붙여넣기가 ${cur.flags.pastes}번(${cur.flags.pasteChars}자) 있었다. 이 점수는 혼자 푼 실력으로 볼 수 없다.`);
  if (cur.flags.leaves) out.push(`시험 화면을 ${cur.flags.leaves}번 벗어났다. 검색이나 다른 창을 봤다면 점수가 실제보다 높다.`);
  if (scores.code !== null && scores.code < TARGET.code) {
    const missing = LEVEL_NAMES.slice(top, 4).map((n, i) => `${top + i + 1}단계 ${n}`);
    out.push(`코테: ${top ? top + '단계까지 통과했다' : '통과한 단계가 없다'}. 통과하지 못한 것: ${missing.join(', ')}.`);
    const late = of('code').filter(r => r.verdict === 'time').length;
    if (late) out.push(`코테 ${of('code').length}문제 중 ${late}문제는 제한 시간 안에 내지 못했다.`);
  }
  if (scores.grammar !== null && scores.grammar < TARGET.grammar) {
    const failed = of('grammar').filter(r => r.verdict !== 'ok').map(r => SLOT_NAMES[find('grammar', r.id).slot]);
    if (failed.length) out.push('문법: 빈 화면에서 제한 시간 안에 짜지 못했다. ' + failed.join(', ') + '.');
  }
  if (scores.cs !== null && scores.cs < TARGET.cs) {
    const weak = CS_AREAS.filter((_, a) => {
      const rows = of('cs').filter(r => find('cs', r.id).area === a);
      const hit = rows.reduce((n, r) => n + (r.hits || []).filter(Boolean).length, 0);
      return rows.length && hit / rows.reduce((n, r) => n + find('cs', r.id).points.length, 0) < TARGET.cs / 100;
    });
    out.push(`CS: ${scores.cs}점. 요점을 절반 넘게 빠뜨렸거나 ${TARGET.cs}% 에 못 미친 분야: ${weak.join(', ') || '전체'}. 빠뜨린 요점은 아래 문항별 결과에 있다.`);
  }
  const all = Object.entries(TARGET).every(([k, min]) => scores[k] !== null && scores[k] >= min);
  out.push(all && !cur.flags.pastes && !cur.flags.quit
    ? '이 도구의 통과 기준은 넘었다. 실제 채용 시험 합격을 뜻하지는 않는다.'
    : scores.cs === null ? 'CS 채점이 끝나지 않아 전체 판정은 아직 없다.' : '지금 결과로는 이 도구의 통과 기준에 못 미친다.');
  return out;
}

// 화면에 보낼 결과. 문항마다 근거를 붙인다
function report(cur) {
  return {
    id: cur.id, date: cur.date, flags: cur.flags, ...score(cur), gaps: gaps(cur),
    items: cur.results.map(r => {
      const q = find(r.section, r.id);
      return {
        section: r.section, title: r.section === 'cs' ? q.q : q.title, verdict: r.verdict, secs: r.secs, limit: r.limit,
        level: r.level, passed: r.passed, total: r.total, answer: r.answer || '',
        points: r.section === 'cs' ? q.points.map((p, i) => [p, r.hits ? !!r.hits[i] : null]) : undefined
      };
    })
  };
}

const stageFor = top => [1, 2, 3, 5, 6, 7][top];
const CS_TOPICS = [['C#'], ['자료구조', '알고리즘'], ['운영체제', '네트워크'], ['Unity', '그래픽스']];

// 판정 결과가 연습의 진도와 오늘 분량을 정한다. judge 뒤에 새로 쌓은 기록만 이 판정을 바꾼다
function judgeOf(cur) {
  const { top, scores } = score(cur);
  const gr = cur.results.filter(r => r.section === 'grammar').map(r => ({ units: find('grammar', r.id).units, ok: r.verdict === 'ok' }));
  const weakAreas = CS_AREAS.map((_, a) => a).filter(a => {
    const rows = cur.results.filter(r => r.section === 'cs' && r.hits && find('cs', r.id).area === a);
    const all = rows.reduce((n, r) => n + r.hits.length, 0);
    return all && rows.reduce((n, r) => n + r.hits.filter(Boolean).length, 0) / all < TARGET.cs / 100;
  });
  const short = Object.entries(TARGET).filter(([k, min]) => scores[k] !== null && scores[k] < min).length;
  return {
    date: cur.date, top, stage: stageFor(top),
    weak: [...new Set(gr.filter(x => !x.ok).flatMap(x => x.units))],
    known: [...new Set(gr.filter(x => x.ok).flatMap(x => x.units))],
    csTopics: weakAreas.flatMap(a => CS_TOPICS[a]),
    amount: short === 3 ? 'heavy' : short ? 'normal' : 'light'
  };
}

const nextDate = date => core.addDays(date, AGAIN_DAYS);
const left = used => ({ code: CODE.filter(q => !used.includes(q.id)).length, grammar: GRAMMAR.filter(q => !used.includes(q.id)).length, cs: CSQ.filter(q => !used.includes(q.id)).length });

module.exports = { CRITERIA, TARGET, CODE_COUNT, GRACE, find, gradeOf, start, issue, record, expire, score, gaps, report, judgeOf, nextDate, left };
