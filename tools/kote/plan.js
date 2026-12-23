// 오늘 분량과 30일 남짓 계획. 파일·화면을 모르는 순수 함수라 점검이 쉽다
'use strict';
const core = require('./core.js');

const AMOUNTS = {
  light: { gr: 1, code: 2, cs: 3, iv: 1 },
  normal: { gr: 1, code: 3, cs: 5, iv: 1 },
  heavy: { gr: 2, code: 5, cs: 10, iv: 2 }
};
const STEPS = [['gr', '문법'], ['code', '코테'], ['cs', 'CS'], ['iv', '면접']];
const IO_EVERY = 3;   // 계획 3일마다 코테 한 문제는 입력을 직접 읽는 방식으로

// 며칠째인지: 분량을 다 채운 날의 수 + 1. 빠진 날이 있어도 순서를 건너뛰지 않는다
const dayNo = (s, date) => Object.keys(s.days).filter(d => d < date).length + 1;

// 문법 순서에 맞춘 코테 단계: 자료구조를 배울 즈음 스택·큐 문제가 나온다
const stageOf = day => day <= 7 ? 1 : day <= 12 ? 2 : day <= 16 ? 3 : day <= 19 ? 4 : day <= 30 ? 5 : 6;
function byStage(problems, stage) {
  return [...problems.filter(q => q.stage === stage), ...problems.filter(q => q.stage < stage), ...problems.filter(q => q.stage > stage)];
}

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

// 오늘 몫을 만든다. 문법은 복습(많아야 2단원)을 새 단원 위에 얹어 계획이 밀리지 않게 한다
function today(s, lists, date) {
  if (!s.days) s.days = {};
  if (!AMOUNTS[s.amount]) setAmount(s, 'normal');
  const day = dayNo(s, date), out = {};
  for (const [key] of STEPS) {
    const set = s[key], n = AMOUNTS[s.amount][key];
    set.level = 1;
    if (set.day.date !== date) {
      set.perDay = n + (key === 'gr' ? Math.min(2, Object.values(set.p).filter(r => r.due && r.due <= date).length) : 0);
    }
    const list = key === 'code' ? byStage(lists.code, stageOf(day)) : lists[key];
    out[key] = core.today(set, list, date).filter(id => lists[key].some(q => q.id === id));
  }
  return out;
}

// 화면에 보여 줄 진행. 다 채웠으면 그날을 기록한다
function progress(s, lists, date) {
  const ids = today(s, lists, date);
  const steps = STEPS.map(([key, label]) => ({
    key, label, items: ids[key].map(id => ({ id, done: !!s[key].p[id]?.done }))
  }));
  const day = dayNo(s, date);
  if (day % IO_EVERY === 0) {
    const first = steps[1].items[0];
    if (first) first.io = true;
  }
  const total = steps.reduce((n, x) => n + x.items.length, 0);
  const done = steps.reduce((n, x) => n + x.items.filter(i => i.done).length, 0);
  if (total && done === total) s.days[date] = true;
  let streak = 0;
  for (let d = s.days[date] ? date : core.addDays(date, -1); s.days[d]; d = core.addDays(d, -1)) streak++;
  const calendar = Array.from({ length: 14 }, (_, i) => {
    const d = core.addDays(date, i - 13);
    return { date: d, done: !!s.days[d] };
  });
  return { date, day, amount: s.amount, steps, total, done, complete: !!s.days[date], streak, calendar };
}

module.exports = { AMOUNTS, STEPS, setAmount, today, progress, stageOf, byStage, dayNo };
