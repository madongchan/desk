// 손풀기: 한 줄 문법, 아주 쉬운 문제, 예제 따라 치기. 날마다 짧게 치고 판정 점수에는 넣지 않는다
'use strict';

const USINGS = 'using System;\nusing System.Collections.Generic;\nusing System.Linq;\nusing System.Text;';

// 한 줄: given 은 미리 있는 코드, check 는 친 줄 뒤에서 참이어야 하는 식. check 의 $ 는 친 줄에서 새로 선언한 변수 이름
const line = (id, q, given, answer, check) => ({ id, kind: 'line', q, given, answer, check });
const using = ns => ({ id: 'using-' + ns, kind: 'line', q: ns + ' 네임스페이스를 가져오는 지시문 적기', given: '', answer: `using ${ns};`, text: true });

const LINES = [
  using('System'), using('System.Linq'), using('System.Text'), using('System.Collections.Generic'),
  line('list-new', 'int 를 담는 빈 List 만들기', '', 'var list = new List<int>();', '(object)$ is List<int> && $.Count == 0'),
  line('list-add', 'list 끝에 5 추가', 'var list = new List<int> { 1 };', 'list.Add(5);', 'list.SequenceEqual(new[] { 1, 5 })'),
  line('list-removeat', 'list 의 마지막 요소 삭제', 'var list = new List<int> { 1, 2, 3 };', 'list.RemoveAt(list.Count - 1);', 'list.SequenceEqual(new[] { 1, 2 })'),
  line('list-toarray', 'list 를 배열로 만들어 변수에 담기', 'var list = new List<int> { 1, 2 };', 'var arr = list.ToArray();', '(object)$ is int[] && $.SequenceEqual(list)'),
  line('array-new', '길이 n 인 int 배열 만들기', 'int n = 4;', 'var arr = new int[n];', '(object)$ is int[] && $.Length == 4'),
  line('grid-new', 'n 행짜리 int[][] 만들기 (행은 아직 만들지 않는다)', 'int n = 3;', 'var grid = new int[n][];', '(object)$ is int[][] && $.Length == 3'),
  line('dict-new', 'string 키, int 값인 빈 Dictionary 만들기', '', 'var map = new Dictionary<string, int>();', '(object)$ is Dictionary<string, int> && $.Count == 0'),
  line('dict-count', 'words 의 단어별 개수를 map 에 세기 (foreach 한 줄)', 'var words = new[] { "a", "b", "a" }; var map = new Dictionary<string, int>();', 'foreach (var w in words) map[w] = map.GetValueOrDefault(w) + 1;', 'map.Count == 2 && map["a"] == 2 && map["b"] == 1'),
  line('dict-has', 'map 에 키 "a" 가 있는지를 bool 변수에 담기', 'var map = new Dictionary<string, int> { ["a"] = 1 };', 'var has = map.ContainsKey("a");', '(object)$ is bool && (bool)(object)$'),
  line('set-new', 'arr 의 중복을 없앤 HashSet 만들기', 'var arr = new[] { 1, 2, 2 };', 'var set = new HashSet<int>(arr);', '(object)$ is HashSet<int> && $.SetEquals(new[] { 1, 2 })'),
  line('stack-push', 'int 스택을 만들고 1 넣기 (한 줄에 두 문장)', '', 'var stack = new Stack<int>(); stack.Push(1);', '(object)$ is Stack<int> && $.Count == 1 && $.Peek() == 1'),
  line('queue-out', 'queue 에서 맨 앞 값을 꺼내 변수에 담기', 'var queue = new Queue<int>(new[] { 7, 8 });', 'var x = queue.Dequeue();', '$ == 7 && queue.Count == 1'),
  line('pq-push', 'pq 에 값 "a" 를 우선순위 3 으로 넣기', 'var pq = new PriorityQueue<string, int>();', 'pq.Enqueue("a", 3);', 'pq.TryPeek(out var e, out var p) && e == "a" && p == 3'),
  line('sort-asc', 'arr 를 오름차순 정렬', 'var arr = new[] { 2, 3, 1 };', 'Array.Sort(arr);', 'arr.SequenceEqual(new[] { 1, 2, 3 })'),
  line('sort-desc', 'arr 를 내림차순 정렬', 'var arr = new[] { 2, 3, 1 };', 'Array.Sort(arr, (a, b) => b.CompareTo(a));', 'arr.SequenceEqual(new[] { 3, 2, 1 })'),
  line('sort-pair', 'list 를 첫 번째 값 오름차순으로 정렬', 'var list = new List<(int a, int b)> { (2, 0), (1, 1) };', 'list.Sort((x, y) => x.a.CompareTo(y.a));', 'list[0].a == 1 && list[1].a == 2'),
  line('order-by', 'words 를 길이순으로 정렬한 배열 만들기', 'var words = new[] { "ccc", "a", "bb" };', 'var sorted = words.OrderBy(w => w.Length).ToArray();', '(object)$ is string[] && $.SequenceEqual(new[] { "a", "bb", "ccc" })'),
  line('linq-sum', 'arr 의 합을 변수에 담기', 'var arr = new[] { 1, 2, 3 };', 'var sum = arr.Sum();', '$ == 6'),
  line('linq-max', 'arr 의 최댓값을 변수에 담기', 'var arr = new[] { 1, 9, 3 };', 'var max = arr.Max();', '$ == 9'),
  line('linq-where', 'arr 에서 짝수만 골라 배열 만들기', 'var arr = new[] { 1, 2, 3, 4 };', 'var even = arr.Where(x => x % 2 == 0).ToArray();', '(object)$ is int[] && $.SequenceEqual(new[] { 2, 4 })'),
  line('linq-count', 'arr 에서 0 보다 큰 값의 개수를 변수에 담기', 'var arr = new[] { -1, 2, 3 };', 'var count = arr.Count(x => x > 0);', '$ == 2'),
  line('for-sum', 'for 문 한 줄로 0 부터 n-1 까지 sum 에 더하기', 'int n = 5, sum = 0;', 'for (int i = 0; i < n; i++) sum += i;', 'sum == 10'),
  line('str-split', 's 를 공백으로 나누기', 'var s = "a b c";', "var parts = s.Split(' ');", '(object)$ is string[] && $.Length == 3'),
  line('str-join', 'arr 를 쉼표로 이어 문자열 만들기', 'var arr = new[] { 1, 2, 3 };', 'var text = string.Join(",", arr);', '$ == "1,2,3"'),
  line('str-sub', 's 의 앞 두 글자를 잘라 담기', 'var s = "hello";', 'var head = s.Substring(0, 2);', '$ == "he"'),
  line('str-reverse', 's 를 뒤집은 문자열 만들기', 'var s = "abc";', 'var r = new string(s.Reverse().ToArray());', '(object)$ is string && (string)(object)$ == "cba"'),
  line('parse-int', 's 를 int 로 바꾸기', 'var s = "42";', 'var n = int.Parse(s);', '(object)$ is int && (int)(object)$ == 42'),
  line('char-digit', "숫자 문자 c 를 int 값으로 바꾸기", "char c = '7';", "int d = c - '0';", '$ == 7'),
  line('builder', 'StringBuilder 를 만들고 "ab" 붙이기 (한 줄에 두 문장)', '', 'var sb = new StringBuilder(); sb.Append("ab");', '(object)$ is StringBuilder && $.ToString() == "ab"'),
  line('long-mul', 'a 와 b 의 곱을 넘치지 않게 long 에 담기', 'int a = 100000, b = 100000;', 'long x = (long)a * b;', '(object)$ is long && $ == 10000000000L'),
  line('math-abs', 'a 와 b 의 차의 절댓값 담기', 'int a = 3, b = 10;', 'var diff = Math.Abs(a - b);', '$ == 7'),
  line('console', '"hi" 를 한 줄 출력', 'var log = new System.IO.StringWriter(); Console.SetOut(log);', 'Console.WriteLine("hi");', 'log.ToString().Trim() == "hi"'),
  line('readline', '표준 입력에서 한 줄 읽어 담기', 'Console.SetIn(new System.IO.StringReader("abc"));', 'var input = Console.ReadLine();', '$ == "abc"')
];

