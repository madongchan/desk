// 판정 시험 전용 문제. 연습 화면에는 나오지 않는다. 직접 지어낸 것만 넣는다
// 기댓값은 ref(JavaScript 풀이)가 만들고, sol(C# 풀이)이 같은 값을 내는지 node tools/kote/check.js 가 확인한다
'use strict';

const LEVEL_NAMES = ['반복·조건', '배열·문자열', '해시·정렬·스택·큐', '완전탐색·BFS·DFS', 'DP·이분 탐색·다익스트라'];
const CS_AREAS = ['C#', '자료구조·알고리즘', '운영체제·네트워크', 'Unity'];
const SLOT_NAMES = ['반복·조건·배열', '문자열·Dictionary·HashSet', 'Stack·Queue·정렬'];

const make = (id, title, desc, signature, inputs, ref, body) => {
  const [, ret, list] = /^(\S+) solution\((.*)\)$/.exec(signature);
  const params = list.split(', ').map(p => p.split(' '));
  const cases = inputs.map(args => [args, ref(...structuredClone(args))]);
  const sol = `using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

public class Solution {
    public ${ret} solution(${list}) {
${body.trim().split('\n').map(l => l ? '        ' + l : l).join('\n')}
    }
}
`;
  return { id, title, desc, ret, params, ex: cases.slice(0, 2), tests: cases.slice(2), sol };
};

const CODE = [];
const code = (level, ...rest) => CODE.push({ ...make(...rest), level });

// 1단계
code(1, 'as-park', '주차 요금', '주차 시간 minutes(분)를 받아 요금을 돌려준다. 처음 30분까지는 1000원이다. 30분을 넘으면 넘은 시간 10분마다 500원이 더 붙고, 10분이 안 되는 나머지도 500원이다. minutes 는 1 이상 10,000 이하.',
  'int solution(int minutes)', [[30], [41], [1], [31], [40], [100], [10000]],
  m => m <= 30 ? 1000 : 1000 + Math.ceil((m - 30) / 10) * 500,
  `if (minutes <= 30) return 1000;
return 1000 + (minutes - 30 + 9) / 10 * 500;`);
code(1, 'as-hitch', '끊김 구간 수', '프레임마다 걸린 시간 frames(ms)와 기준 limit 이 있다. limit 을 넘는 프레임이 이어진 것은 끊김 한 번으로 센다. 끊김이 몇 번인지 돌려준다. 길이는 1 이상 1,000 이하.',
  'int solution(int[] frames, int limit)', [[[16, 40, 50, 16, 33], 30], [[16, 16], 30], [[99], 30], [[30, 31, 30, 31], 30], [[50, 50, 50], 30], [[10, 40, 10, 40, 40, 10, 40], 30]],
  (f, l) => f.filter((v, i) => v > l && !(i && f[i - 1] > l)).length,
  `int count = 0;
for (int i = 0; i < frames.Length; i++)
    if (frames[i] > limit && (i == 0 || frames[i - 1] <= limit)) count++;
return count;`);
code(1, 'as-kill', '몇 번째 공격에 쓰러지나', '체력 hp, 방어력 def, 공격력 배열 hits 가 있다. 공격 한 번의 피해는 (공격력 - def)이고 최소 1이다. 체력이 0 이하가 되는 공격이 몇 번째인지(1부터) 돌려준다. 끝까지 살아남으면 -1.',
  'int solution(int hp, int def, int[] hits)', [[10, 2, [5, 6, 9]], [100, 0, [10, 10]], [3, 10, [1, 1, 1]], [5, 1, [6]], [5, 1, [5, 1]], [1, 0, [1]], [50, 3, [2, 2, 2, 60]]],
  (hp, def, hits) => { for (let i = 0; i < hits.length; i++) { hp -= Math.max(1, hits[i] - def); if (hp <= 0) return i + 1; } return -1; },
  `for (int i = 0; i < hits.Length; i++) {
    hp -= Math.Max(1, hits[i] - def);
    if (hp <= 0) return i + 1;
}
return -1;`);
code(1, 'as-combo', '콤보 점수', '판정 배열 hits 는 1(성공) 또는 0(실패)이다. 성공하면 콤보가 1 늘고 그 콤보 값만큼 점수를 얻는다. 실패하면 콤보가 0이 된다. 콤보 하나로 얻는 점수는 최대 10이다. 총점을 돌려준다.',
  'int solution(int[] hits)', [[[1, 1, 0, 1]], [[0, 0]], [[1]], [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]], [[1, 0, 1, 0, 1]], [[1, 1, 1, 0, 1, 1]]],
  hits => { let c = 0, s = 0; for (const h of hits) { c = h ? c + 1 : 0; s += Math.min(c, 10); } return s; },
  `int combo = 0, score = 0;
foreach (var h in hits) {
    combo = h == 1 ? combo + 1 : 0;
    score += Math.Min(combo, 10);
}
return score;`);
code(1, 'as-level', '도달 레벨', '레벨 1에서 시작한다. 1→2 에 필요한 경험치는 first 이고, 다음 레벨업마다 필요한 값이 step 씩 늘어난다. 모은 경험치 exp 로 도달하는 레벨을 돌려준다. exp 는 0 이상 1,000,000 이하, first 는 1 이상, step 은 0 이상.',
  'int solution(int exp, int first, int step)', [[100, 30, 10], [0, 10, 0], [10, 10, 0], [9, 10, 5], [25, 10, 5], [1000000, 1, 0], [1000000, 100, 100]],
  (e, need, step) => { let lv = 1; while (e >= need) { e -= need; need += step; lv++; } return lv; },
  `int level = 1, need = first;
while (exp >= need) {
    exp -= need;
    need += step;
    level++;
}
return level;`);

