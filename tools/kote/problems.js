// 직접 지어낸 연습 문제. 다른 사이트 문제를 옮겨 오지 않는다.
// 문제는 solution 함수 하나를 채우는 꼴이다. ex: 화면에 보이는 예, tests: 제출할 때만 쓰는 숨은 테스트. [인자 배열, 반환값]
// hints: 쉽게 다시 말하면 → 숫자가 얼마나 큰가 → 무엇에 담나 → 푸는 순서. 처음 배우는 사람이 읽는 말로 쓴다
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
const EMPTY = { int: '0', long: '0', bool: 'false', string: '""' };

const P = [];
const add = (stage, id, title, desc, signature, limits, ex, tests, hints, body) => {
  const [, ret, list] = /^(\S+) solution\((.*)\)$/.exec(signature);
  const params = list.split(', ').map(p => p.split(' '));
  const start = `${ret} answer = ${EMPTY[ret] || `new ${ret.slice(0, -2)}[] { }`};\nreturn answer;`;
  P.push({ id, stage, title, desc, ret, params, limits, ex, tests, hints, template: source(ret, params, start), sol: source(ret, params, body) });
};

// ── 1. 입출력·반복 ──
add(1, 'potion', '물약 합치기',
  '상자에 물약이 N개 있다. 물약마다 회복량이 다르다. 모두 마시면 회복량이 모두 얼마인지 return 한다.',
  'int solution(int[] potions)',
  ['potions 의 길이는 1 이상 1,000 이하', '회복량은 1 이상 100 이하'],
  [[[[10, 20, 30]], 60], [[[7]], 7]],
  [[[[1, 2, 3, 4, 5]], 15], [[[100, 100, 100, 100]], 400], [[Array(1000).fill(100)], 100000]],
  ['물약 회복량을 전부 더하는 문제다.',
    '물약은 많아야 1,000개, 다 더해도 10만이다. 처음부터 끝까지 한 번만 보면 된다. int 로 충분하다.',
    '받은 배열과 「지금까지의 합」 상자 하나면 된다.',
    '1) 합을 0으로 둔다\n2) for 로 물약을 하나씩 본다\n3) 합에 더한다\n4) 합을 return 한다'],
  `
return potions.Sum();
`);

add(1, 'evenfloor', '짝수 층 계단',
  '1층부터 n층까지 있다. 짝수 층에만 보물이 있고 k층의 보물 값은 k다. 보물 값의 합을 return 한다.',
  'long solution(int n)',
  ['n 은 1 이상 100,000 이하'],
  [[[5], 6], [[1], 0]],
  [[[2], 2], [[10], 30], [[100000], 2500050000]],
  ['1부터 n 까지 중에서 짝수만 더하는 문제다.',
    'n 이 10만이면 합이 약 25억이다. int 는 약 21억까지라 넘친다.',
    '합을 담을 상자를 long(큰 수용)으로 만든다.',
    '1) long 합 = 0\n2) 2부터 2씩 늘리며 n 까지 반복\n3) 합에 더한다\n4) return 한다'],
  `
long sum = 0;
for (int i = 2; i <= n; i += 2) sum += i;
return sum;
`);

add(1, 'clap', '보스 패턴 박자',
  '보스는 1번부터 n번까지 공격한다. 번호가 3의 배수면 "fire", 5의 배수면 "ice", 둘 다면 "fireice", 아니면 번호를 그대로 외친다. 외치는 말을 순서대로 담은 배열을 return 한다.',
  'string[] solution(int n)',
  ['n 은 1 이상 1,000 이하'],
  [[[5], ["1", "2", "fire", "4", "ice"]], [[1], ["1"]]],
  [[[3], ["1", "2", "fire"]], [[15], ["1", "2", "fire", "4", "ice", "fire", "7", "8", "fire", "ice", "11", "fire", "13", "14", "fireice"]]],
  ['번호마다 「무슨 말을 할지」 정해 순서대로 담는 문제다.',
    'n 은 1,000 이하라 한 번씩 반복하면 충분하다.',
    '칸이 n개인 string 배열. 배수인지는 % (나눈 나머지)가 0 인지로 본다.',
    '1) 1부터 n 까지 반복\n2) 먼저 3과 5 둘 다(15의 배수)인지 본다\n3) 그다음 3, 그다음 5\n4) 아니면 번호를 글자로 바꿔 담는다'],
  `
var answer = new string[n];
for (int i = 1; i <= n; i++)
    answer[i - 1] = i % 15 == 0 ? "fireice" : i % 3 == 0 ? "fire" : i % 5 == 0 ? "ice" : i.ToString();
return answer;
`);