// 아주 쉬운 문제: 프로그래머스 시작 코드에 1~3줄을 채운다
const quick = (id, title, desc, ret, params, ex, tests, body, extra = '') => ({
  id, kind: 'quick', title, desc, ret, params, ex, tests,
  sol: `using System;\n${extra}\npublic class Solution {\n    public ${ret} solution(${params.map(p => p.join(' ')).join(', ')}) {\n${body.split('\n').map(x => '        ' + x).join('\n')}\n    }\n}\n`
});
const LINQ = 'using System.Linq;\n';
const QUICK = [
  quick('q-sum', '배열의 합', 'numbers 의 합을 돌려준다.', 'int', [['int[]', 'numbers']], [[[[1, 2, 3]], 6]], [[[[-5, 5, 7]], 7]], 'return numbers.Sum();', LINQ),
  quick('q-max', '최댓값', 'numbers 에서 가장 큰 값을 돌려준다.', 'int', [['int[]', 'numbers']], [[[[1, 9, 3]], 9]], [[[[-8, -2]], -2]], 'return numbers.Max();', LINQ),
  quick('q-even', '짝수의 개수', 'numbers 안의 짝수 개수를 돌려준다.', 'int', [['int[]', 'numbers']], [[[[1, 2, 3, 4]], 2]], [[[[1, 3]], 0], [[[0, -2]], 2]], 'return numbers.Count(x => x % 2 == 0);', LINQ),
  quick('q-avg', '평균', 'numbers 의 평균을 돌려준다.', 'double', [['int[]', 'numbers']], [[[[1, 2]], 1.5]], [[[[4, 4, 4]], 4]], 'return numbers.Average();', LINQ),
  quick('q-char', '글자 세기', 's 에 글자 c 가 몇 번 나오는지 돌려준다. c 는 한 글자짜리 문자열이다.', 'int', [['string', 's'], ['string', 'c']], [[['banana', 'a'], 3]], [[['abc', 'z'], 0]], 'return s.Count(x => x == c[0]);', LINQ),
  quick('q-rev', '문자열 뒤집기', 's 를 뒤집어 돌려준다.', 'string', [['string', 's']], [[['abc'], 'cba']], [[['a'], 'a']], 'var chars = s.ToCharArray();\nArray.Reverse(chars);\nreturn new string(chars);'),
  quick('q-double', '두 배 배열', 'numbers 의 각 값을 두 배 한 배열을 돌려준다.', 'int[]', [['int[]', 'numbers']], [[[[1, 2]], [2, 4]]], [[[[0, -3]], [0, -6]]], 'return numbers.Select(x => x * 2).ToArray();', LINQ),
  quick('q-has', '포함 여부', 'numbers 에 target 이 있으면 true 를 돌려준다.', 'bool', [['int[]', 'numbers'], ['int', 'target']], [[[[1, 2, 3], 2], true]], [[[[1, 3], 2], false]], 'return Array.IndexOf(numbers, target) >= 0;'),
  quick('q-upto', '1부터 n까지', '1 부터 n 까지의 합을 돌려준다.', 'int', [['int', 'n']], [[[4], 10]], [[[1], 1], [[100], 5050]], 'return n * (n + 1) / 2;'),
  quick('q-short', '가장 짧은 단어', 'words 에서 가장 짧은 단어를 돌려준다.', 'string', [['string[]', 'words']], [[[['ccc', 'a', 'bb']], 'a']], [[[['zz', 'y']], 'y']], 'return words.OrderBy(w => w.Length).First();', LINQ),
  quick('q-distinct', '서로 다른 값', 'numbers 에 서로 다른 값이 몇 개인지 돌려준다.', 'int', [['int[]', 'numbers']], [[[[1, 2, 2, 3]], 3]], [[[[5, 5]], 1]], 'return numbers.Distinct().Count();', LINQ),
  quick('q-join', '쉼표로 잇기', 'words 를 쉼표로 이어 돌려준다.', 'string', [['string[]', 'words']], [[[['a', 'b']], 'a,b']], [[[['x']], 'x']], 'return string.Join(",", words);')
];