// 2단계
code(2, 'as-expand', '압축 문자열 풀기', 's 는 소문자 한 글자 뒤에 반복 횟수(1 이상, 여러 자리 가능)가 오는 것이 이어진 문자열이다. 풀어 쓴 문자열을 돌려준다. 결과 길이는 10,000 이하.',
  'string solution(string s)', [['a3b1'], ['z1'], ['a10'], ['a1b2c3'], ['x2x2'], ['q100']],
  s => s.replace(/([a-z])(\d+)/g, (_, c, n) => c.repeat(+n)),
  `var sb = new StringBuilder();
int i = 0;
while (i < s.Length) {
    char c = s[i++];
    int n = 0;
    while (i < s.Length && char.IsDigit(s[i])) n = n * 10 + (s[i++] - '0');
    sb.Append(c, n);
}
return sb.ToString();`);
code(2, 'as-version', '버전 비교', '점으로 나눈 버전 문자열 a, b 를 비교한다. a 가 높으면 1, 낮으면 -1, 같으면 0 을 돌려준다. 각 자리는 정수로 비교하고, 자리 수가 다르면 없는 자리는 0 이다.',
  'int solution(string a, string b)', [['1.2.10', '1.2.9'], ['1.0', '1.0.0'], ['2', '10'], ['1.0.1', '1'], ['0.9', '1.0'], ['1.01', '1.1'], ['3.0.0.1', '3']],
  (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return Math.sign(d); } return 0; },
  `var x = a.Split('.');
var y = b.Split('.');
for (int i = 0; i < Math.Max(x.Length, y.Length); i++) {
    int p = i < x.Length ? int.Parse(x[i]) : 0;
    int q = i < y.Length ? int.Parse(y[i]) : 0;
    if (p != q) return p > q ? 1 : -1;
}
return 0;`);
code(2, 'as-clear', '줄 지우기 뒤 남는 블록', '퍼즐 판 board 는 0(빈칸)과 1(블록)이다. 가득 찬 행과 가득 찬 열을 한 번에 모두 지운 뒤 남는 블록 수를 돌려준다. 판은 직사각형이고 각 변은 1 이상 100 이하.',
  'int solution(int[][] board)', [[[[1, 1, 1], [1, 0, 0], [1, 0, 1]]], [[[0]]], [[[1]]], [[[1, 1], [1, 1]]], [[[1, 0], [0, 1]]], [[[1, 1, 1, 1], [0, 1, 0, 1]]], [[[1], [1], [0]]]],
  b => { const rows = b.map(r => r.every(v => v)), cols = b[0].map((_, x) => b.every(r => r[x])); return b.reduce((n, r, y) => n + r.filter((v, x) => v && !rows[y] && !cols[x]).length, 0); },
  `int h = board.Length, w = board[0].Length, left = 0;
var rows = new bool[h];
var cols = new bool[w];
for (int y = 0; y < h; y++) rows[y] = board[y].All(v => v == 1);
for (int x = 0; x < w; x++) cols[x] = board.All(r => r[x] == 1);
for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++)
        if (board[y][x] == 1 && !rows[y] && !cols[x]) left++;
return left;`);
code(2, 'as-gap', '접속 기록의 가장 긴 공백', '하루 중 접속 시각 times("HH:MM")가 순서 없이 온다. 하루는 반복된다고 보고, 이웃한 접속 사이의 가장 긴 간격(분)을 돌려준다. 마지막 시각에서 다음 날 첫 시각까지도 간격이다. 접속이 하나면 1440.',
  'int solution(string[] times)', [[['09:00', '23:00', '12:00']], [['00:00']], [['00:00', '12:00']], [['23:59', '00:00']], [['10:00', '10:00']], [['06:30', '07:00', '05:00', '22:10']]],
  t => { const m = t.map(s => +s.slice(0, 2) * 60 + +s.slice(3)).sort((a, b) => a - b); let best = m[0] + 1440 - m[m.length - 1]; for (let i = 1; i < m.length; i++) best = Math.max(best, m[i] - m[i - 1]); return best; },
  `var m = times.Select(s => int.Parse(s.Substring(0, 2)) * 60 + int.Parse(s.Substring(3))).OrderBy(v => v).ToArray();
int best = m[0] + 1440 - m[m.Length - 1];
for (int i = 1; i < m.Length; i++) best = Math.Max(best, m[i] - m[i - 1]);
return best;`);
code(2, 'as-spiral', '바깥부터 도는 순서', '직사각형 배열 map 의 값을 왼쪽 위에서 시작해 시계 방향으로, 바깥에서 안쪽으로 돌며 읽은 순서대로 돌려준다. 각 변은 1 이상 100 이하.',
  'int[] solution(int[][] map)', [[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[[1, 2], [3, 4]]], [[[1]]], [[[1, 2, 3]]], [[[1], [2], [3]]], [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], [[[1, 2], [3, 4], [5, 6], [7, 8]]]],
  m => { const out = []; while (m.length) { out.push(...m.shift()); m = m.length ? m[0].map((_, x) => m.map(r => r[x])).reverse() : []; } return out; },
  `var result = new List<int>();
int top = 0, bottom = map.Length - 1, left = 0, right = map[0].Length - 1;
while (top <= bottom && left <= right) {
    for (int x = left; x <= right; x++) result.Add(map[top][x]);
    for (int y = top + 1; y <= bottom; y++) result.Add(map[y][right]);
    if (top < bottom) for (int x = right - 1; x >= left; x--) result.Add(map[bottom][x]);
    if (left < right) for (int y = bottom - 1; y > top; y--) result.Add(map[y][left]);
    top++; bottom--; left++; right--;
}
return result.ToArray();`);

