// 코테에서 쓰는 C# 문법. 단원마다 설명, 실행되는 예제, 자주 틀리는 점, 직접 치는 문제.
// 문제의 «…» 는 화면에서 ___ 빈칸이 되고, 정답 코드에서는 괄호만 빠진다. 고치거나 더하면 node tools/kote/check.js 로 확인한다
'use strict';
const { source } = require('./problems.js');

const withText = code => code.includes('StringBuilder') ? 'using System.Text;\n' + code : code;

const UNITS = [];
// cases: [인자 배열, 기대 반환값] 여러 개
const t = (q, signature, body, ...cases) => ({ q, signature, body: body.trim(), cases });
const unit = (group, id, title, explain, sheet, example, pitfalls, tasks) => UNITS.push({
  id, stage: 1, group, title, explain, sheet: sheet.trim(), pitfalls,
  example: withText(`using System;
using System.Collections.Generic;
using System.Linq;

public static class Example {
    public static void Run() {
${example.trim().split('\n').map(l => l ? '        ' + l : l).join('\n')}
    }
}
`),
  tasks: tasks.map((x, i) => {
    const [, ret, list] = /^(\S+) solution\((.*)\)$/.exec(x.signature);
    const params = list.split(', ').map(p => p.split(' '));
    const make = body => withText(source(ret, params, body));
    return {
      id: `${id}-${i + 1}`, q: x.q, ret, params, cases: x.cases,
      template: make(x.body.replace(/«[\s\S]*?»/g, '___')),
      sol: make(x.body.replace(/[«»]/g, ''))
    };
  })
});

// ── 1. 기본 ──
unit('기본', 'types', '변수·타입·형변환',
  '프로그래머스는 Solution 클래스의 solution 함수 하나를 채운다. 입력은 매개변수, 출력은 return 이다. 정수끼리 나누면 소수점 아래가 버려진다.',
  `
int a = 7;  long b = 1L << 40;  double d = 3.5;  bool ok = a > 3;
var x = a / 2;            // 3 (정수 나눗셈)
double y = a / 2.0;       // 3.5
int n = (int)d;           // 3 (버림)
int r = (int)Math.Round(d);
`,
  `
int a = 7;
Console.WriteLine(a / 2);
Console.WriteLine(a % 2);
Console.WriteLine(a / 2.0);
Console.WriteLine((double)a / 2);
`,
  ['a / 2 는 int 끼리라 3 이다. 평균처럼 소수가 필요하면 한쪽을 (double) 로 바꾼다.', '(int) 는 반올림이 아니라 버림이다. 반올림은 Math.Round 를 쓰고, 2.5 는 2 가 된다(짝수 쪽). MidpointRounding.AwayFromZero 를 주면 3 이 된다.'],
  [
    t('두 점수의 평균을 소수까지 return 한다.', 'double solution(int a, int b)', 'return «(a + b) / 2.0»;', [[3, 4], 3.5], [[10, 20], 15]),
    t('초를 [분, 남은 초] 배열로 return 한다.', 'int[] solution(int sec)', 'return new int[] { sec «/» 60, sec «%» 60 };', [[125], [2, 5]], [[59], [0, 59]])
  ]);

unit('기본', 'flow', '조건문·반복문',
  'for 는 번호가 필요할 때, foreach 는 값만 볼 때 쓴다. break 는 반복을 끝내고 continue 는 이번 바퀴만 건너뛴다.',
  `
for (int i = 0; i < n; i++) { }
for (int i = n - 1; i >= 0; i--) { }
foreach (var x in arr) { }
while (n > 0) { n /= 10; }
var s = n > 0 ? "양수" : "아니오";
`,
  `
int sum = 0;
for (int i = 1; i <= 10; i++)
{
    if (i % 2 != 0) continue;
    sum += i;
}
Console.WriteLine(sum);
`,
  ['i < n 과 i <= n 을 헷갈리면 배열 밖을 읽는다. 배열 번호는 0 부터 Length - 1 까지다.', 'foreach 의 변수에는 값을 넣을 수 없다. 배열을 바꾸려면 for 를 쓴다.'],
  [
    t('1 부터 n 까지의 합을 return 한다.', 'int solution(int n)', `
int sum = 0;
for (int i = 1; «i <= n»; «i++») sum += i;
return sum;`, [[10], 55], [[1], 1]),
    t('n 의 각 자릿수의 합을 return 한다.', 'int solution(int n)', `
int sum = 0;
while (n > 0)
{
    sum += n «%» 10;
    n «/=» 10;
}
return sum;`, [[1234], 10], [[900], 9])
  ]);

unit('기본', 'array', '배열',
  '길이가 정해진 목록이다. new int[n] 은 0, new bool[n] 은 false, new string[n] 은 null 로 채워진다.',
  `
int[] a = new int[n];
int[] b = { 3, 1, 2 };
a.Length        b[b.Length - 1]   b[^1]   // 마지막
var c = (int[])b.Clone();        // 복사
Array.Fill(a, -1);
Array.IndexOf(b, 1)              // 없으면 -1
b[1..]                           // 1번부터 끝까지 새 배열
`,
  `
int[] a = { 3, 1, 2 };
int[] b = a;
b[0] = 99;
Console.WriteLine(a[0]);
int[] c = (int[])a.Clone();
c[1] = 50;
Console.WriteLine(a[1]);
Console.WriteLine(string.Join(",", a));
`,
  ['int[] b = a 는 복사가 아니다. 같은 배열을 가리키므로 b 를 바꾸면 a 도 바뀐다. 복사는 Clone() 이다.', '배열은 Length, List 는 Count 다.', '배열을 그대로 출력하면 System.Int32[] 가 나온다. string.Join 으로 이어 붙인다.'],
  [
    t('배열을 뒤집은 새 배열을 return 한다.', 'int[] solution(int[] a)', `
var b = new int[a.Length];
for (int i = 0; i < a.Length; i++)
    b[i] = a[«a.Length - 1 - i»];
return b;`, [[[1, 2, 3]], [3, 2, 1]], [[[5]], [5]]),
    t('가장 큰 값의 번호를 return 한다. 여럿이면 앞의 것.', 'int solution(int[] a)', `
int best = 0;
for (int i = 1; i < a.Length; i++)
    if («a[i] > a[best]») best = i;
return best;`, [[[3, 9, 2, 9]], 1], [[[7]], 0])
  ]);

