// 주제별 실력(0 처음, 1 따라 함, 2 혼자 함, 3 빠르고 정확)을 기록에서 셈하고 다음에 낼 것의 순서를 정한다. 순수 함수
'use strict';
const core = require('./core.js');
const { STAGES } = require('./problems.js');
const { RELATED } = require('./grammar.js');

const LEVELS = ['처음', '따라 함', '혼자 함', '빠르고 정확'];
const CHECKS = [['flow', 1], ['string', 2], ['dict', 3], ['stack', 4], ['bfs', 5]];   // 실력 확인: [문법 단원, 통과하면 아는 것으로 치는 코테 단계]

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

function levels(s, lists) {
  const known = s.known || {};
  const topicLevels = (set, list) => Object.fromEntries([...new Set(list.map(q => q.topic))]
    .map(t => [t, levelOf(scored(set, list.filter(q => q.topic === t)).map(x => x.n))]));
  return {
    gr: Object.fromEntries(lists.gr.map(u => {
      const scores = u.tasks.map(t => taskScore(s.gr.p[u.id], t.id)).filter(Boolean);
      return [u.id, scores.length ? levelOf(scores) : known[u.id] ? 2 : 0];
    })),
    code: Object.fromEntries(STAGES.map((_, i) => {
      const scores = scored(s.code, lists.code.filter(q => q.stage === i + 1)).map(x => x.n);
      return [i + 1, scores.length ? levelOf(scores) : known['stage' + (i + 1)] ? 2 : 0];
    })),
    cs: topicLevels(s.cs, lists.cs),
    iv: topicLevels(s.iv, lists.iv)
  };
}
const targetStage = lv => +(Object.keys(lv.code).find(n => lv.code[n] < 2) || STAGES.length);
const recent = (s, lists) => scored(s.code, lists.code).slice(-2);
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
    const next = `${t}단계 「${STAGES[t - 1]}」를 혼자 푸는 문제가 쌓이면 다음 단계로 간다`;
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

// 「내 실력」 화면에 보낼 것. 지난 기록은 7일 전 것, 없으면 가장 오래된 것
function report(s, lists, date) {
  const lv = levels(s, lists);
  const days = Object.keys(s.history || {}).sort();
  const base = days.filter(d => d <= core.addDays(date, -7)).pop() || days[0];
  const was = s.history?.[base] || {};
  const area = (key, name, entries) => {
    const topics = entries.map(([id, title]) => ({ id, name: title, level: lv[key][id], was: was[key]?.[id] || 0 }));
    const goal = topics.find(t => t.level < 2) || topics.find(t => t.level < 3);
    return { key, name, topics, goal: goal ? `「${goal.name}」 ${LEVELS[goal.level]} → ${LEVELS[goal.level + 1]}` : '모든 주제가 빠르고 정확이다' };
  };
  return {
    levels: LEVELS, since: base || date,
    areas: [
      area('gr', '문법', lists.gr.map(u => [u.id, u.title])),
      area('code', '코테', STAGES.map((n, i) => [i + 1, n])),
      area('cs', 'CS', [...new Set(lists.cs.map(q => q.topic))].map(t => [t, t])),
      area('iv', '면접', [...new Set(lists.iv.map(q => q.topic))].map(t => [t, t]))
    ]
  };
}

module.exports = { LEVELS, CHECKS, itemScore, levelOf, levels, targetStage, order, depthOf, report };