// 3단계
code(3, 'as-slots', '필요한 가방 칸 수', '획득한 아이템 이름 items 가 있다. 같은 이름은 한 칸에 최대 maxStack 개까지 겹친다. 필요한 칸 수를 돌려준다. items 길이는 1 이상 100,000 이하.',
  'int solution(string[] items, int maxStack)', [[['potion', 'potion', 'potion', 'key'], 2], [['a'], 1], [['a', 'a', 'a'], 1], [['a', 'b', 'a', 'b', 'a'], 3], [['x', 'x', 'x', 'x'], 2], [['x', 'y', 'z'], 99]],
  (items, max) => Object.values(items.reduce((m, n) => (m[n] = (m[n] || 0) + 1, m), {})).reduce((s, c) => s + Math.ceil(c / max), 0),
  `var count = new Dictionary<string, int>();
foreach (var name in items) count[name] = count.GetValueOrDefault(name) + 1;
return count.Values.Sum(c => (c + maxStack - 1) / maxStack);`);
code(3, 'as-playtime', '가장 오래 접속한 플레이어', '로그 logs 는 "시각 이름 in" 또는 "시각 이름 out" 형식이고 시각(정수) 오름차순이다. 모든 in 에는 out 이 있다. 총 접속 시간이 가장 긴 이름을 돌려준다. 같으면 사전순으로 앞선 이름.',
  'string solution(string[] logs)', [[['1 kim in', '3 lee in', '6 kim out', '10 lee out']], [['0 a in', '5 a out']], [['0 b in', '0 a in', '4 b out', '4 a out']], [['1 a in', '2 a out', '3 b in', '4 b out', '5 a in', '7 a out']], [['1 zed in', '100 zed out', '101 amy in', '150 amy out', '151 amy in', '201 amy out']], [['2 c in', '9 c out', '9 d in', '20 d out']]],
  logs => { const at = {}, sum = {}; for (const l of logs) { const [t, n, k] = l.split(' '); if (k === 'in') at[n] = +t; else sum[n] = (sum[n] || 0) + t - at[n]; } return Object.keys(sum).sort((a, b) => sum[b] - sum[a] || (a < b ? -1 : 1))[0]; },
  `var start = new Dictionary<string, int>();
var total = new Dictionary<string, int>();
foreach (var log in logs) {
    var p = log.Split(' ');
    if (p[2] == "in") start[p[1]] = int.Parse(p[0]);
    else total[p[1]] = total.GetValueOrDefault(p[1]) + int.Parse(p[0]) - start[p[1]];
}
return total.OrderByDescending(x => x.Value).ThenBy(x => x.Key, StringComparer.Ordinal).First().Key;`);
code(3, 'as-cooldown', '재사용 대기 시간이 있는 스킬', '스킬을 skills 순서대로 써야 한다. 한 번 쓰는 데 1초가 걸리고, 같은 스킬은 쓴 뒤 cooldown 초가 지나야 다시 쓸 수 있다. 기다리는 시간까지 합해 모두 쓰는 데 걸리는 초를 돌려준다. 예: cooldown 2 이고 A, A 면 1초 사용, 2초 대기, 1초 사용으로 4초.',
  'long solution(string[] skills, int cooldown)', [[['A', 'A'], 2], [['A', 'B', 'A'], 2], [['A', 'B', 'C'], 100], [['A', 'A', 'A'], 0], [['A', 'B', 'B', 'A'], 3], [['A', 'A', 'A', 'A'], 1000000000]],
  (skills, cd) => { const ready = new Map(); let t = 0; for (const s of skills) { t = Math.max(t, ready.get(s) || 0) + 1; ready.set(s, t + cd); } return t; },
  `var ready = new Dictionary<string, long>();
long time = 0;
foreach (var s in skills) {
    time = Math.Max(time, ready.GetValueOrDefault(s)) + 1;
    ready[s] = time + cooldown;
}
return time;`);
code(3, 'as-merge', '버프가 켜져 있던 총 시간', '버프가 켜진 구간 spans 의 각 항목은 [시작, 끝] 이다. 겹치는 시간은 한 번만 세어 총 시간을 돌려준다. 구간은 1 이상 100,000개 이하, 값은 0 이상 1,000,000,000 이하.',
  'long solution(int[][] spans)', [[[[1, 4], [3, 6], [10, 12]]], [[[0, 1]]], [[[1, 10], [2, 3]]], [[[5, 7], [1, 3], [3, 5]]], [[[8, 9], [1, 2], [8, 20]]], [[[0, 1000000000], [0, 1000000000]]]],
  spans => { spans.sort((a, b) => a[0] - b[0]); let total = 0, end = -1; for (const [s, e] of spans) { if (e > end) { total += e - Math.max(s, end); end = e; } } return total; },
  `long total = 0;
int end = 0;
foreach (var s in spans.OrderBy(v => v[0])) {
    if (s[1] > end) {
        total += s[1] - Math.Max(s[0], end);
        end = s[1];
    }
}
return total;`);
code(3, 'as-clash', '투사체 충돌', '한 줄 위의 투사체 shots 가 있다. 양수는 오른쪽, 음수는 왼쪽으로 같은 속도로 날아가고 절댓값이 크기다. 마주치면 작은 것이 사라지고, 크기가 같으면 둘 다 사라진다. 모두 지난 뒤 남는 것을 원래 순서로 돌려준다. 0 은 없다.',
  'int[] solution(int[] shots)', [[[5, 10, -5]], [[8, -8]], [[10, 2, -5]], [[-2, -1, 1, 2]], [[1, 1, -2, -2]], [[3, -1, -2, -4, 5]]],
  a => { const st = []; for (const v of a) { let alive = true; while (alive && v < 0 && st.length && st[st.length - 1] > 0) { const top = st[st.length - 1]; if (top <= -v) st.pop(); alive = top < -v; } if (alive) st.push(v); } return st; },
  `var st = new List<int>();
foreach (var v in shots) {
    bool alive = true;
    while (alive && v < 0 && st.Count > 0 && st[st.Count - 1] > 0) {
        int top = st[st.Count - 1];
        if (top <= -v) st.RemoveAt(st.Count - 1);
        alive = top < -v;
    }
    if (alive) st.Add(v);
}
return st.ToArray();`);

// 4단계
const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// 상태 공간 BFS (ref 전용)
const bfs = (start, next, done) => { let q = [start]; const seen = new Set([String(start)]); for (let d = 0; q.length; d++) { const after = []; for (const s of q) { if (done(s)) return d; for (const n of next(s, d)) if (!seen.has(String(n))) { seen.add(String(n)); after.push(n); } } q = after; } return -1; };
const at = (g, c) => { for (let y = 0; y < g.length; y++) { const x = g[y].indexOf(c); if (x >= 0) return [y, x]; } return null; };

