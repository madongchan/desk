// 주제별 실력(0 처음, 1 따라 함, 2 혼자 함, 3 빠르고 정확)을 기록에서 셈하고 다음에 낼 것의 순서를 정한다. 순수 함수
'use strict';
const core = require('./core.js');
const { STAGES } = require('./problems.js');
const { RELATED } = require('./grammar.js');

const LEVELS = ['처음', '따라 함', '혼자 함', '빠르고 정확'];

// 점수를 적기 전의 옛 기록은 힌트, 포기, 맞음 여부로 셈한다
function itemScore(r) {
  if (!r) return undefined;
  if (r.score) return r.score;
  if (!r.done && !(r.round > 1)) return undefined;
  return r.gaveUp || r.hints > 0 || r.ok === false ? 1 : 2;
}
const taskScore = (r, id) => r?.scores?.[id] ?? (r?.seen?.[id] ? 1 : r?.passed?.[id] ? (r.miss ? 1 : 2) : undefined);

// 최근 3개의 평균. 하나뿐이면 아직 「따라 함」까지만 친다
function levelOf(scores) {
  if (!scores.length) return 0;
  const last = scores.slice(-3);
  const avg = Math.floor(last.reduce((a, b) => a + b, 0) / last.length);
  return scores.length < 2 ? Math.min(1, avg) : avg;
}
const when = r => r?.at || r?.done || '';
const scored = (set, list) => list.map(q => ({ q, r: set.p[q.id], n: itemScore(set.p[q.id]) }))
  .filter(x => x.n).sort((a, b) => when(a.r).localeCompare(when(b.r)));

// 판정 시험을 본 뒤에는 그 전 연습 기록 대신 판정 결과를 쓰고, 그 뒤 새로 쌓은 기록만 더한다
const since = (s, set, ids) => {
  const j = s.judge;
  if (!j) return () => true;
  return id => !(j.before[set]?.includes(id) && when(s[set].p[id]) <= j.date);
};
function levels(s, lists) {
  const known = s.known || {}, j = s.judge;
  const grNew = since(s, 'gr'), codeNew = since(s, 'code');
  const topicLevels = (set, list) => Object.fromEntries([...new Set(list.map(q => q.topic))]
    .map(t => [t, levelOf(scored(set, list.filter(q => q.topic === t)).map(x => x.n))]));
  return {
    gr: Object.fromEntries(lists.gr.map(u => {
      const scores = grNew(u.id) ? u.tasks.map(t => taskScore(s.gr.p[u.id], t.id)).filter(Boolean) : [];
      const base = j ? j.known.includes(u.id) && !j.weak.includes(u.id) : known[u.id];
      return [u.id, scores.length ? levelOf(scores) : base ? 2 : 0];
    })),
    code: Object.fromEntries(STAGES.map((_, i) => {
      const scores = scored(s.code, lists.code.filter(q => q.stage === i + 1 && codeNew(q.id))).map(x => x.n);
      const base = j ? i + 1 < j.stage : known['stage' + (i + 1)];
      return [i + 1, scores.length ? levelOf(scores) : base ? 2 : 0];
    })),
    cs: topicLevels(s.cs, lists.cs),
    iv: topicLevels(s.iv, lists.iv)
  };
}
const targetStage = lv => +(Object.keys(lv.code).find(n => lv.code[n] < 2) || STAGES.length);
const recent = (s, lists) => { const isNew = since(s, 'code'); return scored(s.code, lists.code.filter(q => isNew(q.id))).slice(-2); };
const strong = last => last.length === 2 && last.every(x => x.n === 3);
const struggling = last => last.length === 2 && last.every(x => x.n === 1);
const laterHalf = list => [...list.slice(Math.floor(list.length / 2)), ...list.slice(0, Math.floor(list.length / 2))];

