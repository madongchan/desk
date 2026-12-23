// 직접 지어낸 연습 문제. 다른 사이트 문제를 옮겨 오지 않는다.
// 문제는 solution 함수 하나를 채우는 꼴이다. ex: 화면에 보이는 예, tests: 제출할 때만 쓰는 숨은 테스트. [인자 배열, 반환값]
// hints: 문제 다시 말하기 → 입력 크기와 허용 시간 → 자료구조 → 풀이 순서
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
  ['배열에 있는 수를 모두 더하면 된다.',
    '수가 1000개, 값이 100 이하라 합은 10만이다. int 로 충분하고 한 번 훑으면 된다.',
    '자료구조는 배열 하나면 된다. 저장하지 않고 더해 가도 된다.',
    '1) 합 변수를 0으로 둔다 2) 배열을 처음부터 본다 3) 합 변수에 하나씩 더한다 4) return 한다'],
  `
return potions.Sum();
`);

add(1, 'evenfloor', '짝수 층 계단',
  '1층부터 n층까지 있다. 짝수 층에만 보물이 있고 k층의 보물 값은 k다. 보물 값의 합을 return 한다.',
  'long solution(int n)',
  ['n 은 1 이상 100,000 이하'],
  [[[5], 6], [[1], 0]],
  [[[2], 2], [[10], 30], [[100000], 2500050000]],
  ['1부터 N까지 중 짝수만 더한다.',
    'N이 10만이면 합이 25억을 넘는다. int 범위(약 21억)를 넘으니 주의한다.',
    '자료구조는 필요 없다. 합을 담을 변수의 타입만 고른다.',
    '1) long 합을 0으로 둔다 2) 2부터 2씩 늘리며 n까지 더한다 3) 합을 return 한다'],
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
  ['번호마다 조건을 보고 말 하나를 정해 배열에 담는다.',
    'N이 1000이라 반복 한 번이면 된다.',
    '길이가 n 인 string 배열을 만든다. 나머지 연산자 % 를 쓴다.',
    '1) 1부터 n까지 반복 2) 15의 배수를 가장 먼저 검사 3) 그다음 3, 5 4) 나머지는 번호를 문자열로'],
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
  ['줄 번호만큼 별을 이은 문자열을 만든다.',
    'N이 100이라 이중 반복이어도 1만 번이다.',
    '문자열을 반복해 만드는 방법(new string)을 떠올린다.',
    '1) 길이 n 배열을 만든다 2) i를 1부터 n까지 3) 별 i개짜리 문자열을 담는다'],
  `
return Enumerable.Range(1, n).Select(i => new string('*', i)).ToArray();
`);