unit('기본', 'grid', '2차원 배열·가변 배열',
  '프로그래머스의 표 입력은 보통 int[][] 또는 string[] 이다. int[,] 는 직접 판을 만들 때 편하다.',
  `
int[,] g = new int[h, w];   g[y, x]   g.GetLength(0) /*행*/   g.GetLength(1) /*열*/
int[][] j = new int[h][];   j[0] = new int[w];   j[y][x]   j.Length   j[y].Length
var board = new char[h][];  board[y] = maps[y].ToCharArray();
int[] dy = { -1, 1, 0, 0 }, dx = { 0, 0, -1, 1 };
bool inside = ny >= 0 && ny < h && nx >= 0 && nx < w;
`,
  `
int[,] g = new int[2, 3];
g[1, 2] = 5;
Console.WriteLine(g.GetLength(0) + " " + g.GetLength(1));
int[][] j = { new[] { 1 }, new[] { 2, 3 } };
Console.WriteLine(j.Length + " " + j[1].Length);
`,
  ['int[,] 의 g.Length 는 전체 칸 수다. 행·열 수는 GetLength(0), GetLength(1) 로 얻는다.', 'new int[h][] 는 안쪽 배열이 모두 null 이다. 줄마다 new 를 해야 한다.', 'x 와 y 순서를 섞지 않는다. 배열은 [행][열] = [y][x] 다.'],
  [
    t('표의 모든 값의 합을 return 한다.', 'int solution(int[][] board)', `
int sum = 0;
for (int y = 0; y < «board.Length»; y++)
    for (int x = 0; x < «board[y].Length»; x++)
        sum += «board[y][x]»;
return sum;`, [[[[1, 2], [3, 4]]], 10], [[[[5]]], 5]),
    t('n×n 표를 만들어 (y, x) 칸에 y*n+x+1 을 넣고 마지막 행을 return 한다.', 'int[] solution(int n)', `
var g = «new int[n, n]»;
for (int y = 0; y < n; y++)
    for (int x = 0; x < n; x++)
        g[y, x] = y * n + x + 1;
var row = new int[n];
for (int x = 0; x < n; x++) row[x] = «g[n - 1, x]»;
return row;`, [[3], [7, 8, 9]], [[1], [1]])
  ]);

// ── 2. 문자열 ──
unit('문자열', 'string', 'string 과 char',
  'string 은 바꿀 수 없는 char 의 나열이다. 큰따옴표가 string, 작은따옴표가 char 다.',
  `
s.Length   s[i]   s[^1]
s.Substring(start, length)   s[1..3]      // 1, 2번 글자
s.IndexOf("ab")  s.Contains("a")  s.StartsWith("a")  s.EndsWith("z")
s.ToUpper()  s.ToLower()  s.Trim()  s.Replace("a", "b")
new string('*', 3)     new string(chars)     s.ToCharArray()
string.Compare(a, b, StringComparison.Ordinal)
`,
  `
string s = "desk-kote";
Console.WriteLine(s.Substring(5, 2));
Console.WriteLine(s[0..4]);
Console.WriteLine(s.Replace("-", "").ToUpper());
Console.WriteLine(new string('*', 3));
`,
  ['s[0] = \'a\' 는 컴파일 오류다. 글자를 바꾸려면 ToCharArray 로 바꾼 뒤 new string(arr) 로 만든다.', 'Substring 의 둘째 값은 끝 번호가 아니라 길이다. s[1..3] 의 3 은 끝 번호(포함 안 함)다.', 'Replace, ToUpper 는 새 문자열을 돌려준다. 결과를 받아야 한다.'],
  [
    t('앞의 3글자를 대문자로 바꿔 return 한다.', 'string solution(string s)', 'return s.«Substring»(0, 3).«ToUpper»();', [['kotlin'], 'KOT'], [['abc'], 'ABC']),
    t('문자열을 뒤집어 return 한다.', 'string solution(string s)', `
char[] c = s.«ToCharArray»();
Array.Reverse(c);
return «new string(c)»;`, [['abc'], 'cba'], [['a'], 'a'])
  ]);

unit('문자열', 'char', 'char 계산',
  'char 는 숫자로도 다룬다. 빼면 거리, 더하면 int 가 되므로 다시 (char) 로 바꾼다.',
  `
char.IsDigit(c)  char.IsLetter(c)  char.IsUpper(c)  char.IsLower(c)
char.ToUpper(c)  char.ToLower(c)
int d = c - '0';                 // 숫자 글자를 값으로
int k = c - 'a';                 // 'a'=0 … 'z'=25
char next = (char)('a' + (k + 1) % 26);
`,
  `
char c = 'c';
Console.WriteLine(c - 'a');
Console.WriteLine((char)(c + 1));
Console.WriteLine('7' - '0');
Console.WriteLine(char.IsDigit('x'));
`,
  ['\'7\' 을 int 로 그냥 바꾸면 55 다. 값은 c - \'0\' 이다.', 'c + 1 은 int 다. 글자로 쓰려면 (char)(c + 1).'],
  [
    t('숫자 문자열의 각 자리 합을 return 한다.', 'int solution(string s)', `
int sum = 0;
foreach (char c in s) sum += «c - '0'»;
return sum;`, [['123'], 6], [['9990'], 27]),
    t('소문자 문자열을 k 칸 민 암호를 return 한다. z 다음은 a.', 'string solution(string s, int k)', `
var r = new char[s.Length];
for (int i = 0; i < s.Length; i++)
    r[i] = (char)('a' + («s[i] - 'a'» + k) «% 26»);
return new string(r);`, [['abz', 1], 'bca'], [['a', 26], 'a'])
  ]);

unit('문자열', 'builder', 'StringBuilder',
  '반복해서 글자를 이어 붙일 때 쓴다. 파일 맨 위에 using System.Text; 가 필요하다.',
  `
using System.Text;
var sb = new StringBuilder();
sb.Append('a').Append("bc").Append(3);
sb.Length   sb[0] = 'z';   sb.Length--;   // 마지막 글자 지우기
sb.Insert(0, "x");  sb.Remove(0, 1);
sb.ToString()
`,
  `
var sb = new StringBuilder();
for (int i = 0; i < 5; i++) sb.Append(i);
sb[0] = 'x';
sb.Length--;
Console.WriteLine(sb.ToString());
`,
  ['using System.Text; 를 빼먹으면 컴파일 오류다. 프로그래머스 처음 틀에는 없다.', '반복문에서 s += c 를 수만 번 하면 시간 초과가 날 수 있다. 매번 새 문자열을 만들기 때문이다.', 'return 할 때 sb 가 아니라 sb.ToString() 을 돌려준다.'],
  [
    t('글자마다 두 번씩 반복한 문자열을 return 한다.', 'string solution(string s)', `
var sb = new «StringBuilder»();
foreach (char c in s) sb.«Append»(c).Append(c);
return sb.«ToString»();`, [['ab'], 'aabb'], [['z'], 'zz']),
    t('1 부터 n 까지를 "1-2-3" 꼴로 return 한다.', 'string solution(int n)', `
var sb = new StringBuilder();
for (int i = 1; i <= n; i++) sb.Append(i).Append('-');
«sb.Length--»;
return sb.ToString();`, [[3], '1-2-3'], [[1], '1'])
  ]);

unit('문자열', 'split', 'Split·Join',
  '문자열을 잘라 배열로 만들고, 배열을 다시 문자열로 합친다.',
  `
string[] p = s.Split(' ');
s.Split(',', StringSplitOptions.RemoveEmptyEntries)
s.Split(new[] { ':', ' ' })
string.Join(" ", p)      string.Join("", chars)
`,
  `
string s = "a  b c";
Console.WriteLine(s.Split(' ').Length);
var p = s.Split(' ', StringSplitOptions.RemoveEmptyEntries);
Console.WriteLine(p.Length);
Console.WriteLine(string.Join("/", p));
`,
  ['빈칸이 두 개면 Split 결과에 빈 문자열이 낀다. 필요하면 RemoveEmptyEntries 를 준다.', 'Join 은 p.Join() 이 아니라 string.Join(구분자, p) 다.'],
  [
    t('문장의 낱말 순서를 뒤집어 return 한다.', 'string solution(string s)', `
var p = s.«Split»(' ');
Array.Reverse(p);
return «string.Join»(" ", p);`, [['a b c'], 'c b a'], [['one'], 'one']),
    t('"HH:MM" 을 분 단위로 return 한다.', 'int solution(string time)', `
var p = time.Split(«':'»);
return int.Parse(p[0]) * 60 + int.Parse(«p[1]»);`, [['01:30'], 90], [['00:05'], 5])
  ]);

