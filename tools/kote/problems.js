// 직접 지어낸 연습 문제. 다른 사이트 문제를 옮겨 오지 않는다.
// 문제는 solution 함수 하나를 채우는 꼴이다. ex: 화면에 보이는 예, tests: 제출할 때만 쓰는 숨은 테스트. [인자 배열, 반환값]
// hints: 핵심 생각 → 쓰는 것 → 푸는 순서. 설명은 「무엇을 받아 무엇을 돌려주는지」 + 예 한 줄. 이야기 꾸밈을 넣지 않는다
// 문제를 고치거나 더하면 node tools/kote/check.js 로 확인한다
'use strict';

const STAGES = ['입출력·반복', '배열·문자열', '정렬·해시', '스택·큐', '완전탐색·DFS/BFS', '그리디·DP'];

// Solution 클래스 소스를 만든다. 처음 틀과 정답이 같은 모양이다
const source = (ret, params, body) => `using System;
using System.Collections.Generic;
using System.Linq;

public class Solution {
    public ${ret} solution(${params.map(p => p.join(' ')).join(', ')}) {
${body.trim().split('\n').map(l => l ? '        ' + l : l).join('\n')}
    }
}
`;
// 「틀 보기」: using, class, 함수 선언만 남긴 빈 코드
const frame = (sol, { kind, ret, params = [] }) => (sol.match(/^using [^\n]+;$/gm) || []).join('\n') + '\n\n' + (kind === 'io'
  ? 'public class Program {\n    public static void Main() {\n\n    }\n}\n'
  : `public class Solution {\n    public ${ret} solution(${params.map(x => x.join(' ')).join(', ')}) {\n\n    }\n}\n`);
const EMPTY = { int: '0', long: '0', bool: 'false', string: '""' };

const P = [];
const add = (stage, id, title, desc, signature, limits, ex, tests, hints, body) => {
  const [, ret, list] = /^(\S+) solution\((.*)\)$/.exec(signature);
  const params = list.split(', ').map(p => p.split(' '));
  const start = `${ret} answer = ${EMPTY[ret] || `new ${ret.slice(0, -2)}[] { }`};\nreturn answer;`;
  P.push({ id, stage, title, desc, ret, params, limits, ex, tests, hints, template: source(ret, params, start), sol: source(ret, params, body) });
};

// ── 1. 입출력·반복 ──
add(1, 'potion', '배열의 합',
  '정수 배열 nums 를 받아 모든 값의 합을 돌려준다.\n\n예: [10, 20, 30] → 60 (10 + 20 + 30)',
  'int solution(int[] nums)',
  ['nums 의 길이는 1 이상 1,000 이하', '값은 1 이상 100 이하'],
  [[[[10, 20, 30]], 60], [[[7]], 7]],
  [[[[1, 2, 3, 4, 5]], 15], [[[100, 100, 100, 100]], 400], [[Array(1000).fill(100)], 100000]],
  ['앞에서부터 하나씩 더한다.',
    'int sum 변수, for 또는 nums.Sum()',
    'sum 을 0 으로 둔다 → 하나씩 더한다 → sum 을 돌려준다'],
  `
return nums.Sum();
`);

add(1, 'heal', '더하되 최댓값에서 멈추기',
  'now 에 add 를 더한 값을 돌려준다. 단, max 보다 커지면 max 를 돌려준다.\n\n예: now 90, add 30, max 100 → 100 (120 은 100 을 넘는다)',
  'int solution(int now, int add, int max)',
  ['now, add, max 는 1 이상 10,000 이하', 'now 는 max 이하'],
  [[[50, 30, 100], 80], [[90, 30, 100], 100]],
  [[[100, 1, 100], 100], [[1, 1, 2], 2], [[70, 30, 100], 100], [[1, 10000, 10000], 10000]],
  ['더한 값과 max 중 작은 쪽이 답이다.',
    'Math.Min',
    'now + add 를 구한다 → max 와 비교해 작은 것을 돌려준다'],
  `
return Math.Min(now + add, max);
`);

add(1, 'armor', '빼되 1 아래로는 안 내려가기',
  'a - b 를 돌려준다. 단, 그 값이 1 보다 작으면 1 을 돌려준다.\n\n예: a 5, b 50 → 1 (-45 는 1 보다 작다)',
  'int solution(int a, int b)',
  ['a, b 는 0 이상 100,000 이하'],
  [[[30, 10], 20], [[5, 50], 1]],
  [[[0, 0], 1], [[10, 10], 1], [[11, 10], 1], [[100000, 0], 100000]],
  ['뺀 값과 1 중 큰 쪽이 답이다.',
    'Math.Max',
    'a - b 를 구한다 → 1 과 비교해 큰 것을 돌려준다'],
  `
return Math.Max(a - b, 1);
`);

add(1, 'parity', '짝수와 홀수',
  '정수 n 이 짝수면 "even", 홀수면 "odd" 를 돌려준다.\n\n예: 7 → "odd" (2 로 나눈 나머지가 1)',
  'string solution(int n)',
  ['n 은 0 이상 1,000,000,000 이하 (0 은 짝수다)'],
  [[[8], "even"], [[7], "odd"]],
  [[[0], "even"], [[1], "odd"], [[1000000000], "even"], [[999999999], "odd"]],
  ['2 로 나눈 나머지가 0 이면 짝수다.',
    '% 와 if',
    'n % 2 를 본다 → 0 이면 "even", 아니면 "odd"'],
  `
return n % 2 == 0 ? "even" : "odd";
`);

add(1, 'rank', '점수 등급',
  'score 가 90 이상이면 "S", 80 이상이면 "A", 70 이상이면 "B", 나머지는 "C" 를 돌려준다.\n\n예: 70 → "B" (80 보다 작고 70 이상)',
  'string solution(int score)',
  ['score 는 0 이상 100 이하'],
  [[[95], "S"], [[70], "B"]],
  [[[90], "S"], [[89], "A"], [[80], "A"], [[79], "B"], [[69], "C"], [[0], "C"], [[100], "S"]],
  ['큰 기준부터 차례로 묻는다.',
    'if 여러 개',
    '90 이상인지 → 80 이상인지 → 70 이상인지 → 나머지'],
  `
if (score >= 90) return "S";
if (score >= 80) return "A";
if (score >= 70) return "B";
return "C";
`);

add(1, 'passcount', '기준 이상인 수의 개수',
  '정수 배열 scores 에서 cut 이상인 값이 몇 개인지 돌려준다.\n\n예: [80, 30, 50], cut 50 → 2 (80 과 50)',
  'int solution(int[] scores, int cut)',
  ['scores 의 길이는 1 이상 100,000 이하', '점수와 cut 은 0 이상 1,000,000 이하'],
  [[[[80, 30, 50], 50], 2], [[[10], 20], 0]],
  [[[[5], 5], 1], [[[1, 2, 3], 0], 3], [[Array(100000).fill(1000000), 1000000], 100000]],
  ['하나씩 보며 조건에 맞으면 센다.',
    'int count, foreach',
    'count 를 0 → 값이 cut 이상이면 1 더하기 → 돌려주기'],
  `
int count = 0;
foreach (var s in scores) if (s >= cut) count++;
return count;
`);

add(1, 'table', '곱셈표 한 줄',
  'n × 1 부터 n × 9 까지를 순서대로 넣은 배열을 돌려준다.\n\n예: 2 → [2, 4, 6, 8, 10, 12, 14, 16, 18]',
  'int[] solution(int n)',
  ['n 은 1 이상 1,000 이하'],
  [[[2], [2, 4, 6, 8, 10, 12, 14, 16, 18]], [[100], [100, 200, 300, 400, 500, 600, 700, 800, 900]]],
  [[[1], [1, 2, 3, 4, 5, 6, 7, 8, 9]], [[1000], [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000]]],
  ['k 번 칸에는 n × (k + 1) 이 들어간다.',
    'new int[9], for',
    '길이 9 배열 → 칸마다 곱 넣기 → 돌려주기'],
  `
var answer = new int[9];
for (int k = 1; k <= 9; k++) answer[k - 1] = n * k;
return answer;
`);

add(1, 'countdown', '거꾸로 세기',
  'n 부터 1 까지를 문자열로 넣고 마지막에 "go" 를 붙인 배열을 돌려준다.\n\n예: 3 → ["3", "2", "1", "go"]',
  'string[] solution(int n)',
  ['n 은 1 이상 1,000 이하'],
  [[[3], ["3", "2", "1", "go"]], [[1], ["1", "go"]]],
  [[[2], ["2", "1", "go"]], [[5], ["5", "4", "3", "2", "1", "go"]], [[10], ["10", "9", "8", "7", "6", "5", "4", "3", "2", "1", "go"]]],
  ['배열 길이는 n + 1 이다.',
    'new string[n + 1], ToString()',
    '큰 수부터 글자로 넣기 → 마지막 칸에 "go"'],
  `
var answer = new string[n + 1];
for (int i = 0; i < n; i++) answer[i] = (n - i).ToString();
answer[n] = "go";
return answer;
`);

add(1, 'evenfloor', '짝수의 합 (큰 수)',
  '1 부터 n 까지 중 짝수만 더한 값을 long 으로 돌려준다.\n\n예: 5 → 6 (2 + 4)',
  'long solution(int n)',
  ['n 은 1 이상 100,000 이하'],
  [[[5], 6], [[1], 0]],
  [[[2], 2], [[10], 30], [[100000], 2500050000]],
  ['합이 int 범위를 넘을 수 있다.',
    'long 변수, for',
    '2 부터 2 씩 늘리며 더하기 → 돌려주기'],
  `
long sum = 0;
for (int i = 2; i <= n; i += 2) sum += i;
return sum;
`);

add(1, 'minmax', '가장 작은 값과 큰 값',
  '정수 배열 nums 에서 [가장 작은 값, 가장 큰 값] 을 돌려준다.\n\n예: [30, 10, 50] → [10, 50]',
  'int[] solution(int[] nums)',
  ['nums 의 길이는 1 이상 100,000 이하', '값은 1 이상 1,000,000 이하'],
  [[[[30, 10, 50]], [10, 50]], [[[7]], [7, 7]]],
  [[[[5, 5, 5]], [5, 5]], [[[1000000, 1]], [1, 1000000]], [[[...Array(99999).fill(2), 1]], [1, 2]]],
  ['최솟값과 최댓값을 각각 찾는다.',
    'nums.Min(), nums.Max()',
    '두 값을 구한다 → 길이 2 배열에 넣어 돌려주기'],
  `
return new[] { nums.Min(), nums.Max() };
`);

add(1, 'average', '평균 (버림)',
  '정수 배열 nums 의 평균을 소수점 아래를 버리고 돌려준다.\n\n예: [10, 20, 25] → 18 (55 / 3 = 18.33…)',
  'int solution(int[] nums)',
  ['nums 의 길이는 1 이상 100,000 이하', '값은 1 이상 1,000,000 이하'],
  [[[[10, 20, 25]], 18], [[[1, 2]], 1]],
  [[[[7]], 7], [[[3, 3, 4]], 3], [[Array(100000).fill(1000000)], 1000000]],
  ['합을 개수로 나눈다.',
    'long 합계, Length',
    '모두 더한다 → 개수로 나눈다'],
  `
long sum = 0;
foreach (var x in nums) sum += x;
return (int)(sum / nums.Length);
`);

add(1, 'timeconv', '초를 시, 분, 초로',
  'seconds 초를 [시, 분, 초] 배열로 돌려준다.\n\n예: 3725 → [1, 2, 5] (1시간 2분 5초)',
  'int[] solution(int seconds)',
  ['seconds 는 0 이상 1,000,000 이하'],
  [[[3725], [1, 2, 5]], [[59], [0, 0, 59]]],
  [[[0], [0, 0, 0]], [[60], [0, 1, 0]], [[3600], [1, 0, 0]], [[3599], [0, 59, 59]], [[1000000], [277, 46, 40]]],
  ['몫과 나머지를 쓴다.',
    '/ 와 %',
    '시 = seconds / 3600 → 분 = 나머지 / 60 → 초 = seconds % 60'],
  `
return new[] { seconds / 3600, seconds % 3600 / 60, seconds % 60 };
`);