code(4, 'as-key', '열쇠를 주워 문 통과', '격자 map 에서 "S" 시작, "E" 도착, "#" 벽, "." 길, "K" 열쇠, "D" 잠긴 문이다. 열쇠는 하나이며 그 칸에 가면 줍는다. 열쇠가 있어야 문 칸에 들어갈 수 있다. 상하좌우로 한 칸씩 갈 때 E 까지 최소 이동 수를 돌려준다. 못 가면 -1. 각 변 100 이하.',
  'int solution(string[] map)', [[['SKDE']], [['SDKE']], [['S.E']], [['S#E']], [['K.S.D.E']], [['S..', '##D', 'E..']], [['S.K', '##.', 'E.D']]],
  g => bfs([...at(g, 'S'), 0], ([y, x, k]) => DIR.map(([dy, dx]) => [y + dy, x + dx]).filter(([a, b]) => g[a]?.[b] && g[a][b] !== '#' && (g[a][b] !== 'D' || k)).map(([a, b]) => [a, b, k || +(g[a][b] === 'K')]), ([y, x]) => g[y][x] === 'E'),
  `int h = map.Length, w = map[0].Length;
var dist = new int[h, w, 2];
var q = new Queue<(int y, int x, int k)>();
for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++)
        if (map[y][x] == 'S') { q.Enqueue((y, x, 0)); dist[y, x, 0] = 1; }
int[] dy = { 1, -1, 0, 0 }, dx = { 0, 0, 1, -1 };
while (q.Count > 0) {
    var (y, x, k) = q.Dequeue();
    if (map[y][x] == 'E') return dist[y, x, k] - 1;
    for (int i = 0; i < 4; i++) {
        int a = y + dy[i], b = x + dx[i];
        if (a < 0 || b < 0 || a >= h || b >= w || map[a][b] == '#' || (map[a][b] == 'D' && k == 0)) continue;
        int nk = map[a][b] == 'K' ? 1 : k;
        if (dist[a, b, nk] != 0) continue;
        dist[a, b, nk] = dist[y, x, k] + 1;
        q.Enqueue((a, b, nk));
    }
}
return -1;`);
code(4, 'as-fire', '번지는 불을 피해 탈출', '격자 map 에서 "P" 는 시작 위치, "F" 는 불(여러 개 가능), "#" 은 벽, "." 은 빈칸이다. 매초 불이 상하좌우 빈칸으로 먼저 번지고, 그다음 플레이어가 한 칸 움직인다. 불이 있는 칸에는 갈 수 없다. 격자 가장자리 칸에 도착하면 탈출이다. 최소 초를 돌려주고, 못 하면 -1. P 가 처음부터 가장자리면 0. 각 변 100 이하.',
  'int solution(string[] map)', [[['#####', '#P..#', '###.#', '###.#']], [['###', '#P#', '###']], [['P..']], [['#####', '#P..F', '###.#']], [['#######', '#F.P..#', '#####.#', '#####.#']], [['#####', '#.P.#', '#.#.#', 'F...#', '##.##']]],
  g => { const h = g.length, w = g[0].length, fire = g.map(r => Array(r.length).fill(Infinity)); let q = []; g.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'F') { fire[y][x] = 0; q.push([y, x]); } })); for (let i = 0; i < q.length; i++) { const [y, x] = q[i]; for (const [dy, dx] of DIR) { const a = y + dy, b = x + dx; if (g[a]?.[b] && g[a][b] !== '#' && fire[a][b] === Infinity) { fire[a][b] = fire[y][x] + 1; q.push([a, b]); } } } return bfs(at(g, 'P'), ([y, x], d) => DIR.map(([dy, dx]) => [y + dy, x + dx]).filter(([a, b]) => g[a]?.[b] && g[a][b] !== '#' && fire[a][b] > d + 1), ([y, x]) => !y || !x || y === h - 1 || x === w - 1); },
  `int h = map.Length, w = map[0].Length;
int[] dy = { 1, -1, 0, 0 }, dx = { 0, 0, 1, -1 };
var fire = new int[h, w];
var dist = new int[h, w];
var fq = new Queue<(int y, int x)>();
var pq = new Queue<(int y, int x)>();
for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++) {
        fire[y, x] = int.MaxValue;
        dist[y, x] = -1;
        if (map[y][x] == 'F') { fire[y, x] = 0; fq.Enqueue((y, x)); }
        if (map[y][x] == 'P') { dist[y, x] = 0; pq.Enqueue((y, x)); }
    }
while (fq.Count > 0) {
    var (y, x) = fq.Dequeue();
    for (int i = 0; i < 4; i++) {
        int a = y + dy[i], b = x + dx[i];
        if (a < 0 || b < 0 || a >= h || b >= w || map[a][b] == '#' || fire[a, b] != int.MaxValue) continue;
        fire[a, b] = fire[y, x] + 1;
        fq.Enqueue((a, b));
    }
}
while (pq.Count > 0) {
    var (y, x) = pq.Dequeue();
    if (y == 0 || x == 0 || y == h - 1 || x == w - 1) return dist[y, x];
    for (int i = 0; i < 4; i++) {
        int a = y + dy[i], b = x + dx[i];
        if (a < 0 || b < 0 || a >= h || b >= w || map[a][b] == '#' || dist[a, b] >= 0 || fire[a, b] <= dist[y, x] + 1) continue;
        dist[a, b] = dist[y, x] + 1;
        pq.Enqueue((a, b));
    }
}
return -1;`);
code(4, 'as-break', '벽 하나를 부수는 최단 경로', '격자 map 은 0(길)과 1(벽)이다. 왼쪽 위에서 오른쪽 아래까지 상하좌우로 이동한다. 벽은 최대 한 번 부수고 지날 수 있다. 지나는 칸 수(시작·도착 포함)의 최솟값을 돌려주고, 못 가면 -1. 각 변 100 이하, 시작과 도착은 0.',
  'int solution(int[][] map)', [[[[0, 1, 0], [1, 1, 0], [0, 0, 0]]], [[[0]]], [[[0, 1, 0]]], [[[0, 1, 1, 0]]], [[[0, 0, 0], [1, 1, 0], [0, 0, 0], [0, 1, 1], [0, 0, 0]]], [[[0, 1], [1, 0]]], [[[0, 1, 1], [1, 1, 1], [1, 1, 0]]]],
  g => { const d = bfs([0, 0, 0], ([y, x, b]) => DIR.map(([dy, dx]) => [y + dy, x + dx]).filter(([a, c]) => g[a]?.[c] !== undefined && b + g[a][c] <= 1).map(([a, c]) => [a, c, b + g[a][c]]), ([y, x]) => y === g.length - 1 && x === g[0].length - 1); return d < 0 ? -1 : d + 1; },
  `int h = map.Length, w = map[0].Length;
var dist = new int[h, w, 2];
var q = new Queue<(int y, int x, int b)>();
dist[0, 0, 0] = 1;
q.Enqueue((0, 0, 0));
int[] dy = { 1, -1, 0, 0 }, dx = { 0, 0, 1, -1 };
while (q.Count > 0) {
    var (y, x, used) = q.Dequeue();
    if (y == h - 1 && x == w - 1) return dist[y, x, used];
    for (int i = 0; i < 4; i++) {
        int a = y + dy[i], c = x + dx[i];
        if (a < 0 || c < 0 || a >= h || c >= w) continue;
        int nb = used + map[a][c];
        if (nb > 1 || dist[a, c, nb] != 0) continue;
        dist[a, c, nb] = dist[y, x, used] + 1;
        q.Enqueue((a, c, nb));
    }
}
return -1;`);
code(4, 'as-switch', '모든 전등 켜기', '전등 상태 lights 는 "0"(꺼짐)과 "1"(켜짐)로 된 문자열이다. 스위치 switches[i] 는 그 스위치가 뒤집는 전등 번호(0부터) 목록이다. 모든 전등을 켜는 데 눌러야 하는 최소 횟수를 돌려주고, 불가능하면 -1. 전등은 16개 이하, 스위치는 20개 이하.',
  'int solution(string lights, int[][] switches)', [['00', [[0], [1]]], ['010', [[0, 2]]], ['1', [[0]]], ['00', [[0]]], ['0000', [[0, 1], [1, 2], [2, 3], [0, 3]]], ['0110', [[0, 1], [1, 2], [2, 3]]], ['00000000', [[0, 1, 2], [3, 4, 5], [6, 7], [0, 7], [2, 3]]]],
  (l, sw) => bfs(parseInt(l, 2), s => sw.map(x => x.reduce((v, i) => v ^ (1 << (l.length - 1 - i)), s)), s => s === (1 << l.length) - 1),
  `int n = lights.Length, start = 0;
for (int i = 0; i < n; i++) if (lights[i] == '1') start |= 1 << i;
var masks = switches.Select(s => s.Aggregate(0, (m, i) => m ^ (1 << i))).ToArray();
var dist = Enumerable.Repeat(-1, 1 << n).ToArray();
var q = new Queue<int>();
dist[start] = 0;
q.Enqueue(start);
while (q.Count > 0) {
    int s = q.Dequeue();
    if (s == (1 << n) - 1) return dist[s];
    foreach (var m in masks) {
        int t = s ^ m;
        if (dist[t] >= 0) continue;
        dist[t] = dist[s] + 1;
        q.Enqueue(t);
    }
}
return -1;`);
code(4, 'as-tree', '스킬을 모두 배우는 최소 단계', '스킬 n개(0 ~ n-1)가 있고 need 의 [a, b] 는 b 를 배우기 전에 a 를 배워야 한다는 뜻이다. 한 단계에는 선행 스킬을 모두 배운 스킬을 몇 개든 함께 배운다. 모두 배우는 최소 단계 수를 돌려주고, 불가능하면 -1. n 은 1 이상 10,000 이하.',
  'int solution(int n, int[][] need)', [[4, [[0, 1], [0, 2], [1, 3]]], [2, [[0, 1], [1, 0]]], [3, []], [3, [[0, 1], [1, 2]]], [5, [[0, 2], [1, 2], [2, 3], [2, 4]]], [4, [[0, 1], [2, 3], [3, 2]]]],
  (n, need) => { const left = new Set([...Array(n).keys()]); for (let step = 0; ; step++) { if (!left.size) return step; const open = [...left].filter(v => need.every(([a, b]) => b !== v || !left.has(a))); if (!open.length) return -1; open.forEach(v => left.delete(v)); } },
  `var next = new List<int>[n];
var deg = new int[n];
for (int i = 0; i < n; i++) next[i] = new List<int>();
foreach (var e in need) { next[e[0]].Add(e[1]); deg[e[1]]++; }
var now = Enumerable.Range(0, n).Where(i => deg[i] == 0).ToList();
int steps = 0, learned = 0;
while (now.Count > 0) {
    steps++;
    learned += now.Count;
    var later = new List<int>();
    foreach (var v in now)
        foreach (var u in next[v])
            if (--deg[u] == 0) later.Add(u);
    now = later;
}
return learned == n ? steps : -1;`);