unit('문자열', 'parse', 'Parse·ToString·형식',
  '문자열과 숫자를 서로 바꾼다. 자릿수를 맞출 때는 형식 문자를 쓴다.',
  `
int.Parse("12")   long.Parse(s)   double.Parse(s)
int.TryParse(s, out int v)      // 실패하면 false
n.ToString()   n.ToString("D3") /* 007 */   d.ToString("F2") /* 2자리 */
$"{h:D2}:{m:D2}"                // 문자열 안에 값
`,
  `
int n = int.Parse("42") + 1;
Console.WriteLine(n);
Console.WriteLine(7.ToString("D3"));
Console.WriteLine($"{5:D2}:{9:D2}");
Console.WriteLine(int.TryParse("x", out int v) + " " + v);
`,
  ['"12" + 3 은 "123" 이다. 더하려면 먼저 int.Parse 한다.', '숫자가 아닌 글을 int.Parse 하면 실행 중 오류다. 확실하지 않으면 TryParse.'],
  [
    t('문자열 두 수의 합을 문자열로 return 한다.', 'string solution(string a, string b)', 'return (int.«Parse»(a) + int.Parse(b)).«ToString»();', [['12', '30'], '42'], [['0', '7'], '7']),
    t('분을 "HH:MM" 으로 return 한다.', 'string solution(int min)', 'return $"{min / 60:«D2»}:{min % 60:«D2»}";', [[90], '01:30'], [[5], '00:05'])
  ]);

// ── 3. 자료구조 ──
unit('자료구조', 'sort', 'Sort 와 비교자',
  'Array.Sort 와 List.Sort 는 그 자리에서 정렬한다. 순서를 바꾸려면 비교 함수를 넘긴다. 음수면 x 가 앞이다.',
  `
Array.Sort(a);                 // 오름차순 (원본이 바뀐다)
Array.Reverse(a);              // 뒤집기
Array.Sort(a, (x, y) => y.CompareTo(x));            // 내림차순
list.Sort((x, y) => x[1] != y[1] ? x[1].CompareTo(y[1]) : x[0].CompareTo(y[0]));
Array.Sort(s, string.CompareOrdinal);               // 글자 코드 순
`,
  `
int[] a = { 3, 1, 2 };
Array.Sort(a);
Console.WriteLine(string.Join(",", a));
Array.Sort(a, (x, y) => y.CompareTo(x));
Console.WriteLine(string.Join(",", a));
`,
  ['Array.Sort 는 값을 돌려주지 않는다. var b = Array.Sort(a) 는 컴파일 오류다.', 'x - y 로 비교하면 큰 수에서 넘친다. x.CompareTo(y) 를 쓴다.', 'Sort 는 같은 값의 원래 순서를 지켜 주지 않는다. 지켜야 하면 OrderBy.'],
  [
    t('내림차순으로 정렬해 return 한다.', 'int[] solution(int[] a)', `
Array.Sort(a, (x, y) => «y.CompareTo(x)»);
return a;`, [[[2, 5, 1]], [5, 2, 1]], [[[1]], [1]]),
    t('길이가 짧은 것 먼저, 길이가 같으면 사전순으로 return 한다.', 'string[] solution(string[] w)', `
Array.Sort(w, (x, y) => x.Length != y.Length
    ? «x.Length.CompareTo(y.Length)»
    : «string.CompareOrdinal(x, y)»);
return w;`, [[['bb', 'a', 'ab']], ['a', 'ab', 'bb']], [[['z', 'y']], ['y', 'z']])
  ]);

unit('자료구조', 'list', 'List',
  '길이가 늘어나는 배열이다. 답의 개수를 미리 모를 때 쓴다.',
  `
var list = new List<int>();
list.Add(x);  list.AddRange(arr);  list.Insert(0, x);
list[i]  list.Count  list[^1]
list.Remove(x) /* 값 */   list.RemoveAt(i) /* 번호 */
list.Contains(x)  list.IndexOf(x)  list.Sort()  list.Reverse()
list.ToArray()
`,
  `
var list = new List<int> { 5, 6, 7 };
list.Add(8);
list.Remove(6);
list.RemoveAt(0);
Console.WriteLine(string.Join(",", list) + " " + list.Count);
`,
  ['Remove 는 값을 지우고 RemoveAt 은 번호를 지운다. List<int> 에서 특히 헷갈린다.', 'foreach 로 도는 중에 Add·Remove 하면 실행 중 오류다.', 'Contains, Remove, RemoveAt(0) 은 처음부터 훑는다. 수만 번 반복하면 느리다.'],
  [
    t('짝수만 순서대로 담아 return 한다.', 'int[] solution(int[] a)', `
var r = new «List<int>»();
foreach (var x in a)
    if (x % 2 == 0) r.«Add»(x);
return r.«ToArray»();`, [[[1, 2, 3, 4]], [2, 4]], [[[1]], []]),
    t('연달아 같은 값은 하나만 남겨 return 한다.', 'int[] solution(int[] a)', `
var r = new List<int>();
foreach (var x in a)
    if («r.Count == 0 || r[^1] != x») r.Add(x);
return r.ToArray();`, [[[1, 1, 3, 3, 1]], [1, 3, 1]], [[[4]], [4]])
  ]);

unit('자료구조', 'dict', 'Dictionary',
  '열쇠로 값을 바로 찾는다. 개수 세기, 이름으로 찾기에 쓴다.',
  `
var d = new Dictionary<string, int>();
d[k] = 1;                       // 없으면 만들고 있으면 덮는다
d.ContainsKey(k)
d.TryGetValue(k, out int v)     // 없으면 v = 0
d[k] = d.GetValueOrDefault(k) + 1;
foreach (var (key, value) in d) { }
d.Keys  d.Values  d.Count  d.Remove(k)
`,
  `
var d = new Dictionary<string, int>();
foreach (var w in new[] { "a", "b", "a" })
    d[w] = d.GetValueOrDefault(w) + 1;
foreach (var (k, v) in d)
    Console.WriteLine(k + " " + v);
`,
  ['없는 열쇠를 d[k] 로 읽으면 실행 중 오류다. ContainsKey 나 TryGetValue 를 쓴다.', 'd.Add(k, v) 는 이미 있는 열쇠면 오류다. 덮어쓰려면 d[k] = v.', '도는 순서에 기대지 않는다. 순서가 필요하면 정렬한다.'],
  [
    t('가장 많이 나온 낱말을 return 한다. (하나뿐이라고 본다)', 'string solution(string[] w)', `
var d = new Dictionary<string, int>();
foreach (var x in w) d[x] = d.«GetValueOrDefault»(x) + 1;
string best = w[0];
foreach (var (k, v) in d)
    if (v > «d[best]») best = k;
return best;`, [[['a', 'b', 'b']], 'b'], [[['x']], 'x']),
    t('names 의 순서대로 scores 의 점수를 담는다. 없으면 0.', 'int[] solution(string[] ids, int[] scores, string[] names)', `
var d = new Dictionary<string, int>();
for (int i = 0; i < ids.Length; i++) «d[ids[i]] = scores[i]»;
var r = new int[names.Length];
for (int i = 0; i < names.Length; i++)
    r[i] = d.«TryGetValue»(names[i], out int v) ? v : 0;
return r;`, [[['a', 'b'], [10, 20], ['b', 'c']], [20, 0]], [[['z'], [1], ['z']], [1]])
  ]);