// 새로 낼 순서(list)와 그 까닭(why)
function order(s, lists, key, lv = levels(s, lists)) {
  const set = s[key], why = {}, front = [];
  const open = q => !set.p[q.id]?.done && !set.day.ids.includes(q.id);
  const add = (items, text) => {
    for (const q of items) if (!front.includes(q)) { front.push(q); why[q.id] = text; }
  };
  const rest = list => ({ list: [...front, ...list.filter(q => !front.includes(q))], why });
  if (key === 'code') {
    const t = targetStage(lv), last = recent(s, lists);
    const inStage = n => lists.code.filter(q => q.stage === n && open(q));
    const next = s.judge && t === s.judge.stage ? `판정 시험 결과에 따라 ${t}단계 「${STAGES[t - 1]}」부터 낸다` : `${t}단계 「${STAGES[t - 1]}」를 혼자 푸는 문제가 쌓이면 다음 단계로 간다`;
    if (struggling(last)) add(inStage(Math.max(1, t - 1)), '최근 두 문제에 힌트나 정답이 필요했다. 더 쉬운 것부터 낸다');
    else if (strong(last)) add(laterHalf(inStage(t)), '최근 두 문제를 혼자 빠르게 풀었다. 이 단계의 어려운 것부터 낸다');
    else add(inStage(t), next);
    const passed = lists.code.find(q => q.stage < t && lv.code[q.stage] >= 2 && !set.p[q.id] && open(q));
    if (passed && front.length > 1) { front.splice(1, 0, passed); why[passed.id] = '지난 단계를 섞어서 다시 푼다'; }
    add(inStage(t), next);
    return rest([...lists.code.filter(q => q.stage > t), ...lists.code.filter(q => q.stage <= t)]);
  }
  if (key === 'gr') {
    const weak = u => open(u) && lv.gr[u.id] < 2;
    add(lists.gr.filter(u => s.judge?.weak.includes(u.id) && weak(u)), '판정 시험에서 짜지 못한 문법이라 먼저 낸다');
    const stuck = recent(s, lists).filter(x => x.n === 1).pop();
    if (stuck) add(lists.gr.filter(u => RELATED[stuck.q.id]?.includes(u.id) && weak(u)), `코테 「${stuck.q.title}」에서 막혀서 필요한 문법을 먼저 낸다`);
    const done = lists.gr.filter(u => set.p[u.id]?.done).sort((a, b) => when(set.p[a.id]).localeCompare(when(set.p[b.id])));
    const lastUnit = done.pop();
    if (lastUnit && lv.gr[lastUnit.id] <= 1) {
      add(lists.gr.slice(0, lists.gr.indexOf(lastUnit)).filter(weak).slice(-1), `「${lastUnit.title}」이 어려웠어서 앞 단원을 먼저 낸다`);
    }
    add(lists.gr.filter(weak), '배운 순서대로 다음 단원이다');
    const known = lists.gr.filter(u => !front.includes(u));
    for (const u of known) why[u.id] = '아는 단원이라 설명 없이 바로 짠다';
    return rest(lists.gr);
  }
  const fresh = lists[key].filter(open);
  if (key === 'cs') add(fresh.filter(q => s.judge?.csTopics.includes(q.topic) && lv.cs[q.topic] < 2), '판정 시험에서 요점을 빠뜨린 분야다');
  const hard = t => scored(set, lists[key].filter(q => q.topic === t)).slice(-1)[0]?.n === 1;
  add(fresh.filter(q => hard(q.topic)), '이 주제에서 막혀서 같은 주제의 쉬운 것부터 낸다');
  const topics = [...new Set(fresh.map(q => q.topic))];
  const deep = topics.flatMap(t => lv[key][t] >= 2 ? laterHalf(fresh.filter(q => q.topic === t)) : []);
  add(fresh.filter(q => lv[key][q.topic] < 2), '아직 혼자 답하지 못한 주제다');
  add(deep, '잘 답한 주제라 더 깊은 질문을 낸다');
  return rest(lists[key]);
}

// 코테 한 문제의 깊이: 기본(함수형) → 응용(입출력형) → 섞기(입출력형 + 시간 제한)
function depthOf(s, lists, q, lv = levels(s, lists)) {
  const r = s.code.p[q.id], n = r?.round > 1 ? r.score : 0, L = lv.code[q.stage];
  if (n === 3 || L === 3) return '섞기';
  if (n === 2 || L === 2 || strong(recent(s, lists))) return '응용';
  return '기본';
}

// 연습량: 끝낸 수와 그중 힌트·정답·물어보기 도움을 받은 수. 실력 판정에는 쓰지 않는다
function volume(s, lists) {
  const count = (name, set, list) => {
    const rows = list.map(q => set.p[q.id]).filter(Boolean);
    const scores = name === '문법' ? rows.flatMap(r => Object.values(r.scores || {})) : rows.filter(r => r.done || r.round > 1).map(itemScore);
    return { name, done: scores.length, helped: scores.filter(n => n === 1).length, total: name === '문법' ? list.reduce((n, u) => n + u.tasks.length, 0) : list.length };
  };
  return [count('문법', s.gr, lists.gr), count('코테', s.code, lists.code), count('CS', s.cs, lists.cs), count('면접', s.iv, lists.iv)];
}

module.exports = { LEVELS, itemScore, levelOf, levels, targetStage, order, depthOf, volume };
