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

add(1, 'heal', 'HP 회복',
  '지금 체력이 hp 이고 최대 체력이 max 다. 회복량이 potion 인 물약을 마신다. 체력은 최대 체력을 넘을 수 없다. 마신 뒤의 체력을 return 한다.\n\n예제 1: 50 + 30 = 80 이고 최대 100 을 안 넘어 80.\n예제 2: 90 + 30 = 120 이지만 최대가 100 이라 100.',
  'int solution(int hp, int potion, int max)',
  ['hp, potion, max 는 1 이상 10,000 이하', 'hp 는 max 이하'],
  [[[50, 30, 100], 80], [[90, 30, 100], 100]],
  [[[100, 1, 100], 100], [[1, 1, 2], 2], [[70, 30, 100], 100], [[1, 10000, 10000], 10000]],
  ['체력에 회복량을 더하되 최대 체력에서 멈추는 문제다.',
    '수가 모두 1만 이하라 한 번 계산하면 끝이다. int 로 충분하다.',
    '더한 값을 담는 상자 하나면 된다.',
    '1) hp + potion 을 구한다\n2) max 보다 크면 max 로 바꾼다 (Math.Min 을 써도 된다)\n3) return 한다'],
  `
return Math.Min(hp + potion, max);
`);

add(1, 'armor', '방어력 계산',
  '공격력이 attack, 방어력이 defense 다. 피해는 attack - defense 이고, 방어력이 아무리 높아도 최소 1은 들어간다. 피해를 return 한다.\n\n예제 1: 30 - 10 = 20.\n예제 2: 5 - 50 은 0 보다 작으므로 최소 피해 1.',
  'int solution(int attack, int defense)',
  ['attack, defense 는 0 이상 100,000 이하'],
  [[[30, 10], 20], [[5, 50], 1]],
  [[[0, 0], 1], [[10, 10], 1], [[11, 10], 1], [[100000, 0], 100000]],
  ['빼기를 하되 결과가 1보다 작으면 1로 하는 문제다.',
    '한 번 계산하면 된다.',
    '뺀 값을 담는 상자 하나.',
    '1) attack - defense 를 구한다\n2) 1보다 작으면 1\n3) return 한다 (Math.Max 를 써도 된다)'],
  `
return Math.Max(attack - defense, 1);
`);

add(1, 'parity', '홀짝 문',
  '문에 숫자 n 이 적혀 있다. 짝수면 "left", 홀수면 "right" 문으로 간다. 어느 문인지 return 한다.\n\n예제 1: 8 은 2로 나눈 나머지가 0 이라 짝수, "left".\n예제 2: 7 은 나머지가 1 이라 홀수, "right".',
  'string solution(int n)',
  ['n 은 0 이상 1,000,000,000 이하 (0 은 짝수다)'],
  [[[8], "left"], [[7], "right"]],
  [[[0], "left"], [[1], "right"], [[1000000000], "left"], [[999999999], "right"]],
  ['수가 짝수인지 홀수인지에 따라 글자를 고르는 문제다.',
    '수 하나만 보면 된다.',
    '상자가 따로 필요 없다. % 는 나눈 나머지를 구한다.',
    '1) n % 2 가 0 인지 본다\n2) 맞으면 "left"\n3) 아니면 "right" 를 return 한다'],
  `
return n % 2 == 0 ? "left" : "right";
`);

add(1, 'rank', '전투 등급',
  '점수가 90 이상이면 "S", 80 이상이면 "A", 70 이상이면 "B", 그 아래는 "C" 등급이다. 등급을 return 한다.\n\n예제 1: 95 는 90 이상이라 "S".\n예제 2: 70 은 80 미만이고 70 이상이라 "B".',
  'string solution(int score)',
  ['score 는 0 이상 100 이하'],
  [[[95], "S"], [[70], "B"]],
  [[[90], "S"], [[89], "A"], [[80], "A"], [[79], "B"], [[69], "C"], [[0], "C"], [[100], "S"]],
  ['점수가 어느 구간에 드는지 보는 문제다.',
    '비교 몇 번이면 끝난다.',
    '상자가 따로 필요 없다. if 를 위에서부터 차례로 쓴다.',
    '1) 90 이상이면 "S"\n2) 아니면 80 이상인지 → "A"\n3) 아니면 70 이상인지 → "B"\n4) 나머지는 "C"'],
  `
if (score >= 90) return "S";
if (score >= 80) return "A";
if (score >= 70) return "B";
return "C";
`);

add(1, 'passcount', '입장 인원',
  '플레이어들의 전투력이 scores 에 있다. 전투력이 cut 이상이면 던전에 들어갈 수 있다. 들어갈 수 있는 사람 수를 return 한다.\n\n예제 1: 50 이상은 80, 50 두 명 → 2.\n예제 2: 10 은 20 보다 작아 0.',
  'int solution(int[] scores, int cut)',
  ['scores 의 길이는 1 이상 100,000 이하', '전투력과 cut 은 0 이상 1,000,000 이하'],
  [[[[80, 30, 50], 50], 2], [[[10], 20], 0]],
  [[[[5], 5], 1], [[[1, 2, 3], 0], 3], [[Array(100000).fill(1000000), 1000000], 100000]],
  ['조건에 맞는 사람이 몇 명인지 세는 문제다.',
    '10만 명을 한 번씩 보면 된다.',
    '「지금까지 센 수」 상자 하나.',
    '1) 센 수 = 0\n2) foreach 로 전투력을 하나씩 본다\n3) cut 이상이면 1 더한다\n4) return 한다'],
  `
int count = 0;
foreach (var s in scores) if (s >= cut) count++;
return count;
`);

add(1, 'table', '강화 비용표',
  '1단계 강화 비용이 n 골드이고 k단계 비용은 n × k 골드다. 1단계부터 9단계까지의 비용을 순서대로 담아 return 한다.\n\n예제 1: n=2 면 2, 4, 6, … 18.\n예제 2: n=100 이면 100, 200, … 900.',
  'int[] solution(int n)',
  ['n 은 1 이상 1,000 이하'],
  [[[2], [2, 4, 6, 8, 10, 12, 14, 16, 18]], [[100], [100, 200, 300, 400, 500, 600, 700, 800, 900]]],
  [[[1], [1, 2, 3, 4, 5, 6, 7, 8, 9]], [[1000], [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000]]],
  ['n 의 1배부터 9배까지를 배열에 담는 문제다. 곱셈표와 같다.',
    '9번만 반복한다.',
    '칸이 9개인 int 배열.',
    '1) 길이 9 배열을 만든다\n2) k 를 1부터 9까지 반복\n3) k-1 번 칸에 n * k 를 넣는다\n4) return 한다'],
  `
var answer = new int[9];
for (int k = 1; k <= 9; k++) answer[k - 1] = n * k;
return answer;
`);