unit('자료구조', 'hashset', 'HashSet',
  '겹치지 않는 값의 모음이다. 「본 적 있나」를 바로 알 수 있다.',
  `
var set = new HashSet<int>(arr);
set.Add(x)          // 새 값이면 true, 이미 있으면 false
set.Contains(x)  set.Remove(x)  set.Count
a.IntersectWith(b)  a.UnionWith(b)  a.ExceptWith(b)   // a 가 바뀐다
`,
  `
var set = new HashSet<int> { 1, 2 };
Console.WriteLine(set.Add(2));
Console.WriteLine(set.Add(3));
Console.WriteLine(set.Count);
`,
  ['번호로 꺼낼 수 없다. set[0] 은 컴파일 오류다.', 'IntersectWith 같은 집합 연산은 새 집합을 만들지 않고 원본을 바꾼다.'],
  [
    t('서로 다른 값의 개수를 return 한다.', 'int solution(int[] a)', 'return «new HashSet<int>(a)».«Count»;', [[[1, 1, 2, 3, 3]], 3], [[[9]], 1]),
    t('처음으로 다시 나온 값을 return 한다. 없으면 -1.', 'int solution(int[] a)', `
var seen = new HashSet<int>();
foreach (var x in a)
    if («!seen.Add(x)») return x;
return -1;`, [[[3, 1, 4, 1, 3]], 1], [[[1, 2]], -1])
  ]);

unit('자료구조', 'stack', 'Stack',
  '마지막에 넣은 것이 먼저 나온다. 괄호 짝, 되돌리기, 「앞의 가장 가까운 것」에 쓴다.',
  `
var st = new Stack<char>();
st.Push(x);  st.Pop();  st.Peek();  st.Count
st.TryPop(out var v)    st.TryPeek(out var t)
`,
  `
var st = new Stack<int>();
st.Push(1); st.Push(2); st.Push(3);
Console.WriteLine(st.Pop());
Console.WriteLine(st.Peek());
Console.WriteLine(st.Count);
`,
  ['빈 Stack 에서 Pop·Peek 하면 실행 중 오류다. Count > 0 을 먼저 본다.', 'ToArray() 는 꺼내는 순서(마지막 것이 앞)로 나온다. 원래 순서가 필요하면 뒤집는다.'],
  [
    t('괄호 ( ) 의 짝이 맞으면 true.', 'bool solution(string s)', `
var st = new Stack<char>();
foreach (var c in s)
{
    if (c == '(') st.«Push»(c);
    else
    {
        if («st.Count == 0») return false;
        st.«Pop»();
    }
}
return st.Count == 0;`, [['(())()'], true], [[')('], false], [['(()'], false]),
    t('붙어 있는 같은 글자 두 개를 계속 지운 결과를 return 한다.', 'string solution(string s)', `
var st = new Stack<char>();
foreach (var c in s)
{
    if (st.Count > 0 && «st.Peek()» == c) st.Pop();
    else st.Push(c);
}
var r = st.ToArray();
«Array.Reverse(r)»;
return new string(r);`, [['abbac'], 'c'], [['ab'], 'ab'])
  ]);

unit('자료구조', 'queue', 'Queue',
  '먼저 넣은 것이 먼저 나온다. 순서대로 처리하기와 BFS 에 쓴다.',
  `
var q = new Queue<int>();
q.Enqueue(x);  q.Dequeue();  q.Peek();  q.Count
var q2 = new Queue<int>(arr);
var qp = new Queue<(int y, int x)>();   var (y, x) = qp.Dequeue();
`,
  `
var q = new Queue<int>(new[] { 1, 2, 3 });
q.Enqueue(q.Dequeue());
Console.WriteLine(string.Join(",", q));
`,
  ['List 의 RemoveAt(0) 을 Queue 대신 쓰면 느리다.', '빈 Queue 에서 Dequeue 하면 실행 중 오류다.'],
  [
    t('맨 앞 것을 맨 뒤로 보내기를 k 번 한 뒤의 맨 앞 값을 return 한다.', 'int solution(int[] a, int k)', `
var q = new Queue<int>(a);
for (int i = 0; i < k; i++) q.«Enqueue»(q.«Dequeue»());
return q.«Peek»();`, [[[1, 2, 3], 1], 2], [[[1, 2, 3], 3], 1]),
    t('n 명이 원으로 서서 k 번째마다 빠질 때 마지막에 남는 번호.', 'int solution(int n, int k)', `
var q = new Queue<int>();
for (int i = 1; i <= n; i++) q.Enqueue(i);
while («q.Count > 1»)
{
    for (int i = 0; i < «k - 1»; i++) q.Enqueue(q.Dequeue());
    q.Dequeue();
}
return q.Peek();`, [[5, 2], 3], [[1, 3], 1])
  ]);

unit('자료구조', 'pqueue', 'PriorityQueue',
  '우선순위 값이 가장 작은 것부터 나온다. desk 채점기(.NET 6 이상)에서는 된다. 프로그래머스의 C# 버전은 확인하지 못했으니 시험 전에 연습 문제에 한 줄 넣어 컴파일되는지 본다. 안 되면 SortedSet 이나 직접 만든 힙을 쓴다.',
  `
var pq = new PriorityQueue<string, int>();
pq.Enqueue(item, priority);
pq.Dequeue()  pq.Peek()  pq.Count
pq.TryDequeue(out var item, out var pri)
pq.Enqueue(x, -x);       // 큰 것부터
// 없는 환경: SortedSet<(int val, int idx)> 의 Min, Max, Remove
`,
  `
var pq = new PriorityQueue<string, int>();
pq.Enqueue("c", 3);
pq.Enqueue("a", 1);
pq.Enqueue("b", 2);
while (pq.Count > 0) Console.Write(pq.Dequeue());
Console.WriteLine();
`,
  ['형이 <넣는 것, 우선순위> 두 개다.', '큰 것부터 꺼내려면 우선순위에 음수를 넣는다.', '우선순위가 같으면 넣은 순서대로 나온다는 보장이 없다.'],
  [
    t('작은 수부터 정렬한 배열을 return 한다.', 'int[] solution(int[] a)', `
var pq = new PriorityQueue<int, int>();
foreach (var x in a) pq.«Enqueue»(x, «x»);
var r = new int[a.Length];
for (int i = 0; i < r.Length; i++) r[i] = pq.«Dequeue»();
return r;`, [[[3, 1, 2]], [1, 2, 3]], [[[5, 5]], [5, 5]]),
    t('가장 큰 두 수를 꺼내 합쳐 다시 넣기를 반복해 마지막 하나를 return 한다. 합은 (큰 수 - 작은 수).', 'int solution(int[] a)', `
var pq = new PriorityQueue<int, int>();
foreach (var x in a) pq.Enqueue(x, «-x»);
while («pq.Count > 1»)
{
    int big = pq.Dequeue(), small = pq.Dequeue();
    pq.Enqueue(big - small, -(big - small));
}
return pq.Dequeue();`, [[[2, 7, 4, 1, 8, 1]], 1], [[[5]], 5])
  ]);