add(1, 'levelup', '레벨 업',
  '경험치 exp 를 얻었다. 1레벨에서 2레벨은 10, 2에서 3은 20, k레벨에서 k+1레벨은 10×k 가 필요하다. 지금 1레벨이라면 몇 레벨이 되는지 return 한다.',
  'int solution(int exp)',
  ['exp 는 0 이상 1,000,000,000 이하'],
  [[[35], 3], [[0], 1]],
  [[[10], 2], [[9], 1], [[60], 4], [[1000000000], 14142]],
  ['필요한 만큼 빼면서 몇 번 올라갈 수 있는지 센다.',
    'X가 10억이어도 필요량이 점점 커져 약 1만4천 번이면 끝난다.',
    '자료구조는 필요 없다. 남은 경험치와 레벨 두 변수다.',
    '1) level=1 2) exp 가 10×level 이상이면 그만큼 빼고 level 증가 3) 모자라면 멈추고 return'],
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
  ['가장 큰 값과 그 값이 처음 나온 위치를 찾는다.',
    'N이 10만이니 한 번 훑는 방법(O(N))이 좋다. 사람마다 다시 훑으면 100억 번이다.',
    '배열 하나와 "지금까지 최고의 위치" 변수 하나.',
    '1) 최고 위치를 0으로 2) 1번부터 훑으며 더 클 때만(같으면 말고) 위치 갱신 3) 값과 위치+1 을 배열로 return'],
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
  ['앞뒤 대칭인 문자열인지 본다.',
    '길이 10만이면 양끝에서 한 번씩만 비교하면 된다. 문자열을 + 로 뒤집어 붙이면 느리다.',
    '문자열은 s[i] 로 글자를 바로 볼 수 있다. 위치 변수 둘을 쓴다.',
    '1) 왼쪽=0, 오른쪽=끝 2) 글자가 다르면 false 3) 안쪽으로 좁힌다 4) 끝까지 같으면 true'],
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
  ['연속한 같은 글자 덩어리마다 글자와 길이를 쓴다.',
    '길이 10만. 결과를 string += 로 만들면 느리니 StringBuilder 를 쓴다.',
    'System.Text.StringBuilder 와 개수 변수.',
    '1) 덩어리 시작 i를 잡는다 2) 같은 글자인 동안 j를 늘린다 3) 글자와 j-i 를 붙인다 4) i=j 로 넘어간다'],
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
  ['각 아이템이 K칸 뒤 어느 자리에 가는지 구한다.',
    'K가 10억이라 한 칸씩 K번 돌리면 시간 초과다. N번 돌면 제자리라는 점을 본다.',
    '결과 배열을 하나 더 만든다.',
    '1) k %= 길이 2) i번 아이템은 (i+k)%길이 자리 3) 결과 배열에 넣고 return'],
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
  ['구간 합을 여러 번 묻는다.',
    'N, Q가 각각 10만이라 질문마다 구간을 더하면 최대 100억 번이다. 질문 하나를 바로 답해야 한다.',
    '"처음부터 i번째까지 합" 배열을 미리 만든다(누적 합).',
    '1) sum[0]=0, sum[i]=sum[i-1]+damage[i-1] 2) 질문마다 답은 sum[R]-sum[L-1] 3) 답 배열에 담아 return'],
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
  ['두 가지 기준으로 순서를 매긴다.',
    'N이 10만이니 정렬(O(N log N))을 쓴다. 직접 만든 버블 정렬은 시간 초과다.',
    '(닉네임, 점수) 를 묶어 LINQ 의 OrderByDescending / ThenBy.',
    '1) 같은 번호의 이름과 점수를 묶는다 2) 점수 내림차순 3) 같으면 StringComparer.Ordinal 로 이름 4) 이름만 뽑아 return'],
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
  ['이름별로 몇 번 나왔는지 센다.',
    'N이 10만이라 이름마다 전체를 다시 세면 안 된다.',
    'Dictionary<string,int> 로 센다.',
    '1) 이름을 볼 때마다 count[name]++ 2) 다 센 뒤 표수 내림차순, 이름 오름차순으로 첫 번째를 고른다'],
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
  ['어떤 값 x를 볼 때 target-x 가 다른 자리에 있는지 묻는 문제다.',
    'N이 10만이라 모든 쌍(50억)을 보면 시간 초과다.',
    'HashSet 에 "지금까지 본 값"을 담으면 있는지 바로 안다.',
    '1) 값을 하나씩 본다 2) target-x 가 집합에 있으면 true 3) 없으면 x를 넣는다(넣기 전에 확인해야 자기 자신과 짝이 안 된다)'],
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
  ['글자 종류별 개수가 두 단어에서 같은지 본다.',
    '길이 10만이면 정렬이나 개수 세기 모두 충분하다.',
    '정렬해서 비교하거나, 크기 26 배열로 센다.',
    '1) 길이가 다르면 false 2) 두 단어의 글자를 각각 정렬 3) 같은지 비교'],
  `
return a.OrderBy(c => c).SequenceEqual(b.OrderBy(c => c));
`);

