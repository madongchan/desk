// 코테 연습의 진행 규칙. 파일·화면을 모르는 순수 함수라 점검이 쉽다.
'use strict';
const STREAK = 3;               // 힌트 없이 이만큼 이어 풀면 다음 단계
const MANY = 2;                 // 힌트를 이만큼 보면 다시 풀 문제
const GAPS = { 1: 3, 2: 7 };    // 3일 뒤, 그 다음 7일 뒤

const MINUTES = [5, 8, 10, 12, 20, 25];   // 코테 단계별 목표 시간
const addDays = (day, n) => new Date(Date.parse(day + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
const perDay = n => Math.min(10, Math.max(3, Math.round(Number(n)) || 5));
const fresh = () => ({ perDay: 5, level: 1, streak: 0, p: {}, day: { date: '', ids: [] } });
const rec = (s, id) => s.p[id] || (s.p[id] = { hints: 0, round: 1, box: 0, due: '', done: '', gaveUp: false });

// 새로 낼 문제 순서: 지금 단계, 그 위 단계, 마지막으로 건너뛴 아래 단계
function candidates(s, problems) {
  const open = problems.filter(q => !(s.p[q.id] && s.p[q.id].done) && !s.day.ids.includes(q.id));
  return [...open.filter(q => q.stage >= s.level), ...open.filter(q => q.stage < s.level)].map(q => q.id);
}

// 오늘 몫을 만든다. 날짜가 바뀌면 다시 풀 문제를 먼저 담고 새 문제로 채운다
function today(s, problems, date) {
  if (s.day.date !== date) {
    const left = s.day.ids.filter(id => s.p[id] && !s.p[id].done);
    s.day = { date, ids: [], why: {} };
    const due = Object.keys(s.p).filter(id => s.p[id].due && s.p[id].due <= date)
      .sort((a, b) => s.p[a].due.localeCompare(s.p[b].due)).slice(0, s.perDay);
    for (const id of due) {
      const r = s.p[id];
      s.day.ids.push(id);
      if (!r.done) continue;
      Object.assign(r, { hints: 0, done: '', gaveUp: false, due: '', shown: false, round: r.round + 1 });
      for (const k of ['fails', 'frame', 'asked', 'start', 'secs', 'help', 'verdict', 'follow', 'deep', 'review']) delete r[k];
    }
    for (const id of left) {
      if (s.day.ids.includes(id) || s.day.ids.length >= s.perDay) continue;
      s.day.ids.push(id);
      s.day.why[id] = '지난번에 끝내지 못한 것이다';
    }
  }
  const need = s.perDay - s.day.ids.length;
  if (need > 0) s.day.ids.push(...candidates(s, problems).slice(0, need));
  return s.day.ids;
}

function more(s, problems) {
  const id = candidates(s, problems)[0];
  if (id) s.day.ids.push(id);
  return id || null;
}

// 문제를 끝냈다(맞혔거나 포기). 이미 끝낸 문제를 또 내면 아무것도 바꾸지 않는다
function finish(s, q, date, gaveUp) {
  const r = rec(s, q.id);
  if (r.done) return;
  r.done = date;
  r.gaveUp = !!gaveUp;
  r.at = date;
  // 1 도움을 받음, 2 혼자 풂, 3 첫 제출에 목표 시간 안 (또는 복습에서 다시 혼자)
  const helped = gaveUp || r.hints > 0 || r.frame || r.asked || r.fails > 1;
  const quick = !r.fails && r.secs && r.secs <= MINUTES[q.stage - 1] * 60;
  r.score = helped ? 1 : quick || r.round > 1 && !r.fails ? 3 : 2;
  const clean = !gaveUp && r.hints === 0;
  if (gaveUp || r.hints >= MANY) { r.box = 1; r.due = addDays(date, GAPS[1]); }
  else if (r.box === 1) { r.box = 2; r.due = addDays(date, GAPS[2]); }
  else { r.box = 0; r.due = ''; }
  if (!clean) s.streak = 0;
  else if (q.stage >= s.level && ++s.streak >= STREAK) { s.level = Math.min(6, s.level + 1); s.streak = 0; }
}

// CS: 틀렸거나 힌트를 많이 본 질문은 1일, 3일, 7일 뒤에 다시 묻는다
const CS_GAPS = [0, 1, 3, 7];
const freshCs = () => ({ perDay: 10, level: 1, p: {}, day: { date: '', ids: [] } });
const csPerDay = n => Math.min(20, Math.max(5, Math.round(Number(n)) || 10));
function csFinish(s, id, date, ok) {
  const r = rec(s, id);
  if (r.done) return;
  r.done = date;
  r.ok = !!ok;
  r.at = date;
  const good = ok && r.hints < MANY;
  r.score = !good ? 1 : !r.hints && (r.verdict === '맞음' || r.deep || r.round > 1) ? 3 : 2;
  r.box = !good ? 1 : r.box && r.box < 3 ? r.box + 1 : 0;
  r.due = r.box ? addDays(date, CS_GAPS[r.box]) : '';
}

module.exports = { freshCs, csFinish, csPerDay, fresh, rec, today, more, finish, perDay, addDays, STREAK, MINUTES };