add(1, 'countdown', '카운트다운',
  '게임 시작 전에 n부터 1까지 세고 마지막에 "go" 를 외친다. 외치는 말을 순서대로 담아 return 한다.\n\n예제 1: n=3 이면 "3", "2", "1", "go".\n예제 2: n=1 이면 "1", "go".',
  'string[] solution(int n)',
  ['n 은 1 이상 1,000 이하'],
  [[[3], ["3", "2", "1", "go"]], [[1], ["1", "go"]]],
  [[[2], ["2", "1", "go"]], [[5], ["5", "4", "3", "2", "1", "go"]], [[10], ["10", "9", "8", "7", "6", "5", "4", "3", "2", "1", "go"]]],
  ['큰 수부터 거꾸로 세고 끝에 "go" 를 붙이는 문제다.',
    'n 은 1,000 이하라 빠르다.',
    '칸이 n+1개인 string 배열.',
    '1) 길이 n+1 배열을 만든다\n2) i 를 0부터 n-1까지 반복하며 (n - i) 를 글자로 넣는다\n3) 마지막 칸에 "go"\n4) return 한다'],
  `
var answer = new string[n + 1];
for (int i = 0; i < n; i++) answer[i] = (n - i).ToString();
answer[n] = "go";
return answer;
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

add(1, 'minmax', '가장 약한 적과 강한 적',
  '적들의 체력이 hp 에 있다. [가장 작은 체력, 가장 큰 체력] 을 return 한다.\n\n예제 1: 30, 10, 50 중 가장 작은 것은 10, 큰 것은 50.\n예제 2: 적이 하나면 둘 다 7.',
  'int[] solution(int[] hp)',
  ['hp 의 길이는 1 이상 100,000 이하', '체력은 1 이상 1,000,000 이하'],
  [[[[30, 10, 50]], [10, 50]], [[[7]], [7, 7]]],
  [[[[5, 5, 5]], [5, 5]], [[[1000000, 1]], [1, 1000000]], [[[...Array(99999).fill(2), 1]], [1, 2]]],
  ['가장 작은 값과 가장 큰 값을 찾는 문제다.',
    '10만 개를 한 번씩 보면 된다.',
    '「지금까지 최소」, 「지금까지 최대」 상자 두 개.',
    '1) 둘 다 첫 번째 값으로 시작\n2) 하나씩 보며 더 작으면 최소를, 더 크면 최대를 바꾼다\n3) new[] { 최소, 최대 } 를 return (Min(), Max() 를 써도 된다)'],
  `
return new[] { hp.Min(), hp.Max() };
`);

add(1, 'average', '파티 평균 레벨',
  '파티원들의 레벨이 levels 에 있다. 평균 레벨을 소수점 아래를 버리고 return 한다.\n\n예제 1: (10 + 20 + 25) / 3 = 18.33… → 18.\n예제 2: (1 + 2) / 2 = 1.5 → 1.',
  'int solution(int[] levels)',
  ['levels 의 길이는 1 이상 100,000 이하', '레벨은 1 이상 1,000,000 이하'],
  [[[[10, 20, 25]], 18], [[[1, 2]], 1]],
  [[[[7]], 7], [[[3, 3, 4]], 3], [[Array(100000).fill(1000000)], 1000000]],
  ['모두 더한 뒤 사람 수로 나누는 문제다.',
    '합이 1000억까지 커질 수 있어 int 는 넘친다. 합은 long 에 담는다.',
    '합을 담을 long 상자 하나.',
    '1) long 합 = 0\n2) 하나씩 더한다\n3) 합 / 사람 수 (정수 나누기는 소수점을 버린다)\n4) (int) 로 바꿔 return 한다'],
  `
long sum = 0;
foreach (var x in levels) sum += x;
return (int)(sum / levels.Length);
`);

add(1, 'timeconv', '쿨타임 표시',
  '남은 쿨타임이 seconds 초다. [시간, 분, 초] 로 바꿔 담아 return 한다.\n\n예제 1: 3725초 = 1시간(3600) + 2분(120) + 5초 → [1, 2, 5].\n예제 2: 59초는 1분이 안 되어 [0, 0, 59].',
  'int[] solution(int seconds)',
  ['seconds 는 0 이상 1,000,000 이하'],
  [[[3725], [1, 2, 5]], [[59], [0, 0, 59]]],
  [[[0], [0, 0, 0]], [[60], [0, 1, 0]], [[3600], [1, 0, 0]], [[3599], [0, 59, 59]], [[1000000], [277, 46, 40]]],
  ['초를 시간, 분, 초로 나눠 적는 문제다.',
    '수 하나를 나누기 몇 번 하면 끝난다.',
    '답을 담을 칸 3개짜리 배열.',
    '1) 시간 = seconds / 3600\n2) 분 = (seconds % 3600) / 60\n3) 초 = seconds % 60\n4) 세 수를 배열로 return 한다'],
  `
return new[] { seconds / 3600, seconds % 3600 / 60, seconds % 60 };
`);

add(1, 'streak', '연속 출석',
  'days 의 값이 1이면 접속한 날, 0이면 안 한 날이다. 가장 길게 이어서 접속한 날 수를 return 한다.\n\n예제 1: [1,1,0,1,1,1] 에서 뒤의 1 세 개가 가장 길어 3.\n예제 2: 접속한 날이 없으면 0.',
  'int solution(int[] days)',
  ['days 의 길이는 1 이상 100,000 이하', '값은 0 또는 1'],
  [[[[1, 1, 0, 1, 1, 1]], 3], [[[0, 0]], 0]],
  [[[[1]], 1], [[[0]], 0], [[[1, 1, 1, 0, 1]], 3], [[Array(100000).fill(1)], 100000]],
  ['1이 끊기지 않고 이어진 가장 긴 길이를 찾는 문제다.',
    '10만 개를 한 번만 보면 된다.',
    '「지금 이어진 수」와 「가장 길었던 수」 상자 두 개.',
    '1) 값이 1이면 지금 수를 1 늘린다\n2) 0이면 지금 수를 0으로\n3) 매번 가장 긴 수와 비교한다\n4) 가장 긴 수를 return 한다'],
  `
int now = 0, best = 0;
foreach (var d in days) { now = d == 1 ? now + 1 : 0; best = Math.Max(best, now); }
return best;
`);

add(1, 'shop', '상점에서 차례로 사기',
  '골드 gold 를 가지고 있다. prices 의 앞에서부터 순서대로 아이템을 산다. 돈이 모자란 아이템을 만나면 거기서 멈춘다. 산 아이템 수를 return 한다.\n\n예제 1: 100골드로 30, 40 을 사면 30 남아 50은 못 산다 → 2.\n예제 2: 첫 아이템이 10인데 5골드뿐이라 0.',
  'int solution(int gold, int[] prices)',
  ['gold 는 0 이상 1,000,000,000 이하', 'prices 의 길이는 1 이상 100,000 이하', '값은 1 이상 1,000,000 이하'],
  [[[100, [30, 40, 50]], 2], [[5, [10, 1]], 0]],
  [[[0, [1]], 0], [[10, [5, 5]], 2], [[10, [3, 8, 1]], 1], [[1000000000, Array(100000).fill(1)], 100000]],
  ['앞에서부터 사다가 돈이 모자라면 멈추는 문제다.',
    '아이템이 10만 개라 한 번씩 보면 된다.',
    '「남은 골드」와 「산 개수」.',
    '1) 값을 앞에서부터 본다\n2) 남은 골드보다 비싸면 break (멈춘다. 뒤의 싼 것도 안 산다)\n3) 아니면 골드를 빼고 개수 +1\n4) 개수를 return 한다'],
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

add(1, 'split', '전리품 똑같이 나누기',
  '금화 n개를 남기지 않고 똑같이 나눌 수 있는 인원수는 몇 가지인지 return 한다.\n\n예제 1: 6개는 1명, 2명, 3명, 6명 → 4.\n예제 2: 7개는 1명, 7명 → 2.',
  'int solution(int n)',
  ['n 은 1 이상 100,000 이하'],
  [[[6], 4], [[7], 2]],
  [[[1], 1], [[16], 5], [[36], 9], [[100000], 36]],
  ['n 을 나누어떨어지게 하는 수(약수)가 몇 개인지 세는 문제다.',
    'n 이 10만이라 1부터 n까지 다 나눠 봐도 된다.',
    '센 수 상자 하나.',
    '1) i 를 1부터 n 까지 반복\n2) n % i 가 0 이면 1 더한다\n3) return 한다'],
  `
int count = 0;
for (int i = 1; i <= n; i++) if (n % i == 0) count++;
return count;
`);

add(1, 'digits', '비밀번호 자릿수 합',
  '금고 번호 n 의 각 자리 숫자를 모두 더한 값이 비밀번호다. 비밀번호를 return 한다.\n\n예제 1: 1234 → 1+2+3+4 = 10.\n예제 2: 900 → 9+0+0 = 9.',
  'int solution(int n)',
  ['n 은 0 이상 2,000,000,000 이하'],
  [[[1234], 10], [[900], 9]],
  [[[0], 0], [[7], 7], [[1999999999], 82], [[2000000000], 2]],
  ['수의 자리마다 적힌 숫자를 더하는 문제다.',
    '자리는 많아야 10개다.',
    '합 상자 하나. n % 10 은 마지막 자리, n / 10 은 마지막 자리를 뗀 수다.',
    '1) 합 = 0\n2) n 이 0보다 큰 동안 반복\n3) 합에 n % 10 을 더하고 n 을 n / 10 으로 바꾼다\n4) 합을 return 한다'],
  `
int sum = 0;
while (n > 0) { sum += n % 10; n /= 10; }
return sum;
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

add(2, 'reverse', '거꾸로 주문',
  '주문 문자열 spell 의 글자 순서를 뒤집어 return 한다.\n\n예제 1: "abc" → "cba".\n예제 2: "desk" → "ksed".',
  'string solution(string spell)',
  ['spell 은 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["abc"], "cba"], [["desk"], "ksed"]],
  [[["a"], "a"], [["ab"], "ba"], [["level"], "level"], [["a".repeat(99999) + "b"], "b" + "a".repeat(99999)]],
  ['글자를 뒤에서부터 다시 적는 문제다.',
    '글자가 10만 개다. 글자 += 로 하나씩 붙이면 느리다.',
    '글자 배열(char[]). ToCharArray() 로 만들고 new string(배열) 로 되돌린다.',
    '1) 글자 배열로 바꾼다\n2) Array.Reverse 로 뒤집는다\n3) new string 으로 만들어 return 한다'],
  `
var c = spell.ToCharArray();
Array.Reverse(c);
return new string(c);
`);

add(2, 'vowel', '모음 마법',
  '주문에 든 모음(a, e, i, o, u) 수만큼 마력이 생긴다. 모음이 몇 개인지 return 한다.\n\n예제 1: "apple" 은 a, e → 2.\n예제 2: "sky" 는 모음이 없어 0.',
  'int solution(string spell)',
  ['spell 은 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["apple"], 2], [["sky"], 0]],
  [[["aeiou"], 5], [["z"], 0], [["a".repeat(100000)], 100000]],
  ['글자 중 a, e, i, o, u 가 몇 개인지 세는 문제다.',
    '10만 글자를 한 번씩 보면 된다.',
    '센 수 상자. "aeiou".Contains(글자) 로 모음인지 안다.',
    '1) foreach 로 글자를 하나씩 본다\n2) 모음이면 1 더한다\n3) return 한다'],
  `
return spell.Count(c => "aeiou".Contains(c));
`);

add(2, 'nickname', '닉네임 다듬기',
  '닉네임에서 빈칸을 모두 없애고 영어 대문자는 소문자로 바꿔 return 한다.\n\n예제 1: "Dark Knight" → 빈칸을 빼고 소문자 → "darkknight".\n예제 2: "A b C" → "abc".',
  'string solution(string name)',
  ['name 은 길이 1 이상 1,000 이하', '영어 대소문자, 숫자, 빈칸으로 되어 있고 빈칸이 아닌 글자가 하나 이상 있다'],
  [[["Dark Knight"], "darkknight"], [["A b C"], "abc"]],
  [[["abc"], "abc"], [["  X  "], "x"], [["Lv 99 MAX"], "lv99max"]],
  ['빈칸을 지우고 소문자로 바꾸는 문제다.',
    '글자가 1,000개라 빠르다.',
    '문자열 함수 Replace(바꾸기)와 ToLower(소문자로)가 있다.',
    '1) name.Replace(" ", "") 로 빈칸을 없앤다\n2) ToLower() 로 소문자로\n3) return 한다'],
  `
return name.Replace(" ", "").ToLower();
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

add(2, 'move', '캐릭터 이동',
  '캐릭터가 (0, 0) 에서 시작한다. moves 의 글자 U는 y+1, D는 y-1, R은 x+1, L은 x-1 이다. 마지막 위치 [x, y] 를 return 한다.\n\n예제 1: "UURL" → 위로 2, 오른쪽 1, 왼쪽 1 → [0, 2].\n예제 2: "LLD" → [-2, -1].',
  'int[] solution(string moves)',
  ['moves 는 길이 1 이상 100,000 이하이고 U, D, L, R 로만 되어 있다'],
  [[["UURL"], [0, 2]], [["LLD"], [-2, -1]]],
  [[["U"], [0, 1]], [["RD"], [1, -1]], [["UDLR"], [0, 0]], [["R".repeat(100000)], [100000, 0]]],
  ['명령대로 움직인 뒤 어디 있는지 구하는 문제다.',
    '명령 10만 개를 한 번씩 따라가면 된다.',
    'x, y 상자 두 개.',
    '1) x = 0, y = 0\n2) 글자를 하나씩 보며 U, D, L, R 에 맞게 바꾼다\n3) new[] { x, y } 를 return'],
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

add(2, 'compact', '인벤토리 빈칸 정리',
  '인벤토리 칸에 아이템 번호가 있고 0은 빈칸이다. 아이템은 순서를 지킨 채 앞으로 당기고 빈칸은 뒤로 보낸 배열을 return 한다.\n\n예제 1: [0,3,0,5] 의 아이템 3, 5 를 앞으로 → [3,5,0,0].\n예제 2: 빈칸이 없으면 그대로.',
  'int[] solution(int[] slots)',
  ['slots 의 길이는 1 이상 100,000 이하', '값은 0 이상 1,000 이하'],
  [[[[0, 3, 0, 5]], [3, 5, 0, 0]], [[[1, 2]], [1, 2]]],
  [[[[0]], [0]], [[[0, 0, 7]], [7, 0, 0]], [[[2, 0, 1, 0, 2]], [2, 1, 2, 0, 0]]],
  ['0이 아닌 것을 앞에서부터 차례로 채우는 문제다.',
    '10만 칸이다. 빈칸을 하나씩 뒤로 밀면 너무 느릴 수 있다. 새 배열에 옮겨 적는다.',
    '같은 크기의 새 배열(처음에 모두 0)과 「다음에 채울 자리」 번호.',
    '1) 자리 = 0\n2) 아이템을 하나씩 보며 0이 아니면 새 배열[자리]에 넣고 자리 +1\n3) 남은 칸은 이미 0이다\n4) 새 배열을 return 한다'],
  `
var answer = new int[slots.Length];
int at = 0;
foreach (var x in slots) if (x != 0) answer[at++] = x;
return answer;
`);

add(2, 'mask', '계정 가리기',
  '계정 이름 id 의 마지막 4글자만 남기고 앞 글자는 모두 \'*\' 로 바꿔 return 한다. 4글자 이하면 그대로다.\n\n예제 1: "player01" 은 8글자라 앞 4글자를 가려 "****er01".\n예제 2: "abc" 는 4글자 이하라 그대로.',
  'string solution(string id)',
  ['id 는 길이 1 이상 100,000 이하의 소문자와 숫자 문자열'],
  [[["player01"], "****er01"], [["abc"], "abc"]],
  [[["abcd"], "abcd"], [["abcde"], "*bcde"], [["a"], "a"], [["1234567890"], "******7890"]],
  ['뒤 4글자만 두고 나머지를 별로 바꾸는 문제다.',
    '글자가 10만 개다. 글자 += 로 붙이면 느리다.',
    'new string(\'*\', 개수) 와 Substring(시작 번호)(뒷부분 자르기)을 쓴다.',
    '1) 길이가 4 이하면 그대로 return\n2) 별을 (길이 - 4)개 만든다\n3) 마지막 4글자를 뒤에 붙인다\n4) return 한다'],
  `
if (id.Length <= 4) return id;
return new string('*', id.Length - 4) + id.Substring(id.Length - 4);
`);

add(2, 'longword', '가장 긴 단어',
  '채팅 chat 은 소문자 단어들이 빈칸 하나로 나뉘어 있다. 가장 긴 단어를 return 한다. 길이가 같으면 먼저 나온 단어다.\n\n예제 1: "i love game" 에서 love, game 이 4글자로 같아 먼저 나온 "love".\n예제 2: 단어가 하나면 그 단어.',
  'string solution(string chat)',
  ['chat 은 길이 1 이상 100,000 이하', '앞뒤에 빈칸은 없다'],
  [[["i love game"], "love"], [["gg"], "gg"]],
  [[["a b c"], "a"], [["aa bbb cc"], "bbb"], [["one two three"], "three"]],
  ['단어로 잘라 가장 긴 것을 고르는 문제다.',
    '글자가 10만 개라 한 번 자르고 한 번 훑으면 된다.',
    'Split(\' \') 로 단어 배열을 만든다. 「지금까지 가장 긴 단어」 상자 하나.',
    '1) 빈칸으로 자른다\n2) 가장 긴 단어 = ""\n3) 더 길 때만 바꾼다(같으면 그대로)\n4) return 한다'],
  `
var best = "";
foreach (var w in chat.Split(' ')) if (w.Length > best.Length) best = w;
return best;
`);

add(2, 'second', '2등 점수',
  '점수들 중 두 번째로 높은 점수를 return 한다. 같은 점수는 하나로 본다. 두 번째가 없으면 -1.\n\n예제 1: 서로 다른 점수는 30, 20, 10 이라 2등은 20.\n예제 2: 점수가 5 한 종류뿐이라 -1.',
  'int solution(int[] scores)',
  ['scores 의 길이는 1 이상 100,000 이하', '점수는 0 이상 1,000,000 이하'],
  [[[[10, 30, 30, 20]], 20], [[[5, 5]], -1]],
  [[[[1]], -1], [[[0, 1]], 0], [[[3, 2, 1]], 2], [[[...Array(99999).fill(9), 8]], 8]],
  ['서로 다른 점수 중 두 번째로 큰 것을 찾는 문제다.',
    '10만 개라 한 번 훑거나 정렬하면 충분하다.',
    '「1등 점수」와 「2등 점수」 상자 두 개. 처음에는 -1.',
    '1) 점수가 1등보다 크면: 2등 = 1등, 1등 = 점수\n2) 1등과 다르고 2등보다 크면: 2등 = 점수\n3) 2등을 return 한다'],
  `
int first = -1, second = -1;
foreach (var s in scores)
{
    if (s > first) { second = first; first = s; }
    else if (s < first && s > second) second = s;
}
return second;
`);

add(2, 'board', '벽 있는 판 위 이동',
  'n × n 판의 왼쪽 위 [0, 0] 에서 시작한다. moves 의 U, D, L, R 로 한 칸씩 움직인다. 판 밖으로 나가는 명령은 무시한다. 마지막 위치 [행, 열] 을 return 한다.\n\n예제 1: n=3, "RRRD": 오른쪽 두 번 뒤 세 번째 R 은 벽이라 무시, D → [1, 2].\n예제 2: n=2, "UL": 둘 다 판 밖이라 [0, 0].',
  'int[] solution(int n, string moves)',
  ['n 은 1 이상 1,000 이하', 'moves 는 길이 1 이상 100,000 이하이고 U, D, L, R 로만 되어 있다'],
  [[[3, "RRRD"], [1, 2]], [[2, "UL"], [0, 0]]],
  [[[1, "UDLR"], [0, 0]], [[5, "DDDDDDD"], [4, 0]], [[3, "DRUL"], [0, 0]], [[1000, "R".repeat(2000)], [0, 999]]],
  ['벽에 막히며 움직이는 캐릭터의 마지막 자리를 구하는 문제다. D는 행이 늘고 R은 열이 는다.',
    '명령 10만 개를 한 번씩 따라가면 된다.',
    '행, 열 상자 두 개와 「다음 칸」 상자 두 개.',
    '1) 명령대로 다음 행, 다음 열을 구한다\n2) 둘 다 0 이상 n 미만일 때만 옮긴다\n3) new[] { 행, 열 } 을 return'],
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

add(2, 'caesar', '암호 밀기',
  '소문자 암호의 모든 글자를 알파벳에서 k칸 뒤의 글자로 바꾼다. z 다음은 다시 a다. 바꾼 문자열을 return 한다.\n\n예제 1: "abc" 를 1칸 → "bcd".\n예제 2: "xyz" 를 3칸 → x→a, y→b, z→c 라 "abc".',
  'string solution(string code, int k)',
  ['code 는 길이 1 이상 100,000 이하의 소문자 문자열', 'k 는 0 이상 1,000,000 이하'],
  [[["abc", 1], "bcd"], [["xyz", 3], "abc"]],
  [[["a", 0], "a"], [["z", 1], "a"], [["a", 26], "a"], [["hello", 27], "ifmmp"]],
  ['글자를 알파벳 순서로 k칸 밀고, 끝을 넘으면 처음으로 돌아오는 문제다.',
    'k 가 커도 26칸마다 제자리라 k % 26 만 밀면 된다.',
    '글자는 수처럼 다룬다. 글자 - \'a\' 는 0~25 다.',
    '1) 번호 = 글자 - \'a\'\n2) 새 번호 = (번호 + k) % 26\n3) (char)(\'a\' + 새 번호) 로 글자를 만든다\n4) 배열에 담아 new string 으로 return'],
  `
return new string(code.Select(c => (char)('a' + (c - 'a' + k) % 26)).ToArray());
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

add(2, 'tictactoe', '틱택토 심판',
  '3×3 판에 \'O\', \'X\', \'.\'(빈칸)이 있다. 가로, 세로, 대각선 중 한 줄이 같은 표시면 그 표시가 이긴다. 이긴 표시 "O" 나 "X" 를 return 하고, 없으면 "none" 을 return 한다.\n\n예제 1: 첫 가로줄이 OOO 라 "O".\n예제 2: 같은 표시 세 개가 이어진 줄이 없어 "none".',
  'string solution(string[] board)',
  ['board 는 길이 3인 문자열 3개', '이긴 쪽은 많아야 하나다'],
  [[[["OOO", "XX.", "..."]], "O"], [[["OXO", "XOX", "XOX"]], "none"]],
  [[[["...", "...", "..."]], "none"], [[["XO.", "XO.", "X.."]], "X"], [[["O.X", "XO.", "..O"]], "O"], [[["OOX", "OX.", "X.."]], "X"]],
  ['세 칸이 나란히 같은 표시인 줄이 있는지 보는 문제다.',
    '볼 줄은 가로 3, 세로 3, 대각선 2 로 8개뿐이다.',
    '8개의 줄을 문자열로 만들어 List 에 담는다.',
    '1) 가로 3줄을 담는다\n2) 세로 3줄과 대각선 2줄은 글자를 이어 만들어 담는다\n3) "OOO" 가 있으면 "O", "XXX" 가 있으면 "X"\n4) 둘 다 없으면 "none"'],
  `
var lines = new List<string>(board);
for (int i = 0; i < 3; i++) lines.Add($"{board[0][i]}{board[1][i]}{board[2][i]}");
lines.Add($"{board[0][0]}{board[1][1]}{board[2][2]}");
lines.Add($"{board[0][2]}{board[1][1]}{board[2][0]}");
return lines.Contains("OOO") ? "O" : lines.Contains("XXX") ? "X" : "none";
`);

add(2, 'turnmap', '지도 돌리기',
  '글자로 된 지도 map 을 시계 방향으로 90도 돌린 지도를 return 한다.\n\n예제 1: ["ab","cd"] 를 돌리면 왼쪽 열을 아래에서 위로 읽은 "ca" 가 첫 줄 → ["ca","db"].\n예제 2: 가로 한 줄 ["xyz"] 는 세로 세 줄 ["x","y","z"].',
  'string[] solution(string[] map)',
  ['map 의 세로, 가로는 각각 1 이상 100 이하', '원소는 같은 길이의 소문자 문자열'],
  [[[["ab", "cd"]], ["ca", "db"]], [[["xyz"]], ["x", "y", "z"]]],
  [[[["a"]], ["a"]], [[["a", "b", "c"]], ["cba"]], [[["abc", "def"]], ["da", "eb", "fc"]]],
  ['지도를 오른쪽으로 한 번 눕히는 문제다. 새 지도의 가로는 원래 세로다.',
    '칸이 많아야 1만 개라 빠르다.',
    '새 줄마다 char 배열 하나.',
    '1) 새 줄 x 는 원래의 x번째 열이다\n2) 그 열을 아래 줄부터 위로 읽는다\n3) 글자를 모아 new string 으로\n4) 모든 열에 대해 반복해 return'],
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

add(2, 'mines', '지뢰 숫자판',
  '지도에서 \'*\' 은 지뢰, \'.\' 은 빈칸이다. 빈칸마다 둘레 8칸(대각선 포함)에 있는 지뢰 수를 적은 지도를 return 한다. 지뢰 칸은 그대로 \'*\' 이다.\n\n예제 1: ["*.."] 에서 가운데는 왼쪽 지뢰 1개, 오른쪽 끝은 0개 → ["*10"].\n예제 2: 2×2 에서 대각선 지뢰 2개면 빈칸 둘 다 2.',
  'string[] solution(string[] map)',
  ['map 의 세로, 가로는 각각 1 이상 100 이하', '원소는 같은 길이의 문자열'],
  [[[["*.."]], ["*10"]], [[["*.", ".*"]], ["*2", "2*"]]],
  [[[["."]], ["0"]], [[["*"]], ["*"]], [[["...", ".*.", "..."]], ["111", "1*1", "111"]], [[["***", "*.*", "***"]], ["***", "*8*", "***"]]],
  ['빈칸마다 주변 지뢰를 세어 숫자를 적는 문제다.',
    '칸 1만 개 × 주변 8칸이라 빠르다.',
    '줄마다 char 배열. 판 밖 칸은 건너뛴다.',
    '1) 모든 칸을 본다\n2) 지뢰면 그대로 둔다\n3) 아니면 dy, dx 를 -1, 0, 1 로 돌며 판 안의 \'*\' 을 센다\n4) (char)(\'0\' + 개수) 를 적는다'],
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

add(2, 'window', '연속 사냥 보상',
  '사냥터가 한 줄로 있고 gold[i] 는 i번째 사냥터의 골드다. 붙어 있는 k곳을 골라 얻는 골드 합의 최댓값을 return 한다.\n\n예제 1: k=2 면 합이 3, 6, 9 중 [4,5] 의 9.\n예제 2: k 가 전체 길이라 5+1+5 = 11.',
  'long solution(int[] gold, int k)',
  ['gold 의 길이는 1 이상 100,000 이하', '골드는 0 이상 1,000,000 이하', 'k 는 1 이상 gold 의 길이 이하'],
  [[[[1, 2, 4, 5], 2], 9], [[[5, 1, 5], 3], 11]],
  [[[[7], 1], 7], [[[9, 1, 1, 9], 1], 9], [[[3, 8, 2, 1, 9], 2], 11], [[Array(100000).fill(1000000), 50000], 50000000000]],
  ['붙어 있는 k칸의 합 중 가장 큰 것을 찾는 문제다.',
    '시작 자리마다 k칸을 새로 더하면 최대 25억 번이다. 합이 500억까지라 long 도 필요하다.',
    '「지금 k칸의 합」 상자. 한 칸 밀 때 새 칸을 더하고 빠지는 칸을 뺀다.',
    '1) 처음 k칸을 더한다\n2) i 를 k 부터 끝까지: 합 += gold[i] - gold[i-k]\n3) 매번 최댓값과 비교\n4) return 한다'],
  `
long sum = 0;
for (int i = 0; i < k; i++) sum += gold[i];
long best = sum;
for (int i = k; i < gold.Length; i++) { sum += gold[i] - gold[i - k]; best = Math.Max(best, sum); }
return best;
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
add(3, 'scoreset', '점수 종류 정리',
  '점수들에서 겹치는 값을 하나만 남기고, 큰 것부터 담아 return 한다.\n\n예제 1: [30,10,30,20] → 겹친 30을 하나로 → [30,20,10].\n예제 2: 모두 5면 [5].',
  'int[] solution(int[] scores)',
  ['scores 의 길이는 1 이상 100,000 이하', '점수는 0 이상 1,000,000 이하'],
  [[[[30, 10, 30, 20]], [30, 20, 10]], [[[5, 5, 5]], [5]]],
  [[[[1]], [1]], [[[1, 2, 3]], [3, 2, 1]], [[Array(100000).fill(0)], [0]]],
  ['중복을 없애고 큰 순서로 줄 세우는 문제다.',
    '10만 개라 정렬을 써야 빠르다.',
    'Distinct()(겹친 것 없애기)와 OrderByDescending(큰 것부터).',
    '1) Distinct 로 겹친 것을 없앤다\n2) 큰 것부터 정렬한다\n3) ToArray 로 배열을 만들어 return'],
  `
return scores.Distinct().OrderByDescending(x => x).ToArray();
`);

add(3, 'kth', 'k등 커트라인',
  '점수들을 높은 순서로 줄 세웠을 때 k번째 사람의 점수를 return 한다. 같은 점수도 사람마다 따로 센다.\n\n예제 1: [50,90,70] 의 높은 순은 90,70,50 이라 2번째는 70.\n예제 2: [80,80,60] 의 2번째는 80.',
  'int solution(int[] scores, int k)',
  ['scores 의 길이는 1 이상 100,000 이하', '점수는 0 이상 1,000,000 이하', 'k 는 1 이상 scores 의 길이 이하'],
  [[[[50, 90, 70], 2], 70], [[[80, 80, 60], 2], 80]],
  [[[[5], 1], 5], [[[1, 2, 3], 3], 1], [[[1, 2, 3], 1], 3], [[[...Array(99999).fill(10), 1], 100000], 1]],
  ['큰 순서로 k번째 값을 찾는 문제다.',
    '10만 개라 정렬하면 충분히 빠르다.',
    '정렬할 배열 하나. 번호는 0부터라 k번째는 k-1 번 칸이다.',
    '1) 배열을 정렬한다(Array.Sort 는 작은 것부터)\n2) Array.Reverse 로 뒤집는다\n3) k-1 번 칸을 return'],
  `
Array.Sort(scores);
Array.Reverse(scores);
return scores[k - 1];
`);

add(3, 'ping', '핑 중앙값',
  '핑 기록 ping 을 작은 순서로 줄 세웠을 때 가운데 값을 return 한다. 길이는 항상 홀수다.\n\n예제 1: [30,10,20] 을 줄 세우면 10,20,30 이라 가운데 20.\n예제 2: 하나면 그 값.',
  'int solution(int[] ping)',
  ['ping 의 길이는 1 이상 99,999 이하의 홀수', '값은 1 이상 10,000 이하'],
  [[[[30, 10, 20]], 20], [[[55]], 55]],
  [[[[5, 5, 5]], 5], [[[1, 100, 2, 99, 3]], 3], [[[...Array(50000).fill(2), ...Array(49999).fill(1)]], 2]],
  ['줄 세웠을 때 한가운데 있는 값을 찾는 문제다.',
    '10만 개라 정렬하면 충분하다.',
    '정렬한 배열. 가운데 번호는 길이 / 2 다.',
    '1) Array.Sort 로 정렬\n2) ping[ping.Length / 2] 를 return'],
  `
Array.Sort(ping);
return ping[ping.Length / 2];
`);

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

add(3, 'first', '한 번만 나온 룬',
  '룬 문자열에서 딱 한 번만 나온 글자 중 가장 먼저 나온 것을 return 한다. 그런 글자가 없으면 "none".\n\n예제 1: "aabcb" 에서 a, b 는 두 번, c 만 한 번이라 "c".\n예제 2: "xx" 는 없어 "none".',
  'string solution(string runes)',
  ['runes 는 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["aabcb"], "c"], [["xx"], "none"]],
  [[["a"], "a"], [["abc"], "a"], [["abab"], "none"], [["a".repeat(99999) + "z"], "z"]],
  ['한 번만 나온 글자를 앞에서부터 찾는 문제다.',
    '10만 글자다. 글자마다 전체를 다시 세면 100억 번이다.',
    'Dictionary<char, int> 에 글자별 개수를 센다.',
    '1) 한 번 훑으며 개수를 센다\n2) 다시 앞에서부터 보며 개수가 1인 첫 글자를 찾는다\n3) ToString() 으로 return\n4) 없으면 "none"'],
  `
var count = new Dictionary<char, int>();
foreach (var c in runes) count[c] = count.GetValueOrDefault(c) + 1;
foreach (var c in runes) if (count[c] == 1) return c.ToString();
return "none";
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

add(3, 'stack', '아이템 개수 합치기',
  '주운 아이템 이름이 items 에 있다. 같은 아이템은 합쳐 "이름 개수" 꼴로 만들고, 이름 사전 순서로 담아 return 한다.\n\n예제 1: potion 2개, bow 1개 → 이름 순으로 "bow 1", "potion 2".\n예제 2: 하나면 "gem 1".',
  'string[] solution(string[] items)',
  ['items 의 길이는 1 이상 100,000 이하', '이름은 소문자 문자열'],
  [[[["potion", "bow", "potion"]], ["bow 1", "potion 2"]], [[["gem"]], ["gem 1"]]],
  [[[["a", "a", "a"]], ["a 3"]], [[["c", "b", "a"]], ["a 1", "b 1", "c 1"]], [[["b", "a", "b", "a"]], ["a 2", "b 2"]]],
  ['이름별로 몇 개인지 세고 이름 순으로 적는 문제다.',
    '10만 개라 한 번 보며 센다.',
    'SortedDictionary<string, int>: 열쇠가 저절로 순서대로 놓이는 사전.',
    '1) 이름마다 개수를 1 늘린다\n2) 이름 순으로 꺼낸다\n3) $"{이름} {개수}" 로 만들어 배열로 return'],
  `
var bag = new SortedDictionary<string, int>(StringComparer.Ordinal);
foreach (var s in items) bag[s] = bag.GetValueOrDefault(s) + 1;
return bag.Select(x => $"{x.Key} {x.Value}").ToArray();
`);

add(3, 'dup', '중복 지급 찾기',
  '보상 번호가 지급된 순서대로 log 에 있다. 처음으로 "이미 지급한 번호"가 다시 나오는 순간의 번호를 return 한다. 겹친 것이 없으면 -1.\n\n예제 1: [3,5,5,3] 은 5가 먼저 두 번째로 나와 5.\n예제 2: 겹침이 없어 -1.',
  'int solution(int[] log)',
  ['log 의 길이는 1 이상 100,000 이하', '번호는 1 이상 1,000,000,000 이하'],
  [[[[3, 5, 5, 3]], 5], [[[1, 2, 3]], -1]],
  [[[[7]], -1], [[[1, 2, 1, 2]], 1], [[[9, 9]], 9], [[[...Array.from({ length: 99999 }, (_, i) => i + 1), 1]], 1]],
  ['앞에서부터 보다가 본 적 있는 번호가 처음 나오면 답하는 문제다.',
    '10만 개다. 매번 앞을 모두 뒤지면 50억 번이다.',
    'HashSet(본 적 있나 주머니). Add 는 이미 있으면 false 를 돌려준다.',
    '1) 번호를 하나씩 본다\n2) Add 가 false 면 그 번호를 return\n3) 끝까지 없으면 -1'],
  `
var seen = new HashSet<int>();
foreach (var x in log) if (!seen.Add(x)) return x;
return -1;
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

add(3, 'decode', '암호표 해독',
  '암호표에서 글자 from[i] 는 to[i] 로 바꾼다. 표에 없는 글자는 그대로 둔다. msg 를 바꾼 문자열을 return 한다.\n\n예제 1: a→x, b→y 라 "abc" 는 "xyc".\n예제 2: 서로 맞바꾸는 표 a→b, b→a 면 "aab" 는 "bba".',
  'string solution(string from, string to, string msg)',
  ['from, to 는 같은 길이의 소문자 문자열이고 길이 1 이상 26 이하', 'from 의 글자는 서로 다르다', 'msg 는 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["ab", "xy", "abc"], "xyc"], [["ab", "ba", "aab"], "bba"]],
  [[["a", "a", "aaa"], "aaa"], [["z", "a", "buzz"], "buaa"], [["abc", "bca", "cab"], "abc"]],
  ['표대로 글자를 하나씩 바꾸는 문제다. 바꾼 글자를 또 바꾸면 안 된다.',
    'msg 가 10만 글자라 글자마다 표를 바로 찾는다.',
    'Dictionary<char, char>: 원래 글자가 열쇠, 바뀔 글자가 값.',
    '1) 표를 사전에 담는다\n2) msg 의 글자를 하나씩: 사전에 있으면 바꾼 글자, 없으면 그대로\n3) 새 배열에 담아 new string 으로 return'],
  `
var map = new Dictionary<char, char>();
for (int i = 0; i < from.Length; i++) map[from[i]] = to[i];
return new string(msg.Select(c => map.GetValueOrDefault(c, c)).ToArray());
`);

add(3, 'idfix', '닉네임 중복 처리',
  '가입 신청 순서대로 닉네임이 있다. 처음 나온 이름은 그대로 쓰고, 같은 이름이 다시 오면 두 번째부터 뒤에 2, 3, … 을 붙인다. 정해진 닉네임들을 순서대로 return 한다.\n\n예제 1: kim, kim, kim → "kim", "kim2", "kim3".\n예제 2: 겹치지 않으면 그대로.',
  'string[] solution(string[] names)',
  ['names 의 길이는 1 이상 100,000 이하', '이름은 소문자로만 되어 있다'],
  [[[["kim", "kim", "kim"]], ["kim", "kim2", "kim3"]], [[["a", "b"]], ["a", "b"]]],
  [[[["x"]], ["x"]], [[["a", "b", "a", "b", "a"]], ["a", "b", "a2", "b2", "a3"]]],
  ['같은 이름이 몇 번째로 왔는지에 따라 번호를 붙이는 문제다.',
    '10만 명이라 이름별 횟수를 적어 둔다.',
    'Dictionary<string, int>: 이름별로 지금까지 온 횟수.',
    '1) 이름의 횟수를 1 늘린다\n2) 1이면 그대로, 2 이상이면 이름 + 횟수\n3) 배열에 담아 return'],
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

add(3, 'jobbest', '직업별 최강자',
  'i번째 캐릭터의 직업은 jobs[i], 전투력은 powers[i] 다. 직업마다 가장 높은 전투력을 "직업 전투력" 꼴로, 직업 이름 사전 순서로 담아 return 한다.\n\n예제 1: mage 는 50 하나, warrior 는 30, 70 중 70 → "mage 50", "warrior 70".\n예제 2: 하나면 "archer 1".',
  'string[] solution(string[] jobs, int[] powers)',
  ['jobs, powers 의 길이는 같고 1 이상 100,000 이하', '직업은 소문자 문자열', '전투력은 1 이상 1,000,000 이하'],
  [[[["warrior", "mage", "warrior"], [30, 50, 70]], ["mage 50", "warrior 70"]], [[["archer"], [1]], ["archer 1"]]],
  [[[["a", "a", "a"], [3, 9, 1]], ["a 9"]], [[["c", "b", "a"], [1, 2, 3]], ["a 3", "b 2", "c 1"]]],
  ['직업별로 묶어 최댓값을 구하는 문제다.',
    '10만 명이라 한 번 보며 직업별 최댓값을 고친다.',
    'SortedDictionary<string, int>: 직업이 열쇠, 최고 전투력이 값.',
    '1) 같은 번호의 직업, 전투력을 본다\n2) 그 직업의 값보다 크면 바꾼다\n3) 직업 순으로 "직업 전투력" 을 만들어 return'],
  `
var best = new SortedDictionary<string, int>(StringComparer.Ordinal);
for (int i = 0; i < jobs.Length; i++) best[jobs[i]] = Math.Max(best.GetValueOrDefault(jobs[i]), powers[i]);
return best.Select(x => $"{x.Key} {x.Value}").ToArray();
`);

add(3, 'closest', '가장 촘촘한 등장',
  '몬스터가 등장하는 시각들이 times 에 뒤섞여 있다. 아무 두 마리를 골랐을 때 등장 시각 차이의 최솟값을 return 한다.\n\n예제 1: 줄 세우면 1,4,10,12 이고 이웃 차이 3,6,2 중 2.\n예제 2: 같은 시각이 있으면 0.',
  'int solution(int[] times)',
  ['times 의 길이는 2 이상 100,000 이하', '시각은 0 이상 1,000,000,000 이하'],
  [[[[10, 1, 12, 4]], 2], [[[5, 5]], 0]],
  [[[[0, 1000000000]], 1000000000], [[[1, 2, 3]], 1], [[[100, 50, 0]], 50]],
  ['두 값의 차이 중 가장 작은 것을 찾는 문제다.',
    '둘씩 모두 짝지으면 50억 번이다. 정렬하면 가장 가까운 짝은 이웃에 있다.',
    '정렬한 배열과 「지금까지 최소 차이」.',
    '1) 정렬한다\n2) i 를 1부터: times[i] - times[i-1]\n3) 가장 작은 것을 return'],
  `
Array.Sort(times);
int best = int.MaxValue;
for (int i = 1; i < times.Length; i++) best = Math.Min(best, times[i] - times[i - 1]);
return best;
`);

add(3, 'wordgroup', '글자 조합 종류',
  '단어들 중 글자 구성이 같은 것(순서만 다른 것)은 같은 종류다. 종류가 몇 가지인지 return 한다.\n\n예제 1: "eat", "tea" 는 같은 종류, "tan" 은 다른 종류라 2.\n예제 2: "a", "b" 는 2.',
  'int solution(string[] words)',
  ['words 의 길이는 1 이상 10,000 이하', '단어는 길이 1 이상 100 이하의 소문자'],
  [[[["eat", "tea", "tan"]], 2], [[["a", "b"]], 2]],
  [[[["a"]], 1], [[["ab", "ba", "ab"]], 1], [[["aab", "abb", "ab"]], 3]],
  ['글자를 섞으면 같아지는 단어끼리 묶어 묶음 수를 세는 문제다.',
    '1만 단어 × 100글자라 단어마다 글자를 정렬해도 빠르다.',
    'HashSet<string> 에 「글자를 정렬한 단어」를 담는다.',
    '1) 단어의 글자를 정렬해 새 문자열을 만든다\n2) HashSet 에 넣는다(같은 것은 한 번만 남는다)\n3) Count 를 return'],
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

add(3, 'atmost', '전투력 검색',
  '전투력이 작은 순서로 정렬된 배열 power 가 있다. queries 의 값 q 마다 「q 이하인 캐릭터 수」를 구해 순서대로 담아 return 한다.\n\n예제 1: [10,20,20,30] 에서 20 이하는 3명, 5 이하는 0명.\n예제 2: 100 이하는 1명.',
  'int[] solution(int[] power, int[] queries)',
  ['power, queries 의 길이는 1 이상 100,000 이하', 'power 는 작은 것부터 정렬되어 있다', '값은 0 이상 1,000,000,000 이하'],
  [[[[10, 20, 20, 30], [20, 5]], [3, 0]], [[[7], [100]], [1]]],
  [[[[1, 2, 3], [0, 1, 2, 3, 4]], [0, 1, 2, 3, 3]], [[[5, 5, 5], [4, 5]], [0, 3]], [[Array(100000).fill(1), Array(100000).fill(1)], Array(100000).fill(100000)]],
  ['정렬된 배열에서 q 이하가 몇 개인지 여러 번 묻는 문제다.',
    '질문마다 처음부터 세면 100억 번이다.',
    '이분 탐색(정렬된 줄의 가운데를 보고 절반씩 버리기). 왼쪽, 오른쪽 번호 상자 두 개.',
    '1) lo = 0, hi = 길이\n2) 가운데 값이 q 이하면 lo = 가운데 + 1, 아니면 hi = 가운데\n3) lo 와 hi 가 만나면 lo 가 개수다\n4) 질문마다 반복해 담는다'],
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
add(4, 'depth', '던전 깊이',
  '"(" 는 계단을 내려가고 ")" 는 올라가는 기록이다. 기록은 항상 짝이 맞다. 가장 깊이 내려간 층수를 return 한다.\n\n예제 1: "(()())" 는 2층까지 내려간다 → 2.\n예제 2: "()()" 는 1.',
  'int solution(string path)',
  ['path 는 길이 2 이상 100,000 이하의 올바른 괄호 문자열'],
  [[["(()())"], 2], [["()()"], 1]],
  [[["()"], 1], [["((()))()"], 3], [["(".repeat(50000) + ")".repeat(50000)], 50000]],
  ['괄호가 가장 많이 겹친 깊이를 구하는 문제다.',
    '10만 글자를 한 번 보면 된다.',
    '짝이 맞다고 했으니 스택 대신 「지금 깊이」 수 하나로도 된다.',
    '1) "(" 면 깊이 +1, ")" 면 -1\n2) 매번 최댓값과 비교\n3) 최댓값을 return'],
  `
int now = 0, best = 0;
foreach (var c in path) { now += c == '(' ? 1 : -1; best = Math.Max(best, now); }
return best;
`);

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

add(4, 'keys', '채팅 입력기',
  '누른 키가 순서대로 keys 에 있다. \'<\' 는 지우기 키라 바로 앞 글자를 지운다(없으면 아무 일도 없다). 남은 글자를 return 하고, 없으면 "empty".\n\n예제 1: "ab<c": b 를 지우고 c → "ac".\n예제 2: "a<<": 다 지워져 "empty".',
  'string solution(string keys)',
  ['keys 는 길이 1 이상 100,000 이하이고 소문자와 \'<\' 로 되어 있다'],
  [[["ab<c"], "ac"], [["a<<"], "empty"]],
  [[["<"], "empty"], [["<a"], "a"], [["abc<<<d"], "d"], [["a".repeat(50000) + "<".repeat(50000)], "empty"]],
  ['지우기 키까지 따라 해서 화면에 남는 글을 구하는 문제다.',
    '10만 번 누른다. Remove 로 새 문자열을 계속 만들면 느리다.',
    'StringBuilder(이어 쓰는 공책). Length-- 로 끝 글자를 지운다.',
    '1) 키를 하나씩 본다\n2) \'<\' 면 Length 가 0보다 클 때 1 줄인다\n3) 아니면 붙인다\n4) 비었으면 "empty"'],
  `
var sb = new System.Text.StringBuilder();
foreach (var c in keys)
{
    if (c != '<') sb.Append(c);
    else if (sb.Length > 0) sb.Length--;
}
return sb.Length == 0 ? "empty" : sb.ToString();
`);

add(4, 'rooms-back', '방 되돌아가기',
  '캐릭터는 "start" 방에서 시작한다. "go 이름" 은 그 방으로 가고, "back" 은 직전 방으로 돌아간다(돌아갈 방이 없으면 그대로). 마지막에 있는 방 이름을 return 한다.\n\n예제 1: a, b 로 간 뒤 back 하면 "a".\n예제 2: 처음부터 back 은 무시되어 "start".',
  'string solution(string[] commands)',
  ['commands 의 길이는 1 이상 100,000 이하', '방 이름은 소문자 문자열'],
  [[[["go a", "go b", "back"]], "a"], [[["back"]], "start"]],
  [[[["go a", "back", "back"]], "start"], [[["go x", "go y"]], "y"], [[["go a", "back", "go b"]], "b"]],
  ['지나온 방을 기억했다가 거꾸로 돌아가는 문제다.',
    '명령이 10만 개라 한 번씩 처리한다.',
    'Stack<string>: 처음에 "start" 를 넣어 둔다. 맨 위가 지금 방이다.',
    '1) "back" 이면 Count 가 1보다 클 때 Pop\n2) "go 이름" 이면 이름을 Push\n3) 끝나면 Peek 을 return'],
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

add(4, 'bubbles', '구슬 터뜨리기',
  '구슬 색이 한 줄로 온다. 새 구슬이 바로 앞에 남아 있는 구슬과 같은 색이면 둘 다 터져 없어진다. 마지막에 남은 구슬들을 return 하고, 없으면 "empty".\n\n예제 1: "abba": b 둘이 터지면 a 둘이 만나 터져 "empty".\n예제 2: "abcc": c 둘이 터져 "ab".',
  'string solution(string balls)',
  ['balls 는 길이 1 이상 100,000 이하의 소문자 문자열'],
  [[["abba"], "empty"], [["abcc"], "ab"]],
  [[["a"], "a"], [["aaa"], "a"], [["abab"], "abab"], [["a".repeat(100000)], "empty"]],
  ['같은 색이 맞닿으면 사라지는 일을 차례로 따라 하는 문제다.',
    '10만 개다. 터질 때마다 문자열을 새로 만들면 느리다.',
    'Stack<char> 또는 StringBuilder: 맨 뒤를 넣고 빼기 쉽다.',
    '1) 구슬을 하나씩 본다\n2) 맨 뒤와 같으면 맨 뒤를 지운다\n3) 다르면 붙인다\n4) 비었으면 "empty", 아니면 남은 것을 return'],
  `
var sb = new System.Text.StringBuilder();
foreach (var c in balls)
{
    if (sb.Length > 0 && sb[sb.Length - 1] == c) sb.Length--;
    else sb.Append(c);
}
return sb.Length == 0 ? "empty" : sb.ToString();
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

add(4, 'monsterline', '몬스터 줄 사냥',
  '몬스터가 1번부터 줄 서 있고 hp[i] 는 (i+1)번의 체력이다. 맨 앞 몬스터를 power 만큼 한 번 때린다. 살아남으면 줄 맨 뒤로 간다. 쓰러지는 순서대로 몬스터 번호를 return 한다.\n\n예제 1: 체력 [5,3], 공격 3: 1번은 2 남아 뒤로, 2번 쓰러짐, 1번 쓰러짐 → [2,1].\n예제 2: 모두 한 방이면 [1,2,3].',
  'int[] solution(int[] hp, int power)',
  ['hp 의 길이는 1 이상 1,000 이하', '체력은 1 이상 100 이하', 'power 는 1 이상 100 이하'],
  [[[[5, 3], 3], [2, 1]], [[[1, 2, 3], 10], [1, 2, 3]]],
  [[[[1], 1], [1]], [[[3, 1, 2], 1], [2, 3, 1]], [[[10, 10], 5], [1, 2]]],
  ['맨 앞을 때리고 살면 뒤로 보내는 것을 그대로 따라 하는 문제다.',
    '몬스터 1,000마리, 많아야 10만 번 때린다. 그대로 해 봐도 된다.',
    'Queue<(int 번호, int 체력)>: 앞에서 빼고 뒤에 넣는 줄.',
    '1) 번호와 체력을 묶어 줄에 넣는다\n2) 꺼내서 체력에서 power 를 뺀다\n3) 0 이하면 번호를 답에 담고, 아니면 다시 넣는다\n4) 줄이 빌 때까지 반복'],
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

add(4, 'postfix', '룬 계산기',
  '계산식이 「수 수 기호」 순서로 적혀 있다. 수는 쌓고, 기호(+, -, *)를 만나면 마지막 두 수를 꺼내 계산한 결과를 다시 쌓는다. 빼기는 먼저 쌓은 수에서 나중 수를 뺀다. 마지막 결과를 return 한다.\n\n예제 1: 2 3 + 4 * → (2+3)*4 = 20.\n예제 2: 10 4 - → 10-4 = 6.',
  'long solution(string[] tokens)',
  ['tokens 의 길이는 1 이상 10,000 이하이고 올바른 식이다', '수는 0 이상 1,000 이하', '계산 중의 모든 값은 long 범위 안이다'],
  [[[["2", "3", "+", "4", "*"]], 20], [[["10", "4", "-"]], 6]],
  [[[["7"]], 7], [[["1", "5", "-"]], -4], [[["1000", "1000", "*", "1000", "*", "1000", "*"]], 1000000000000]],
  ['괄호 없는 계산식을 쌓아 가며 푸는 문제다.',
    '토큰 1만 개라 한 번씩 처리한다. 값이 커서 long 을 쓴다.',
    'Stack<long>: 마지막 두 수를 꺼내기 좋다.',
    '1) 수면 Push\n2) 기호면 b = Pop, a = Pop (순서 주의)\n3) a 기호 b 를 Push\n4) 마지막에 Pop 을 return'],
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

add(4, 'recent', '최근 공격 횟수',
  '공격한 시각(밀리초)이 times 에 작은 순서로 있다. 공격할 때마다, 그 시각에서 window 이내(지금 시각 - window 이상)에 한 공격 수(자신 포함)를 구해 순서대로 담아 return 한다.\n\n예제 1: window=10, 시각 1, 5, 12: 12 때는 2 이상인 5, 12 두 번 → [1,2,2].\n예제 2: 간격이 넓으면 모두 1.',
  'int[] solution(int[] times, int window)',
  ['times 의 길이는 1 이상 100,000 이하', 'times 는 0 이상 1,000,000,000 이하이고 서로 다르며 작은 순서다', 'window 는 1 이상 1,000,000,000 이하'],
  [[[[1, 5, 12], 10], [1, 2, 2]], [[[0, 100, 200], 5], [1, 1, 1]]],
  [[[[3], 1], [1]], [[[1, 2, 3], 1], [1, 2, 2]], [[[0, 10], 10], [1, 2]], [[Array.from({ length: 100000 }, (_, i) => i), 1000000000], Array.from({ length: 100000 }, (_, i) => i + 1)]],
  ['공격할 때마다 「최근 window 시간 안」의 횟수를 세는 문제다.',
    '10만 번이다. 매번 앞을 다 세면 50억 번이다.',
    'Queue<int>: 새 시각은 뒤에 넣고, 너무 오래된 것은 앞에서 뺀다.',
    '1) 시각 t 를 넣는다\n2) 맨 앞이 t - window 보다 작으면 뺀다(반복)\n3) 남은 개수를 답에 담는다'],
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

add(4, 'warehouse', '상자 꺼내는 순서',
  '1번부터 n번 상자가 번호 순서로 들어온다. 들어온 상자는 임시 칸 위에 쌓을 수 있고, 맨 위 상자만 꺼낼 수 있다. order 순서대로 꺼낼 수 있으면 true, 아니면 false 를 return 한다.\n\n예제 1: [2,1,3]: 1, 2 를 쌓고 2, 1 을 꺼낸 뒤 3 → true.\n예제 2: [3,1,2]: 3 을 꺼내면 맨 위가 2라 1을 못 꺼낸다 → false.',
  'bool solution(int[] order)',
  ['order 는 1부터 n까지가 한 번씩 든 배열', 'n 은 1 이상 100,000 이하'],
  [[[[2, 1, 3]], true], [[[3, 1, 2]], false]],
  [[[[1]], true], [[[1, 2, 3]], true], [[[3, 2, 1]], true], [[[2, 4, 3, 1]], true], [[[4, 1, 2, 3]], false]],
  ['상자를 쌓고 꺼내는 것을 따라 해 그 순서가 되는지 보는 문제다.',
    '상자 10만 개라 각 상자를 한 번 쌓고 한 번 꺼낸다.',
    'Stack<int> 와 「다음에 들어올 번호」 상자.',
    '1) 원하는 번호 w 마다: 다음 번호가 w 이하인 동안 Push\n2) 맨 위가 w 면 Pop\n3) 아니면 false\n4) 끝까지 되면 true'],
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

add(5, 'teams', '두 팀 나누기',
  '플레이어들의 전투력이 power 에 있다. 모두를 두 팀으로 나눈다(한 팀이 비어도 된다). 두 팀 전투력 합의 차이 중 가장 작은 값을 return 한다. 인원수는 달라도 된다.\n\n예제 1: [3,1,4,2] 는 {3,2} 와 {1,4} 로 5 대 5 → 0.\n예제 2: 한 명이면 상대 팀이 비어 7.',
  'int solution(int[] power)',
  ['power 의 길이는 1 이상 18 이하', '전투력은 1 이상 100,000 이하'],
  [[[[3, 1, 4, 2]], 0], [[[7]], 7]],
  [[[[5, 5]], 0], [[[1, 2, 4]], 1], [[[10, 1, 1, 1]], 7], [[Array(18).fill(100000)], 0]],
  ['누가 1팀에 갈지 모든 경우를 해 보고 차이가 가장 작은 것을 찾는 문제다.',
    '18명이면 경우가 26만 가지라 전부 해 봐도 된다.',
    '재귀 함수(자기를 다시 부르는 함수) 하나와 전체 합.',
    '1) 전체 합을 구한다\n2) 함수에 「몇 번째 사람」과 「1팀 합」을 넘긴다\n3) 다 봤으면 |전체 - 2 × 1팀 합| 을 최솟값과 비교\n4) 넣는 경우, 안 넣는 경우로 두 번 부른다'],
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

add(5, 'area', '가장 넓은 영토',
  '지도에서 \'1\'은 내 땅, \'0\'은 아닌 곳이다. 상하좌우로 이어진 내 땅 덩어리 중 가장 넓은 것의 칸 수를 return 한다. 땅이 없으면 0.\n\n예제 1: 왼쪽 위 덩어리 3칸, 오른쪽 아래 1칸 → 3.\n예제 2: 땅이 없어 0.',
  'int solution(string[] map)',
  ['map 의 세로, 가로는 각각 1 이상 100 이하', '원소는 0과 1로 된 같은 길이의 문자열'],
  [[[["110", "100", "001"]], 3], [[["00"]], 0]],
  [[[["1"]], 1], [[["101", "010", "101"]], 1], [[["111", "101", "111"]], 8], [[Array(100).fill("1".repeat(100))], 10000]],
  ['이어진 땅 덩어리마다 칸을 세고 가장 큰 수를 고르는 문제다.',
    '칸이 1만 개라 칸마다 한 번씩 가면 된다. 재귀로 1만 번 들어가면 위험할 수 있어 스택을 쓴다.',
    'Stack 에 갈 칸을 담고, 가 본 칸은 \'0\' 으로 지운다.',
    '1) 땅을 만나면 크기 = 0\n2) 꺼낸 칸이 땅이면 크기 +1, \'0\' 으로 바꾸고 상하좌우를 넣는다\n3) 덩어리가 끝나면 최댓값과 비교\n4) 최댓값을 return'],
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

add(5, 'paint', '색 채우기',
  '판의 각 칸에 색 글자가 있다. (r, c) 칸(0부터 셈)과 상하좌우로 이어진 같은 색 칸을 모두 새 색 color 로 칠한 판을 return 한다.\n\n예제 1: 왼쪽 위에서 이어진 a 세 칸이 z 가 된다. 오른쪽 아래 a 는 이어지지 않아 그대로.\n예제 2: 새 색이 원래 색과 같으면 변화가 없다.',
  'string[] solution(string[] board, int r, int c, string color)',
  ['board 의 세로, 가로는 각각 1 이상 100 이하', 'color 는 소문자 한 글자', '(r, c) 는 판 안의 칸'],
  [[[["aab", "abb", "bba"], 0, 0, "z"], ["zzb", "zbb", "bba"]], [[["aa"], 0, 1, "a"], ["aa"]]],
  [[[["a"], 0, 0, "b"], ["b"]], [[["aba"], 0, 2, "c"], ["abc"]], [[Array(100).fill("a".repeat(100)), 50, 50, "b"], Array(100).fill("b".repeat(100))]],
  ['시작 칸과 이어진 같은 색 덩어리를 다른 색으로 칠하는 문제다.',
    '칸이 1만 개라 칸마다 한 번씩 방문하면 된다.',
    'Stack 또는 Queue 와 줄마다 char 배열.',
    '1) 새 색이 원래 색과 같으면 그대로 return\n2) 시작 칸을 스택에 넣는다\n3) 꺼낸 칸이 원래 색이면 칠하고 상하좌우를 넣는다\n4) 판을 문자열 배열로 바꿔 return'],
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

add(5, 'intro', '길드 소개 거리',
  '길드원 n명이 1번부터 n번이고 links 의 [a, b] 는 서로 아는 사이다. 1번에서 각 사람까지 몇 다리를 건너야 하는지 1번부터 n번 순서로 담아 return 한다. 1번은 0, 닿지 않으면 -1.\n\n예제 1: 1-2-3 으로 이어지고 4는 혼자 → [0,1,2,-1].\n예제 2: 1번이 모두와 직접 알면 [0,1,1].',
  'int[] solution(int n, int[][] links)',
  ['n 은 1 이상 10,000 이하', 'links 의 길이는 0 이상 50,000 이하'],
  [[[4, [[1, 2], [2, 3]]], [0, 1, 2, -1]], [[3, [[1, 2], [3, 1]]], [0, 1, 1]]],
  [[[1, []], [0]], [[3, []], [0, -1, -1]], [[4, [[1, 2], [2, 3], [3, 4], [4, 1]]], [0, 1, 2, 1]]],
  ['1번에서 각 사람까지 가장 짧은 다리 수를 구하는 문제다.',
    '사람 1만, 관계 5만이라 관계를 사람별 목록으로 바꿔야 빠르다.',
    'BFS(가까운 곳부터 퍼지기): Queue 와 거리 배열(처음에 -1).',
    '1) 관계를 양쪽 목록에 넣는다\n2) 1번 거리 0, 줄에 넣는다\n3) 꺼낸 사람의 친구 중 거리가 -1 이면 +1 하고 넣는다\n4) 거리 배열을 return'],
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

add(5, 'portal', '포털 보드게임',
  '1번 칸에서 시작해 n번 칸에 도착해야 한다. 한 번에 1, 2, 3칸 중 골라 앞으로 간다(n을 넘을 수 없다). portals 의 [a, b] 는 a번 칸에 멈추면 곧바로 b번 칸으로 옮겨진다는 뜻이다. 가장 적은 이동 횟수를 return 한다. 갈 수 없으면 -1.\n\n예제 1: n=10, 2→9: 1칸 가서 9, 다시 1칸 가서 10 → 2번.\n예제 2: n=4: 3칸 한 번에 4 → 1번.',
  'int solution(int n, int[][] portals)',
  ['n 은 2 이상 10,000 이하', 'a 는 서로 다르며 1번과 n번이 아니다', 'b 는 포털이 시작되는 칸이 아니다'],
  [[[10, [[2, 9]]], 2], [[4, []], 1]],
  [[[2, []], 1], [[8, []], 3], [[6, [[2, 1], [3, 1]]], 2], [[10, [[2, 1], [3, 1], [4, 1]]], -1]],
  ['주사위를 마음대로 고르는 보드게임에서 가장 빨리 도착하는 횟수를 찾는 문제다.',
    '칸이 1만 개라 칸마다 한 번씩만 가면 된다.',
    'BFS: Queue 와 「몇 번 만에 왔나」 배열. 포털은 Dictionary 에 담는다.',
    '1) 1번 칸 0번으로 시작\n2) 꺼낸 칸에서 +1, +2, +3 (n 이하)\n3) 포털 칸이면 도착 칸을 b 로 바꾼다\n4) 처음 가는 칸이면 횟수 +1 을 적고 넣는다'],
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

add(5, 'paths', '보물 가는 길 세기',
  '지도의 왼쪽 위에서 오른쪽 아래까지 가는 길이 몇 가지인지 return 한다. 상하좌우로 움직이고, 벽 \'#\' 은 못 가며, 한 길에서 같은 칸을 두 번 밟을 수 없다.\n\n예제 1: 2×2 빈 지도는 「오른쪽→아래」, 「아래→오른쪽」 2가지.\n예제 2: 벽에 막혀 0가지.',
  'int solution(string[] map)',
  ['map 의 세로, 가로는 각각 1 이상 4 이하', '원소는 \'.\' 과 \'#\' 으로 된 같은 길이의 문자열', '시작 칸과 도착 칸은 \'.\' 이다'],
  [[[["..", ".."]], 2], [[[".#", "#."]], 0]],
  [[[["."]], 1], [[["..."]], 1], [[["...", "...", "..."]], 12], [[["...", ".#.", "..."]], 2], [[["....", "....", "....", "...."]], 184]],
  ['갈 수 있는 모든 길을 직접 걸어 보며 세는 문제다.',
    '지도가 4×4 이하라 모든 길을 해 봐도 된다.',
    '재귀 함수와 「밟은 칸」 bool 배열.',
    '1) 판 밖, 벽, 이미 밟은 칸이면 돌아간다\n2) 도착 칸이면 개수 +1\n3) 밟았다고 표시하고 상하좌우로 함수를 부른다\n4) 돌아올 때 표시를 지운다(다른 길에서 다시 쓰게)'],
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

add(6, 'share', '물약 나눠 주기',
  'need[i] 는 i번째 파티원이 필요한 회복량이고, potions 는 물약들의 회복량이다. 한 사람에게 물약 하나만 줄 수 있고, 필요량 이상이어야 만족한다. 만족시킬 수 있는 최대 인원을 return 한다.\n\n예제 1: 필요 [2,5], 물약 [3,6] 이면 3→2, 6→5 로 2명.\n예제 2: 물약 1은 필요 2를 못 채워 0.',
  'int solution(int[] need, int[] potions)',
  ['need, potions 의 길이는 1 이상 100,000 이하', '값은 1 이상 1,000,000 이하'],
  [[[[2, 5], [3, 6]], 2], [[[2], [1]], 0]],
  [[[[1, 2, 3], [3]], 1], [[[5, 1], [1, 4]], 1], [[[2, 2, 2], [2, 2, 2]], 3], [[[10, 1, 1], [1, 1, 9]], 2]],
  ['작은 물약으로 채울 수 있는 사람부터 채워 가장 많은 사람을 만족시키는 문제다.',
    '10만 개라 모든 짝짓기는 못 해 본다. 둘 다 정렬해 한 번씩 훑는다.',
    '정렬한 두 배열과 「다음에 만족시킬 사람」 번호.',
    '1) need 와 potions 를 작은 순으로 정렬\n2) 물약을 작은 것부터 본다\n3) 지금 사람의 필요량 이상이면 그 사람에게 주고 다음 사람으로\n4) 만족시킨 수를 return'],
  `
Array.Sort(need);
Array.Sort(potions);
int i = 0;
foreach (var p in potions) if (i < need.Length && p >= need[i]) i++;
return i;
`);

add(6, 'waitsum', '강화 대기 시간',
  '대장장이 한 명이 손님의 장비를 하나씩 강화한다. times[i] 는 i번째 손님의 작업 시간이다. 순서를 마음대로 정할 때, 손님마다 「끝날 때까지 걸린 시간」의 합의 최솟값을 return 한다.\n\n예제 1: 1, 2, 3 순서면 1 + 3 + 6 = 10.\n예제 2: 한 명이면 5.',
  'long solution(int[] times)',
  ['times 의 길이는 1 이상 100,000 이하', '작업 시간은 1 이상 10,000 이하'],
  [[[[3, 1, 2]], 10], [[[5]], 5]],
  [[[[2, 2]], 6], [[[10, 1]], 12], [[Array(100000).fill(10000)], 50000500000000]],
  ['각 손님이 기다린 시간의 합이 가장 작게 작업 순서를 정하는 문제다.',
    '합이 아주 커서 long 이 필요하다.',
    '작은 순서로 정렬한 배열, 「지금까지 흐른 시간」, 「합」.',
    '1) 짧은 작업부터 정렬(짧은 것이 앞일수록 뒤 사람이 덜 기다린다)\n2) 시간 += 작업 시간\n3) 합 += 시간\n4) 합을 return'],
  `
Array.Sort(times);
long now = 0, sum = 0;
foreach (var t in times) { now += t; sum += now; }
return sum;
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

add(6, 'toll', '징검다리 통행료',
  '징검다리 i번째를 밟으면 cost[i] 골드를 낸다. 다리 앞(땅)에서 출발해 한 번에 1칸 또는 2칸 건너 마지막 징검다리 너머의 땅까지 간다. 내는 골드의 최솟값을 return 한다.\n\n예제 1: [10,15,20] 은 15 하나만 밟고 건너면 15.\n예제 2: [5] 는 2칸 점프로 넘어가 0.',
  'int solution(int[] cost)',
  ['cost 의 길이는 1 이상 100,000 이하', '값은 0 이상 10,000 이하'],
  [[[[10, 15, 20]], 15], [[[5]], 0]],
  [[[[1, 100]], 1], [[[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]], 6], [[[0, 0, 0]], 0], [[Array(100000).fill(10000)], 500000000]],
  ['1칸이나 2칸씩 건너며 돈을 가장 적게 내는 길을 찾는 문제다.',
    '다리가 10만 개라 모든 길은 못 해 본다. 칸마다 한 번 계산한다.',
    '「두 칸 전까지의 최소」와 「한 칸 전까지의 최소」 상자 두 개.',
    '1) 출발 땅의 비용은 0\n2) 각 칸의 최소 = cost + 두 칸 전과 한 칸 전 중 작은 것\n3) 건너편 땅의 답 = 마지막 두 칸의 최소 중 작은 것\n4) return 한다'],
  `
int a = 0, b = 0;
foreach (var c in cost) (a, b) = (b, c + Math.Min(a, b));
return Math.Min(a, b);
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

add(6, 'hotstreak', '최고의 연속 판',
  'delta[i] 는 i번째 판에서 얻거나(양수) 잃은(음수) 점수다. 이어진 판들을 한 구간 골랐을 때 점수 합의 최댓값을 return 한다. 적어도 한 판은 골라야 한다.\n\n예제 1: [-2,4,-1,3,-5] 에서 4,-1,3 의 합 6.\n예제 2: 모두 음수면 가장 덜 잃은 -1.',
  'long solution(int[] delta)',
  ['delta 의 길이는 1 이상 100,000 이하', '값은 -1,000,000 이상 1,000,000 이하'],
  [[[[-2, 4, -1, 3, -5]], 6], [[[-3, -1, -2]], -1]],
  [[[[5]], 5], [[[0]], 0], [[[1, 2, 3]], 6], [[[2, -1, 2]], 3], [[Array(100000).fill(1000000)], 100000000000]],
  ['이어진 구간 중 합이 가장 큰 것을 찾는 문제다.',
    '모든 구간은 50억 개다. 한 번만 훑는 방법이 있다. 합은 long.',
    '「지금 칸에서 끝나는 구간의 최대 합」과 「지금까지 최고」 상자.',
    '1) 지금 합 = max(값, 지금 합 + 값): 앞이 손해면 버리고 새로 시작\n2) 최고와 비교\n3) 처음 값은 첫 판으로 시작\n4) 최고를 return'],
  `
long now = delta[0], best = delta[0];
for (int i = 1; i < delta.Length; i++)
{
    now = Math.Max(delta[i], now + delta[i]);
    best = Math.Max(best, now);
}
return best;
`);

add(6, 'goldpath', '골드 길 찾기',
  '지도의 각 칸에 골드가 있다. 왼쪽 위에서 출발해 오른쪽이나 아래로만 움직여 오른쪽 아래까지 간다. 지나는 칸의 골드 합의 최댓값을 return 한다.\n\n예제 1: 오른쪽, 아래, 아래, 오른쪽으로 가면 1+3+5+2+1 = 12 이고 이보다 큰 길은 없다.\n예제 2: 한 칸이면 그 값.',
  'int solution(int[][] map)',
  ['map 의 세로, 가로는 각각 1 이상 100 이하', '골드는 0 이상 10,000 이하'],
  [[[[[1, 3, 1], [1, 5, 1], [4, 2, 1]]], 12], [[[[7]]], 7]],
  [[[[[1, 2, 3]]], 6], [[[[1], [2], [3]]], 6], [[[[0, 0], [0, 0]]], 0], [[Array(100).fill(Array(100).fill(10000))], 1990000]],
  ['오른쪽, 아래로만 가며 가장 많이 줍는 길의 합을 구하는 문제다.',
    '길의 수는 셀 수 없이 많다. 칸마다 「여기까지 최댓값」을 적으면 1만 번이면 된다.',
    'DP(작은 답을 적어 두고 다시 쓰기): 길이가 가로인 배열 하나.',
    '1) 칸의 답 = 골드 + max(위 칸의 답, 왼쪽 칸의 답)\n2) 위에서 아래, 왼쪽에서 오른쪽으로 채운다\n3) 마지막 칸의 답을 return'],
  `
var best = new int[map[0].Length];
foreach (var row in map)
    for (int x = 0; x < row.Length; x++)
        best[x] = row[x] + Math.Max(best[x], x > 0 ? best[x - 1] : 0);
return best[best.Length - 1];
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

add(6, 'minpower', '최소 공격력',
  '몬스터들의 체력이 hp 에 있다. 공격력 p 로 한 번 때리면 한 마리의 체력이 p 줄고, 남는 피해는 다른 몬스터에게 넘어가지 않는다. turns 번 안에 모두 잡을 수 있는 가장 작은 p 를 return 한다.\n\n예제 1: hp [3,6,7], 8번: p=3 이면 1+2+3 = 6번, p=2 면 2+3+4 = 9번이라 안 된다 → 3.\n예제 2: 한 번에 잡아야 하면 p=10.',
  'int solution(int[] hp, int turns)',
  ['hp 의 길이는 1 이상 10,000 이하', '체력은 1 이상 1,000,000,000 이하', 'turns 는 hp 의 길이 이상 1,000,000,000 이하'],
  [[[[3, 6, 7], 8], 3], [[[10], 1], 10]],
  [[[[1], 1], 1], [[[5, 5, 5], 3], 5], [[[1000000000], 2], 500000000], [[[1000000000, 1000000000], 1000000000], 2], [[Array(10000).fill(1000000000), 10000], 1000000000]],
  ['turns 번 안에 다 잡을 수 있는 공격력 중 가장 작은 것을 찾는 문제다.',
    'p 를 1부터 하나씩 해 보면 10억 번 × 1만 마리라 너무 느리다.',
    '이분 탐색: 「p 로 되나?」를 물어보며 후보 범위를 절반씩 줄인다. 때리는 수 합은 long.',
    '1) lo = 1, hi = 가장 큰 체력\n2) 가운데 p 로 몬스터마다 (hp + p - 1) / p 를 더한다(long 으로 계산)\n3) 합이 turns 이하면 hi = p, 아니면 lo = p + 1\n4) 만난 값을 return'],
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

module.exports = { STAGES, PROBLEMS: P, source };