// ── 4. LINQ·수 ──
unit('LINQ·수', 'linq', 'LINQ 기본',
  'using System.Linq; 가 있으면 배열과 List 를 한 줄로 고르고 바꾸고 더한다. 결과는 ToArray() 나 ToList() 로 받는다.',
  `
a.Sum()  a.Max()  a.Min()  a.Average()
a.Count(x => x > 0)   a.Any(x => x == 1)   a.All(x => x > 0)
a.Where(x => x % 2 == 0).ToArray()
a.Select(x => x * 2).ToArray()
a.Select((x, i) => x * i)        // 번호도 받는다
a.First()  a.Last()  a.Take(3)  a.Skip(1)  a.Distinct()  a.Reverse()
Enumerable.Range(1, n)           // 1부터 n개
Enumerable.Repeat(0, n).ToArray()
s.Count(c => c == 'a')
`,
  `
int[] a = { 1, 2, 3, 4 };
Console.WriteLine(a.Where(x => x % 2 == 0).Sum());
Console.WriteLine(string.Join(",", a.Select(x => x * x)));
Console.WriteLine(a.Average());
Console.WriteLine(Enumerable.Range(1, 3).Last());
`,
  ['Where·Select 는 배열이 아니다. return 형이 int[] 면 ToArray() 를 붙인다.', 'Range(a, n) 의 둘째 값은 끝이 아니라 개수다.', '비어 있으면 Max·Min·First 는 오류다.', '반복문 안에서 Contains·Count 를 매번 부르면 느리다.'],
  [
    t('짝수만 골라 제곱해 return 한다.', 'int[] solution(int[] a)', 'return a.«Where»(x => x % 2 == 0).«Select»(x => x * x).«ToArray»();', [[[1, 2, 3, 4]], [4, 16]], [[[1]], []]),
    t('1 부터 n 까지 3의 배수의 합을 return 한다.', 'int solution(int n)', 'return Enumerable.«Range»(1, n).Where(x => «x % 3 == 0»).«Sum»();', [[10], 18], [[2], 0])
  ]);

unit('LINQ·수', 'order', 'LINQ 정렬·묶기',
  'OrderBy 는 원본을 두고 새 순서를 만든다. 둘째 기준은 ThenBy. GroupBy 는 같은 열쇠끼리 묶는다.',
  `
a.OrderBy(x => x)  a.OrderByDescending(x => x)
w.OrderBy(s => s.Length).ThenBy(s => s, StringComparer.Ordinal)
w.GroupBy(s => s[0])          // g.Key, g.Count(), g.Sum(…)
  .OrderByDescending(g => g.Count()).Select(g => g.Key)
a.ToDictionary(x => x, x => 0)   // 열쇠가 겹치면 오류
`,
  `
string[] w = { "ban", "apple", "bee" };
foreach (var g in w.GroupBy(s => s[0]))
    Console.WriteLine(g.Key + ":" + g.Count());
Console.WriteLine(string.Join(",", w.OrderBy(s => s.Length).ThenBy(s => s, StringComparer.Ordinal)));
`,
  ['OrderBy 를 두 번 쓰면 앞 기준이 덮인다. 둘째부터는 ThenBy.', '문자열 정렬 기본값은 언어 설정을 따른다. 글자 코드 순은 StringComparer.Ordinal.'],
  [
    t('길이순, 같으면 사전순으로 return 한다.', 'string[] solution(string[] w)', 'return w.«OrderBy»(s => s.Length).«ThenBy»(s => s, StringComparer.Ordinal).ToArray();', [[['cc', 'b', 'a']], ['a', 'b', 'cc']]),
    t('값별 개수를 값이 작은 순서로 return 한다.', 'int[] solution(int[] a)', 'return a.«GroupBy»(x => x).OrderBy(g => «g.Key»).Select(g => «g.Count()»).ToArray();', [[[2, 1, 2, 2]], [1, 3]], [[[7]], [1]])
  ]);

unit('LINQ·수', 'math', 'Math',
  '절댓값, 거듭제곱, 올림은 Math 에 있다.',
  `
Math.Abs(x)  Math.Max(a, b)  Math.Min(a, b)
Math.Pow(2, 10)   // double
Math.Sqrt(n)      // double
Math.Ceiling(a / (double)b)   Math.Floor(x)
(a + b - 1) / b   // 양수의 올림 나눗셈
int.MaxValue  int.MinValue  long.MaxValue
`,
  `
Console.WriteLine(Math.Abs(-3));
Console.WriteLine((int)Math.Pow(2, 10));
Console.WriteLine((7 + 3 - 1) / 3);
Console.WriteLine(Math.Sqrt(16));
`,
  ['Math.Ceiling(7 / 3) 은 2 다. 7 / 3 이 먼저 2 가 된다.', 'Pow·Sqrt 결과는 double 이다. int 로 받으려면 (int) 를 붙인다.'],
  [
    t('쪽마다 b개씩 a개를 담는 데 필요한 쪽 수.', 'int solution(int a, int b)', 'return «(a + b - 1) / b»;', [[7, 3], 3], [[6, 3], 2]),
    t('n 이 제곱수면 true.', 'bool solution(int n)', `
int r = (int)Math.«Sqrt»(n);
return «r * r» == n;`, [[16], true], [[15], false])
  ]);

unit('LINQ·수', 'long', 'long 과 넘침',
  'int 는 약 ±21억까지다. 합, 곱, 경우의 수는 long 인지 먼저 본다. 넘쳐도 오류 없이 엉뚱한 값이 된다.',
  `
long sum = 0;  foreach (var x in a) sum += x;
long p = (long)a * b;            // 곱하기 전에 바꾼다
a.Sum(x => (long)x)
const int MOD = 1_000_000_007;
ans = (ans + x) % MOD;
`,
  `
int big = 100000;
Console.WriteLine(big * big);
Console.WriteLine((long)big * big);
`,
  ['long r = a * b; 는 int 로 곱해 넘친 뒤 long 에 담는다. (long)a * b 로 쓴다.', 'a.Sum() 은 int 배열이면 int 로 더하다 넘치면 오류다.', '「1000000007 로 나눈 나머지」는 더할 때마다 나눈다.'],
  [
    t('두 수의 곱을 return 한다.', 'long solution(int a, int b)', 'return «(long)a * b»;', [[100000, 100000], 10000000000], [[3, 4], 12]),
    t('배열의 합을 return 한다.', 'long solution(int[] a)', 'return a.Sum(x => «(long)x»);', [[[2000000000, 2000000000]], 4000000000], [[[1, 2]], 3])
  ]);