// 5단계
code(5, 'as-lis', '이어서 올릴 수 있는 가장 긴 기록', '기록 scores 에서 순서를 유지한 채 일부를 골라 값이 계속 커지게 만들 때, 고를 수 있는 최대 개수를 돌려준다. 길이는 1 이상 100,000 이하.',
  'int solution(int[] scores)', [[[10, 20, 10, 30, 20, 50]], [[5, 4, 3]], [[1]], [[2, 2, 2]], [[3, 1, 2, 1, 8, 5, 6]], [[1, 2, 3, 4, 5]], [Array.from({ length: 30000 }, (_, i) => i)]],
  a => { const t = []; for (const v of a) { let l = 0, r = t.length; while (l < r) { const m = l + r >> 1; if (t[m] < v) l = m + 1; else r = m; } t[l] = v; } return t.length; },
  `var tail = new List<int>();
foreach (var v in scores) {
    int i = tail.BinarySearch(v);
    if (i < 0) i = ~i;
    if (i == tail.Count) tail.Add(v);
    else tail[i] = v;
}
return tail.Count;`);
code(5, 'as-craft', '제작을 끝내는 가장 빠른 시간', '제작대마다 아이템 하나를 만드는 시간 times 가 있다. 제작대는 동시에 일하고 각각 여러 개를 이어서 만든다. 아이템 k개를 모두 만드는 최소 시간을 돌려준다. 제작대 100,000개 이하, times 값 1,000,000 이하, k 는 1 이상 1,000,000,000 이하.',
  'long solution(int[] times, int k)', [[[2, 3], 5], [[5], 1], [[7], 3], [[1, 1, 1], 10], [[3, 8, 5], 20], [[1000000], 1000000000], [[1, 1000000], 1000000000]],
  (t, k) => { let l = 0, r = Math.min(...t) * k; while (l < r) { const m = Math.floor((l + r) / 2); if (t.reduce((s, x) => s + Math.floor(m / x), 0) >= k) r = m; else l = m + 1; } return l; },
  `long lo = 0, hi = (long)times.Min() * k;
while (lo < hi) {
    long mid = (lo + hi) / 2, made = 0;
    foreach (var t in times) {
        made += mid / t;
        if (made >= k) break;
    }
    if (made >= k) hi = mid;
    else lo = mid + 1;
}
return lo;`);
code(5, 'as-bag', '무게 제한 안에서 최대 가치', '아이템 i 의 무게는 weights[i], 가치는 values[i] 다. 각 아이템은 하나뿐이다. 무게 합이 cap 이하가 되게 고를 때 가치 합의 최댓값을 돌려준다. 아이템 100개 이하, cap 10,000 이하.',
  'int solution(int[] weights, int[] values, int cap)', [[[6, 4, 3, 5], [13, 8, 6, 12], 7], [[5], [10], 4], [[1, 2, 3], [6, 10, 12], 5], [[2, 2, 2], [3, 3, 3], 6], [[10, 20, 30], [60, 100, 120], 50], [[4, 3, 3], [10, 7, 7], 6]],
  (w, v, c) => { const d = Array(c + 1).fill(0); w.forEach((x, i) => { for (let j = c; j >= x; j--) d[j] = Math.max(d[j], d[j - x] + v[i]); }); return d[c]; },
  `var best = new int[cap + 1];
for (int i = 0; i < weights.Length; i++)
    for (int c = cap; c >= weights[i]; c--)
        best[c] = Math.Max(best[c], best[c - weights[i]] + values[i]);
return best[cap];`);
code(5, 'as-terrain', '지형 비용이 가장 적은 길', '격자 cost 의 값은 그 칸에 들어갈 때 드는 비용(1 이상)이다. 왼쪽 위에서 시작해 상하좌우로 오른쪽 아래까지 갈 때 드는 비용의 최솟값을 돌려준다. 시작 칸 비용은 내지 않는다. 각 변 100 이하.',
  'int solution(int[][] cost)', [[[[1, 9, 1], [1, 9, 1], [1, 1, 1]]], [[[5]]], [[[1, 2, 3]]], [[[1, 9, 9], [1, 1, 1], [9, 9, 1]]], [[[1, 1, 1, 1, 1], [9, 9, 9, 9, 1], [1, 1, 1, 1, 1], [1, 9, 9, 9, 9], [1, 1, 1, 1, 1]]], [[[3, 7], [2, 4]]]],
  g => { const d = g.map(r => r.map(() => Infinity)); d[0][0] = 0; let changed = true; while (changed) { changed = false; g.forEach((r, y) => r.forEach((_, x) => { for (const [dy, dx] of DIR) { const a = y + dy, b = x + dx; if (g[a]?.[b] !== undefined && d[y][x] + g[a][b] < d[a][b]) { d[a][b] = d[y][x] + g[a][b]; changed = true; } } })); } return d[g.length - 1][g[0].length - 1]; },
  `int h = cost.Length, w = cost[0].Length;
var dist = new int[h, w];
for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++) dist[y, x] = int.MaxValue;
dist[0, 0] = 0;
var set = new SortedSet<(int d, int y, int x)> { (0, 0, 0) };
int[] dy = { 1, -1, 0, 0 }, dx = { 0, 0, 1, -1 };
while (set.Count > 0) {
    var cur = set.Min;
    set.Remove(cur);
    for (int i = 0; i < 4; i++) {
        int a = cur.y + dy[i], b = cur.x + dx[i];
        if (a < 0 || b < 0 || a >= h || b >= w || cur.d + cost[a][b] >= dist[a, b]) continue;
        set.Remove((dist[a, b], a, b));
        dist[a, b] = cur.d + cost[a][b];
        set.Add((dist[a, b], a, b));
    }
}
return dist[h - 1, w - 1];`);
code(5, 'as-typo', '오타를 고치는 최소 횟수', '문자열 input 을 word 로 바꾸려 한다. 한 번에 글자 하나를 넣기, 지우기, 바꾸기 중 하나를 할 수 있다. 필요한 최소 횟수를 돌려준다. 길이는 각각 1,000 이하.',
  'int solution(string input, string word)', [['kitten', 'sitting'], ['abc', 'abc'], ['', 'abc'], ['abc', ''], ['intention', 'execution'], ['flaw', 'lawn']],
  (a, b) => { let row = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(row[j] + 1, n[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = n; } return row[b.length]; },
  `var dp = new int[input.Length + 1, word.Length + 1];
for (int i = 0; i <= input.Length; i++) dp[i, 0] = i;
for (int j = 0; j <= word.Length; j++) dp[0, j] = j;
for (int i = 1; i <= input.Length; i++)
    for (int j = 1; j <= word.Length; j++)
        dp[i, j] = Math.Min(Math.Min(dp[i - 1, j], dp[i, j - 1]) + 1, dp[i - 1, j - 1] + (input[i - 1] == word[j - 1] ? 0 : 1));
return dp[input.Length, word.Length];`);

// 문법: 빈 화면에서 함수 하나를 짠다. slot 은 SLOT_NAMES 번호, units 는 연습의 문법 단원
const GRAMMAR = [];
const gr = (slot, units, ...rest) => GRAMMAR.push({ ...make(...rest), slot, units });

gr(0, ['flow', 'array'], 'asg-over', 't 초과 합', '배열 a 에서 t 보다 큰 요소의 합을 돌려준다.',
  'int solution(int[] a, int t)', [[[1, 5, 10], 4], [[1, 2], 9], [[3, 3, 4], 3], [[-1, -5], -3]],
  (a, t) => a.filter(v => v > t).reduce((s, v) => s + v, 0),
  `int sum = 0;
foreach (var v in a) if (v > t) sum += v;
return sum;`);
gr(0, ['flow', 'array'], 'asg-alt', '짝수·홀수 인덱스 합의 차', '(짝수 인덱스 요소의 합) - (홀수 인덱스 요소의 합)을 돌려준다.',
  'int solution(int[] a)', [[[5, 2, 3]], [[1]], [[1, 10, 1, 10]], [[4, 4]]],
  a => a.reduce((s, v, i) => s + (i % 2 ? -v : v), 0),
  `int sum = 0;
for (int i = 0; i < a.Length; i++) sum += i % 2 == 0 ? a[i] : -a[i];
return sum;`);
gr(0, ['array', 'flow'], 'asg-clamp', '음수를 0 으로', '음수를 0 으로 바꾼 새 배열을 돌려준다. 원본 a 는 바꾸지 않는다.',
  'int[] solution(int[] a)', [[[1, -2, 3]], [[-1, -1]], [[0, 5]], [[7]]],
  a => a.map(v => Math.max(0, v)),
  `var result = new int[a.Length];
for (int i = 0; i < a.Length; i++) result[i] = Math.Max(0, a[i]);
return result;`);
gr(0, ['flow', 'array'], 'asg-rise', '앞보다 커진 횟수', '바로 앞 요소보다 큰 요소의 수를 돌려준다.',
  'int solution(int[] a)', [[[1, 3, 2, 5]], [[5, 4, 3]], [[1]], [[1, 1, 2, 2, 3]]],
  a => a.filter((v, i) => i && v > a[i - 1]).length,
  `int count = 0;
for (int i = 1; i < a.Length; i++) if (a[i] > a[i - 1]) count++;
return count;`);
gr(1, ['dict', 'builder', 'char'], 'asg-dup', '두 번 이상 나온 문자', 's 에서 두 번 이상 나온 문자를, 처음 나온 순서대로 한 번씩 이은 문자열을 돌려준다.',
  'string solution(string s)', [['banana'], ['abc'], ['aabbcc'], ['zyxz']],
  s => [...new Set(s)].filter(c => s.indexOf(c) !== s.lastIndexOf(c)).join(''),
  `var count = new Dictionary<char, int>();
foreach (var c in s) count[c] = count.GetValueOrDefault(c) + 1;
var sb = new StringBuilder();
foreach (var c in s.Distinct()) if (count[c] > 1) sb.Append(c);
return sb.ToString();`);
gr(1, ['split', 'string', 'dict'], 'asg-config', '설정 문자열에서 값 찾기', 's 는 "키=값;키=값" 형식이다. key 의 값을 돌려주고, 없으면 빈 문자열을 돌려준다.',
  'string solution(string s, string key)', [['hp=10;mp=5', 'mp'], ['a=1', 'b'], ['name=kim;lv=3', 'name'], ['x=;y=2', 'x']],
  (s, key) => { for (const p of s.split(';')) { const [k, v] = p.split('='); if (k === key) return v; } return ''; },
  `foreach (var pair in s.Split(';')) {
    var p = pair.Split('=');
    if (p[0] == key) return p[1];
}
return "";`);
gr(1, ['hashset', 'list'], 'asg-except', 'b 에 없는 값', 'a 의 값 중 b 에 없는 것을 a 에 나온 순서대로, 중복 없이 돌려준다.',
  'int[] solution(int[] a, int[] b)', [[[1, 2, 2, 3], [2]], [[1], [1]], [[5, 4, 5, 4], []], [[3, 1, 2], [9]]],
  (a, b) => [...new Set(a)].filter(v => !b.includes(v)),
  `var skip = new HashSet<int>(b);
var result = new List<int>();
foreach (var v in a) if (skip.Add(v)) result.Add(v);
return result.ToArray();`);
gr(1, ['dict', 'sort', 'string'], 'asg-first', '첫 글자별 개수', '낱말 배열의 첫 글자별 개수를 "a:2,b:1" 형식으로, 글자 오름차순으로 돌려준다.',
  'string solution(string[] words)', [[['ab', 'ba', 'ac']], [['z']], [['b', 'a', 'b', 'a']], [['cat', 'car', 'cap']]],
  w => Object.entries(w.reduce((m, s) => (m[s[0]] = (m[s[0]] || 0) + 1, m), {})).sort().map(([k, v]) => k + ':' + v).join(','),
  `var count = new SortedDictionary<char, int>();
foreach (var w in words) count[w[0]] = count.GetValueOrDefault(w[0]) + 1;
return string.Join(",", count.Select(x => x.Key + ":" + x.Value));`);
gr(2, ['queue'], 'asg-round', '작업이 끝나는 순서', '작업 i 는 jobs[i] 만큼의 시간이 필요하다. 앞에서부터 한 번에 최대 q 만큼 처리하고, 남으면 대기열 뒤로 보낸다. 끝나는 순서대로 작업 번호(0부터)를 돌려준다.',
  'int[] solution(int[] jobs, int q)', [[[3, 1, 2], 2], [[5], 1], [[1, 1, 1], 5], [[4, 2, 6], 3]],
  (jobs, q) => { const list = jobs.map((v, i) => [i, v]), out = []; while (list.length) { const [i, v] = list.shift(); if (v > q) list.push([i, v - q]); else out.push(i); } return out; },
  `var queue = new Queue<(int id, int left)>();
for (int i = 0; i < jobs.Length; i++) queue.Enqueue((i, jobs[i]));
var done = new List<int>();
while (queue.Count > 0) {
    var (id, left) = queue.Dequeue();
    if (left > q) queue.Enqueue((id, left - q));
    else done.Add(id);
}
return done.ToArray();`);
gr(2, ['stack', 'split'], 'asg-path', '경로 정리', '"/" 로 나눈 경로 path 를 정리한다. "." 은 무시하고 ".." 은 상위 폴더로 간다(최상위에서는 무시). "/" 로 시작하는 결과를 돌려준다.',
  'string solution(string path)', [['a/b/../c/./d'], ['..'], ['/x//y/'], ['a/../../b']],
  path => { const st = []; for (const p of path.split('/')) { if (p === '..') st.pop(); else if (p && p !== '.') st.push(p); } return '/' + st.join('/'); },
  `var st = new Stack<string>();
foreach (var p in path.Split('/', StringSplitOptions.RemoveEmptyEntries)) {
    if (p == "..") { if (st.Count > 0) st.Pop(); }
    else if (p != ".") st.Push(p);
}
return "/" + string.Join("/", st.Reverse());`);
gr(2, ['order', 'sort'], 'asg-hp', '체력 낮은 순', 'names[i] 의 체력은 hp[i] 다. 체력이 낮은 순서로, 같으면 이름 사전순으로 이름을 돌려준다.',
  'string[] solution(string[] names, int[] hp)', [[['orc', 'bat', 'elf'], [30, 10, 30]], [['a'], [1]], [['b', 'a'], [5, 5]], [['x', 'y', 'z'], [3, 2, 1]]],
  (n, hp) => n.map((s, i) => [s, hp[i]]).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)).map(x => x[0]),
  `return names.Select((n, i) => (name: n, hp: hp[i]))
    .OrderBy(x => x.hp).ThenBy(x => x.name, StringComparer.Ordinal)
    .Select(x => x.name).ToArray();`);
