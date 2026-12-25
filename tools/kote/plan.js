// 오늘 분량과 30일 남짓 계획. 파일·화면을 모르는 순수 함수라 점검이 쉽다
'use strict';
const core = require('./core.js');
const skill = require('./skill.js');

const AMOUNTS = {
  light: { gr: 1, code: 2, cs: 3, iv: 1 },
  normal: { gr: 1, code: 3, cs: 5, iv: 1 },
  heavy: { gr: 2, code: 5, cs: 10, iv: 2 }
};
const STEPS = [['gr', '문법'], ['code', '코테'], ['cs', 'CS'], ['iv', '면접']];

// 분량을 다 채운 날의 수 + 1. 쉰 날은 세지 않고, 무엇을 낼지는 날짜가 아니라 실력이 정한다
const dayNo = (s, date) => Object.keys(s.days).filter(d => d < date).length + 1;

// 분량을 바꾼다. 줄이면 아직 안 끝낸 것부터 오늘 몫에서 뺀다 (문법의 복습 몫은 남긴다)
function setAmount(s, name) {
  s.amount = AMOUNTS[name] ? name : 'normal';
  for (const [key] of STEPS) {
    const set = s[key], n = AMOUNTS[s.amount][key];
    set.perDay = n;
    for (let i = set.day.ids.length - 1; i >= 0 && set.day.ids.length > n; i--) {
      if (!set.p[set.day.ids[i]]?.done) set.day.ids.splice(i, 1);
    }
  }
}

// 오늘 몫마다 왜 나왔는지 한 줄. 고를 때 적어 두고 바꾸지 않는다
function note(set, why) {
  set.day.why = set.day.why || {};
  for (const id of set.day.ids) {
    const r = set.p[id];
    set.day.why[id] ||= r?.round > 1 ? '복습이다. 잊을 때쯤 다시 낸다' : why[id] || '';
  }
}

// 오늘 몫을 만든다. 문법은 복습(많아야 2단원)을 새 단원 위에 얹어 계획이 밀리지 않게 한다
function today(s, lists, date) {
  if (!s.days) s.days = {};
  if (!AMOUNTS[s.amount]) setAmount(s, 'normal');
  const out = {}, lv = skill.levels(s, lists);
  for (const [key] of STEPS) {
    const set = s[key], n = AMOUNTS[s.amount][key];
    set.level = 1;
    if (set.day.date !== date) {
      set.perDay = n + (key === 'gr' ? Math.min(2, Object.values(set.p).filter(r => r.due && r.due <= date).length) : 0);
    }
    const next = skill.order(s, lists, key, lv);
    out[key] = core.today(set, next.list, date).filter(id => lists[key].some(q => q.id === id));
    note(set, next.why);
  }
  return out;
}

// 화면에 보여 줄 진행. 다 채웠으면 그날을 기록한다
function progress(s, lists, date) {
  const ids = today(s, lists, date);
  const steps = STEPS.map(([key, label]) => ({
    key, label, items: ids[key].map(id => ({ id, done: !!s[key].p[id]?.done, why: s[key].day.why[id] }))
  }));
  const day = dayNo(s, date);
  const lv = skill.levels(s, lists);
  for (const item of steps[1].items) {
    item.depth = skill.depthOf(s, lists, lists.code.find(q => q.id === item.id), lv);
    item.io = item.depth !== '기본';
  }
  const total = steps.reduce((n, x) => n + x.items.length, 0);
  const done = steps.reduce((n, x) => n + x.items.filter(i => i.done).length, 0);
  if (total && done === total) s.days[date] = true;
  s.history = s.history || {};
  s.history[date] = lv;
  for (const old of Object.keys(s.history).sort().slice(0, -30)) delete s.history[old];
  let streak = 0;
  for (let d = s.days[date] ? date : core.addDays(date, -1); s.days[d]; d = core.addDays(d, -1)) streak++;
  const calendar = Array.from({ length: 14 }, (_, i) => {
    const d = core.addDays(date, i - 13);
    return { date: d, done: !!s.days[d] };
  });
  return { date, day, amount: s.amount, steps, total, done, complete: !!s.days[date], streak, calendar };
}

module.exports = { AMOUNTS, STEPS, setAmount, today, progress, dayNo };