unit('LINQ·수', 'base', '진법 바꾸기',
  'Convert 는 2, 8, 10, 16진법만 된다. 3진법 같은 것은 나머지를 모아 뒤집는다.',
  `
Convert.ToString(n, 2)          // "101"
Convert.ToInt32("101", 2)       // 5   (ToInt64 는 long)
s.PadLeft(8, '0')
while (n > 0) { sb.Append(n % k); n /= k; }  // 뒤집어야 답
`,
  `
Console.WriteLine(Convert.ToString(10, 2));
Console.WriteLine(Convert.ToInt32("1010", 2));
Console.WriteLine("101".PadLeft(5, '0'));
`,
  ['Convert.ToString(n, 3) 은 실행 중 오류다.', '나머지를 모은 순서는 낮은 자리부터다. 뒤집어야 한다.', 'n 이 0 이면 while 이 한 번도 안 돈다.'],
  [
    t('n 을 2진수로 바꿨을 때 1 의 개수.', 'int solution(int n)', `return Convert.«ToString»(n, «2»).Count(c => c == '1');`, [[10], 2], [[7], 3]),
    t('양수 n 을 k 진법 문자열로 return 한다. (k 는 2~9)', 'string solution(int n, int k)', `
var r = new List<int>();
while (n > 0)
{
    r.Add(«n % k»);
    «n /= k»;
}
r.«Reverse»();
return string.Join("", r);`, [[45, 3], '1200'], [[5, 2], '101'])
  ]);

unit('LINQ·수', 'number', '약수·소수·최대공약수',
  '약수는 루트까지만 보면 된다. 여러 소수는 체로 거른다.',
  `
bool IsPrime(int n) { if (n < 2) return false;
  for (int i = 2; (long)i * i <= n; i++) if (n % i == 0) return false; return true; }
int Gcd(int a, int b) => b == 0 ? a : Gcd(b, a % b);
long lcm = (long)a / Gcd(a, b) * b;
var no = new bool[n + 1];   // 체
for (int i = 2; (long)i * i <= n; i++) if (!no[i]) for (int j = i * i; j <= n; j += i) no[j] = true;
`,
  `
int Gcd(int a, int b) => b == 0 ? a : Gcd(b, a % b);
Console.WriteLine(Gcd(12, 18));
Console.WriteLine(12 / Gcd(12, 18) * 18);
`,
  ['i <= n 까지 다 보면 큰 수에서 시간 초과다.', '1 은 소수가 아니다.', '음수의 % 는 음수다. 양수로 만들려면 ((x % m) + m) % m.'],
  [
    t('n 의 약수 개수.', 'int solution(int n)', `
int count = 0;
for (int i = 1; «i * i <= n»; i++)
    if (n % i == 0) count += «i * i == n» ? 1 : 2;
return count;`, [[12], 6], [[16], 5]),
    t('두 수의 최대공약수.', 'int solution(int a, int b)', `
while (b != 0)
    (a, b) = («b», «a % b»);
return a;`, [[12, 18], 6], [[7, 3], 1])
  ]);

// ── 5. 알고리즘 뼈대 ──
unit('알고리즘', 'tuple', '튜플과 함수 안의 함수',
  '값 두세 개를 묶을 때는 튜플, 풀이에서만 쓰는 함수는 solution 안에 만든다. 안쪽 함수는 바깥 변수를 그대로 쓴다.',
  `
var p = (y: 1, x: 2);   p.y
var (a, b) = (1, 2);    (a, b) = (b, a);   // 바꾸기
var list = new List<(string name, int score)>();
int Twice(int v) => v * 2;       // solution 안에 적는다
void Visit(int i) { … }
`,
  `
int count = 0;
void Add(int v) { count += v; }
Add(2); Add(3);
var p = (name: "a", score: 10);
var (n, s) = p;
Console.WriteLine(count + " " + n + " " + s);
`,
  ['안쪽 함수가 쓰는 바깥 변수는 함수를 부르기 전에 값이 있어야 한다.', '튜플을 return 형으로 못 쓰는 문제가 대부분이다. 배열로 바꿔 돌려준다.'],
  [
    t('가장 작은 값과 큰 값을 [작은, 큰] 으로 return 한다.', 'int[] solution(int[] a)', `
var (lo, hi) = («a[0]», a[0]);
foreach (var x in a) (lo, hi) = (Math.Min(lo, x), Math.Max(hi, x));
return «new[] { lo, hi }»;`, [[[3, 1, 9]], [1, 9]], [[[4]], [4, 4]]),
    t('안쪽 함수 Square 를 만들어 제곱의 합을 return 한다.', 'int solution(int[] a)', `
«int Square(int v) => v * v;»
int sum = 0;
foreach (var x in a) sum += Square(x);
return sum;`, [[[1, 2, 3]], 14])
  ]);

unit('알고리즘', 'recursion', '재귀',
  '함수가 자기를 더 작은 입력으로 부른다. 끝나는 조건을 먼저 쓴다.',
  `
int F(int n) {
    if (n <= 1) return 1;          // 1) 끝
    return n * F(n - 1);           // 2) 더 작게
}
`,
  `
void Down(int n)
{
    if (n == 0) return;
    Console.Write(n + " ");
    Down(n - 1);
}
Down(3);
`,
  ['끝 조건이 없거나 도달하지 못하면 Stack overflow 로 프로그램이 죽는다.', '깊이가 수만을 넘으면 반복문이나 Stack 으로 바꾼다.', '같은 입력을 여러 번 부르면 기억해 둔다(Dictionary 또는 배열).'],
  [
    t('n 번째 피보나치 수를 1234567 로 나눈 나머지 대신 그대로 return 한다. (n ≤ 30, F1=F2=1)', 'int solution(int n)', `
var memo = new int[n + 1];
int Fib(int k)
{
    if («k <= 2») return 1;
    if (memo[k] != 0) return memo[k];
    return memo[k] = «Fib(k - 1) + Fib(k - 2)»;
}
return Fib(n);`, [[10], 55], [[30], 832040]),
    t('각 자리 합이 한 자리가 될 때까지 반복한 값.', 'int solution(int n)', `
if («n < 10») return n;
int sum = 0;
while (n > 0) { sum += n % 10; n /= 10; }
return «solution(sum)»;`, [[9875], 2], [[5], 5])
  ]);