gr(2, ['dict', 'list', 'linq'], 'asg-avg', '평균이 가장 높은 사람', 'records 의 각 항목은 "이름 점수" 다. 평균 점수가 가장 높은 이름을 돌려준다. 같으면 사전순으로 앞선 이름.',
  'string solution(string[] records)', [[['kim 10', 'lee 20', 'kim 40']], [['a 1']], [['b 5', 'a 5']], [['x 100', 'x 0', 'y 51']]],
  r => { const m = {}; for (const s of r) { const [n, v] = s.split(' '); (m[n] = m[n] || []).push(+v); } const avg = n => m[n].reduce((a, b) => a + b, 0) / m[n].length; return Object.keys(m).sort((a, b) => avg(b) - avg(a) || (a < b ? -1 : 1))[0]; },
  `var scores = new Dictionary<string, List<int>>();
foreach (var r in records) {
    var p = r.Split(' ');
    if (!scores.ContainsKey(p[0])) scores[p[0]] = new List<int>();
    scores[p[0]].Add(int.Parse(p[1]));
}
return scores.OrderByDescending(x => x.Value.Average()).ThenBy(x => x.Key, StringComparer.Ordinal).First().Key;`);

// CS: 채점 요점은 고정이다. area 는 CS_AREAS 번호
const CSQ = [];
const cs = (area, id, q, ...points) => CSQ.push({ area, id, q, points });