add(3, 'meeting', '길드 출석',
  '어제 접속한 길드원 번호와 오늘 접속한 길드원 번호가 있다. 이틀 모두 접속한 번호를 작은 순서로 담아 return 한다. 없으면 빈 배열이다.',
  'int[] solution(int[] yesterday, int[] today)',
  ['각 배열의 길이는 1 이상 100,000 이하', '한 배열 안에서는 번호가 겹치지 않는다'],
  [[[[3, 1, 5], [5, 2, 3]], [3, 5]], [[[1], [2]], []]],
  [[[[10, 9, 8], [8, 9, 10]], [8, 9, 10]], [[[4], [4]], [4]], [[[100, 2], [2, 7]], [2]]],
  ['두 모음의 겹치는 부분을 정렬해 낸다.',
    '각 10만이면 하나씩 다른 배열 전체를 뒤지는 방법은 100억 번이다.',
    'HashSet 에 한쪽을 담고 다른 쪽을 확인한다.',
    '1) 어제를 HashSet 으로 2) 오늘 중 있는 것만 모은다 3) 정렬 4) 배열로 return'],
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
  ['가장 최근에 연 괄호가 가장 먼저 닫혀야 한다.',
    '길이 10만. 한 번 훑는 O(N).',
    'Stack<char>.',
    '1) 여는 괄호는 넣는다 2) 닫는 괄호면 꼭대기가 짝인지 확인(비었으면 실패) 3) 끝났을 때 비어 있어야 true'],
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
  ['명령대로 쌓고 지운 뒤 남은 것을 더한다.',
    '명령 10만 개. 합은 1000억까지 되니 long 이 필요하다.',
    'Stack<long>.',
    '1) 명령을 하나씩 본다. add 면 Push 2) undo 면 Count 를 확인하고 Pop 3) 마지막에 합'],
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
  ['먼저 온 사람이 먼저 나간다.',
    '명령 10만 개. List 의 맨 앞을 RemoveAt(0) 하면 매번 당겨 느리다.',
    'Queue<string>.',
    '1) join 이면 Enqueue 2) match 면 Count>=2 확인 3) Dequeue 두 번 해서 결과 List 에 4) 아니면 wait'],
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
  ['각 자리마다 오른쪽에서 처음 만나는 더 큰 수를 찾는다.',
    'N이 10만이라 자리마다 오른쪽을 훑으면 최악 50억 번이다.',
    '"아직 답을 못 찾은 자리 번호"를 Stack<int> 에 둔다.',
    '1) 왼쪽부터 본다 2) 지금 값이 꼭대기 자리의 값보다 크면 그 자리의 답은 지금 값, Pop 반복 3) 지금 자리를 Push 4) 남은 것은 -1'],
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
  ['돌아가며 세다가 K번째를 빼는 일을 한 명 남을 때까지 한다.',
    'N, K가 1000이라 그대로 흉내 내도 100만 번이다.',
    'Queue<int> 로 원을 흉내 낸다. 앞에서 빼서 뒤에 붙이면 한 칸 돈 것이다.',
    '1) 1..n 을 넣는다 2) k-1 번은 빼서 다시 넣는다 3) k번째는 빼기만 4) 하나 남으면 return'],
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
  ['3장 조합을 전부 만들어 본다.',
    '카드가 100장이면 조합이 약 16만 개라 모두 봐도 된다.',
    '배열과 삼중 반복문.',
    '1) i<j<k 로 세 장 고르기 2) 합이 m 이하이면 최댓값 갱신 3) return'],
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
  ['각 아이템을 넣거나 빼는 모든 경우를 본다.',
    '아이템이 20개면 경우가 약 100만(2^20)이라 전부 봐도 된다.',
    '재귀 함수(DFS) 또는 비트마스크.',
    '1) 함수(i, 합) 2) i 가 끝이면 합==t 인지 센다 3) 넣는 경우와 빼는 경우로 두 번 호출'],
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
  ['이어진 땅 덩어리의 개수를 센다.',
    '칸이 최대 1만 개. 칸마다 한 번씩만 방문하면 된다.',
    '방문 표시 + DFS(Stack) 또는 BFS(Queue).',
    '1) 모든 칸을 본다 2) 방문 안 한 땅이면 개수+1 3) 거기서 상하좌우로 퍼지며 0으로 바꾼다'],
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
  ['한 칸씩 움직일 때의 최단 거리다.',
    '칸 1만 개. 모든 경로를 다 가 보면(DFS로 전부) 시간 초과다.',
    '최단 거리는 BFS. Queue 와 거리 배열.',
    '1) 시작 거리를 1로 넣는다 2) 꺼내서 상하좌우 중 길이고 안 가 본 칸에 거리+1 3) 도착 거리를 return, 안 갔으면 -1'],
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
  ['1번에서 선을 따라 닿을 수 있는 점의 수를 센다.',
    '사람 1만, 관계 5만. 사람마다 관계 전체를 뒤지면 5억 번이다.',
    '사람마다 친구 List 를 두는 인접 리스트 + BFS/DFS.',
    '1) 양방향으로 친구를 넣는다 2) 1번부터 탐색하며 방문 표시 3) 방문 수 - 1'],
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
  ['큰 동전, 작은 동전으로 n을 맞추되 개수를 가장 적게 한다.',
    'n이 10억이라 1골드씩 따지는 DP 는 무겁다.',
    '동전 배열 하나.',
    '1) 큰 동전부터 2) n/동전 만큼 더하고 3) n %= 동전. 작은 동전이 큰 동전의 약수라 이 방법이 맞는다'],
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
  ['겹치지 않는 구간을 최대한 많이 고른다.',
    'N이 10만이라 모든 조합은 불가능하다. 정렬 한 번 + 한 번 훑기.',
    'raids 를 정렬한다. 무엇을 기준으로 할지가 핵심이다.',
    '1) 끝 시각 순 정렬 2) 마지막으로 고른 끝 시각을 기억 3) 시작이 그 이상이면 고른다'],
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
  ['1과 2를 순서 있게 더해 n을 만드는 방법의 수다.',
    'n이 100만이라 재귀로 갈라지면 시간 초과다. O(n) 이어야 한다.',
    '앞의 두 값만 기억하면 된다(DP).',
    '1) f(n)=f(n-1)+f(n-2) 인 이유를 생각 2) 작은 값부터 계산 3) 더할 때마다 나머지'],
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
  ['이웃하지 않게 골라 합을 가장 크게 한다.',
    '상자가 10만 개라 모든 선택(2^N)은 불가능하다. 합이 커서 long.',
    '"여기까지 봤을 때 최댓값"을 두 칸만 기억한다.',
    '1) 상자마다 열기 = 두 칸 전 최댓값 + 지금 2) 안 열기 = 직전 최댓값 3) 둘 중 큰 것이 새 최댓값'],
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
  ['동전을 골라 m을 만들되 개수를 최소로 한다.',
    '큰 동전부터 고르는 방법은 틀릴 수 있다(1 3 4 로 6). m×동전 종류 = 100만이라 DP 가 된다.',
    'need[v] = v 를 만드는 최소 개수인 배열.',
    '1) need[0]=0, 나머지는 큰 값 2) v를 1부터 m까지, 동전 c마다 need[v-c]+1 중 최소 3) 큰 값 그대로면 -1'],
  `
var need = Enumerable.Repeat(1000000, m + 1).ToArray();
need[0] = 0;
for (int v = 1; v <= m; v++)
    foreach (var x in coins) if (x <= v) need[v] = Math.Min(need[v], need[v - x] + 1);
return need[m] >= 1000000 ? -1 : need[m];
`);

module.exports = { STAGES, PROBLEMS: P, source };