add(1, 'streak', '1 이 가장 길게 이어진 길이',
  '0 과 1 로 된 배열 days 에서 1 이 연달아 나온 가장 긴 길이를 돌려준다.\n\n예: [1, 1, 0, 1, 1, 1] → 3',
  'int solution(int[] days)',
  ['days 의 길이는 1 이상 100,000 이하', '값은 0 또는 1'],
  [[[[1, 1, 0, 1, 1, 1]], 3], [[[0, 0]], 0]],
  [[[[1]], 1], [[[0]], 0], [[[1, 1, 1, 0, 1]], 3], [[Array(100000).fill(1)], 100000]],
  ['지금 이어진 길이와 최고 길이를 따로 둔다.',
    'int 두 개, foreach',
    '1 이면 지금 길이 + 1, 0 이면 0 → 최고 길이 갱신'],
  `
int now = 0, best = 0;
foreach (var d in days) { now = d == 1 ? now + 1 : 0; best = Math.Max(best, now); }
return best;
`);

add(1, 'shop', '앞에서부터 몇 개까지 살 수 있나',
  '돈 gold 로 prices 를 앞에서부터 차례로 산다. 살 수 없는 값을 만나면 멈춘다. 산 개수를 돌려준다.\n\n예: gold 100, [30, 40, 50] → 2 (30, 40 을 사면 30 이 남는다)',
  'int solution(int gold, int[] prices)',
  ['gold 는 0 이상 1,000,000,000 이하', 'prices 의 길이는 1 이상 100,000 이하', '값은 1 이상 1,000,000 이하'],
  [[[100, [30, 40, 50]], 2], [[5, [10, 1]], 0]],
  [[[0, [1]], 0], [[10, [5, 5]], 2], [[10, [3, 8, 1]], 1], [[1000000000, Array(100000).fill(1)], 100000]],
  ['살 때마다 돈에서 뺀다.',
    'foreach, break',
    '값이 남은 돈보다 크면 멈추기 → 아니면 빼고 세기'],
  `
int count = 0;
foreach (var p in prices)
{
    if (p > gold) break;
    gold -= p;
    count++;
}
return count;
`);

add(1, 'clap', '3 과 5 의 배수 바꿔 말하기',
  '1 부터 n 까지를 배열에 넣는다. 3 의 배수는 "fire", 5 의 배수는 "ice", 둘 다면 "fireice", 나머지는 숫자 글자다.\n\n예: 5 → ["1", "2", "fire", "4", "ice"]',
  'string[] solution(int n)',
  ['n 은 1 이상 1,000 이하'],
  [[[5], ["1", "2", "fire", "4", "ice"]], [[1], ["1"]]],
  [[[3], ["1", "2", "fire"]], [[15], ["1", "2", "fire", "4", "ice", "fire", "7", "8", "fire", "ice", "11", "fire", "13", "14", "fireice"]]],
  ['둘 다인 경우를 먼저 묻는다.',
    '%, if',
    '15 의 배수 → 3 의 배수 → 5 의 배수 → 숫자'],
  `
var answer = new string[n];
for (int i = 1; i <= n; i++)
    answer[i - 1] = i % 15 == 0 ? "fireice" : i % 3 == 0 ? "fire" : i % 5 == 0 ? "ice" : i.ToString();
return answer;
`);

add(1, 'split', '약수의 개수',
  'n 을 나머지 없이 나누는 수(약수)가 몇 개인지 돌려준다.\n\n예: 6 → 4 (1, 2, 3, 6)',
  'int solution(int n)',
  ['n 은 1 이상 100,000 이하'],
  [[[6], 4], [[7], 2]],
  [[[1], 1], [[16], 5], [[36], 9], [[100000], 36]],
  ['1 부터 n 까지 나눠 본다.',
    '%, for',
    '나머지가 0 이면 센다'],
  `
int count = 0;
for (int i = 1; i <= n; i++) if (n % i == 0) count++;
return count;
`);

add(1, 'digits', '자릿수의 합',
  '정수 n 의 각 자리 숫자를 더해 돌려준다.\n\n예: 1234 → 10 (1 + 2 + 3 + 4)',
  'int solution(int n)',
  ['n 은 0 이상 2,000,000,000 이하'],
  [[[1234], 10], [[900], 9]],
  [[[0], 0], [[7], 7], [[1999999999], 82], [[2000000000], 2]],
  ['10 으로 나눈 나머지가 마지막 자리다.',
    'while, % 10, / 10',
    '마지막 자리 더하기 → 10 으로 나누기 → 0 이 될 때까지'],
  `
int sum = 0;
while (n > 0) { sum += n % 10; n /= 10; }
return sum;
`);

add(1, 'triangle', '별 계단',
  '길이 n 배열을 돌려준다. 첫 칸은 별 1개, 다음 칸은 2개, 마지막 칸은 n개다.\n\n예: 3 → ["*", "**", "***"]',
  'string[] solution(int n)',
  ['n 은 1 이상 100 이하'],
  [[[3], ["*", "**", "***"]], [[1], ["*"]]],
  [[[2], ["*", "**"]], [[5], ["*", "**", "***", "****", "*****"]]],
  ['i 번 칸에는 별이 i + 1 개다.',
    'new string(\'*\', 개수)',
    '길이 n 배열 → 칸마다 별 넣기'],
  `
return Enumerable.Range(1, n).Select(i => new string('*', i)).ToArray();
`);

add(1, 'levelup', '필요한 값을 차례로 빼기',
  '1 레벨에서 시작한다. k 레벨에서 다음 레벨로 가려면 10 × k 가 든다. exp 를 다 쓰며 도달한 레벨을 돌려준다.\n\n예: 35 → 3 (10 과 20 을 쓰고 5 가 남는다)',
  'int solution(int exp)',
  ['exp 는 0 이상 1,000,000,000 이하'],
  [[[35], 3], [[0], 1]],
  [[[10], 2], [[9], 1], [[60], 4], [[1000000000], 14142]],
  ['남은 값이 필요한 값 이상인 동안 올린다.',
    'while',
    'level 을 1 → exp >= 10 × level 인 동안 빼고 올리기'],
  `
int level = 1;
while (exp >= 10 * level) { exp -= 10 * level; level++; }
return level;
`);


// ── 2. 배열·문자열 ──
add(2, 'mvp', '최댓값과 그 위치',
  'scores 에서 [가장 큰 값, 그 값이 처음 나온 순번] 을 돌려준다. 순번은 1 부터 센다.\n\n예: [3, 9, 2, 9] → [9, 2]',
  'int[] solution(int[] scores)',
  ['scores 의 길이는 1 이상 100,000 이하', '점수는 0 이상 1,000,000 이하'],
  [[[[3, 9, 2, 9]], [9, 2]], [[[0]], [0, 1]]],
  [[[[5, 4, 3]], [5, 1]], [[[1, 2, 3]], [3, 3]], [[[...Array(99999).fill(7), 8]], [8, 100000]]],
  ['더 클 때만 위치를 바꾼다.',
    'for, int best',
    '첫 칸을 최고로 → 더 큰 값이 나오면 위치 저장 → 순번은 위치 + 1'],
  `
int best = 0;
for (int i = 1; i < scores.Length; i++) if (scores[i] > scores[best]) best = i;
return new[] { scores[best], best + 1 };
`);