// 예제 따라 치기: 주석 없는 완성 코드
const copy = (id, title, code) => ({ id, kind: 'copy', title, code });
const COPY = [
  copy('c-main', 'Main 뼈대와 합 출력', `using System;

public class Program {
    public static void Main() {
        var parts = Console.ReadLine().Split(' ');
        int a = int.Parse(parts[0]);
        int b = int.Parse(parts[1]);
        Console.WriteLine(a + b);
    }
}`),
  copy('c-count', 'Dictionary 로 개수 세기', `using System;
using System.Collections.Generic;

public class Solution {
    public int solution(string[] words) {
        var map = new Dictionary<string, int>();
        foreach (var w in words) {
            map[w] = map.GetValueOrDefault(w) + 1;
        }
        int best = 0;
        foreach (var pair in map) best = Math.Max(best, pair.Value);
        return best;
    }
}`),
  copy('c-bfs', '격자 BFS', `var queue = new Queue<(int r, int c)>();
queue.Enqueue((0, 0));
dist[0, 0] = 1;
while (queue.Count > 0) {
    var (r, c) = queue.Dequeue();
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
        if (map[nr][nc] == 0 || dist[nr, nc] != 0) continue;
        dist[nr, nc] = dist[r, c] + 1;
        queue.Enqueue((nr, nc));
    }
}`),
  copy('c-dfs', '재귀 DFS', `void Visit(int node) {
    visited[node] = true;
    foreach (var next in graph[node]) {
        if (!visited[next]) Visit(next);
    }
}
int parts = 0;
for (int i = 0; i < n; i++) {
    if (visited[i]) continue;
    parts++;
    Visit(i);
}`),
  copy('c-binary', '이분 탐색', `int left = 0, right = arr.Length - 1;
while (left <= right) {
    int mid = (left + right) / 2;
    if (arr[mid] == target) return mid;
    if (arr[mid] < target) {
        left = mid + 1;
    } else {
        right = mid - 1;
    }
}
return -1;`),
  copy('c-back', '백트래킹으로 순열', `var used = new bool[arr.Length];
var pick = new List<int>();
void Go() {
    if (pick.Count == arr.Length) { result.Add(pick.ToArray()); return; }
    for (int i = 0; i < arr.Length; i++) {
        if (used[i]) continue;
        used[i] = true;
        pick.Add(arr[i]);
        Go();
        pick.RemoveAt(pick.Count - 1);
        used[i] = false;
    }
}
Go();`),
  copy('c-prefix', '누적 합', `var sum = new long[arr.Length + 1];
for (int i = 0; i < arr.Length; i++) {
    sum[i + 1] = sum[i] + arr[i];
}
var answer = new long[queries.Length];
for (int i = 0; i < queries.Length; i++) {
    int from = queries[i][0], to = queries[i][1];
    answer[i] = sum[to + 1] - sum[from];
}
return answer;`),
  copy('c-dp', '계단 오르기 DP', `using System;

public class Solution {
    public int solution(int n) {
        var dp = new int[n + 1];
        dp[0] = 1;
        dp[1] = 1;
        for (int i = 2; i <= n; i++) {
            dp[i] = (dp[i - 1] + dp[i - 2]) % 1000000007;
        }
        return dp[n];
    }
}`),
  copy('c-pq', 'PriorityQueue 로 작은 것부터', `var pq = new PriorityQueue<int, int>();
foreach (var x in arr) pq.Enqueue(x, x);
int count = 0;
while (pq.Count > 1 && pq.Peek() < limit) {
    int a = pq.Dequeue();
    int b = pq.Dequeue();
    int mixed = a + b * 2;
    pq.Enqueue(mixed, mixed);
    count++;
}
return pq.Peek() >= limit ? count : -1;`)
];