add(1, 'triangle', '별 탑 쌓기',
  '높이 n의 탑을 별로 만든다. i번째 줄에는 별이 i개다. 위에서부터 한 줄씩 담은 배열을 return 한다.',
  'string[] solution(int n)',
  ['n 은 1 이상 100 이하'],
  [[[3], ["*", "**", "***"]], [[1], ["*"]]],
  [[[2], ["*", "**"]], [[5], ["*", "**", "***", "****", "*****"]]],
  ['1번째 줄은 별 1개, 2번째 줄은 별 2개… 를 배열에 담는 문제다.',
    'n 은 100 이하라 어떻게 해도 빠르다.',
    '칸이 n개인 string 배열. new string(\'*\', 3) 은 "***" 를 만든다.',
    '1) 길이 n 배열을 만든다\n2) i 를 1부터 n 까지 반복\n3) 별 i개짜리 글자를 i-1 번 칸에 넣는다'],
  `
return Enumerable.Range(1, n).Select(i => new string('*', i)).ToArray();
`);

add(1, 'levelup', '레벨 업',
  '경험치 exp 를 얻었다. 1레벨에서 2레벨은 10, 2에서 3은 20, k레벨에서 k+1레벨은 10×k 가 필요하다. 지금 1레벨이라면 몇 레벨이 되는지 return 한다.',
  'int solution(int exp)',
  ['exp 는 0 이상 1,000,000,000 이하'],
  [[[35], 3], [[0], 1]],
  [[[10], 2], [[9], 1], [[60], 4], [[1000000000], 14142]],
  ['필요한 경험치를 빼 가면서 몇 번 레벨이 오르는지 세는 문제다.',
    '경험치가 10억이어도 필요한 양이 점점 커져서 약 1만 4천 번 반복하면 끝난다.',
    '배열은 필요 없다. 「남은 경험치」와 「지금 레벨」 두 상자면 된다.',
    '1) 레벨 = 1\n2) 남은 경험치가 10×레벨 이상인 동안 반복 (while)\n3) 그만큼 빼고 레벨을 1 올린다\n4) 레벨을 return 한다'],
  `
int level = 1;
while (exp >= 10 * level) { exp -= 10 * level; level++; }
return level;
`);


// ── 2. 배열·문자열 ──
add(2, 'mvp', '최고 점수의 자리',
  '플레이어들의 점수가 순서대로 있다. [최고 점수, 그 점수를 처음 낸 사람의 번호(1부터)] 를 return 한다.',
  'int[] solution(int[] scores)',
  ['scores 의 길이는 1 이상 100,000 이하', '점수는 0 이상 1,000,000 이하'],
  [[[[3, 9, 2, 9]], [9, 2]], [[[0]], [0, 1]]],
  [[[[5, 4, 3]], [5, 1]], [[[1, 2, 3]], [3, 3]], [[[...Array(99999).fill(7), 8]], [8, 100000]]],
  ['가장 높은 점수와, 그 점수가 처음 나온 자리를 찾는 문제다.',
    '점수가 10만 개다. 처음부터 끝까지 한 번만 보는 방법이 좋다. 점수마다 전체를 다시 보면 100억 번이라 너무 느리다.',
    '「지금까지 1등이 있는 번호」를 담을 상자 하나.',
    '1) 1등 번호 = 0\n2) 1번부터 보며 더 클 때만 번호를 바꾼다(같으면 그대로)\n3) 답의 번호는 1부터 세므로 +1\n4) new[] { 점수, 번호 } 를 return'],
  `
int best = 0;
for (int i = 1; i < scores.Length; i++) if (scores[i] > scores[best]) best = i;
return new[] { scores[best], best + 1 };
`);