cs(0, 'asc-ref', 'C# 의 ref, out, in 매개변수는 각각 무엇이 다른가?', 'ref 는 참조로 전달하며 호출 전에 초기화해야 한다', 'out 은 메서드가 반드시 값을 대입해야 하고 호출 전 초기화가 필요 없다', 'in 은 참조로 전달하되 메서드에서 수정할 수 없다(읽기 전용)');
cs(0, 'asc-const', 'const 와 static readonly 는 무엇이 다른가?', 'const 는 컴파일 타임 상수다', 'readonly 는 런타임에 선언부나 생성자에서 값이 정해진다', 'const 는 사용하는 어셈블리에 값이 복사되어 바꾸면 그쪽도 다시 빌드해야 한다');
cs(0, 'asc-generic', 'object 대신 제네릭을 쓰면 무엇이 좋은가?', '컴파일 시점에 타입을 검사한다', '값 타입의 박싱·언박싱을 피한다', '캐스팅이 필요 없다', 'where 제약으로 타입이 가져야 할 멤버를 요구할 수 있다');
cs(0, 'asc-closure', 'for 문 안에서 만든 람다가 반복 변수를 캡처하면 어떤 일이 생기는가? 어떻게 고치는가?', '람다는 값이 아니라 변수를 캡처한다', '나중에 실행하면 모두 반복이 끝난 뒤의 값을 본다', '반복 안에서 지역 변수에 복사해 캡처하면 된다');
cs(0, 'asc-yield', 'yield return 을 쓰는 메서드는 어떻게 동작하는가?', '호출만으로는 본문이 실행되지 않고 열거자를 돌려준다', 'MoveNext 를 부를 때마다 다음 yield 까지 실행하고 멈춘다', '컴파일러가 상태 기계 클래스로 변환한다');
cs(0, 'asc-throw', 'catch 안에서 throw; 와 throw ex; 는 무엇이 다른가? finally 는 언제 실행되는가?', 'throw; 는 원래 스택 트레이스를 유지한다', 'throw ex; 는 스택 트레이스가 그 줄부터로 바뀐다', 'finally 는 예외 발생 여부와 관계없이 try 를 벗어날 때 실행된다');
cs(1, 'asc-ring', '링 버퍼(원형 큐)는 어떻게 구현하고 게임에서 어디에 쓰는가?', '고정 길이 배열과 읽기·쓰기 인덱스를 쓴다', '인덱스는 길이로 나눈 나머지로 순환한다', '삽입·삭제가 O(1) 이고 추가 할당이 없다', '사용 예: 입력 기록, 로그, 네트워크 수신 버퍼, 리플레이 중 하나 이상');
cs(1, 'asc-trie', '트라이는 어떤 자료구조이고 언제 쓰는가?', '문자 하나가 간선 하나인 트리로 접두사를 공유한다', '검색 비용이 저장한 단어 수가 아니라 단어 길이에 비례한다', '자동 완성, 접두사 검색, 금칙어 필터 중 하나 이상의 용도', '메모리를 많이 쓰는 것이 단점이다');
cs(1, 'asc-union', 'Union-Find(서로소 집합)는 무엇을 하고 어떻게 빠르게 만드는가?', '두 원소가 같은 집합인지 확인하고 집합을 합친다', '각 원소가 부모를 가리키는 트리로 표현한다', '경로 압축', '랭크나 크기 기준으로 작은 트리를 큰 트리에 붙인다');
cs(1, 'asc-topo', '위상 정렬은 무엇이고 어떤 그래프에서 가능한가?', '간선 방향의 선후 관계를 지키는 순서로 정점을 나열한다', '사이클이 없는 방향 그래프(DAG)에서만 가능하다', '진입 차수가 0 인 정점을 큐로 꺼내는 방법(또는 DFS 후위 순서 뒤집기)');
cs(1, 'asc-space', '오브젝트가 많을 때 충돌 후보를 줄이는 공간 분할 방법을 설명해 보라.', '모든 쌍을 비교하면 O(n²) 이다', '격자(공간 해시), 쿼드트리·옥트리, BVH 중 하나의 동작을 설명한다', '같거나 인접한 영역의 오브젝트만 비교한다', '움직이는 오브젝트는 영역 갱신 비용이 든다');
cs(1, 'asc-recur', '재귀를 반복문으로 바꿔야 하는 경우와 방법은?', '호출이 깊으면 호출 스택이 넘친다', '명시적 스택(Stack 자료구조)에 상태를 저장해 바꾼다', '같은 부분 문제를 반복 계산하면 메모이제이션이나 상향식 DP 로 바꾼다');
cs(2, 'asc-false', 'false sharing(거짓 공유)이란 무엇인가?', '서로 다른 변수가 같은 캐시 라인에 있다', '한 코어가 쓰면 다른 코어의 캐시 라인이 무효화돼 느려진다', '패딩이나 스레드별 지역 누적으로 해결한다');
cs(2, 'asc-block', '동기/비동기와 블로킹/논블로킹은 어떻게 다른가?', '블로킹은 호출한 함수가 끝날 때까지 호출 스레드가 멈춘다', '논블로킹은 결과가 없어도 바로 반환한다', '동기/비동기는 완료를 누가 확인하는가(호출자가 직접 대 콜백·알림)의 구분이다');
cs(2, 'asc-threadpool', '스레드 풀은 왜 쓰는가?', '스레드 생성·해제 비용을 줄인다', '동시 실행 스레드 수를 제한해 컨텍스트 스위칭과 메모리를 줄인다', '긴 블로킹 작업을 넣으면 풀이 고갈될 수 있다');
cs(2, 'asc-framing', 'TCP 로 보낸 패킷 두 개가 한 번에 받아지거나 잘려 오는 이유와 처리 방법은?', 'TCP 는 메시지 경계가 없는 바이트 스트림이다', '길이 헤더를 붙이거나 구분자를 쓴다', '수신 버퍼에 모아 완성된 메시지만 잘라 처리한다');
cs(2, 'asc-serial', '네트워크 직렬화에서 JSON 과 바이너리(예: Protocol Buffers) 형식을 비교하라.', 'JSON 은 사람이 읽을 수 있어 디버깅이 쉽다', '바이너리는 크기가 작다', '바이너리는 파싱이 빠르고 할당이 적다', '바이너리는 스키마와 버전 호환 관리가 필요하다');
cs(2, 'asc-leak', 'GC 가 있는 C# 에서도 메모리 누수가 생기는 경우를 설명하라.', '참조가 남아 있으면 GC 는 회수하지 않는다', 'static 필드나 static 컬렉션이 객체를 계속 참조한다', '해지하지 않은 이벤트 구독', '비관리 자원(네이티브 메모리, 핸들)을 해제하지 않음');
cs(3, 'asc-serialize', 'Unity 에서 필드가 인스펙터에 직렬화되는 조건은?', 'public 이거나 [SerializeField] 가 붙어야 한다', 'static, const, readonly 필드는 직렬화되지 않는다', '프로퍼티와 Dictionary 는 기본으로 직렬화되지 않는다', '사용자 클래스는 [Serializable] 이 필요하다');
cs(3, 'asc-rigid', '물리 오브젝트를 transform.position 으로 옮기면 어떤 문제가 있고 어떻게 해야 하는가?', '물리 계산을 거치지 않고 순간 이동해 벽을 통과할 수 있다', 'Rigidbody 의 속도, 힘, MovePosition 을 쓴다', '물리 조작은 FixedUpdate 에서 한다');
cs(3, 'asc-batch', 'Static Batching, GPU Instancing, SRP Batcher 는 각각 무엇을 줄이는가?', 'Static Batching 은 움직이지 않는 메시를 합쳐 드로우 콜·상태 변경을 줄인다(메모리 증가)', 'GPU Instancing 은 같은 메시·머티리얼을 한 번의 드로우 콜로 여러 개 그린다', 'SRP Batcher 는 같은 셰이더 변형의 상태 설정(상수 버퍼 업로드) 비용을 줄이며 드로우 콜 수는 그대로다');
cs(3, 'asc-bound', '프레임이 느릴 때 CPU 가 원인인지 GPU 가 원인인지 어떻게 가려내는가?', 'Profiler 로 CPU 프레임 시간과 GPU 프레임 시간을 비교한다', '해상도를 낮춰 빨라지면 GPU(픽셀 처리) 쪽이다', 'Gfx.WaitForPresent 같은 대기 마커는 CPU 가 GPU 나 수직 동기를 기다리는 것이다');
cs(3, 'asc-so', 'ScriptableObject 는 무엇이고 언제 쓰는가? 주의점은?', '게임 오브젝트에 붙지 않는 에셋 형태의 데이터 객체다', '여러 인스턴스가 공유하는 설정·데이터에 써서 중복 메모리를 줄인다', '에디터에서 플레이 중 바꾼 값은 에셋에 남고, 빌드에서는 저장되지 않는다');
cs(3, 'asc-texture', 'Unity 에서 텍스처 메모리를 줄이는 방법은?', '플랫폼에 맞는 압축 포맷(ASTC, BC 등)을 쓴다', '최대 해상도를 줄인다', '필요 없는 밉맵을 끈다', 'Read/Write Enabled 를 끈다');

module.exports = { LEVEL_NAMES, CS_AREAS, SLOT_NAMES, CODE, GRAMMAR, CSQ };