// 메서드 본문 조각인 예제를 컴파일해 볼 때 쓰는 매개변수와 반환형 (check.js)
const FRAGMENTS = {
  'c-bfs': ['int[][] map, int[,] dist, int[] dr, int[] dc, int n, int m', 'void'],
  'c-dfs': ['int n, bool[] visited, List<int>[] graph', 'void'],
  'c-binary': ['int[] arr, int target', 'int'],
  'c-back': ['int[] arr, List<int[]> result', 'void'],
  'c-prefix': ['int[] arr, int[][] queries', 'long[]'],
  'c-pq': ['int[] arr, int limit', 'int']
};
const compilable = item => {
  const f = FRAGMENTS[item.id];
  return f ? `${USINGS}\npublic class Solution {\n${f[1]} Run(${f[0]}) {\n${item.code}\n}\n}\n` : item.code;
};

const SETS = { line: { items: LINES, daily: 8, name: '한 줄 문법' }, quick: { items: QUICK, daily: 3, name: '쉬운 문제' }, copy: { items: COPY, daily: 1, name: '따라 치기' } };
const find = id => Object.values(SETS).flatMap(s => s.items).find(x => x.id === id);

// 날짜마다 다르게 섞되 같은 날에는 같은 순서
const mix = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
// 틀렸거나 느렸던 것(weak) 먼저 절반까지, 나머지는 안 친 것, 친 지 오래된 것 순
function pick(set, records, date, n = SETS[set].daily) {
  const rank = x => records[x.id]?.date || '';
  const all = [...SETS[set].items].sort((a, b) => rank(a).localeCompare(rank(b)) || mix(date + a.id) - mix(date + b.id));
  const weak = all.filter(x => records[x.id]?.weak > 0).sort((a, b) => records[b.id].weak - records[a.id].weak).slice(0, Math.ceil(n / 2));
  return [...weak, ...all.filter(x => !weak.includes(x))].slice(0, n).sort((a, b) => mix(date + a.id) - mix(date + b.id));
}
const slow = (item, sec) => sec > (item.kind === 'line' ? 30 : item.kind === 'quick' ? 180 : item.code.length * 0.8);
// 한 번 친 결과를 적는다. 틀리면 weak 가 늘고, 제때 맞히면 준다
function mark(records, item, date, { ok, sec = 0, typos = 0 }) {
  const r = records[item.id] || (records[item.id] = { weak: 0, fails: 0, tries: 0 });
  r.tries++;
  r.date = date;
  r.sec = Math.round(sec);
  if (item.kind === 'copy') r.typos = typos;
  if (!ok) { r.fails++; r.weak = Math.min(3, r.weak + 1); }
  else if (slow(item, sec) || typos > 5) r.weak = Math.max(1, r.weak);
  else r.weak = Math.max(0, r.weak - 1);
}

const plain = text => text.replace(/\s+/g, ' ').replace(/ ?([;.]) ?/g, '$1').trim();
const DECLARED = /^\s*(?:var|[A-Za-z_][\w.]*(?:<[\w<>\[\], ]*>)?(?:\[,?\])*)\s+([A-Za-z_]\w*)\s*[=;]/;
// 친 줄을 컴파일해 볼 프로그램. 변수 이름은 친 대로 따라간다
function program(item, typed) {
  const name = DECLARED.exec(typed)?.[1];
  const check = item.check.includes('$') ? item.check.replace(/\$(?![\w"{])/g, name || '__없는_변수') : item.check;
  return `${USINGS}\n\npublic class Solution {\n    public bool solution() {\n        ${item.given}\n        ${typed}\n        return ${check};\n    }\n}\n`;
}

module.exports = { SETS, find, pick, mark, plain, program, compilable };