add(2, 'mirror', '거울 주문',
  '주문 문자열이 앞에서 읽으나 뒤에서 읽으나 같으면 발동한다. 발동하면 true, 아니면 false 를 return 한다.',
  'bool solution(string spell)',
  ['spell 은 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["level"], true], [["desk"], false]],
  [[["a"], true], [["ab"], false], [["abba"], true], [["abca"], false]],
  ['앞에서 읽으나 뒤에서 읽으나 같은지 보는 문제다.',
    '글자가 10만 개까지다. 양끝에서 한 번씩만 비교하면 빠르다.',
    '글자는 spell[i] 로 바로 볼 수 있다. 왼쪽 위치, 오른쪽 위치 상자 두 개.',
    '1) 왼쪽 = 0, 오른쪽 = 마지막 번호\n2) 두 글자가 다르면 false\n3) 왼쪽은 +1, 오른쪽은 -1\n4) 둘이 만날 때까지 같았으면 true'],
  `
for (int l = 0, r = spell.Length - 1; l < r; l++, r--) if (spell[l] != spell[r]) return false;
return true;
`);

add(2, 'rle', '채팅 압축',
  '같은 글자가 이어지면 "글자+개수"로 줄여 쓴다. 예: aaab → a3b1. 줄인 문자열을 return 한다.',
  'string solution(string chat)',
  ['chat 은 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["aaab"], "a3b1"], [["abc"], "a1b1c1"]],
  [[["z"], "z1"], [["aaaaaaaaaaaa"], "a12"], [["aabbaa"], "a2b2a2"]],
  ['같은 글자가 이어진 만큼을 「글자+개수」로 적는 문제다.',
    '글자가 10만 개다. 결과를 글자 += 로 계속 붙이면 느려서 StringBuilder(이어 쓰는 공책)를 쓴다.',
    'StringBuilder 하나와 「몇 번 이어졌나」를 세는 상자. 맨 위에 using System.Text; 를 적는다.',
    '1) 덩어리가 시작하는 곳 i 를 잡는다\n2) 같은 글자인 동안 j 를 늘린다\n3) 글자와 (j - i) 를 붙인다\n4) i = j 로 다음 덩어리로 간다'],
  `
var sb = new System.Text.StringBuilder();
for (int i = 0, j = 0; i < chat.Length; i = j)
{
    while (j < chat.Length && chat[j] == chat[i]) j++;
    sb.Append(chat[i]).Append(j - i);
}
return sb.ToString();
`);

add(2, 'rotate', '인벤토리 돌리기',
  '아이템이 한 줄로 있다. 오른쪽으로 k칸 돌린다. 끝에서 밀려난 아이템은 맨 앞으로 온다. 돌린 뒤의 배열을 return 한다.',
  'int[] solution(int[] items, int k)',
  ['items 의 길이는 1 이상 100,000 이하', 'k 는 0 이상 1,000,000,000 이하'],
  [[[[1, 2, 3, 4, 5], 2], [4, 5, 1, 2, 3]], [[[7, 8, 9], 0], [7, 8, 9]]],
  [[[[1, 2, 3], 3], [1, 2, 3]], [[[1, 2, 3, 4], 5], [4, 1, 2, 3]], [[[5], 1000000000], [5]]],
  ['모든 아이템을 오른쪽으로 k칸 옮기는 문제다. 끝을 넘으면 앞으로 돌아온다.',
    'k 가 10억일 수 있어 한 칸씩 k번 돌리면 너무 느리다. 칸 수만큼 돌면 제자리라는 점을 쓴다.',
    '같은 크기의 새 배열 하나.',
    '1) k = k % 칸 수\n2) i번 아이템은 (i + k) % 칸 수 자리로 간다\n3) 새 배열에 넣는다\n4) return 한다'],
  `
int n = items.Length;
var answer = new int[n];
for (int i = 0; i < n; i++) answer[(i + k % n) % n] = items[i];
return answer;
`);

add(2, 'rangesum', '구간 피해량',
  '전투 로그에 초마다 준 피해가 damage 에 있다. queries 의 각 원소 [L, R] 에 대해 L초부터 R초까지(포함, 1부터 셈) 피해 합을 순서대로 담아 return 한다.',
  'long[] solution(int[] damage, int[][] queries)',
  ['damage, queries 의 길이는 각각 1 이상 100,000 이하', '피해는 0 이상 10,000 이하', '1 ≤ L ≤ R ≤ damage 의 길이'],
  [[[[1, 2, 3, 4, 5], [[1, 3], [2, 5]]], [6, 14]], [[[9], [[1, 1]]], [9]]],
  [[[[5, 0, 5], [[1, 1], [2, 2], [3, 3]]], [5, 0, 5]], [[[10000, 10000, 10000, 10000], [[1, 4]]], [40000]], [[Array(100000).fill(10000), Array(20000).fill([1, 100000])], Array(20000).fill(1000000000)]],
  ['「L초부터 R초까지 합」을 여러 번 묻는 문제다.',
    '초가 10만 개, 질문도 10만 개다. 질문마다 일일이 더하면 100억 번이다.',
    '「처음부터 i번째까지의 합」을 미리 적어 둔 배열(누적 합).',
    '1) sum[0] = 0, sum[i] = sum[i-1] + damage[i-1]\n2) 질문 [L, R] 의 답은 sum[R] - sum[L-1]\n3) 답을 배열에 담아 return'],
  `
var sum = new long[damage.Length + 1];
for (int i = 0; i < damage.Length; i++) sum[i + 1] = sum[i] + damage[i];
return queries.Select(x => sum[x[1]] - sum[x[0] - 1]).ToArray();
`);


// ── 3. 정렬·해시 ──
add(3, 'ranking', '랭킹판',
  'names[i] 의 점수가 scores[i] 다. 점수가 높은 순서로, 점수가 같으면 닉네임 사전 순서로 정렬한 닉네임 배열을 return 한다.',
  'string[] solution(string[] names, int[] scores)',
  ['names, scores 의 길이는 같고 1 이상 100,000 이하', '닉네임은 소문자이고 서로 다르다'],
  [[[["bob", "ann", "cat"], [10, 20, 10]], ["ann", "bob", "cat"]], [[["zed"], [0]], ["zed"]]],
  [[[["d", "c", "b", "a"], [1, 1, 1, 1]], ["a", "b", "c", "d"]], [[["x", "y", "z"], [1, 3, 2]], ["y", "z", "x"]]],
  ['점수 높은 순, 점수가 같으면 이름 순으로 줄 세우는 문제다.',
    '사람이 10만 명이다. 직접 두 명씩 바꿔 가며 줄 세우면 느리다. 만들어져 있는 정렬을 쓴다.',
    '(이름, 점수)를 묶고 OrderByDescending(큰 것부터) 뒤에 ThenBy(둘째 기준)를 쓴다.',
    '1) 같은 번호의 이름과 점수를 묶는다\n2) 점수 큰 것부터\n3) 같으면 이름 순(StringComparer.Ordinal)\n4) 이름만 뽑아 return'],
  `
return names.Select((name, i) => (name, score: scores[i]))
    .OrderByDescending(x => x.score).ThenBy(x => x.name, StringComparer.Ordinal)
    .Select(x => x.name).ToArray();
`);

add(3, 'votes', '인기 스킨',
  '투표 용지마다 스킨 이름이 하나씩 적혀 있다. 가장 많이 나온 이름과 표 수를 "이름 표수" 꼴로 return 한다. 동률이면 사전 순서가 앞선 이름이다.',
  'string solution(string[] votes)',
  ['votes 의 길이는 1 이상 100,000 이하', '이름은 소문자 문자열'],
  [[[["red", "blue", "red", "gold"]], "red 2"], [[["b", "a"]], "a 1"]],
  [[[["x"]], "x 1"], [[["b", "b", "a", "a", "c"]], "a 2"], [[["z", "z", "z"]], "z 3"]],
  ['이름마다 몇 표인지 세고 1등을 고르는 문제다.',
    '표가 10만 장이다. 이름마다 처음부터 다시 세면 느리다. 한 번 보면서 센다.',
    'Dictionary<string, int>: 이름을 열쇠로, 표 수를 값으로 적는다.',
    '1) 표를 하나 볼 때마다 그 이름의 수를 1 늘린다\n2) 표 수가 많은 순, 같으면 이름 순\n3) 첫 번째를 "이름 표수" 로 return'],
  `
var c = new Dictionary<string, int>();
foreach (var s in votes) c[s] = c.GetValueOrDefault(s) + 1;
var best = c.OrderByDescending(x => x.Value).ThenBy(x => x.Key, StringComparer.Ordinal).First();
return $"{best.Key} {best.Value}";
`);

add(3, 'pair', '합이 맞는 두 조각',
  '조각들의 크기가 있다. 서로 다른 두 조각을 골라 크기 합이 정확히 target 이 되는 쌍이 있으면 true, 없으면 false 를 return 한다.',
  'bool solution(int[] pieces, int target)',
  ['pieces 의 길이는 2 이상 100,000 이하', '크기는 1 이상 1,000,000,000 이하', 'target 은 1 이상 2,000,000,000 이하'],
  [[[[2, 7, 11, 15], 9], true], [[[5, 1, 2], 10], false]],
  [[[[5, 5], 10], true], [[[1000000000, 1000000000], 2000000000], true], [[[4, 1, 2], 8], false], [[[...Array(99999).fill(1), 5], 3], false]],
  ['값 x 를 볼 때 「target - x 인 조각이 앞에 있었나」를 묻는 문제다.',
    '조각이 10만 개라 두 개씩 모두 짝지어 보면 50억 번이다.',
    'HashSet(본 적 있나 주머니)에 지금까지 본 값을 담는다.',
    '1) 값을 하나씩 본다\n2) target - x 가 주머니에 있으면 true\n3) 없으면 x 를 넣는다(넣기 전에 확인해야 자기 자신과 짝이 안 된다)\n4) 끝까지 없으면 false'],
  `
var seen = new HashSet<int>();
foreach (var x in pieces) { if (seen.Contains(target - x)) return true; seen.Add(x); }
return false;
`);

add(3, 'anagram', '글자 섞기 마법',
  '두 단어가 같은 글자를 같은 개수만큼 가졌으면(순서만 다르면) true, 아니면 false 를 return 한다.',
  'bool solution(string a, string b)',
  ['a, b 는 길이 1 이상 100,000 이하의 소문자 단어'],
  [[["listen", "silent"], true], [["aab", "abb"], false]],
  [[["a", "a"], true], [["ab", "abc"], false], [["aabbcc", "abcabc"], true], [["abc", "abd"], false]],
  ['두 단어에 글자가 똑같은 개수씩 들어 있는지 보는 문제다.',
    '글자가 10만 개면 정렬해 보거나 개수를 세도 충분히 빠르다.',
    '글자 배열 두 개(ToCharArray). 정렬해서 비교한다.',
    '1) 길이가 다르면 false\n2) 두 단어의 글자를 각각 정렬\n3) 같은지 비교해 return'],
  `
return a.OrderBy(c => c).SequenceEqual(b.OrderBy(c => c));
`);

add(3, 'meeting', '길드 출석',
  '어제 접속한 길드원 번호와 오늘 접속한 길드원 번호가 있다. 이틀 모두 접속한 번호를 작은 순서로 담아 return 한다. 없으면 빈 배열이다.',
  'int[] solution(int[] yesterday, int[] today)',
  ['각 배열의 길이는 1 이상 100,000 이하', '한 배열 안에서는 번호가 겹치지 않는다'],
  [[[[3, 1, 5], [5, 2, 3]], [3, 5]], [[[1], [2]], []]],
  [[[[10, 9, 8], [8, 9, 10]], [8, 9, 10]], [[[4], [4]], [4]], [[[100, 2], [2, 7]], [2]]],
  ['어제와 오늘 둘 다 있는 번호를 작은 순서로 내는 문제다.',
    '번호가 각각 10만 개다. 하나씩 상대 배열 전체를 뒤지면 100억 번이다.',
    'HashSet 에 어제 번호를 담고, 오늘 번호가 거기 있는지 본다.',
    '1) 어제를 HashSet 에 담는다\n2) 오늘 중 있는 것만 모은다\n3) 정렬한다\n4) 배열로 return'],
  `
var set = new HashSet<int>(yesterday);
return today.Where(set.Contains).OrderBy(x => x).ToArray();
`);


// ── 4. 스택·큐 ──
add(4, 'bracket', '괄호 봉인',
  '( ) [ ] { } 로만 된 문자열이 올바르게 열리고 닫혔으면 true, 아니면 false 를 return 한다.',
  'bool solution(string s)',
  ['s 는 길이 1 이상 100,000 이하의 괄호 문자열'],
  [[["([]){}"], true], [["([)]"], false]],
  [[["("], false], [[")("], false], [["{[()()]}"], true], [["((((("], false]],
  ['괄호가 짝이 맞게 열리고 닫혔는지 보는 문제다. 가장 나중에 연 것이 가장 먼저 닫혀야 한다.',
    '글자가 10만 개다. 처음부터 한 번만 보면 된다.',
    'Stack<char>(접시 더미): 여는 괄호를 쌓는다.',
    '1) 여는 괄호는 Push\n2) 닫는 괄호면 맨 위가 짝인지 본다(비었으면 false)\n3) 짝이면 Pop\n4) 끝났을 때 비어 있으면 true'],
  `
var st = new Stack<char>();
foreach (var c in s)
{
    if (c == '(' || c == '[' || c == '{') st.Push(c);
    else if (st.Count == 0 || st.Pop() != (c == ')' ? '(' : c == ']' ? '[' : '{')) return false;
}
return st.Count == 0;
`);

add(4, 'undo', '되돌리기',
  '편집기에서 "add X" 는 숫자 X를 쌓고, "undo" 는 마지막으로 쌓은 것을 지운다. 지울 것이 없으면 아무 일도 없다. 마지막에 남은 수의 합을 return 한다.',
  'long solution(string[] commands)',
  ['commands 의 길이는 1 이상 100,000 이하', 'X 는 1 이상 1,000,000 이하'],
  [[[["add 3", "add 5", "undo", "add 2"]], 5], [[["undo"]], 0]],
  [[[["add 1", "undo"]], 0], [[["undo", "add 4", "add 4"]], 8], [[Array(3000).fill("add 1000000")], 3000000000]],
  ['명령대로 수를 쌓고 지운 뒤, 남은 수를 더하는 문제다.',
    '명령이 10만 개다. 합이 1000억까지 커져서 long 이 필요하다.',
    'Stack<long>: 마지막에 넣은 것을 지우기 좋다.',
    '1) "add X" 면 X 를 Push\n2) "undo" 면 Count 가 0 보다 클 때만 Pop\n3) 끝나면 모두 더해 return'],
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

add(4, 'queue', '매칭 대기열',
  '대기열 명령을 처리한다. "join 이름" 은 뒤에 세우고, "match" 는 앞의 두 명을 빼서 "이름1 이름2" 를 결과에 담는다. 두 명이 안 되면 "wait" 를 담고 아무도 빼지 않는다. 결과 배열을 return 한다.',
  'string[] solution(string[] commands)',
  ['commands 의 길이는 1 이상 100,000 이하', 'match 는 적어도 한 번 나온다'],
  [[[["join a", "match", "join b", "match"]], ["wait", "a b"]], [[["match"]], ["wait"]]],
  [[[["join x", "join y", "join z", "match", "match"]], ["x y", "wait"]], [[["join a", "join b", "join c", "join d", "match", "match"]], ["a b", "c d"]]],
  ['먼저 줄 선 사람 둘을 짝지어 내보내는 문제다.',
    '명령이 10만 개다. List 의 맨 앞을 지우면 뒤를 모두 당겨야 해서 느리다.',
    'Queue<string>(줄서기)와 결과를 담을 List<string>.',
    '1) "join 이름" 이면 Enqueue\n2) "match" 면 두 명 이상인지 본다\n3) 두 번 Dequeue 해서 결과에 담는다\n4) 모자라면 "wait" 를 담는다'],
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

add(4, 'taller', '다음 강한 적',
  '적들이 한 줄로 온다. 각 적에 대해, 뒤에 오는 적 중 처음으로 자신보다 강한 적의 강함을 구해 담는다. 없으면 -1. 그 배열을 return 한다.',
  'int[] solution(int[] power)',
  ['power 의 길이는 1 이상 100,000 이하', '강함은 1 이상 1,000,000 이하'],
  [[[[2, 1, 5, 3]], [5, 5, -1, -1]], [[[9]], [-1]]],
  [[[[1, 2, 3]], [2, 3, -1]], [[[3, 2, 1]], [-1, -1, -1]], [[[2, 2, 2, 3]], [3, 3, 3, -1]], [[Array(100000).fill(5)], Array(100000).fill(-1)]],
  ['각 적의 뒤쪽에서 처음 만나는 더 센 적을 찾는 문제다.',
    '적이 10만 명이라 한 명마다 뒤를 다 훑으면 50억 번까지 걸린다.',
    'Stack<int> 에 「아직 답을 못 찾은 자리 번호」를 쌓아 둔다.',
    '1) 왼쪽부터 본다\n2) 지금 값이 맨 위 자리의 값보다 크면, 그 자리의 답이 지금 값이다. Pop 하고 반복\n3) 지금 자리 번호를 Push\n4) 끝까지 남은 자리는 -1'],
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

add(4, 'circle', '폭탄 돌리기',
  '1번부터 n번까지 둥글게 앉는다. 1번부터 세어 k번째 사람이 빠지고, 그 다음 사람부터 다시 센다. 마지막에 남는 번호를 return 한다.',
  'int solution(int n, int k)',
  ['n, k 는 각각 1 이상 1,000 이하'],
  [[[5, 2], 3], [[1, 7], 1]],
  [[[7, 3], 4], [[5, 1], 5], [[6, 7], 5]],
  ['둥글게 앉아 k번째마다 한 명씩 빠질 때 마지막 사람을 찾는 문제다.',
    '사람과 k 가 1,000 이하라 그대로 따라 해 봐도 100만 번이다.',
    'Queue<int>: 앞에서 빼서 뒤에 다시 넣으면 원을 한 칸 돈 것과 같다.',
    '1) 1부터 n 까지 넣는다\n2) k-1 번은 빼서 다시 넣는다\n3) k번째는 빼기만 한다\n4) 하나 남으면 return'],
  `
var q = new Queue<int>(Enumerable.Range(1, n));
while (q.Count > 1)
{
    for (int i = 0, skip = (k - 1) % q.Count; i < skip; i++) q.Enqueue(q.Dequeue());
    q.Dequeue();
}
return q.Peek();
`);


// ── 5. 완전탐색·DFS/BFS ──
add(5, 'three', '세 장의 카드',
  '카드들에서 서로 다른 3장을 골라 합이 m 을 넘지 않으면서 가장 큰 값을 return 한다. 그런 조합은 항상 있다.',
  'int solution(int[] cards, int m)',
  ['cards 의 길이는 3 이상 100 이하', '카드 값은 1 이상 100,000 이하'],
  [[[[5, 6, 7, 8, 9], 21], 21], [[[1, 2, 3], 100], 6]],
  [[[[2, 3, 4, 5], 10], 10], [[[10, 9, 8, 7, 6], 25], 25], [[[93, 181, 245, 214], 500], 488]],
  ['카드 3장을 고르는 모든 방법을 해 보는 문제다.',
    '카드가 100장이면 3장 고르는 방법이 약 16만 가지라 전부 해 봐도 된다.',
    '배열만 있으면 된다. for 를 세 겹으로 쓴다.',
    '1) 첫 장 i, 둘째 j(i 뒤), 셋째 k(j 뒤)\n2) 합이 m 이하이면 지금까지 최댓값과 비교\n3) 최댓값을 return'],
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

add(5, 'subset', '배낭 조합 세기',
  '아이템들의 무게가 있다. 아이템을 하나 이상 골라 무게 합이 정확히 t 가 되는 경우의 수를 return 한다.',
  'int solution(int[] weights, int t)',
  ['weights 의 길이는 1 이상 20 이하', '무게는 1 이상 100,000 이하', 't 는 1 이상 1,000,000 이하'],
  [[[[1, 4, 2, 3], 5], 2], [[[3], 3], 1]],
  [[[[1, 2, 3], 10], 0], [[[1, 1, 1, 1], 2], 6], [[Array(20).fill(1), 10], 184756]],
  ['아이템마다 「넣는다 / 안 넣는다」를 모두 해 보고 합이 t 인 경우를 세는 문제다.',
    '아이템이 20개면 경우가 약 100만 가지라 전부 해 봐도 된다.',
    '재귀 함수(자기를 다시 부르는 함수) 하나.',
    '1) 함수에 「몇 번째 아이템」과 「지금 합」을 넘긴다\n2) 아이템을 다 봤으면 합이 t 인지 센다\n3) 넣는 경우, 안 넣는 경우로 두 번 부른다'],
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

add(5, 'island', '섬 세기',
  '지도에서 \'1\'은 땅, \'0\'은 바다다. 상하좌우로 이어진 땅은 한 섬이다. 섬이 몇 개인지 return 한다.',
  'int solution(string[] map)',
  ['map 의 세로, 가로는 각각 1 이상 100 이하', 'map 의 원소는 0과 1로 된 같은 길이의 문자열'],
  [[[["1100", "0100", "0011"]], 2], [[["0"]], 0]],
  [[[["10", "01"]], 2], [[["111", "101", "111"]], 1], [[Array(100).fill("1".repeat(100))], 1]],
  ['상하좌우로 붙은 땅 덩어리가 몇 개인지 세는 문제다.',
    '칸이 많아야 1만 개다. 칸마다 한 번씩만 가면 된다.',
    '가 본 칸 표시와, 다음에 갈 칸을 담는 Stack 또는 Queue.',
    '1) 모든 칸을 본다\n2) 아직 안 가 본 땅이면 개수를 1 늘린다\n3) 그 칸에서 상하좌우로 퍼지며 모두 가 봤다고 표시한다'],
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

add(5, 'maze', '던전 탈출',
  '왼쪽 위에서 오른쪽 아래까지 가는 가장 적은 칸 수를 return 한다(시작 칸과 도착 칸 포함). \'.\' 은 길, \'#\' 은 벽이다. 갈 수 없으면 -1.',
  'int solution(string[] map)',
  ['map 의 세로, 가로는 각각 1 이상 100 이하', '시작 칸과 도착 칸은 길이다'],
  [[[["...", "##.", "..."]], 5], [[[".#", "#."]], -1]],
  [[[["."]], 1], [[["....."]], 5], [[["....", ".##.", "...."]], 6], [[Array(100).fill(".".repeat(100))], 199]],
  ['가장 적은 칸으로 도착하는 길을 찾는 문제다.',
    '칸이 1만 개다. 모든 길을 끝까지 다 가 보면 너무 느리다.',
    'BFS(가까운 곳부터 퍼지기): Queue 와 「몇 걸음인지」 적는 배열.',
    '1) 시작 칸을 1걸음으로 적고 줄에 넣는다\n2) 꺼내서 상하좌우 중 길이고 안 가 본 칸에 +1 을 적고 넣는다\n3) 도착 칸의 걸음을 return, 안 갔으면 -1'],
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

add(5, 'infect', '감염 퍼지기',
  '캐릭터 n명이 있고 friends 의 각 원소 [a, b] 는 서로 친구다. 1번이 감염되면 친구를 따라 계속 퍼진다. 1번을 빼고 감염되는 사람 수를 return 한다.',
  'int solution(int n, int[][] friends)',
  ['n 은 1 이상 10,000 이하', 'friends 의 길이는 0 이상 50,000 이하'],
  [[[4, [[1, 2], [2, 3]]], 2], [[3, [[2, 3]]], 0]],
  [[[1, []], 0], [[5, [[5, 4], [4, 3], [3, 2], [2, 1]]], 4], [[4, [[1, 2], [2, 3], [3, 1], [4, 4]]], 2]],
  ['1번에서 친구를 따라 닿을 수 있는 사람이 몇 명인지 세는 문제다.',
    '사람 1만 명, 친구 관계 5만 개다. 사람마다 관계 전체를 뒤지면 5억 번이다.',
    '사람마다 「내 친구 목록」(List)을 만든다. 그리고 가 본 사람 표시.',
    '1) 관계마다 양쪽 목록에 서로를 넣는다\n2) 1번부터 친구를 따라가며 표시한다\n3) 표시한 수에서 1(자신)을 뺀다'],
  `
var g = Enumerable.Range(0, n + 1).Select(_ => new List<int>()).ToArray();
foreach (var e in friends) { g[e[0]].Add(e[1]); g[e[1]].Add(e[0]); }
var seen = new HashSet<int> { 1 };
var st = new Stack<int>(); st.Push(1);
while (st.Count > 0)
    foreach (var next in g[st.Pop()]) if (seen.Add(next)) st.Push(next);
return seen.Count - 1;
`);


// ── 6. 그리디·DP ──
add(6, 'coins', '거스름 골드',
  '500, 100, 50, 10 골드 동전이 충분히 있다. n 골드를 거슬러 줄 때 필요한 최소 동전 수를 return 한다.',
  'int solution(int n)',
  ['n 은 10 이상 1,000,000,000 이하의 10의 배수'],
  [[[660], 4], [[10], 1]],
  [[[500], 1], [[490], 9], [[1000000000], 2000000]],
  ['동전 수가 가장 적게 n 골드를 만드는 문제다.',
    'n 이 10억이라 1골드씩 따져 보면 느리다.',
    '동전 값을 담은 배열 하나.',
    '1) 큰 동전부터 본다\n2) n / 동전 만큼 개수에 더한다\n3) n %= 동전 (남은 돈)\n작은 동전으로 큰 동전이 딱 나누어떨어져서 이 방법이 맞는다'],
  `
int count = 0;
foreach (var c in new[] { 500, 100, 50, 10 }) { count += n / c; n %= c; }
return count;
`);

add(6, 'rooms', '레이드 방 예약',
  '레이드마다 [시작 시각, 끝 시각] 이 있다. 방은 하나다. 겹치지 않게 가장 많이 열 수 있는 개수를 return 한다. 끝난 시각에 바로 다음 것을 시작할 수 있다.',
  'int solution(int[][] raids)',
  ['raids 의 길이는 1 이상 100,000 이하', '0 ≤ 시작 < 끝 ≤ 1,000,000,000'],
  [[[[[1, 3], [2, 4], [3, 5]]], 2], [[[[0, 1]]], 1]],
  [[[[[0, 10], [1, 2], [3, 4]]], 2], [[[[1, 2], [2, 3], [3, 4], [4, 5]]], 4], [[[[5, 6], [5, 6], [5, 6]]], 1]],
  ['시간이 겹치지 않게 레이드를 가장 많이 고르는 문제다.',
    '레이드가 10만 개라 모든 고르는 방법은 해 볼 수 없다. 한 번 줄 세우고 한 번 훑는다.',
    'raids 를 정렬한다. 무엇을 기준으로 줄 세울지가 핵심이다(일찍 끝나는 것부터).',
    '1) 끝나는 시각이 이른 순으로 정렬\n2) 마지막으로 고른 것의 끝 시각을 기억\n3) 시작이 그 시각 이후면 고르고 개수 +1'],
  `
int count = 0, end = 0;
foreach (var r in raids.OrderBy(r => r[1]).ThenBy(r => r[0]))
    if (r[0] >= end) { count++; end = r[1]; }
return count;
`);

add(6, 'stairs', '점프 방법',
  '캐릭터는 한 번에 1칸 또는 2칸 점프한다. n칸을 정확히 올라가는 방법의 수를 1,000,000,007 로 나눈 나머지를 return 한다.',
  'int solution(int n)',
  ['n 은 1 이상 1,000,000 이하'],
  [[[3], 3], [[1], 1]],
  [[[2], 2], [[5], 8], [[10], 89], [[45], 836311896]],
  ['1칸, 2칸을 섞어 n칸을 오르는 방법이 몇 가지인지 세는 문제다.',
    'n 이 100만이라 갈라질 때마다 다시 계산하면 너무 느리다. 한 번씩만 계산한다.',
    '바로 앞의 답 두 개만 기억하면 된다(DP: 작은 답을 적어 두고 다시 쓰기).',
    '1) n칸 방법 = (n-1칸 방법) + (n-2칸 방법)\n2) 작은 n 부터 차례로 계산\n3) 더할 때마다 1,000,000,007 로 나눈 나머지만 남긴다'],
  `
long a = 1, b = 1;
for (int i = 2; i <= n; i++) (a, b) = (b, (a + b) % 1000000007);
return (int)b;
`);

add(6, 'loot', '건너뛰며 줍기',
  '상자들이 한 줄로 있고 gold[i] 는 i번째 상자의 골드다. 붙어 있는 두 상자를 함께 열 수는 없다. 얻을 수 있는 골드의 최댓값을 return 한다.',
  'long solution(int[] gold)',
  ['gold 의 길이는 1 이상 100,000 이하', '골드는 0 이상 1,000,000,000 이하'],
  [[[[1, 2, 3, 1]], 4], [[[5]], 5]],
  [[[[3, 9]], 9], [[[2, 7, 9, 3, 1]], 12], [[[10, 1, 1, 10]], 20], [[[1000000000, 0, 1000000000, 0, 1000000000]], 3000000000]],
  ['붙어 있는 상자는 함께 못 여는 조건에서 골드를 가장 많이 얻는 문제다.',
    '상자가 10만 개라 모든 고르는 방법은 해 볼 수 없다. 합이 커져서 long 을 쓴다.',
    '「두 칸 전까지의 최댓값」과 「바로 앞까지의 최댓값」 상자 두 개.',
    '1) 지금 상자를 열면: 두 칸 전 최댓값 + 지금 골드\n2) 안 열면: 바로 앞 최댓값\n3) 둘 중 큰 것이 새 최댓값'],
  `
long prev = 0, best = 0;
foreach (var x in gold) (prev, best) = (best, Math.Max(best, prev + x));
return best;
`);

add(6, 'mincoin', '이상한 동전',
  'coins 에 적힌 값의 동전이 충분히 있다. 정확히 m 을 만드는 최소 동전 수를 return 한다. 만들 수 없으면 -1.',
  'int solution(int[] coins, int m)',
  ['coins 의 길이는 1 이상 100 이하', '동전 값은 1 이상 10,000 이하', 'm 은 1 이상 10,000 이하'],
  [[[[1, 3, 4], 6], 2], [[[2], 3], -1]],
  [[[[5, 7], 11], -1], [[[1, 10, 25], 30], 3], [[[1, 10000], 10000], 1]],
  ['주어진 동전들로 정확히 m 을 만들 때 가장 적은 개수를 찾는 문제다.',
    '큰 동전부터 고르면 틀릴 수 있다(동전 1, 3, 4 로 6 만들기). m × 동전 종류가 100만이라 하나씩 계산해도 된다.',
    'need[v] = 「v 원을 만드는 가장 적은 개수」를 적는 배열.',
    '1) need[0] = 0, 나머지는 아주 큰 값\n2) v 를 1부터 m 까지, 동전 c 마다 need[v-c] + 1 중 가장 작은 것\n3) 큰 값 그대로면 -1'],
  `
var need = Enumerable.Repeat(1000000, m + 1).ToArray();
need[0] = 0;
for (int v = 1; v <= m; v++)
    foreach (var x in coins) if (x <= v) need[v] = Math.Min(need[v], need[v - x] + 1);
return need[m] >= 1000000 ? -1 : need[m];
`);

module.exports = { STAGES, PROBLEMS: P, source };