add(2, 'reverse', '글자 뒤집기',
  '문자열 text 를 뒤에서부터 읽은 문자열을 돌려준다.\n\n예: "abc" → "cba"',
  'string solution(string text)',
  ['text 는 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["abc"], "cba"], [["desk"], "ksed"]],
  [[["a"], "a"], [["ab"], "ba"], [["level"], "level"], [["a".repeat(99999) + "b"], "b" + "a".repeat(99999)]],
  ['글자 배열로 바꿔 뒤집는다.',
    'ToCharArray, Array.Reverse, new string',
    '바꾸기 → 뒤집기 → 다시 문자열로'],
  `
var c = text.ToCharArray();
Array.Reverse(c);
return new string(c);
`);

add(2, 'vowel', '모음 세기',
  '소문자 문자열 text 에 모음(a, e, i, o, u)이 몇 개인지 돌려준다.\n\n예: "apple" → 2 (a, e)',
  'int solution(string text)',
  ['text 는 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["apple"], 2], [["sky"], 0]],
  [[["aeiou"], 5], [["z"], 0], [["a".repeat(100000)], 100000]],
  ['글자마다 모음인지 본다.',
    'foreach, "aeiou".Contains(c)',
    '모음이면 센다'],
  `
return text.Count(c => "aeiou".Contains(c));
`);

add(2, 'nickname', '빈칸 없애고 소문자로',
  '문자열 name 에서 빈칸을 모두 없애고 소문자로 바꿔 돌려준다.\n\n예: "Dark Knight" → "darkknight"',
  'string solution(string name)',
  ['name 은 길이 1 이상 1,000 이하', '영어 대소문자, 숫자, 빈칸으로 되어 있고 빈칸이 아닌 글자가 하나 이상 있다'],
  [[["Dark Knight"], "darkknight"], [["A b C"], "abc"]],
  [[["abc"], "abc"], [["  X  "], "x"], [["Lv 99 MAX"], "lv99max"]],
  ['바꾸기 두 번이다.',
    'Replace, ToLower',
    '빈칸을 ""로 바꾼다 → 소문자로'],
  `
return name.Replace(" ", "").ToLower();
`);

add(2, 'mirror', '앞뒤가 같은 글자인가',
  '문자열 text 가 거꾸로 읽어도 같으면 true 를 돌려준다.\n\n예: "level" → true',
  'bool solution(string text)',
  ['text 는 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["level"], true], [["desk"], false]],
  [[["a"], true], [["ab"], false], [["abba"], true], [["abca"], false]],
  ['앞 글자와 뒤 글자를 짝지어 비교한다.',
    'for, text[^(i + 1)]',
    '다른 짝이 하나라도 있으면 false → 끝까지 같으면 true'],
  `
for (int l = 0, r = text.Length - 1; l < r; l++, r--) if (text[l] != text[r]) return false;
return true;
`);

add(2, 'move', '좌표 옮기기',
  '(0, 0) 에서 시작한다. moves 의 U 는 y + 1, D 는 y - 1, R 은 x + 1, L 은 x - 1 이다. 마지막 [x, y] 를 돌려준다.\n\n예: "UURL" → [0, 2]',
  'int[] solution(string moves)',
  ['moves 는 길이 1 이상 100,000 이하이고 U, D, L, R 로만 되어 있다'],
  [[["UURL"], [0, 2]], [["LLD"], [-2, -1]]],
  [[["U"], [0, 1]], [["RD"], [1, -1]], [["UDLR"], [0, 0]], [["R".repeat(100000)], [100000, 0]]],
  ['x 와 y 를 따로 바꾼다.',
    'foreach, if',
    '글자마다 x 나 y 바꾸기 → 배열로 돌려주기'],
  `
int x = 0, y = 0;
foreach (var m in moves)
{
    if (m == 'U') y++;
    else if (m == 'D') y--;
    else if (m == 'R') x++;
    else x--;
}
return new[] { x, y };
`);

add(2, 'compact', '0 을 뒤로 보내기',
  '배열 nums 에서 0 이 아닌 값을 순서대로 앞에 두고, 남은 칸은 0 인 배열을 돌려준다.\n\n예: [0, 3, 0, 5] → [3, 5, 0, 0]',
  'int[] solution(int[] nums)',
  ['nums 의 길이는 1 이상 100,000 이하', '값은 0 이상 1,000 이하'],
  [[[[0, 3, 0, 5]], [3, 5, 0, 0]], [[[1, 2]], [1, 2]]],
  [[[[0]], [0]], [[[0, 0, 7]], [7, 0, 0]], [[[2, 0, 1, 0, 2]], [2, 1, 2, 0, 0]]],
  ['새 배열은 처음에 모두 0 이다.',
    'new int[], 채운 칸 수 변수',
    '0 이 아니면 다음 빈 칸에 넣기'],
  `
var answer = new int[nums.Length];
int at = 0;
foreach (var x in nums) if (x != 0) answer[at++] = x;
return answer;
`);

add(2, 'mask', '뒤 4글자만 남기기',
  '문자열 id 의 뒤 4글자는 두고 앞 글자는 모두 \'*\' 로 바꿔 돌려준다. 4글자 이하면 그대로다.\n\n예: "player01" → "****er01"',
  'string solution(string id)',
  ['id 는 길이 1 이상 100,000 이하의 소문자와 숫자 문자열'],
  [[["player01"], "****er01"], [["abc"], "abc"]],
  [[["abcd"], "abcd"], [["abcde"], "*bcde"], [["a"], "a"], [["1234567890"], "******7890"]],
  ['별의 개수는 길이 - 4 다.',
    'new string(\'*\', 개수), Substring',
    '4글자 이하면 그대로 → 별 + 뒤 4글자'],
  `
if (id.Length <= 4) return id;
return new string('*', id.Length - 4) + id.Substring(id.Length - 4);
`);

add(2, 'longword', '가장 긴 낱말',
  '빈칸으로 나뉜 문자열 text 에서 가장 긴 낱말을 돌려준다. 길이가 같으면 앞의 것이다.\n\n예: "i love game" → "love"',
  'string solution(string text)',
  ['text 는 길이 1 이상 100,000 이하', '앞뒤에 빈칸은 없다'],
  [[["i love game"], "love"], [["gg"], "gg"]],
  [[["a b c"], "a"], [["aa bbb cc"], "bbb"], [["one two three"], "three"]],
  ['더 길 때만 바꾼다.',
    'Split(\' \'), foreach',
    '첫 낱말을 최고로 → 더 길면 바꾸기'],
  `
var best = "";
foreach (var w in text.Split(' ')) if (w.Length > best.Length) best = w;
return best;
`);

add(2, 'second', '두 번째로 큰 값',
  'scores 에서 두 번째로 큰 값을 돌려준다. 같은 값은 하나로 친다. 없으면 -1.\n\n예: [10, 30, 30, 20] → 20',
  'int solution(int[] scores)',
  ['scores 의 길이는 1 이상 100,000 이하', '점수는 0 이상 1,000,000 이하'],
  [[[[10, 30, 30, 20]], 20], [[[5, 5]], -1]],
  [[[[1]], -1], [[[0, 1]], 0], [[[3, 2, 1]], 2], [[[...Array(99999).fill(9), 8]], 8]],
  ['겹친 값을 없애고 큰 순서로 놓는다.',
    'Distinct, OrderByDescending',
    '겹침 제거 → 정렬 → 2개 미만이면 -1, 아니면 1번 칸'],
  `
int first = -1, second = -1;
foreach (var s in scores)
{
    if (s > first) { second = first; first = s; }
    else if (s < first && s > second) second = s;
}
return second;
`);

add(2, 'board', '판 밖으로 못 나가는 이동',
  'n × n 판의 [0, 0] 에서 시작한다. U, D 는 행을 -1, +1 하고 L, R 은 열을 -1, +1 한다. 판 밖으로 나가는 글자는 무시하고 마지막 [행, 열] 을 돌려준다.\n\n예: n 3, "RRRD" → [1, 2] (세 번째 R 은 무시)',
  'int[] solution(int n, string moves)',
  ['n 은 1 이상 1,000 이하', 'moves 는 길이 1 이상 100,000 이하이고 U, D, L, R 로만 되어 있다'],
  [[[3, "RRRD"], [1, 2]], [[2, "UL"], [0, 0]]],
  [[[1, "UDLR"], [0, 0]], [[5, "DDDDDDD"], [4, 0]], [[3, "DRUL"], [0, 0]], [[1000, "R".repeat(2000)], [0, 999]]],
  ['옮길 곳이 판 안일 때만 옮긴다.',
    '새 행, 새 열 변수, if',
    '다음 위치 계산 → 0 이상 n 미만이면 반영'],
  `
int r = 0, c = 0;
foreach (var m in moves)
{
    int nr = r, nc = c;
    if (m == 'U') nr--; else if (m == 'D') nr++; else if (m == 'L') nc--; else nc++;
    if (nr >= 0 && nr < n && nc >= 0 && nc < n) { r = nr; c = nc; }
}
return new[] { r, c };
`);

add(2, 'caesar', '알파벳 k칸 밀기',
  '소문자 문자열 code 의 글자를 모두 k칸 뒤 글자로 바꿔 돌려준다. z 다음은 a 다.\n\n예: "xyz", k 3 → "abc"',
  'string solution(string code, int k)',
  ['code 는 길이 1 이상 100,000 이하의 소문자 문자열', 'k 는 0 이상 1,000,000 이하'],
  [[["abc", 1], "bcd"], [["xyz", 3], "abc"]],
  [[["a", 0], "a"], [["z", 1], "a"], [["a", 26], "a"], [["hello", 27], "ifmmp"]],
  ['0~25 번호로 바꿔 더하고 26 으로 나눈 나머지를 쓴다.',
    'c - \'a\', % 26, (char)',
    '글자마다 번호 → 더하기 → 다시 글자'],
  `
return new string(code.Select(c => (char)('a' + (c - 'a' + k) % 26)).ToArray());
`);

add(2, 'rle', '같은 글자 묶어 쓰기',
  '문자열 text 에서 이어진 같은 글자를 "글자 + 개수" 로 바꿔 돌려준다.\n\n예: "aaab" → "a3b1"',
  'string solution(string text)',
  ['text 는 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["aaab"], "a3b1"], [["abc"], "a1b1c1"]],
  [[["z"], "z1"], [["aaaaaaaaaaaa"], "a12"], [["aabbaa"], "a2b2a2"]],
  ['다음 글자가 다르면 한 묶음이 끝난다.',
    'StringBuilder, 개수 변수',
    '같으면 세기 → 다르면 글자와 개수 붙이기'],
  `
var sb = new System.Text.StringBuilder();
for (int i = 0, j = 0; i < text.Length; i = j)
{
    while (j < text.Length && text[j] == text[i]) j++;
    sb.Append(text[i]).Append(j - i);
}
return sb.ToString();
`);

add(2, 'rotate', '배열 오른쪽으로 돌리기',
  '배열 nums 를 오른쪽으로 k칸 돌린 배열을 돌려준다. 끝을 넘은 값은 앞으로 온다.\n\n예: [1, 2, 3, 4, 5], k 2 → [4, 5, 1, 2, 3]',
  'int[] solution(int[] nums, int k)',
  ['nums 의 길이는 1 이상 100,000 이하', 'k 는 0 이상 1,000,000,000 이하'],
  [[[[1, 2, 3, 4, 5], 2], [4, 5, 1, 2, 3]], [[[7, 8, 9], 0], [7, 8, 9]]],
  [[[[1, 2, 3], 3], [1, 2, 3]], [[[1, 2, 3, 4], 5], [4, 1, 2, 3]], [[[5], 1000000000], [5]]],
  ['i 번 값은 (i + k) % 길이 칸으로 간다.',
    'new int[], %',
    'k 를 길이로 나눈 나머지로 → 새 인덱스에 옮겨 넣기'],
  `
int n = nums.Length;
var answer = new int[n];
for (int i = 0; i < n; i++) answer[(i + k % n) % n] = nums[i];
return answer;
`);

add(2, 'tictactoe', '3 × 3 에서 한 줄 찾기',
  '\'O\', \'X\', \'.\' 로 된 3 × 3 board 에서 가로, 세로, 대각선 한 줄을 채운 글자를 돌려준다. 없으면 "none".\n\n예: ["OOO", "XX.", "..."] → "O"',
  'string solution(string[] board)',
  ['board 는 길이 3인 문자열 3개', '이긴 쪽은 많아야 하나다'],
  [[[["OOO", "XX.", "..."]], "O"], [[["OXO", "XOX", "XOX"]], "none"]],
  [[[["...", "...", "..."]], "none"], [[["XO.", "XO.", "X.."]], "X"], [[["O.X", "XO.", "..O"]], "O"], [[["OOX", "OX.", "X.."]], "X"]],
  ['줄은 모두 8개다.',
    '줄마다 문자열 만들기',
    '8줄을 만든다 → "OOO" 면 "O", "XXX" 면 "X" → 없으면 "none"'],
  `
var lines = new List<string>(board);
for (int i = 0; i < 3; i++) lines.Add($"{board[0][i]}{board[1][i]}{board[2][i]}");
lines.Add($"{board[0][0]}{board[1][1]}{board[2][2]}");
lines.Add($"{board[0][2]}{board[1][1]}{board[2][0]}");
return lines.Contains("OOO") ? "O" : lines.Contains("XXX") ? "X" : "none";
`);

add(2, 'turnmap', '글자 표 90도 돌리기',
  '문자열 배열 map 을 시계 방향으로 90도 돌려 돌려준다.\n\n예: ["ab", "cd"] → ["ca", "db"]',
  'string[] solution(string[] map)',
  ['map 의 세로, 가로는 각각 1 이상 100 이하', '원소는 같은 길이의 소문자 문자열'],
  [[[["ab", "cd"]], ["ca", "db"]], [[["xyz"]], ["x", "y", "z"]]],
  [[[["a"]], ["a"]], [[["a", "b", "c"]], ["cba"]], [[["abc", "def"]], ["da", "eb", "fc"]]],
  ['새 첫 줄은 원래 첫 열을 아래에서 위로 읽은 것이다.',
    '이중 for, char 배열',
    '새 줄 수 = 원래 열 수 → 아래 행부터 글자 붙이기'],
  `
int h = map.Length, w = map[0].Length;
var answer = new string[w];
for (int x = 0; x < w; x++)
{
    var line = new char[h];
    for (int y = 0; y < h; y++) line[y] = map[h - 1 - y][x];
    answer[x] = new string(line);
}
return answer;
`);

add(2, 'mines', '둘레의 * 개수 적기',
  '\'*\' 와 \'.\' 로 된 map 에서 \'.\' 칸을 둘레 8칸의 \'*\' 개수로 바꿔 돌려준다. \'*\' 칸은 그대로다.\n\n예: ["*.."] → ["*10"]',
  'string[] solution(string[] map)',
  ['map 의 세로, 가로는 각각 1 이상 100 이하', '원소는 같은 길이의 문자열'],
  [[[["*.."]], ["*10"]], [[["*.", ".*"]], ["*2", "2*"]]],
  [[[["."]], ["0"]], [[["*"]], ["*"]], [[["...", ".*.", "..."]], ["111", "1*1", "111"]], [[["***", "*.*", "***"]], ["***", "*8*", "***"]]],
  ['칸마다 둘레 8칸을 센다.',
    '이중 for, 판 안인지 검사',
    '\'*\' 면 그대로 → 아니면 둘레를 세어 숫자 글자로'],
  `
int h = map.Length, w = map[0].Length;
var answer = new string[h];
for (int y = 0; y < h; y++)
{
    var line = map[y].ToCharArray();
    for (int x = 0; x < w; x++)
    {
        if (map[y][x] == '*') continue;
        int count = 0;
        for (int dy = -1; dy <= 1; dy++)
            for (int dx = -1; dx <= 1; dx++)
            {
                int ny = y + dy, nx = x + dx;
                if (ny >= 0 && ny < h && nx >= 0 && nx < w && map[ny][nx] == '*') count++;
            }
        line[x] = (char)('0' + count);
    }
    answer[y] = new string(line);
}
return answer;
`);

add(2, 'window', '연달아 k개의 최대 합',
  '배열 gold 에서 붙어 있는 k개의 합 중 가장 큰 값을 long 으로 돌려준다.\n\n예: [1, 2, 4, 5], k 2 → 9 (4 + 5)',
  'long solution(int[] gold, int k)',
  ['gold 의 길이는 1 이상 100,000 이하', '값은 0 이상 1,000,000 이하', 'k 는 1 이상 gold 의 길이 이하'],
  [[[[1, 2, 4, 5], 2], 9], [[[5, 1, 5], 3], 11]],
  [[[[7], 1], 7], [[[9, 1, 1, 9], 1], 9], [[[3, 8, 2, 1, 9], 2], 11], [[Array(100000).fill(1000000), 50000], 50000000000]],
  ['한 칸 옮길 때 새 값은 더하고 빠진 값은 뺀다.',
    'long 합',
    '처음 k개 합 → 한 칸씩 옮기며 최댓값 갱신'],
  `
long sum = 0;
for (int i = 0; i < k; i++) sum += gold[i];
long best = sum;
for (int i = k; i < gold.Length; i++) { sum += gold[i] - gold[i - k]; best = Math.Max(best, sum); }
return best;
`);

add(2, 'rangesum', '구간 합 여러 번',
  'damage 와 queries 를 받는다. [L, R] 마다 L번째부터 R번째까지의 합을 배열로 돌려준다. 순번은 1 부터다.\n\n예: [1, 2, 3, 4, 5], [[1, 3], [2, 5]] → [6, 14]',
  'long[] solution(int[] damage, int[][] queries)',
  ['damage, queries 의 길이는 각각 1 이상 100,000 이하', '값은 0 이상 10,000 이하', '1 ≤ L ≤ R ≤ damage 의 길이'],
  [[[[1, 2, 3, 4, 5], [[1, 3], [2, 5]]], [6, 14]], [[[9], [[1, 1]]], [9]]],
  [[[[5, 0, 5], [[1, 1], [2, 2], [3, 3]]], [5, 0, 5]], [[[10000, 10000, 10000, 10000], [[1, 4]]], [40000]], [[Array(100000).fill(10000), Array(20000).fill([1, 100000])], Array(20000).fill(1000000000)]],
  ['앞에서부터의 합을 미리 적어 둔다.',
    'long 누적 합 배열',
    '누적 합 만들기 → sum[R] - sum[L - 1]'],
  `
var sum = new long[damage.Length + 1];
for (int i = 0; i < damage.Length; i++) sum[i + 1] = sum[i] + damage[i];
return queries.Select(x => sum[x[1]] - sum[x[0] - 1]).ToArray();
`);


// ── 3. 정렬·해시 ──
add(3, 'scoreset', '겹침 없애고 큰 순서로',
  'scores 에서 겹친 값을 하나만 남기고 큰 것부터 배열로 돌려준다.\n\n예: [30, 10, 30, 20] → [30, 20, 10]',
  'int[] solution(int[] scores)',
  ['scores 의 길이는 1 이상 100,000 이하', '점수는 0 이상 1,000,000 이하'],
  [[[[30, 10, 30, 20]], [30, 20, 10]], [[[5, 5, 5]], [5]]],
  [[[[1]], [1]], [[[1, 2, 3]], [3, 2, 1]], [[Array(100000).fill(0)], [0]]],
  ['겹침 제거 다음 정렬이다.',
    'Distinct, OrderByDescending, ToArray',
    '겹침 제거 → 큰 순서 → 배열로'],
  `
return scores.Distinct().OrderByDescending(x => x).ToArray();
`);

add(3, 'kth', 'k번째로 큰 값',
  'scores 를 큰 순서로 놓았을 때 k번째 값을 돌려준다. 같은 값도 따로 센다.\n\n예: [50, 90, 70], k 2 → 70',
  'int solution(int[] scores, int k)',
  ['scores 의 길이는 1 이상 100,000 이하', '점수는 0 이상 1,000,000 이하', 'k 는 1 이상 scores 의 길이 이하'],
  [[[[50, 90, 70], 2], 70], [[[80, 80, 60], 2], 80]],
  [[[[5], 1], 5], [[[1, 2, 3], 3], 1], [[[1, 2, 3], 1], 3], [[[...Array(99999).fill(10), 1], 100000], 1]],
  ['정렬하면 위치만 보면 된다.',
    'Array.Sort, Array.Reverse',
    '정렬 → 뒤집기 → k - 1 번 칸'],
  `
Array.Sort(scores);
Array.Reverse(scores);
return scores[k - 1];
`);

add(3, 'ping', '가운데 값',
  '길이가 홀수인 배열 nums 를 작은 순서로 놓았을 때 가운데 값을 돌려준다.\n\n예: [30, 10, 20] → 20',
  'int solution(int[] nums)',
  ['nums 의 길이는 1 이상 99,999 이하의 홀수', '값은 1 이상 10,000 이하'],
  [[[[30, 10, 20]], 20], [[[55]], 55]],
  [[[[5, 5, 5]], 5], [[[1, 100, 2, 99, 3]], 3], [[[...Array(50000).fill(2), ...Array(49999).fill(1)]], 2]],
  ['가운데 번호는 길이 / 2 다.',
    'Array.Sort',
    '정렬 → Length / 2 번 칸'],
  `
Array.Sort(nums);
return nums[nums.Length / 2];
`);

add(3, 'ranking', '점수순 이름 정렬',
  'names[i] 의 점수는 scores[i] 다. 점수가 높은 순서, 같으면 이름 사전순으로 이름을 돌려준다.\n\n예: ["bob", "ann", "cat"], [10, 20, 10] → ["ann", "bob", "cat"]',
  'string[] solution(string[] names, int[] scores)',
  ['names, scores 의 길이는 같고 1 이상 100,000 이하', '닉네임은 소문자이고 서로 다르다'],
  [[[["bob", "ann", "cat"], [10, 20, 10]], ["ann", "bob", "cat"]], [[["zed"], [0]], ["zed"]]],
  [[[["d", "c", "b", "a"], [1, 1, 1, 1]], ["a", "b", "c", "d"]], [[["x", "y", "z"], [1, 3, 2]], ["y", "z", "x"]]],
  ['이름과 점수를 짝지어 정렬한다.',
    'OrderByDescending, ThenBy',
    '번호마다 (이름, 점수) → 점수 내림차순 → 이름순 → 이름만'],
  `
return names.Select((name, i) => (name, score: scores[i]))
    .OrderByDescending(x => x.score).ThenBy(x => x.name, StringComparer.Ordinal)
    .Select(x => x.name).ToArray();
`);

add(3, 'first', '한 번만 나온 첫 글자',
  '문자열 text 에서 한 번만 나온 글자 중 가장 앞의 것을 돌려준다. 없으면 "none".\n\n예: "aabcb" → "c"',
  'string solution(string text)',
  ['text 는 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["aabcb"], "c"], [["xx"], "none"]],
  [[["a"], "a"], [["abc"], "a"], [["abab"], "none"], [["a".repeat(99999) + "z"], "z"]],
  ['먼저 글자마다 개수를 센다.',
    'Dictionary<char, int>',
    '개수 세기 → 앞에서부터 개수 1 인 글자 찾기'],
  `
var count = new Dictionary<char, int>();
foreach (var c in text) count[c] = count.GetValueOrDefault(c) + 1;
foreach (var c in text) if (count[c] == 1) return c.ToString();
return "none";
`);

add(3, 'votes', '가장 많이 나온 낱말',
  '문자열 배열 votes 에서 가장 많이 나온 낱말을 "낱말 개수" 로 돌려준다. 같으면 사전순으로 앞의 것이다.\n\n예: ["red", "blue", "red", "gold"] → "red 2"',
  'string solution(string[] votes)',
  ['votes 의 길이는 1 이상 100,000 이하', '이름은 소문자 문자열'],
  [[[["red", "blue", "red", "gold"]], "red 2"], [[["b", "a"]], "a 1"]],
  [[[["x"]], "x 1"], [[["b", "b", "a", "a", "c"]], "a 2"], [[["z", "z", "z"]], "z 3"]],
  ['낱말마다 개수를 센다.',
    'GroupBy 또는 Dictionary',
    '개수 세기 → 개수 많은 순, 이름순 → 첫 번째'],
  `
var c = new Dictionary<string, int>();
foreach (var s in votes) c[s] = c.GetValueOrDefault(s) + 1;
var best = c.OrderByDescending(x => x.Value).ThenBy(x => x.Key, StringComparer.Ordinal).First();
return $"{best.Key} {best.Value}";
`);

add(3, 'stack', '낱말별 개수 목록',
  '문자열 배열 items 의 낱말마다 "낱말 개수" 를 만들어 사전순으로 돌려준다.\n\n예: ["potion", "bow", "potion"] → ["bow 1", "potion 2"]',
  'string[] solution(string[] items)',
  ['items 의 길이는 1 이상 100,000 이하', '이름은 소문자 문자열'],
  [[[["potion", "bow", "potion"]], ["bow 1", "potion 2"]], [[["gem"]], ["gem 1"]]],
  [[[["a", "a", "a"]], ["a 3"]], [[["c", "b", "a"]], ["a 1", "b 1", "c 1"]], [[["b", "a", "b", "a"]], ["a 2", "b 2"]]],
  ['같은 낱말끼리 센다.',
    'GroupBy, OrderBy',
    '묶기 → 사전순 → 글자로 만들기'],
  `
var bag = new SortedDictionary<string, int>(StringComparer.Ordinal);
foreach (var s in items) bag[s] = bag.GetValueOrDefault(s) + 1;
return bag.Select(x => $"{x.Key} {x.Value}").ToArray();
`);

add(3, 'dup', '처음으로 겹친 값',
  '배열 log 를 앞에서부터 볼 때 처음으로 다시 나온 값을 돌려준다. 없으면 -1.\n\n예: [3, 5, 5, 3] → 5',
  'int solution(int[] log)',
  ['log 의 길이는 1 이상 100,000 이하', '번호는 1 이상 1,000,000,000 이하'],
  [[[[3, 5, 5, 3]], 5], [[[1, 2, 3]], -1]],
  [[[[7]], -1], [[[1, 2, 1, 2]], 1], [[[9, 9]], 9], [[[...Array.from({ length: 99999 }, (_, i) => i + 1), 1]], 1]],
  ['본 값을 적어 둔다.',
    'HashSet',
    'Add 가 false 면 그 값 → 끝까지 가면 -1'],
  `
var seen = new HashSet<int>();
foreach (var x in log) if (!seen.Add(x)) return x;
return -1;
`);

add(3, 'pair', '두 수의 합 찾기',
  '배열 nums 에서 서로 다른 두 칸의 합이 target 인 짝이 있으면 true 를 돌려준다.\n\n예: [2, 7, 11, 15], target 9 → true (2 + 7)',
  'bool solution(int[] nums, int target)',
  ['nums 의 길이는 2 이상 100,000 이하', '크기는 1 이상 1,000,000,000 이하', 'target 은 1 이상 2,000,000,000 이하'],
  [[[[2, 7, 11, 15], 9], true], [[[5, 1, 2], 10], false]],
  [[[[5, 5], 10], true], [[[1000000000, 1000000000], 2000000000], true], [[[4, 1, 2], 8], false], [[[...Array(99999).fill(1), 5], 3], false]],
  ['값마다 target - 값 을 앞에서 봤는지 묻는다.',
    'HashSet<long>',
    '짝이 있으면 true → 없으면 지금 값 넣기'],
  `
var seen = new HashSet<int>();
foreach (var x in nums) { if (seen.Contains(target - x)) return true; seen.Add(x); }
return false;
`);

add(3, 'meeting', '두 배열에 모두 있는 값',
  '배열 a, b 에 모두 있는 값을 작은 순서로 돌려준다. 한 배열 안에는 겹친 값이 없다.\n\n예: [3, 1, 5], [5, 2, 3] → [3, 5]',
  'int[] solution(int[] a, int[] b)',
  ['각 배열의 길이는 1 이상 100,000 이하', '한 배열 안에서는 번호가 겹치지 않는다'],
  [[[[3, 1, 5], [5, 2, 3]], [3, 5]], [[[1], [2]], []]],
  [[[[10, 9, 8], [8, 9, 10]], [8, 9, 10]], [[[4], [4]], [4]], [[[100, 2], [2, 7]], [2]]],
  ['한쪽을 HashSet 에 넣는다.',
    'HashSet 또는 Intersect',
    '공통 값 고르기 → 정렬 → 배열'],
  `
var set = new HashSet<int>(a);
return b.Where(set.Contains).OrderBy(x => x).ToArray();
`);

add(3, 'anagram', '글자 구성이 같은가',
  '단어 a, b 가 같은 글자를 같은 개수로 가지면 true 를 돌려준다.\n\n예: "listen", "silent" → true',
  'bool solution(string a, string b)',
  ['a, b 는 길이 1 이상 100,000 이하의 소문자 단어'],
  [[["listen", "silent"], true], [["aab", "abb"], false]],
  [[["a", "a"], true], [["ab", "abc"], false], [["aabbcc", "abcabc"], true], [["abc", "abd"], false]],
  ['글자를 정렬하면 똑같아진다.',
    'ToCharArray, Array.Sort',
    '둘 다 정렬 → 문자열로 만들어 비교'],
  `
return a.OrderBy(c => c).SequenceEqual(b.OrderBy(c => c));
`);

add(3, 'decode', '글자 바꿔치기',
  'msg 의 글자 중 from[i] 는 to[i] 로 바꿔 돌려준다. 표에 없는 글자는 그대로다.\n\n예: from "ab", to "xy", "abc" → "xyc"',
  'string solution(string from, string to, string msg)',
  ['from, to 는 같은 길이의 소문자 문자열이고 길이 1 이상 26 이하', 'from 의 글자는 서로 다르다', 'msg 는 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["ab", "xy", "abc"], "xyc"], [["ab", "ba", "aab"], "bba"]],
  [[["a", "a", "aaa"], "aaa"], [["z", "a", "buzz"], "buaa"], [["abc", "bca", "cab"], "abc"]],
  ['바꿀 표를 먼저 만든다.',
    'Dictionary<char, char>',
    '표 만들기 → 글자마다 표에 있으면 바꾸기'],
  `
var map = new Dictionary<char, char>();
for (int i = 0; i < from.Length; i++) map[from[i]] = to[i];
return new string(msg.Select(c => map.GetValueOrDefault(c, c)).ToArray());
`);

add(3, 'idfix', '같은 이름에 번호 붙이기',
  'names 를 순서대로 본다. 처음 나온 이름은 그대로, 두 번째부터는 뒤에 2, 3, … 을 붙여 돌려준다.\n\n예: ["kim", "kim", "kim"] → ["kim", "kim2", "kim3"]',
  'string[] solution(string[] names)',
  ['names 의 길이는 1 이상 100,000 이하', '이름은 소문자로만 되어 있다'],
  [[[["kim", "kim", "kim"]], ["kim", "kim2", "kim3"]], [[["a", "b"]], ["a", "b"]]],
  [[[["x"]], ["x"]], [[["a", "b", "a", "b", "a"]], ["a", "b", "a2", "b2", "a3"]]],
  ['이름마다 지금까지 나온 횟수를 센다.',
    'Dictionary<string, int>',
    '횟수 + 1 → 1 이면 그대로, 아니면 이름 + 횟수'],
  `
var count = new Dictionary<string, int>();
var answer = new string[names.Length];
for (int i = 0; i < names.Length; i++)
{
    var n = count[names[i]] = count.GetValueOrDefault(names[i]) + 1;
    answer[i] = n == 1 ? names[i] : names[i] + n;
}
return answer;
`);

add(3, 'jobbest', '종류별 최댓값',
  'i번째의 종류는 jobs[i], 값은 powers[i] 다. 종류마다 최댓값을 "종류 값" 으로 만들어 종류 사전순으로 돌려준다.\n\n예: ["warrior", "mage", "warrior"], [30, 50, 70] → ["mage 50", "warrior 70"]',
  'string[] solution(string[] jobs, int[] powers)',
  ['jobs, powers 의 길이는 같고 1 이상 100,000 이하', '직업은 소문자 문자열', '전투력은 1 이상 1,000,000 이하'],
  [[[["warrior", "mage", "warrior"], [30, 50, 70]], ["mage 50", "warrior 70"]], [[["archer"], [1]], ["archer 1"]]],
  [[[["a", "a", "a"], [3, 9, 1]], ["a 9"]], [[["c", "b", "a"], [1, 2, 3]], ["a 3", "b 2", "c 1"]]],
  ['종류별로 가장 큰 값만 남긴다.',
    'SortedDictionary',
    '종류마다 큰 값으로 갱신 → 글자로 만들기'],
  `
var best = new SortedDictionary<string, int>(StringComparer.Ordinal);
for (int i = 0; i < jobs.Length; i++) best[jobs[i]] = Math.Max(best.GetValueOrDefault(jobs[i]), powers[i]);
return best.Select(x => $"{x.Key} {x.Value}").ToArray();
`);

add(3, 'closest', '가장 가까운 두 값의 차',
  '배열 times 에서 두 값의 차이 중 가장 작은 것을 돌려준다.\n\n예: [10, 1, 12, 4] → 2 (12 - 10)',
  'int solution(int[] times)',
  ['times 의 길이는 2 이상 100,000 이하', '시각은 0 이상 1,000,000,000 이하'],
  [[[[10, 1, 12, 4]], 2], [[[5, 5]], 0]],
  [[[[0, 1000000000]], 1000000000], [[[1, 2, 3]], 1], [[[100, 50, 0]], 50]],
  ['정렬하면 이웃끼리만 보면 된다.',
    'Array.Sort',
    '정렬 → 이웃의 차 중 최솟값'],
  `
Array.Sort(times);
int best = int.MaxValue;
for (int i = 1; i < times.Length; i++) best = Math.Min(best, times[i] - times[i - 1]);
return best;
`);

add(3, 'wordgroup', '글자 구성의 종류 수',
  'words 에서 글자 순서만 다른 단어는 한 종류로 친다. 종류 수를 돌려준다.\n\n예: ["eat", "tea", "tan"] → 2',
  'int solution(string[] words)',
  ['words 의 길이는 1 이상 10,000 이하', '단어는 길이 1 이상 100 이하의 소문자'],
  [[[["eat", "tea", "tan"]], 2], [[["a", "b"]], 2]],
  [[[["a"]], 1], [[["ab", "ba", "ab"]], 1], [[["aab", "abb", "ab"]], 3]],
  ['글자를 정렬한 문자열이 같으면 같은 종류다.',
    'HashSet<string>',
    '단어마다 정렬해 넣기 → 개수'],
  `
var set = new HashSet<string>();
foreach (var w in words)
{
    var c = w.ToCharArray();
    Array.Sort(c);
    set.Add(new string(c));
}
return set.Count;
`);

add(3, 'atmost', 'q 이하가 몇 개인지',
  '작은 순서로 된 배열 power 가 있다. queries 의 값 q 마다 q 이하인 값의 개수를 배열로 돌려준다.\n\n예: [10, 20, 20, 30], [20, 5] → [3, 0]',
  'int[] solution(int[] power, int[] queries)',
  ['power, queries 의 길이는 1 이상 100,000 이하', 'power 는 작은 것부터 정렬되어 있다', '값은 0 이상 1,000,000,000 이하'],
  [[[[10, 20, 20, 30], [20, 5]], [3, 0]], [[[7], [100]], [1]]],
  [[[[1, 2, 3], [0, 1, 2, 3, 4]], [0, 1, 2, 3, 3]], [[[5, 5, 5], [4, 5]], [0, 3]], [[Array(100000).fill(1), Array(100000).fill(1)], Array(100000).fill(100000)]],
  ['q 보다 큰 첫 위치가 곧 개수다.',
    '이분 탐색 (lo, hi)',
    'lo 0, hi 길이 → 가운데가 q 이하면 lo 를 올리기'],
  `
return queries.Select(q =>
{
    int lo = 0, hi = power.Length;
    while (lo < hi)
    {
        int mid = (lo + hi) / 2;
        if (power[mid] <= q) lo = mid + 1; else hi = mid;
    }
    return lo;
}).ToArray();
`);


// ── 4. 스택·큐 ──
add(4, 'depth', '괄호가 가장 깊은 곳',
  '짝이 맞는 괄호 문자열 path 에서 가장 깊이 겹친 수를 돌려준다.\n\n예: "(()())" → 2',
  'int solution(string path)',
  ['path 는 길이 2 이상 100,000 이하의 올바른 괄호 문자열'],
  [[["(()())"], 2], [["()()"], 1]],
  [[["()"], 1], [["((()))()"], 3], [["(".repeat(50000) + ")".repeat(50000)], 50000]],
  ['\'(\' 는 +1, \')\' 는 -1.',
    'int 지금 깊이, 최고 깊이',
    '글자마다 바꾸기 → 최고값 갱신'],
  `
int now = 0, best = 0;
foreach (var c in path) { now += c == '(' ? 1 : -1; best = Math.Max(best, now); }
return best;
`);

add(4, 'bracket', '괄호 짝 검사',
  '( ) [ ] { } 로 된 문자열 s 의 짝이 맞으면 true 를 돌려준다.\n\n예: "([)]" → false (닫는 순서가 어긋난다)',
  'bool solution(string s)',
  ['s 는 길이 1 이상 100,000 이하의 괄호 문자열'],
  [[["([]){}"], true], [["([)]"], false]],
  [[["("], false], [[")("], false], [["{[()()]}"], true], [["((((("], false]],
  ['닫는 괄호는 가장 마지막에 연 괄호와 짝이다.',
    'Stack<char>',
    '여는 것은 넣기 → 닫는 것은 꺼내 비교 → 끝에 비었는지'],
  `
var st = new Stack<char>();
foreach (var c in s)
{
    if (c == '(' || c == '[' || c == '{') st.Push(c);
    else if (st.Count == 0 || st.Pop() != (c == ')' ? '(' : c == ']' ? '[' : '{')) return false;
}
return st.Count == 0;
`);

add(4, 'keys', '지우기 키 처리',
  'keys 를 순서대로 친다. \'<\' 는 바로 앞 글자를 지운다. 남은 문자열을 돌려주고, 비면 "empty".\n\n예: "ab<c" → "ac"',
  'string solution(string keys)',
  ['keys 는 길이 1 이상 100,000 이하이고 소문자와 \'<\' 로 되어 있다'],
  [[["ab<c"], "ac"], [["a<<"], "empty"]],
  [[["<"], "empty"], [["<a"], "a"], [["abc<<<d"], "d"], [["a".repeat(50000) + "<".repeat(50000)], "empty"]],
  ['마지막 글자를 지우면 된다.',
    'StringBuilder, Length--',
    '\'<\' 면 길이 1 줄이기 → 아니면 붙이기'],
  `
var sb = new System.Text.StringBuilder();
foreach (var c in keys)
{
    if (c != '<') sb.Append(c);
    else if (sb.Length > 0) sb.Length--;
}
return sb.Length == 0 ? "empty" : sb.ToString();
`);

add(4, 'rooms-back', '이전 위치로 돌아가기',
  '"start" 에서 시작한다. "go X" 는 X 로 가고 "back" 은 직전 위치로 간다(없으면 그대로). 마지막 위치를 돌려준다.\n\n예: ["go a", "go b", "back"] → "a"',
  'string solution(string[] commands)',
  ['commands 의 길이는 1 이상 100,000 이하', '방 이름은 소문자 문자열'],
  [[[["go a", "go b", "back"]], "a"], [[["back"]], "start"]],
  [[[["go a", "back", "back"]], "start"], [[["go x", "go y"]], "y"], [[["go a", "back", "go b"]], "b"]],
  ['지나온 곳을 쌓아 둔다.',
    'Stack<string>, Substring(3)',
    'go 면 지금 위치를 쌓고 이동 → back 이면 꺼내기'],
  `
var st = new Stack<string>();
st.Push("start");
foreach (var c in commands)
{
    if (c == "back") { if (st.Count > 1) st.Pop(); }
    else st.Push(c.Substring(3));
}
return st.Peek();
`);

add(4, 'undo', '넣고 되돌리기',
  '"add X" 는 X 를 넣고 "undo" 는 마지막에 넣은 것을 뺀다(없으면 그대로). 남은 수의 합을 돌려준다.\n\n예: ["add 3", "add 5", "undo", "add 2"] → 5',
  'long solution(string[] commands)',
  ['commands 의 길이는 1 이상 100,000 이하', 'X 는 1 이상 1,000,000 이하'],
  [[[["add 3", "add 5", "undo", "add 2"]], 5], [[["undo"]], 0]],
  [[[["add 1", "undo"]], 0], [[["undo", "add 4", "add 4"]], 8], [[Array(3000).fill("add 1000000")], 3000000000]],
  ['마지막에 넣은 것을 먼저 뺀다.',
    'Stack<long>, long.Parse',
    'add 면 넣기 → undo 면 빼기 → 합'],
  `
var st = new Stack<long>();
foreach (var command in commands)
{
    var p = command.Split(' ');
    if (p[0] == "add") st.Push(long.Parse(p[1]));
    else if (st.Count > 0) st.Pop();
}
return st.Sum();
`);

add(4, 'bubbles', '붙은 같은 글자 지우기',
  'balls 를 왼쪽부터 쌓는다. 새 글자가 맨 위 글자와 같으면 둘 다 없앤다. 남은 문자열을 돌려주고, 비면 "empty".\n\n예: "abcc" → "ab"',
  'string solution(string balls)',
  ['balls 는 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["abba"], "empty"], [["abcc"], "ab"]],
  [[["a"], "a"], [["aaa"], "a"], [["abab"], "abab"], [["a".repeat(100000)], "empty"]],
  ['맨 위 글자하고만 비교한다.',
    'StringBuilder 또는 Stack<char>',
    '같으면 지우기 → 다르면 넣기'],
  `
var sb = new System.Text.StringBuilder();
foreach (var c in balls)
{
    if (sb.Length > 0 && sb[sb.Length - 1] == c) sb.Length--;
    else sb.Append(c);
}
return sb.Length == 0 ? "empty" : sb.ToString();
`);

add(4, 'queue', '줄에서 둘씩 짝짓기',
  '"join X" 는 X 를 줄 뒤에 세운다. "match" 는 앞의 두 명을 빼 "A B" 를 결과에 추가하고, 두 명이 안 되면 "wait" 를 추가한다.\n\n예: ["join a", "match", "join b", "match"] → ["wait", "a b"]',
  'string[] solution(string[] commands)',
  ['commands 의 길이는 1 이상 100,000 이하', 'match 는 적어도 한 번 나온다'],
  [[[["join a", "match", "join b", "match"]], ["wait", "a b"]], [[["match"]], ["wait"]]],
  [[[["join x", "join y", "join z", "match", "match"]], ["x y", "wait"]], [[["join a", "join b", "join c", "join d", "match", "match"]], ["a b", "c d"]]],
  ['먼저 선 사람이 먼저 나간다.',
    'Queue<string>, List<string>',
    'join 이면 넣기 → match 면 개수 확인 후 빼기'],
  `
var q = new Queue<string>();
var answer = new List<string>();
foreach (var command in commands)
{
    var p = command.Split(' ');
    if (p[0] == "join") q.Enqueue(p[1]);
    else answer.Add(q.Count >= 2 ? q.Dequeue() + " " + q.Dequeue() : "wait");
}
return answer.ToArray();
`);

add(4, 'monsterline', '줄 뒤로 보내며 깎기',
  '1번부터 줄을 선다. 맨 앞의 hp 에서 power 를 빼고, 남으면 맨 뒤로 보낸다. hp 가 0 이하가 된 순서대로 번호를 돌려준다.\n\n예: hp [5, 3], power 3 → [2, 1]',
  'int[] solution(int[] hp, int power)',
  ['hp 의 길이는 1 이상 1,000 이하', '체력은 1 이상 100 이하', 'power 는 1 이상 100 이하'],
  [[[[5, 3], 3], [2, 1]], [[[1, 2, 3], 10], [1, 2, 3]]],
  [[[[1], 1], [1]], [[[3, 1, 2], 1], [2, 3, 1]], [[[10, 10], 5], [1, 2]]],
  ['(번호, 남은 값) 을 함께 줄에 세운다.',
    'Queue<(int, int)>',
    '꺼내기 → 빼기 → 남으면 다시 넣고, 아니면 번호 적기'],
  `
var q = new Queue<(int id, int hp)>();
for (int i = 0; i < hp.Length; i++) q.Enqueue((i + 1, hp[i]));
var answer = new List<int>();
while (q.Count > 0)
{
    var (id, left) = q.Dequeue();
    if (left <= power) answer.Add(id);
    else q.Enqueue((id, left - power));
}
return answer.ToArray();
`);

add(4, 'postfix', '뒤에 기호가 오는 계산',
  'tokens 를 순서대로 본다. 수는 쌓고, +, -, * 는 두 수를 꺼내 계산해 다시 쌓는다. 빼기는 먼저 쌓은 수 - 나중 수다.\n\n예: ["2", "3", "+", "4", "*"] → 20 ((2 + 3) × 4)',
  'long solution(string[] tokens)',
  ['tokens 의 길이는 1 이상 10,000 이하이고 올바른 식이다', '수는 0 이상 1,000 이하', '계산 중의 모든 값은 long 범위 안이다'],
  [[[["2", "3", "+", "4", "*"]], 20], [[["10", "4", "-"]], 6]],
  [[[["7"]], 7], [[["1", "5", "-"]], -4], [[["1000", "1000", "*", "1000", "*", "1000", "*"]], 1000000000000]],
  ['기호는 맨 위 두 수에 쓴다.',
    'Stack<long>',
    '수면 넣기 → 기호면 b, a 순서로 꺼내 a 기호 b'],
  `
var st = new Stack<long>();
foreach (var t in tokens)
{
    if (t != "+" && t != "-" && t != "*") { st.Push(long.Parse(t)); continue; }
    long b = st.Pop(), a = st.Pop();
    st.Push(t == "+" ? a + b : t == "-" ? a - b : a * b);
}
return st.Pop();
`);

add(4, 'circle', '원에서 k번째 빼기',
  '1 ~ n 이 둥글게 앉는다. k번째를 빼고 다음 사람부터 다시 센다. 마지막 남는 번호를 돌려준다.\n\n예: n 5, k 2 → 3',
  'int solution(int n, int k)',
  ['n, k 는 각각 1 이상 1,000 이하'],
  [[[5, 2], 3], [[1, 7], 1]],
  [[[7, 3], 4], [[5, 1], 5], [[6, 7], 5]],
  ['앞에서 빼 뒤에 넣으면 원이 된다.',
    'Queue<int>',
    'k - 1 명을 뒤로 → 다음 한 명 빼기 → 1명 남을 때까지'],
  `
var q = new Queue<int>(Enumerable.Range(1, n));
while (q.Count > 1)
{
    for (int i = 0, skip = (k - 1) % q.Count; i < skip; i++) q.Enqueue(q.Dequeue());
    q.Dequeue();
}
return q.Peek();
`);

add(4, 'recent', '최근 window 안의 개수',
  '작은 순서의 times 가 있다. 각 시각마다 (그 시각 - window) 이상인 시각의 개수(자신 포함)를 배열로 돌려준다.\n\n예: [1, 5, 12], window 10 → [1, 2, 2]',
  'int[] solution(int[] times, int window)',
  ['times 의 길이는 1 이상 100,000 이하', 'times 는 0 이상 1,000,000,000 이하이고 서로 다르며 작은 순서다', 'window 는 1 이상 1,000,000,000 이하'],
  [[[[1, 5, 12], 10], [1, 2, 2]], [[[0, 100, 200], 5], [1, 1, 1]]],
  [[[[3], 1], [1]], [[[1, 2, 3], 1], [1, 2, 2]], [[[0, 10], 10], [1, 2]], [[Array.from({ length: 100000 }, (_, i) => i), 1000000000], Array.from({ length: 100000 }, (_, i) => i + 1)]],
  ['너무 오래된 것은 앞에서 버린다.',
    'Queue<int>',
    '넣기 → 앞의 오래된 것 빼기 → 개수 적기'],
  `
var q = new Queue<int>();
var answer = new int[times.Length];
for (int i = 0; i < times.Length; i++)
{
    q.Enqueue(times[i]);
    while (q.Peek() < times[i] - window) q.Dequeue();
    answer[i] = q.Count;
}
return answer;
`);

add(4, 'warehouse', '쌓아서 순서 만들기',
  '1 ~ n 을 차례로 쌓을 수 있고 맨 위만 꺼낸다. order 순서로 꺼낼 수 있으면 true.\n\n예: [3, 1, 2] → false',
  'bool solution(int[] order)',
  ['order 는 1부터 n까지가 한 번씩 든 배열', 'n 은 1 이상 100,000 이하'],
  [[[[2, 1, 3]], true], [[[3, 1, 2]], false]],
  [[[[1]], true], [[[1, 2, 3]], true], [[[3, 2, 1]], true], [[[2, 4, 3, 1]], true], [[[4, 1, 2, 3]], false]],
  ['원하는 수가 나올 때까지 쌓는다.',
    'Stack<int>, 다음에 들어올 번호',
    '원하는 수까지 넣기 → 맨 위가 다르면 false'],
  `
var st = new Stack<int>();
int next = 1;
foreach (var w in order)
{
    while (next <= w) st.Push(next++);
    if (st.Pop() != w) return false;
}
return true;
`);

add(4, 'taller', '뒤에서 처음 만나는 큰 값',
  '배열 power 의 각 값에 대해, 뒤에서 처음 만나는 더 큰 값을 배열로 돌려준다. 없으면 -1.\n\n예: [2, 1, 5, 3] → [5, 5, -1, -1]',
  'int[] solution(int[] power)',
  ['power 의 길이는 1 이상 100,000 이하', '값은 1 이상 1,000,000 이하'],
  [[[[2, 1, 5, 3]], [5, 5, -1, -1]], [[[9]], [-1]]],
  [[[[1, 2, 3]], [2, 3, -1]], [[[3, 2, 1]], [-1, -1, -1]], [[[2, 2, 2, 3]], [3, 3, 3, -1]], [[Array(100000).fill(5)], Array(100000).fill(-1)]],
  ['답을 아직 못 찾은 칸을 쌓아 둔다.',
    'Stack<int> (번호)',
    '지금 값보다 작은 칸들을 꺼내 답 적기 → 지금 번호 넣기'],
  `
var r = Enumerable.Repeat(-1, power.Length).ToArray();
var st = new Stack<int>();
for (int i = 0; i < power.Length; i++)
{
    while (st.Count > 0 && power[st.Peek()] < power[i]) r[st.Pop()] = power[i];
    st.Push(i);
}
return r;
`);


// ── 5. 완전탐색·DFS/BFS ──
add(5, 'three', '세 수의 합 중 m 이하 최대',
  'cards 에서 서로 다른 세 칸을 골라 합이 m 이하인 것 중 가장 큰 합을 돌려준다.\n\n예: [5, 6, 7, 8, 9], m 21 → 21 (5 + 7 + 9)',
  'int solution(int[] cards, int m)',
  ['cards 의 길이는 3 이상 100 이하', '카드 값은 1 이상 100,000 이하'],
  [[[[5, 6, 7, 8, 9], 21], 21], [[[1, 2, 3], 100], 6]],
  [[[[2, 3, 4, 5], 10], 10], [[[10, 9, 8, 7, 6], 25], 25], [[[93, 181, 245, 214], 500], 488]],
  ['모든 세 개 조합을 본다.',
    '3중 for',
    'i < j < k 로 돌며 m 이하면 최댓값 갱신'],
  `
int best = 0;
for (int i = 0; i < cards.Length; i++)
    for (int j = i + 1; j < cards.Length; j++)
        for (int k = j + 1; k < cards.Length; k++)
        {
            int s = cards[i] + cards[j] + cards[k];
            if (s <= m) best = Math.Max(best, s);
        }
return best;
`);

add(5, 'subset', '합이 t 인 고르기 수',
  'weights 에서 하나 이상 골라 합이 정확히 t 인 방법의 수를 돌려준다.\n\n예: [1, 4, 2, 3], t 5 → 2 (1+4, 2+3)',
  'int solution(int[] weights, int t)',
  ['weights 의 길이는 1 이상 20 이하', '무게는 1 이상 100,000 이하', 't 는 1 이상 1,000,000 이하'],
  [[[[1, 4, 2, 3], 5], 2], [[[3], 3], 1]],
  [[[[1, 2, 3], 10], 0], [[[1, 1, 1, 1], 2], 6], [[Array(20).fill(1), 10], 184756]],
  ['칸마다 고르거나 안 고른다.',
    '재귀 함수',
    '번호가 끝이면 합 확인 → 아니면 안 고름 + 고름'],
  `
int count = 0;
void Go(int i, int sum)
{
    if (i == weights.Length) { if (sum == t) count++; return; }
    Go(i + 1, sum);
    Go(i + 1, sum + weights[i]);
}
Go(0, 0);
return count;
`);

add(5, 'teams', '두 묶음의 합 차 줄이기',
  'power 를 두 묶음으로 나눈다. 두 합의 차이 중 가장 작은 값을 돌려준다.\n\n예: [3, 1, 4, 2] → 0 ((3+2) 와 (1+4))',
  'int solution(int[] power)',
  ['power 의 길이는 1 이상 18 이하', '값은 1 이상 100,000 이하'],
  [[[[3, 1, 4, 2]], 0], [[[7]], 7]],
  [[[[5, 5]], 0], [[[1, 2, 4]], 1], [[[10, 1, 1, 1]], 7], [[Array(18).fill(100000)], 0]],
  ['한 묶음의 합만 정하면 나머지는 정해진다.',
    '재귀 함수, Math.Abs',
    '칸마다 넣기/안 넣기 → 끝에서 차이 계산'],
  `
int total = power.Sum(), best = total;
void Go(int i, int sum)
{
    if (i == power.Length) { best = Math.Min(best, Math.Abs(total - 2 * sum)); return; }
    Go(i + 1, sum);
    Go(i + 1, sum + power[i]);
}
Go(0, 0);
return best;
`);

add(5, 'island', '이어진 1 덩어리 수',
  '\'1\' 과 \'0\' 으로 된 map 에서 상하좌우로 이어진 \'1\' 덩어리의 수를 돌려준다.\n\n예: ["1100", "0100", "0011"] → 2',
  'int solution(string[] map)',
  ['map 의 세로, 가로는 각각 1 이상 100 이하', 'map 의 원소는 0과 1로 된 같은 길이의 문자열'],
  [[[["1100", "0100", "0011"]], 2], [[["0"]], 0]],
  [[[["10", "01"]], 2], [[["111", "101", "111"]], 1], [[Array(100).fill("1".repeat(100))], 1]],
  ['안 가 본 \'1\' 을 만날 때마다 덩어리 전체를 방문 표시한다.',
    'DFS (재귀), bool[,]',
    '모든 칸 훑기 → 새 \'1\' 이면 +1 하고 DFS'],
  `
int h = map.Length, w = map[0].Length, count = 0;
var g = map.Select(r => r.ToCharArray()).ToArray();
var st = new Stack<(int y, int x)>();
for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++)
    {
        if (g[y][x] != '1') continue;
        count++;
        st.Push((y, x));
        while (st.Count > 0)
        {
            var (cy, cx) = st.Pop();
            if (cy < 0 || cx < 0 || cy >= h || cx >= w || g[cy][cx] != '1') continue;
            g[cy][cx] = '0';
            st.Push((cy + 1, cx)); st.Push((cy - 1, cx)); st.Push((cy, cx + 1)); st.Push((cy, cx - 1));
        }
    }
return count;
`);

add(5, 'area', '가장 큰 덩어리의 칸 수',
  '\'1\' 과 \'0\' 으로 된 map 에서 상하좌우로 이어진 \'1\' 덩어리 중 가장 큰 칸 수를 돌려준다. 없으면 0.\n\n예: ["110", "100", "001"] → 3',
  'int solution(string[] map)',
  ['map 의 세로, 가로는 각각 1 이상 100 이하', '원소는 0과 1로 된 같은 길이의 문자열'],
  [[[["110", "100", "001"]], 3], [[["00"]], 0]],
  [[[["1"]], 1], [[["101", "010", "101"]], 1], [[["111", "101", "111"]], 8], [[Array(100).fill("1".repeat(100))], 10000]],
  ['DFS 가 방문한 칸 수를 돌려주게 한다.',
    'DFS, bool[,]',
    '덩어리마다 칸 수 세기 → 최댓값'],
  `
int h = map.Length, w = map[0].Length, best = 0;
var g = map.Select(r => r.ToCharArray()).ToArray();
var st = new Stack<(int y, int x)>();
for (int sy = 0; sy < h; sy++)
    for (int sx = 0; sx < w; sx++)
    {
        int size = 0;
        st.Push((sy, sx));
        while (st.Count > 0)
        {
            var (y, x) = st.Pop();
            if (y < 0 || x < 0 || y >= h || x >= w || g[y][x] != '1') continue;
            g[y][x] = '0';
            size++;
            st.Push((y + 1, x)); st.Push((y - 1, x)); st.Push((y, x + 1)); st.Push((y, x - 1));
        }
        best = Math.Max(best, size);
    }
return best;
`);

add(5, 'paint', '이어진 같은 글자 바꾸기',
  'board 의 (r, c) 칸과 상하좌우로 이어진 같은 글자를 모두 color 로 바꿔 돌려준다.\n\n예: ["aab", "abb", "bba"], (0, 0), "z" → ["zzb", "zbb", "bba"]',
  'string[] solution(string[] board, int r, int c, string color)',
  ['board 의 세로, 가로는 각각 1 이상 100 이하', 'color 는 소문자 한 글자', '(r, c) 는 판 안의 칸'],
  [[[["aab", "abb", "bba"], 0, 0, "z"], ["zzb", "zbb", "bba"]], [[["aa"], 0, 1, "a"], ["aa"]]],
  [[[["a"], 0, 0, "b"], ["b"]], [[["aba"], 0, 2, "c"], ["abc"]], [[Array(100).fill("a".repeat(100)), 50, 50, "b"], Array(100).fill("b".repeat(100))]],
  ['시작 글자와 같은 이웃만 따라간다.',
    'DFS 또는 BFS',
    '새 색이 시작 글자와 같으면 그대로 → 아니면 퍼지며 바꾸기'],
  `
var g = board.Select(x => x.ToCharArray()).ToArray();
char from = g[r][c], to = color[0];
if (from != to)
{
    var st = new Stack<(int y, int x)>();
    st.Push((r, c));
    while (st.Count > 0)
    {
        var (y, x) = st.Pop();
        if (y < 0 || x < 0 || y >= g.Length || x >= g[0].Length || g[y][x] != from) continue;
        g[y][x] = to;
        st.Push((y + 1, x)); st.Push((y - 1, x)); st.Push((y, x + 1)); st.Push((y, x - 1));
    }
}
return g.Select(x => new string(x)).ToArray();
`);

add(5, 'maze', '최단 칸 수',
  '\'.\' 은 길, \'#\' 은 벽이다. 왼쪽 위에서 오른쪽 아래까지 지나는 최소 칸 수(양 끝 포함)를 돌려준다. 못 가면 -1.\n\n예: ["...", "##.", "..."] → 5',
  'int solution(string[] map)',
  ['map 의 세로, 가로는 각각 1 이상 100 이하', '시작 칸과 도착 칸은 길이다'],
  [[[["...", "##.", "..."]], 5], [[[".#", "#."]], -1]],
  [[[["."]], 1], [[["....."]], 5], [[["....", ".##.", "...."]], 6], [[Array(100).fill(".".repeat(100))], 199]],
  ['가까운 칸부터 퍼진다.',
    'BFS, Queue, 거리 배열',
    '시작 거리 1 → 이웃에 +1 → 도착 칸 거리'],
  `
int h = map.Length, w = map[0].Length;
var d = new int[h, w];
var q = new Queue<(int y, int x)>();
d[0, 0] = 1; q.Enqueue((0, 0));
int[] dy = { 1, -1, 0, 0 }, dx = { 0, 0, 1, -1 };
while (q.Count > 0)
{
    var (y, x) = q.Dequeue();
    for (int k = 0; k < 4; k++)
    {
        int ny = y + dy[k], nx = x + dx[k];
        if (ny < 0 || nx < 0 || ny >= h || nx >= w || map[ny][nx] == '#' || d[ny, nx] > 0) continue;
        d[ny, nx] = d[y, x] + 1; q.Enqueue((ny, nx));
    }
}
return d[h - 1, w - 1] == 0 ? -1 : d[h - 1, w - 1];
`);

add(5, 'intro', '1번에서의 거리',
  'n명 중 links 의 [a, b] 는 서로 아는 사이다. 1번에서 각 번호까지 몇 번 건너는지 순서대로 돌려준다. 못 가면 -1.\n\n예: n 4, [[1,2],[2,3]] → [0, 1, 2, -1]',
  'int[] solution(int n, int[][] links)',
  ['n 은 1 이상 10,000 이하', 'links 의 길이는 0 이상 50,000 이하'],
  [[[4, [[1, 2], [2, 3]]], [0, 1, 2, -1]], [[3, [[1, 2], [3, 1]]], [0, 1, 1]]],
  [[[1, []], [0]], [[3, []], [0, -1, -1]], [[4, [[1, 2], [2, 3], [3, 4], [4, 1]]], [0, 1, 2, 1]]],
  ['가까운 사람부터 거리를 적는다.',
    'BFS, List<int>[]',
    '연결 목록 만들기 → 1번부터 BFS'],
  `
var g = Enumerable.Range(0, n + 1).Select(_ => new List<int>()).ToArray();
foreach (var e in links) { g[e[0]].Add(e[1]); g[e[1]].Add(e[0]); }
var d = Enumerable.Repeat(-1, n).ToArray();
d[0] = 0;
var q = new Queue<int>();
q.Enqueue(1);
while (q.Count > 0)
{
    var a = q.Dequeue();
    foreach (var b in g[a])
        if (d[b - 1] < 0) { d[b - 1] = d[a - 1] + 1; q.Enqueue(b); }
}
return d;
`);

add(5, 'infect', '1번과 이어진 수',
  'friends 의 [a, b] 는 서로 친구다. 친구를 따라 1번과 이어진 사람 수(1번 제외)를 돌려준다.\n\n예: n 4, [[1,2],[2,3]] → 2',
  'int solution(int n, int[][] friends)',
  ['n 은 1 이상 10,000 이하', 'friends 의 길이는 0 이상 50,000 이하'],
  [[[4, [[1, 2], [2, 3]]], 2], [[3, [[2, 3]]], 0]],
  [[[1, []], 0], [[5, [[5, 4], [4, 3], [3, 2], [2, 1]]], 4], [[4, [[1, 2], [2, 3], [3, 1], [4, 4]]], 2]],
  ['1번에서 갈 수 있는 곳을 모두 방문한다.',
    'DFS 또는 BFS',
    '연결 목록 → 방문 → 방문 수 - 1'],
  `
var g = Enumerable.Range(0, n + 1).Select(_ => new List<int>()).ToArray();
foreach (var e in friends) { g[e[0]].Add(e[1]); g[e[1]].Add(e[0]); }
var seen = new HashSet<int> { 1 };
var st = new Stack<int>(); st.Push(1);
while (st.Count > 0)
    foreach (var next in g[st.Pop()]) if (seen.Add(next)) st.Push(next);
return seen.Count - 1;
`);

add(5, 'portal', '순간이동이 있는 최소 이동',
  '1번 칸에서 n번 칸까지 간다. 한 번에 1~3칸 가고, portals 의 [a, b] 는 a 에 서면 b 로 옮겨진다. 최소 이동 수를 돌려준다. 못 가면 -1.\n\n예: n 10, [[2, 9]] → 2 (1→2(9)→10)',
  'int solution(int n, int[][] portals)',
  ['n 은 2 이상 10,000 이하', 'a 는 서로 다르며 1번과 n번이 아니다', 'b 는 포털이 시작되는 칸이 아니다'],
  [[[10, [[2, 9]]], 2], [[4, []], 1]],
  [[[2, []], 1], [[8, []], 3], [[6, [[2, 1], [3, 1]]], 2], [[10, [[2, 1], [3, 1], [4, 1]]], -1]],
  ['칸마다 최소 횟수를 가까운 것부터 정한다.',
    'BFS, 거리 배열',
    '1, 2, 3 앞 칸 → 포털이면 옮기기 → 처음이면 줄에 넣기'],
  `
var jump = portals.ToDictionary(p => p[0], p => p[1]);
var d = Enumerable.Repeat(-1, n + 1).ToArray();
d[1] = 0;
var q = new Queue<int>();
q.Enqueue(1);
while (q.Count > 0)
{
    var a = q.Dequeue();
    for (int s = 1; s <= 3 && a + s <= n; s++)
    {
        var b = jump.GetValueOrDefault(a + s, a + s);
        if (d[b] < 0) { d[b] = d[a] + 1; q.Enqueue(b); }
    }
}
return d[n];
`);

add(5, 'paths', '길의 가짓수',
  'map 의 왼쪽 위에서 오른쪽 아래까지 가는 길의 수를 돌려준다. \'#\' 은 못 가고, 같은 칸은 한 길에서 한 번만 밟는다.\n\n예: ["..", ".."] → 2',
  'int solution(string[] map)',
  ['map 의 세로, 가로는 각각 1 이상 4 이하', '원소는 \'.\' 과 \'#\' 으로 된 같은 길이의 문자열', '시작 칸과 도착 칸은 \'.\' 이다'],
  [[[["..", ".."]], 2], [[[".#", "#."]], 0]],
  [[[["."]], 1], [[["..."]], 1], [[["...", "...", "..."]], 12], [[["...", ".#.", "..."]], 2], [[["....", "....", "....", "...."]], 184]],
  ['가 보고, 돌아올 때 방문 표시를 지운다.',
    'DFS 와 되돌리기',
    '도착이면 1 → 표시 → 네 방향 → 표시 지우기'],
  `
int h = map.Length, w = map[0].Length, count = 0;
var used = new bool[h, w];
void Go(int y, int x)
{
    if (y < 0 || x < 0 || y >= h || x >= w || map[y][x] == '#' || used[y, x]) return;
    if (y == h - 1 && x == w - 1) { count++; return; }
    used[y, x] = true;
    Go(y + 1, x); Go(y - 1, x); Go(y, x + 1); Go(y, x - 1);
    used[y, x] = false;
}
Go(0, 0);
return count;
`);


// ── 6. 그리디·DP ──
add(6, 'coins', '동전 최소 개수',
  '500, 100, 50, 10 원 동전으로 n 원을 만들 때 최소 동전 수를 돌려준다.\n\n예: 660 → 4 (500 + 100 + 50 + 10)',
  'int solution(int n)',
  ['n 은 10 이상 1,000,000,000 이하의 10의 배수'],
  [[[660], 4], [[10], 1]],
  [[[500], 1], [[490], 9], [[1000000000], 2000000]],
  ['큰 동전부터 최대한 쓴다.',
    '/ 와 %',
    '동전마다 몫을 더하고 나머지로 바꾸기'],
  `
int count = 0;
foreach (var c in new[] { 500, 100, 50, 10 }) { count += n / c; n %= c; }
return count;
`);

add(6, 'share', '조건 맞는 짝 최대 수',
  'need 의 값마다 그 이상인 potions 값을 하나씩 짝짓는다. 만들 수 있는 짝의 최대 수를 돌려준다.\n\n예: need [2, 5], potions [3, 6] → 2',
  'int solution(int[] need, int[] potions)',
  ['need, potions 의 길이는 1 이상 100,000 이하', '값은 1 이상 1,000,000 이하'],
  [[[[2, 5], [3, 6]], 2], [[[2], [1]], 0]],
  [[[[1, 2, 3], [3]], 1], [[[5, 1], [1, 4]], 1], [[[2, 2, 2], [2, 2, 2]], 3], [[[10, 1, 1], [1, 1, 9]], 2]],
  ['작은 것부터 알맞은 가장 작은 값과 짝짓는다.',
    '정렬 두 번, 번호 하나',
    '둘 다 정렬 → 큰 값이 조건에 맞으면 다음 need'],
  `
Array.Sort(need);
Array.Sort(potions);
int i = 0;
foreach (var p in potions) if (i < need.Length && p >= need[i]) i++;
return i;
`);

add(6, 'waitsum', '대기 시간 합 최소',
  'times 의 작업을 하나씩 한다. 각 작업이 끝난 시각의 합이 가장 작게 순서를 정해 그 합을 돌려준다.\n\n예: [3, 1, 2] → 10 (1 + 3 + 6)',
  'long solution(int[] times)',
  ['times 의 길이는 1 이상 100,000 이하', '작업 시간은 1 이상 10,000 이하'],
  [[[[3, 1, 2]], 10], [[[5]], 5]],
  [[[[2, 2]], 6], [[[10, 1]], 12], [[Array(100000).fill(10000)], 50000500000000]],
  ['짧은 것부터 한다.',
    'Array.Sort, long',
    '정렬 → 지금 시각에 더하고 합에 더하기'],
  `
Array.Sort(times);
long now = 0, sum = 0;
foreach (var t in times) { now += t; sum += now; }
return sum;
`);

add(6, 'rooms', '안 겹치게 최대 개수',
  'raids 의 [시작, 끝] 중 겹치지 않게 고를 수 있는 최대 개수를 돌려준다. 끝과 시작이 같으면 겹치지 않는다.\n\n예: [[1,3],[2,4],[3,5]] → 2',
  'int solution(int[][] raids)',
  ['raids 의 길이는 1 이상 100,000 이하', '0 ≤ 시작 < 끝 ≤ 1,000,000,000'],
  [[[[[1, 3], [2, 4], [3, 5]]], 2], [[[[0, 1]]], 1]],
  [[[[[0, 10], [1, 2], [3, 4]]], 2], [[[[1, 2], [2, 3], [3, 4], [4, 5]]], 4], [[[[5, 6], [5, 6], [5, 6]]], 1]],
  ['빨리 끝나는 것부터 고른다.',
    'OrderBy',
    '끝 시각순 정렬 → 시작이 직전 끝 이상이면 고르기'],
  `
int count = 0, end = 0;
foreach (var r in raids.OrderBy(r => r[1]).ThenBy(r => r[0]))
    if (r[0] >= end) { count++; end = r[1]; }
return count;
`);

add(6, 'stairs', '계단 오르는 방법 수',
  '한 번에 1칸 또는 2칸 오른다. n칸을 오르는 방법 수를 1,000,000,007 로 나눈 나머지를 돌려준다.\n\n예: 3 → 3 (1+1+1, 1+2, 2+1)',
  'int solution(int n)',
  ['n 은 1 이상 1,000,000 이하'],
  [[[3], 3], [[1], 1]],
  [[[2], 2], [[5], 8], [[10], 89], [[45], 836311896]],
  ['마지막 걸음은 1칸 아니면 2칸이다.',
    '변수 두 개 또는 dp 배열',
    'ways[i] = ways[i-1] + ways[i-2], 매번 나머지'],
  `
long a = 1, b = 1;
for (int i = 2; i <= n; i++) (a, b) = (b, (a + b) % 1000000007);
return (int)b;
`);

add(6, 'toll', '최소 비용 건너기',
  'cost[i] 는 i번 돌을 밟는 값이다. 앞 땅에서 1칸 또는 2칸씩 가서 마지막 돌 너머까지 갈 때 최소 합을 돌려준다.\n\n예: [10, 15, 20] → 15',
  'int solution(int[] cost)',
  ['cost 의 길이는 1 이상 100,000 이하', '값은 0 이상 10,000 이하'],
  [[[[10, 15, 20]], 15], [[[5]], 0]],
  [[[[1, 100]], 1], [[[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]], 6], [[[0, 0, 0]], 0], [[Array(100000).fill(10000)], 500000000]],
  ['각 돌까지의 최소 합을 적어 간다.',
    'dp, Math.Min',
    'best[i] = cost[i] + 앞 두 칸 중 작은 것'],
  `
int a = 0, b = 0;
foreach (var c in cost) (a, b) = (b, c + Math.Min(a, b));
return Math.Min(a, b);
`);

add(6, 'loot', '이웃은 못 고르는 최대 합',
  'gold 에서 붙어 있는 두 칸을 함께 고르지 않고 얻는 최대 합을 long 으로 돌려준다.\n\n예: [1, 2, 3, 1] → 4 (1 + 3)',
  'long solution(int[] gold)',
  ['gold 의 길이는 1 이상 100,000 이하', '값은 0 이상 1,000,000,000 이하'],
  [[[[1, 2, 3, 1]], 4], [[[5]], 5]],
  [[[[3, 9]], 9], [[[2, 7, 9, 3, 1]], 12], [[[10, 1, 1, 10]], 20], [[[1000000000, 0, 1000000000, 0, 1000000000]], 3000000000]],
  ['이번 칸을 고르는지 안 고르는지 둘 중 큰 쪽이다.',
    'long 변수 두 개',
    'best = max(직전 best, 두 칸 전 best + 지금 값)'],
  `
long prev = 0, best = 0;
foreach (var x in gold) (prev, best) = (best, Math.Max(best, prev + x));
return best;
`);

add(6, 'hotstreak', '연속 구간의 최대 합',
  'delta 에서 이어진 한 구간(1개 이상)의 합 중 가장 큰 값을 long 으로 돌려준다.\n\n예: [-2, 4, -1, 3, -5] → 6 (4 - 1 + 3)',
  'long solution(int[] delta)',
  ['delta 의 길이는 1 이상 100,000 이하', '값은 -1,000,000 이상 1,000,000 이하'],
  [[[[-2, 4, -1, 3, -5]], 6], [[[-3, -1, -2]], -1]],
  [[[[5]], 5], [[[0]], 0], [[[1, 2, 3]], 6], [[[2, -1, 2]], 3], [[Array(100000).fill(1000000)], 100000000000]],
  ['앞의 합이 도움이 안 되면 버리고 새로 시작한다.',
    'long 지금 합, 최고 합',
    '지금 = max(값, 지금 + 값) → 최고 갱신'],
  `
long now = delta[0], best = delta[0];
for (int i = 1; i < delta.Length; i++)
{
    now = Math.Max(delta[i], now + delta[i]);
    best = Math.Max(best, now);
}
return best;
`);

add(6, 'goldpath', '오른쪽, 아래로만 가는 최대 합',
  'map 의 왼쪽 위에서 오른쪽 아래까지 오른쪽이나 아래로만 갈 때 지나는 값의 최대 합을 돌려준다.\n\n예: [[1,3,1],[1,5,1],[4,2,1]] → 12',
  'int solution(int[][] map)',
  ['map 의 세로, 가로는 각각 1 이상 100 이하', '값은 0 이상 10,000 이하'],
  [[[[[1, 3, 1], [1, 5, 1], [4, 2, 1]]], 12], [[[[7]]], 7]],
  [[[[[1, 2, 3]]], 6], [[[[1], [2], [3]]], 6], [[[[0, 0], [0, 0]]], 0], [[Array(100).fill(Array(100).fill(10000))], 1990000]],
  ['칸의 답은 위와 왼쪽 중 큰 것 + 자기 값이다.',
    '2차원 dp',
    '첫 줄, 첫 열 처리 → 나머지 채우기'],
  `
var best = new int[map[0].Length];
foreach (var row in map)
    for (int x = 0; x < row.Length; x++)
        best[x] = row[x] + Math.Max(best[x], x > 0 ? best[x - 1] : 0);
return best[best.Length - 1];
`);

add(6, 'mincoin', '주어진 동전의 최소 개수',
  'coins 의 동전으로 m 을 정확히 만드는 최소 개수를 돌려준다. 못 만들면 -1.\n\n예: [1, 3, 4], m 6 → 2 (3 + 3)',
  'int solution(int[] coins, int m)',
  ['coins 의 길이는 1 이상 100 이하', '동전 값은 1 이상 10,000 이하', 'm 은 1 이상 10,000 이하'],
  [[[[1, 3, 4], 6], 2], [[[2], 3], -1]],
  [[[[5, 7], 11], -1], [[[1, 10, 25], 30], 3], [[[1, 10000], 10000], 1]],
  ['0 원부터 m 원까지 최소 개수를 채운다.',
    'dp 배열, Math.Min',
    'need[0] = 0 → 금액마다 동전별로 need[금액 - 동전] + 1'],
  `
var need = Enumerable.Repeat(1000000, m + 1).ToArray();
need[0] = 0;
for (int v = 1; v <= m; v++)
    foreach (var x in coins) if (x <= v) need[v] = Math.Min(need[v], need[v - x] + 1);
return need[m] >= 1000000 ? -1 : need[m];
`);

add(6, 'minpower', '되는 가장 작은 값 찾기',
  '값 p 로 hp 하나를 잡으려면 hp / p 를 올림한 횟수가 든다. 총 횟수가 turns 이하인 가장 작은 p 를 돌려준다.\n\n예: hp [3, 6, 7], turns 8 → 3',
  'int solution(int[] hp, int turns)',
  ['hp 의 길이는 1 이상 10,000 이하', '체력은 1 이상 1,000,000,000 이하', 'turns 는 hp 의 길이 이상 1,000,000,000 이하'],
  [[[[3, 6, 7], 8], 3], [[[10], 1], 10]],
  [[[[1], 1], 1], [[[5, 5, 5], 3], 5], [[[1000000000], 2], 500000000], [[[1000000000, 1000000000], 1000000000], 2], [[Array(10000).fill(1000000000), 10000], 1000000000]],
  ['p 가 크면 횟수가 줄어드니 반씩 좁힌다.',
    '이분 탐색, (h + p - 1) / p',
    'lo 1, hi 최댓값 → 되면 hi 를, 안 되면 lo 를 옮기기'],
  `
int lo = 1, hi = hp.Max();
while (lo < hi)
{
    int p = lo + (hi - lo) / 2;
    long used = 0;
    foreach (var h in hp) used += ((long)h + p - 1) / p;
    if (used <= turns) hi = p; else lo = p + 1;
}
return lo;
`);

module.exports = { STAGES, PROBLEMS: P, source, frame };