unit('알고리즘', 'backtrack', '백트래킹 (순열·조합)',
  '고르고, 더 내려가고, 되돌린다. 순열은 used 배열, 조합은 시작 번호를 넘긴다.',
  `
void Perm(int depth) {
    if (depth == n) { /* 완성 */ return; }
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        used[i] = true;  pick.Add(a[i]);
        Perm(depth + 1);
        used[i] = false; pick.RemoveAt(pick.Count - 1);
    }
}
void Comb(int start) { for (int i = start; i < n; i++) { pick.Add(a[i]); Comb(i + 1); pick.RemoveAt(pick.Count - 1); } }
`,
  `
var a = new[] { 1, 2, 3 };
var pick = new List<int>();
void Comb(int start)
{
    if (pick.Count == 2) { Console.WriteLine(string.Join(",", pick)); return; }
    for (int i = start; i < a.Length; i++)
    {
        pick.Add(a[i]);
        Comb(i + 1);
        pick.RemoveAt(pick.Count - 1);
    }
}
Comb(0);
`,
  ['되돌리기를 빼먹으면 다음 가지에 값이 남는다.', 'pick 을 답 목록에 담을 때는 ToArray() 로 복사한다.', '순열은 10개만 돼도 360만 가지다. 입력 크기를 먼저 본다.'],
  [
    t('두 수를 골라 합이 target 인 조합의 개수.', 'int solution(int[] a, int target)', `
int count = 0;
var pick = new List<int>();
void Go(int start)
{
    if (pick.Count == 2) { if (pick.Sum() == target) count++; return; }
    for (int i = start; i < a.Length; i++)
    {
        pick.Add(a[i]);
        Go(«i + 1»);
        «pick.RemoveAt(pick.Count - 1)»;
    }
}
Go(0);
return count;`, [[[1, 2, 3, 4], 5], 2], [[[1, 1, 1], 2], 3]),
    t('s 의 글자로 만들 수 있는 순열의 개수. (글자는 모두 다르다)', 'int solution(string s)', `
var used = new bool[s.Length];
int count = 0;
void Go(int depth)
{
    if (depth == s.Length) { count++; return; }
    for (int i = 0; i < s.Length; i++)
    {
        if («used[i]») continue;
        used[i] = true;
        Go(«depth + 1»);
        used[i] = «false»;
    }
}
Go(0);
return count;`, [['abc'], 6], [['ab'], 2])
  ]);

unit('알고리즘', 'dfs', 'DFS 뼈대',
  '한 길을 끝까지 간 뒤 돌아온다. 연결된 덩어리 세기에 쓴다. 방문 표시를 먼저 한다.',
  `
var visited = new bool[n];
void Dfs(int v) {
    visited[v] = true;
    for (int u = 0; u < n; u++)
        if (computers[v][u] == 1 && !visited[u]) Dfs(u);
}
int groups = 0;
for (int i = 0; i < n; i++) if (!visited[i]) { Dfs(i); groups++; }
// 간선 목록이면
var g = Enumerable.Range(0, n).Select(_ => new List<int>()).ToArray();
g[a].Add(b); g[b].Add(a);
`,
  `
int[][] next = { new[] { 1, 2 }, new[] { 3 }, new int[0], new int[0] };
var visited = new bool[4];
void Dfs(int v)
{
    visited[v] = true;
    Console.Write(v + " ");
    foreach (var u in next[v])
        if (!visited[u]) Dfs(u);
}
Dfs(0);
`,
  ['방문 표시를 빼면 끝없이 돈다.', '양방향 간선은 양쪽에 다 넣는다.', '시작점이 여러 덩어리면 모든 점을 for 로 훑는다.'],
  [
    t('연결 표 g[i][j]==1 인 네트워크의 덩어리 수.', 'int solution(int n, int[][] g)', `
var visited = new bool[n];
void Dfs(int v)
{
    «visited[v] = true»;
    for (int u = 0; u < n; u++)
        if (g[v][u] == 1 && «!visited[u]») Dfs(u);
}
int count = 0;
for (int i = 0; i < n; i++)
    if (!visited[i]) { «Dfs(i)»; count++; }
return count;`, [[3, [[1, 1, 0], [1, 1, 0], [0, 0, 1]]], 2], [[2, [[1, 0], [0, 1]]], 2]),
    t('간선 목록에서 0번과 이어진 점의 수(0번 포함).', 'int solution(int n, int[][] edges)', `
var g = Enumerable.Range(0, n).Select(_ => new List<int>()).ToArray();
foreach (var e in edges) { g[e[0]].Add(e[1]); «g[e[1]].Add(e[0])»; }
var seen = new HashSet<int>();
void Dfs(int v)
{
    if («!seen.Add(v)») return;
    foreach (var u in g[v]) Dfs(u);
}
Dfs(0);
return seen.Count;`, [[4, [[1, 0], [1, 2]]], 3], [[1, []], 1])
  ]);

unit('알고리즘', 'bfs', 'BFS 뼈대 (최단 거리)',
  '가까운 칸부터 넓혀 간다. 칸마다 비용이 같을 때 처음 닿은 거리가 최단이다. 거리 배열이 방문 표시를 겸한다.',
  `
var dist = new int[h, w];                  // 0 = 안 감
var q = new Queue<(int y, int x)>();
q.Enqueue((0, 0)); dist[0, 0] = 1;
int[] dy = { -1, 1, 0, 0 }, dx = { 0, 0, -1, 1 };
while (q.Count > 0) {
    var (y, x) = q.Dequeue();
    for (int d = 0; d < 4; d++) {
        int ny = y + dy[d], nx = x + dx[d];
        if (ny < 0 || ny >= h || nx < 0 || nx >= w) continue;
        if (maps[ny][nx] == 0 || dist[ny, nx] != 0) continue;
        dist[ny, nx] = dist[y, x] + 1;
        q.Enqueue((ny, nx));
    }
}
`,
  `
var dist = new int[5];
var q = new Queue<int>();
q.Enqueue(0); dist[0] = 1;
while (q.Count > 0)
{
    int v = q.Dequeue();
    foreach (var u in new[] { v + 1, v + 2 })
        if (u < 5 && dist[u] == 0) { dist[u] = dist[v] + 1; q.Enqueue(u); }
}
Console.WriteLine(string.Join(",", dist));
`,
  ['방문 표시는 꺼낼 때가 아니라 넣을 때 한다. 늦으면 같은 칸이 여러 번 들어간다.', '범위 검사를 배열 읽기보다 먼저 한다.', '못 가는 경우(-1)를 처리한다.'],
  [
    t('1 은 길, 0 은 벽. 왼쪽 위에서 오른쪽 아래까지 지나는 칸 수. 못 가면 -1.', 'int solution(int[][] maps)', `
int h = maps.Length, w = maps[0].Length;
var dist = new int[h, w];
var q = new Queue<(int y, int x)>();
q.Enqueue((0, 0));
dist[0, 0] = 1;
int[] dy = { -1, 1, 0, 0 }, dx = { 0, 0, -1, 1 };
while (q.Count > 0)
{
    var (y, x) = «q.Dequeue()»;
    for (int d = 0; d < 4; d++)
    {
        int ny = y + dy[d], nx = x + dx[d];
        if («ny < 0 || ny >= h || nx < 0 || nx >= w») continue;
        if (maps[ny][nx] == 0 || dist[ny, nx] != 0) continue;
        dist[ny, nx] = «dist[y, x] + 1»;
        q.Enqueue((ny, nx));
    }
}
return dist[h - 1, w - 1] == 0 ? -1 : dist[h - 1, w - 1];`, [[[[1, 1], [0, 1]]], 3], [[[[1, 0], [0, 1]]], -1]),
    t('x 에서 y 까지 +1 또는 ×2 로 가는 최소 횟수. (1 ≤ x ≤ y ≤ 100000)', 'int solution(int x, int y)', `
var dist = new int[y + 1];
Array.Fill(dist, -1);
var q = new Queue<int>();
q.Enqueue(x);
dist[x] = «0»;
while (q.Count > 0)
{
    int v = q.Dequeue();
    foreach (var u in new[] { v + 1, v * 2 })
        if (u <= y && «dist[u] == -1»)
        {
            dist[u] = dist[v] + 1;
            «q.Enqueue(u)»;
        }
}
return dist[y];`, [[1, 10], 4], [[5, 5], 0])
  ]);

unit('알고리즘', 'binary', '이분 탐색',
  '정렬돼 있거나, 「되는가」가 어느 값부터 쭉 참이면 절반씩 버린다.',
  `
int i = Array.BinarySearch(a, x);   // 없으면 음수 (~i = 넣을 자리)
long lo = 최소, hi = 최대;           // 답 범위
while (lo < hi) {                    // 처음으로 참인 값
    long mid = lo + (hi - lo) / 2;
    if (Ok(mid)) hi = mid; else lo = mid + 1;
}
return lo;
`,
  `
int[] a = { 1, 3, 5, 7 };
Console.WriteLine(Array.BinarySearch(a, 5));
Console.WriteLine(~Array.BinarySearch(a, 4));
`,
  ['lo = mid 처럼 쓰면 끝없이 돌 수 있다. 위 꼴 하나만 외운다.', '답 범위가 크면 lo, hi, mid 를 long 으로 둔다.', '정렬 안 된 배열에는 못 쓴다.'],
  [
    t('정렬된 a 에서 target 이상인 첫 번호. 없으면 a.Length.', 'int solution(int[] a, int target)', `
int lo = 0, hi = a.Length;
while (lo < hi)
{
    int mid = lo + (hi - lo) / 2;
    if («a[mid] >= target») hi = «mid»;
    else lo = «mid + 1»;
}
return lo;`, [[[1, 3, 5], 3], 1], [[[1, 3, 5], 9], 3]),
    t('길이 배열을 잘라 같은 길이 n개를 만들 때 가장 긴 길이. (답은 1 이상)', 'int solution(int[] a, int n)', `
long lo = 1, hi = a.Max();
while (lo < hi)
{
    long mid = lo + (hi - lo + 1) / 2;
    if (a.Sum(x => x / mid) >= n) «lo = mid»;
    else «hi = mid - 1»;
}
return (int)lo;`, [[[8, 7, 5], 4], 4], [[[10], 3], 3])
  ]);

unit('알고리즘', 'twopointer', '누적 합·두 포인터',
  '구간 합을 여러 번 물으면 누적 합, 이어진 구간을 늘였다 줄이면 두 포인터다.',
  `
var pre = new long[n + 1];
for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
pre[r + 1] - pre[l]                 // l..r 합
int l = 0, sum = 0;
for (int r = 0; r < n; r++) {
    sum += a[r];
    while (sum > k) sum -= a[l++];
}
`,
  `
int[] a = { 1, 2, 3, 4 };
var pre = new int[a.Length + 1];
for (int i = 0; i < a.Length; i++) pre[i + 1] = pre[i] + a[i];
Console.WriteLine(pre[4] - pre[1]);
`,
  ['누적 합 배열은 길이가 n+1 이다.', '두 포인터는 값이 모두 양수일 때 쓴다. 음수가 있으면 줄여도 합이 준다는 보장이 없다.'],
  [
    t('q 의 [l, r] 마다 구간 합을 return 한다.', 'int[] solution(int[] a, int[][] q)', `
var pre = new int[a.Length + 1];
for (int i = 0; i < a.Length; i++) pre[i + 1] = «pre[i] + a[i]»;
var res = new int[q.Length];
for (int i = 0; i < q.Length; i++) res[i] = «pre[q[i][1] + 1] - pre[q[i][0]]»;
return res;`, [[[1, 2, 3, 4], [[0, 1], [1, 3]]], [3, 9]]),
    t('양수 배열에서 합이 k 이하인 가장 긴 이어진 구간의 길이.', 'int solution(int[] a, int k)', `
int l = 0, sum = 0, best = 0;
for (int r = 0; r < a.Length; r++)
{
    sum += a[r];
    while («sum > k») sum -= «a[l++]»;
    best = Math.Max(best, «r - l + 1»);
}
return best;`, [[[2, 1, 3, 1, 1], 5], 3], [[[9], 1], 0])
  ]);

unit('알고리즘', 'dp', 'DP 뼈대',
  '작은 답을 표에 적고 다음 답을 만든다. 1) dp[i] 의 뜻 2) 처음 값 3) 옮겨 가는 식 순서로 적는다.',
  `
var dp = new long[n + 1];
dp[0] = 1;                                     // 처음 값
for (int i = 1; i <= n; i++) {
    dp[i] = dp[i - 1];
    if (i >= 2) dp[i] = (dp[i] + dp[i - 2]) % 1_000_000_007;
}
// 2차원: dp[y, x] = dp[y-1, x] + dp[y, x-1]
`,
  `
var dp = new int[6];
dp[0] = 1; dp[1] = 1;
for (int i = 2; i <= 5; i++) dp[i] = dp[i - 1] + dp[i - 2];
Console.WriteLine(dp[5]);
`,
  ['n 이 1 일 때 dp[2] 를 만지면 배열 밖이다.', '나머지를 달라면 더할 때마다 나눈다.', 'dp[i] 의 뜻을 주석 한 줄로 적고 시작한다.'],
  [
    t('계단을 1칸 또는 2칸씩 n칸 오르는 방법의 수.', 'int solution(int n)', `
var dp = new int[n + 2];
dp[0] = 1;
dp[1] = 1;
for (int i = 2; i <= n; i++) dp[i] = «dp[i - 1] + dp[i - 2]»;
return dp[«n»];`, [[4], 5], [[1], 1]),
    t('이웃한 칸은 함께 못 고를 때 고를 수 있는 가장 큰 합.', 'int solution(int[] a)', `
int prev2 = 0, prev1 = 0;
foreach (var x in a)
    (prev2, prev1) = (prev1, «Math.Max(prev1, prev2 + x)»);
return «prev1»;`, [[[2, 7, 9, 3, 1]], 12], [[[5]], 5])
  ]);

// 문제 풀이 화면에서 이어 보는 단원 (문제 id → 단원 id)
const RELATED = {
  potion: ['array', 'linq'], evenfloor: ['flow', 'long'], clap: ['flow', 'array'], triangle: ['string', 'linq'], levelup: ['flow'],
  mvp: ['array'], mirror: ['string'], rle: ['builder', 'string'], rotate: ['array'], rangesum: ['twopointer'],
  ranking: ['order', 'tuple'], votes: ['dict'], pair: ['hashset'], anagram: ['char', 'sort'], meeting: ['hashset'],
  bracket: ['stack'], undo: ['stack', 'long'], queue: ['queue', 'split'], taller: ['stack'], circle: ['queue'],
  three: ['flow', 'number'], subset: ['backtrack', 'recursion'], island: ['grid', 'dfs'], maze: ['grid', 'bfs'], infect: ['dfs', 'bfs'],
  coins: ['math', 'flow'], rooms: ['sort'], stairs: ['dp'], loot: ['dp'], mincoin: ['dp']
};

module.exports = { UNITS, RELATED };
