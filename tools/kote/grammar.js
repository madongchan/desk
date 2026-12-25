// 코테에서 쓰는 C# 문법. 처음 배우는 사람 기준: 언제 쓰나 → 줄마다 뜻을 단 짧은 예제 → 실행 결과 → 자주 하는 실수.
// 첫 문제는 예제를 따라 치고, 뒤로 갈수록 어려워진다. 배열 순서가 30일 계획 순서다.
// 문제의 «…» 는 화면에서 ___ 빈칸이 되고, 정답 코드에서는 괄호만 빠진다. 고치거나 더하면 node tools/kote/check.js 로 확인한다
'use strict';
const { source } = require('./problems.js');

const withText = code => code.includes('StringBuilder') ? 'using System.Text;\n' + code : code;

const UNITS = [];
// cases: [인자 배열, 기대 반환값] 여러 개
const t = (q, signature, body, ...cases) => ({ q, signature, body: body.trim(), cases });
const unit = (group, id, title, when, sheet, example, output, mistake, tasks) => UNITS.push({
  id, stage: 1, group, title, when, sheet: sheet.trim(), output, mistake,
  example: /^\s*using /.test(example) ? example.trimStart() : withText(`using System;
using System.Collections.Generic;
using System.Linq;

public static class Example {
    public static void Run() {
${example.trim().split('\n').map(l => l ? '        ' + l : l).join('\n')}
    }
}
`),
  stdin: '',
  tasks: tasks.map((x, i) => {
    if (x.kind) {
      return {
        id: `${id}-${i + 1}`, q: x.q, kind: x.kind, ret: x.ret, params: x.params, cases: x.cases,
        template: x.body.replace(/«[\s\S]*?»/g, '___'), sol: x.body.replace(/[«»]/g, '')
      };
    }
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
unit('기본', 'types', "숫자와 글자 담기 (변수)",
  "값에 이름표를 붙여 담아 둘 때 쓴다. 상자에 「정수용」「소수용」이라고 적어 두는 것과 같다.",
  `
int a = 7;  long b = 1L << 40;  double d = 3.5;  bool ok = a > 3;
var x = a / 2;            // 3 (정수 나눗셈)
double y = a / 2.0;       // 3.5
int n = (int)d;           // 3 (버림)
int r = (int)Math.Round(d);
`,
  `
int a = 7;                    // int: 소수점 없는 수. a 라는 상자에 7 을 담는다
Console.WriteLine(a / 2);     // 화면에 출력. 정수 ÷ 정수는 소수점 아래를 버린다
Console.WriteLine(a % 2);     // % 는 나눈 나머지
Console.WriteLine(a / 2.0);   // 2.0 은 소수라서 결과도 소수
`,
  "3\n1\n3.5",
  "7 / 2 가 3.5 일 거라고 생각하기 쉽다. 둘 다 정수면 3 이다. 소수가 필요하면 2 대신 2.0 으로 나눈다.",
  [
    t("따라 치기: a 를 2로 나눈 몫을 돌려준다(return).", "int solution(int a)", `return a «/» 2;`, [[7],3], [[10],5]),
    t('두 점수의 평균을 소수까지 return 한다.', 'double solution(int a, int b)', 'return «(a + b) / 2.0»;', [[3, 4], 3.5], [[10, 20], 15]),
    t('초를 받아 「몇 분」과 「남은 초」 숫자 두 개를 묶어서 return 한다. 125초면 2분 5초.', 'int[] solution(int sec)', 'return new int[] { sec «/» 60, sec «%» 60 };', [[125], [2, 5]], [[59], [0, 59]])
  ]);

unit('기본', 'flow', "만약과 반복 (if, for)",
  "「짝수면 더해라」처럼 조건을 걸거나, 같은 일을 여러 번 시킬 때 쓴다. 줄넘기를 10번 세는 것과 같다.",
  `
for (int i = 0; i < n; i++) { }
for (int i = n - 1; i >= 0; i--) { }
foreach (var x in arr) { }
while (n > 0) { n /= 10; }
var s = n > 0 ? "양수" : "아니오";
`,
  `
int sum = 0;                     // 합을 담을 상자
for (int i = 1; i <= 5; i++)     // i 를 1 에서 5 까지 하나씩 늘리며 반복
{
    if (i % 2 == 0)              // 만약 i 를 2로 나눈 나머지가 0 이면 (짝수)
        sum += i;                // sum 에 i 를 더한다
}
Console.WriteLine(sum);          // 2 + 4
`,
  "6",
  "i < 5 와 i <= 5 를 헷갈린다. < 는 5 를 빼고, <= 는 5 까지 돈다.",
  [
    t("따라 치기: 1 부터 n 까지 짝수의 합을 돌려준다.", "int solution(int n)", `int sum = 0;
for (int i = 1; i «<=» n; i++)
{
    if (i % 2 == 0) sum «+=» i;
}
return sum;`, [[5],6], [[10],30]),
    t('1 부터 n 까지의 합을 return 한다.', 'int solution(int n)', `
int sum = 0;
for (int i = 1; «i <= n»; «i++») sum += i;
return sum;`, [[10], 55], [[1], 1]),
    t('n 의 각 자리 숫자를 모두 더해 return 한다(123 이면 6). while (조건) 은 조건이 맞는 동안 계속 반복한다.', 'int solution(int n)', `
int sum = 0;
while (n > 0)
{
    sum += n «%» 10;
    n «/=» 10;
}
return sum;`, [[1234], 10], [[900], 9])
  ]);

unit('기본', 'array', "칸이 정해진 줄 (배열)",
  "같은 종류의 값을 여러 개 한 줄로 담을 때 쓴다. 번호가 붙은 사물함이다. 번호는 0 부터다.",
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
int[] a = { 3, 1, 2 };                      // int[] 는 정수 여러 칸. 3칸짜리를 만든다
Console.WriteLine(a[0]);                    // 0번 칸 = 첫 번째 값
Console.WriteLine(a.Length);                // Length = 칸 수
a[1] = 50;                                  // 1번 칸(두 번째)의 값을 바꾼다
Console.WriteLine(string.Join(",", a));     // 모든 칸을 , 로 이어서 출력
`,
  "3\n3\n3,50,2",
  "마지막 칸 번호는 칸 수보다 1 작다. 3칸이면 a[2] 가 마지막이고, a[3] 은 실행 중에 오류가 난다.",
  [
    t("따라 치기: 첫 칸과 마지막 칸의 합을 돌려준다.", "int solution(int[] a)", `return a[«0»] + a[a.«Length» - 1];`, [[[3,1,2]],5], [[[7]],14]),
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

unit('기본', 'grid', "바둑판 모양 (2차원 배열)",
  "가로세로가 있는 지도나 표를 담을 때 쓴다. 영화관 좌석처럼 「몇 번째 줄, 몇 번째 칸」으로 찾는다.",
  `
int[,] g = new int[h, w];   g[y, x]   g.GetLength(0) /*행*/   g.GetLength(1) /*열*/
int[][] j = new int[h][];   j[0] = new int[w];   j[y][x]   j.Length   j[y].Length
var board = new char[h][];  board[y] = maps[y].ToCharArray();
int[] dy = { -1, 1, 0, 0 }, dx = { 0, 0, -1, 1 };
bool inside = ny >= 0 && ny < h && nx >= 0 && nx < w;
`,
  `
int[][] g =                          // int[][] 는 「줄(배열) 여러 개」
{
    new[] { 1, 2, 3 },               // 0번 줄
    new[] { 4, 5, 6 }                // 1번 줄
};
Console.WriteLine(g[1][2]);          // [줄][칸]: 1번 줄의 2번 칸
Console.WriteLine(g.Length);         // 줄 수
Console.WriteLine(g[0].Length);      // 한 줄의 칸 수
`,
  "6\n2\n3",
  "[줄][칸] 순서를 거꾸로 쓴다. 먼저 몇 번째 줄인지, 그다음 몇 번째 칸인지다.",
  [
    t("따라 치기: 1번 줄 0번 칸의 값을 돌려준다.", "int solution(int[][] g)", `return g[«1»][«0»];`, [[[[1,2],[3,4]]],3], [[[[0],[9]]],9]),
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
unit('문자열', 'string', "글자 묶음 (string)",
  "이름, 문장처럼 글자를 다룰 때 쓴다. 글자(char)를 구슬처럼 한 줄로 꿴 것이다.",
  `
s.Length   s[i]   s[^1]
s.Substring(start, length)   s[1..3]      // 1, 2번 글자
s.IndexOf("ab")  s.Contains("a")  s.StartsWith("a")  s.EndsWith("z")
s.ToUpper()  s.ToLower()  s.Trim()  s.Replace("a", "b")
new string('*', 3)     new string(chars)     s.ToCharArray()
string.Compare(a, b, StringComparison.Ordinal)
`,
  `
string s = "hello";                      // 글자 묶음은 큰따옴표
Console.WriteLine(s[0]);                 // 첫 글자
Console.WriteLine(s.Length);             // 글자 수
Console.WriteLine(s.Substring(1, 3));    // 1번 글자부터 3글자 잘라 오기
Console.WriteLine(s.ToUpper());          // 대문자로 바꾼 새 글자 묶음
`,
  "h\n5\nell\nHELLO",
  "Substring(1, 3) 의 3 은 끝 번호가 아니라 「몇 글자」다.",
  [
    t("따라 치기: 앞의 2글자를 잘라 돌려준다.", "string solution(string s)", `return s.«Substring»(0, «2»);`, [["hello"],"he"], [["ab"],"ab"]),
    t('앞의 3글자를 대문자로 바꿔 return 한다.', 'string solution(string s)', 'return s.«Substring»(0, 3).«ToUpper»();', [['kotlin'], 'KOT'], [['abc'], 'ABC']),
    t('문자열을 뒤집어 return 한다.', 'string solution(string s)', `
char[] c = s.«ToCharArray»();
Array.Reverse(c);
return «new string(c)»;`, [['abc'], 'cba'], [['a'], 'a'])
  ]);

unit('문자열', 'char', "글자 하나 계산하기 (char)",
  "「몇 번째 알파벳인가」처럼 글자를 숫자로 따질 때 쓴다. 컴퓨터는 글자마다 번호를 붙여 둔다.",
  `
char.IsDigit(c)  char.IsLetter(c)  char.IsUpper(c)  char.IsLower(c)
char.ToUpper(c)  char.ToLower(c)
int d = c - '0';                 // 숫자 글자를 값으로
int k = c - 'a';                 // 'a'=0 … 'z'=25
char next = (char)('a' + (k + 1) % 26);
`,
  `
char c = 'c';                        // 글자 하나는 작은따옴표
Console.WriteLine(c - 'a');          // a 에서 몇 칸 떨어졌나
Console.WriteLine((char)(c + 1));    // 다음 글자. (char) 는 「숫자를 다시 글자로」
Console.WriteLine('7' - '0');        // 숫자 글자를 진짜 숫자로
`,
  "2\nd\n7",
  "'7' 은 글자라서 그대로 숫자로 바꾸면 55 가 된다. '7' - '0' 으로 빼야 7 이다.",
  [
    t("따라 치기: 첫 글자가 a 에서 몇 칸 떨어졌는지 돌려준다.", "int solution(string s)", `char c = s[0];
return c «-» 'a';`, [["c"],2], [["a"],0]),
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

unit('문자열', 'builder', "글자 이어 붙이기 (StringBuilder)",
  "글자를 여러 번 덧붙일 때 쓴다. 매번 새로 베끼지 않고 공책에 이어 쓰는 것이다.",
  `
using System.Text;
var sb = new StringBuilder();
sb.Append('a').Append("bc").Append(3);
sb.Length   sb[0] = 'z';   sb.Length--;   // 마지막 글자 지우기
sb.Insert(0, "x");  sb.Remove(0, 1);
sb.ToString()
`,
  `
var sb = new StringBuilder();       // var: 종류는 알아서 정해라. 빈 공책을 만든다
sb.Append("ab");                    // Append: 뒤에 붙이기
sb.Append('c');                     // 글자 하나도 붙는다
sb.Append(1);                       // 숫자도 붙는다
Console.WriteLine(sb.ToString());   // ToString: 완성된 글자 묶음으로 꺼내기
`,
  "abc1",
  "맨 위의 using System.Text; (이 도구를 가져오겠다는 줄)를 빼먹으면 실행이 안 된다.",
  [
    t("따라 치기: s 뒤에 ! 를 붙여 돌려준다.", "string solution(string s)", `var sb = new StringBuilder();
sb.«Append»(s);
sb.Append('!');
return sb.«ToString»();`, [["hi"],"hi!"], [["a"],"a!"]),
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

unit('문자열', 'split', "자르고 합치기 (Split, Join)",
  "\"a b c\" 같은 문장을 낱말로 나누거나 다시 이을 때 쓴다. 가위와 풀이다.",
  `
string[] p = s.Split(' ');
s.Split(',', StringSplitOptions.RemoveEmptyEntries)
s.Split(new[] { ':', ' ' })
string.Join(" ", p)      string.Join("", chars)
`,
  `
string s = "a b c";
string[] p = s.Split(' ');                 // 빈칸마다 잘라 배열로
Console.WriteLine(p.Length);               // 조각 수
Console.WriteLine(p[1]);                   // 두 번째 조각
Console.WriteLine(string.Join("-", p));    // 조각 사이에 - 를 넣어 합치기
`,
  "3\nb\na-b-c",
  "합칠 때 p.Join(\"-\") 이라고 쓴다. string.Join(\"-\", p) 가 맞다.",
  [
    t("따라 치기: 빈칸으로 나눈 낱말 수를 돌려준다.", "int solution(string s)", `string[] p = s.«Split»(' ');
return p.«Length»;`, [["a b c"],3], [["hi"],1]),
    t('문장의 낱말 순서를 뒤집어 return 한다.', 'string solution(string s)', `
var p = s.«Split»(' ');
Array.Reverse(p);
return «string.Join»(" ", p);`, [['a b c'], 'c b a'], [['one'], 'one']),
    t('"HH:MM" 을 분 단위로 return 한다.', 'int solution(string time)', `
var p = time.Split(«':'»);
return int.Parse(p[0]) * 60 + int.Parse(«p[1]»);`, [['01:30'], 90], [['00:05'], 5])
  ]);

unit('문자열', 'parse', "글자와 숫자 바꾸기 (Parse)",
  "\"12\" 처럼 글자로 받은 수를 계산해야 할 때 쓴다. 종이에 적힌 숫자를 계산기에 옮겨 치는 것이다.",
  `
int.Parse("12")   long.Parse(s)   double.Parse(s)
int.TryParse(s, out int v)      // 실패하면 false
n.ToString()   n.ToString("D3") /* 007 */   d.ToString("F2") /* 2자리 */
$"{h:D2}:{m:D2}"                // 문자열 안에 값
`,
  `
int n = int.Parse("12");               // 글자 "12" 를 숫자 12 로
Console.WriteLine(n + 3);              // 이제 계산이 된다
Console.WriteLine("12" + 3);           // 글자에 + 하면 이어 붙기만 한다
Console.WriteLine(n.ToString("D3"));   // 3자리가 되게 앞에 0 을 채운 글자
`,
  "15\n123\n012",
  "글자 \"12\" 에 3 을 더하면 15 가 아니라 \"123\" 이다. 먼저 int.Parse 를 한다.",
  [
    t("따라 치기: 글자로 받은 수에 1 을 더해 돌려준다.", "int solution(string s)", `return int.«Parse»(s) + 1;`, [["12"],13], [["0"],1]),
    t('문자열 두 수의 합을 문자열로 return 한다.', 'string solution(string a, string b)', 'return (int.«Parse»(a) + int.Parse(b)).«ToString»();', [['12', '30'], '42'], [['0', '7'], '7']),
    t('분을 "HH:MM" 으로 return 한다.', 'string solution(int min)', 'return $"{min / 60:«D2»}:{min % 60:«D2»}";', [[90], '01:30'], [[5], '00:05'])
  ]);

// ── 3. 자료구조 ──
unit('자료구조', 'sort', "줄 세우기 (Sort)",
  "작은 것부터, 또는 큰 것부터 순서를 맞출 때 쓴다. 키 순서로 줄 서기다.",
  `
Array.Sort(a);                 // 오름차순 (원본이 바뀐다)
Array.Reverse(a);              // 뒤집기
Array.Sort(a, (x, y) => y.CompareTo(x));            // 내림차순
list.Sort((x, y) => x[1] != y[1] ? x[1].CompareTo(y[1]) : x[0].CompareTo(y[0]));
Array.Sort(s, string.CompareOrdinal);               // 글자 코드 순
`,
  `
int[] a = { 3, 1, 2 };
Array.Sort(a);                              // 작은 것부터 줄 세운다 (a 자체가 바뀐다)
Console.WriteLine(string.Join(",", a));
Array.Reverse(a);                           // 앞뒤를 뒤집는다
Console.WriteLine(string.Join(",", a));
`,
  "1,2,3\n3,2,1",
  "var b = Array.Sort(a) 라고 쓴다. Sort 는 아무것도 돌려주지 않고 a 를 직접 바꾼다.",
  [
    t("따라 치기: 작은 것부터 정렬해 돌려준다.", "int[] solution(int[] a)", `Array.«Sort»(a);
return a;`, [[[3,1,2]],[1,2,3]], [[[1]],[1]]),
    t('내림차순으로 정렬해 return 한다.', 'int[] solution(int[] a)', `
Array.Sort(a, (x, y) => «y.CompareTo(x)»);
return a;`, [[[2, 5, 1]], [5, 2, 1]], [[[1]], [1]]),
    t('길이가 짧은 것 먼저, 길이가 같으면 사전순으로 return 한다.', 'string[] solution(string[] w)', `
Array.Sort(w, (x, y) => x.Length != y.Length
    ? «x.Length.CompareTo(y.Length)»
    : «string.CompareOrdinal(x, y)»);
return w;`, [[['bb', 'a', 'ab']], ['a', 'ab', 'bb']], [[['z', 'y']], ['y', 'z']])
  ]);

unit('자료구조', 'list', "늘어나는 줄 (List)",
  "몇 개가 담길지 미리 모를 때 쓴다. 칸이 저절로 늘어나는 장바구니다.",
  `
var list = new List<int>();
list.Add(x);  list.AddRange(arr);  list.Insert(0, x);
list[i]  list.Count  list[^1]
list.Remove(x) /* 값 */   list.RemoveAt(i) /* 번호 */
list.Contains(x)  list.IndexOf(x)  list.Sort()  list.Reverse()
list.ToArray()
`,
  `
var list = new List<int>();                  // 정수를 담는 빈 장바구니
list.Add(5);                                 // 맨 뒤에 넣기
list.Add(7);
Console.WriteLine(list.Count);               // 담긴 개수
Console.WriteLine(list[0]);                  // 첫 번째 것
Console.WriteLine(string.Join(",", list));
`,
  "2\n5\n5,7",
  "개수를 배열처럼 Length 로 쓴다. List 는 Count 다.",
  [
    t("따라 치기: a 와 b 를 차례로 담아 돌려준다.", "int[] solution(int a, int b)", `var list = new List<int>();
list.«Add»(a);
list.Add(b);
return list.«ToArray»();`, [[5,7],[5,7]], [[1,1],[1,1]]),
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

unit('자료구조', 'dict', "이름으로 찾기 (Dictionary)",
  "「사과는 몇 개?」처럼 이름을 대고 값을 찾을 때 쓴다. 전화번호부와 같다. 찾을 때 대는 이름을 「열쇠」라고 부른다.",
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
var d = new Dictionary<string, int>();     // 열쇠는 글자, 값은 정수
d["apple"] = 3;                            // apple 칸에 3 을 적는다
d["banana"] = 5;
Console.WriteLine(d["apple"]);             // 열쇠로 값 찾기
Console.WriteLine(d.ContainsKey("kiwi"));  // 그 열쇠가 있나
Console.WriteLine(d.Count);                // 적힌 개수
`,
  "3\nFalse\n2",
  "없는 열쇠를 d[\"kiwi\"] 로 읽으면 실행 중에 오류가 난다. 먼저 ContainsKey 로 있는지 본다.",
  [
    t("따라 치기: 이름 name 에 점수 score 를 적고, 다시 찾아 돌려준다.", "int solution(string name, int score)", `var d = new Dictionary<string, int>();
d[«name»] = score;
return d[«name»];`, [["kim",90],90], [["lee",0],0]),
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

unit('자료구조', 'hashset', "본 적 있나 (HashSet)",
  "겹치는 것을 걸러 내거나 「이미 나왔나」를 물을 때 쓴다. 출석부처럼 같은 이름은 한 번만 남는다.",
  `
var set = new HashSet<int>(arr);
set.Add(x)          // 새 값이면 true, 이미 있으면 false
set.Contains(x)  set.Remove(x)  set.Count
a.IntersectWith(b)  a.UnionWith(b)  a.ExceptWith(b)   // a 가 바뀐다
`,
  `
var set = new HashSet<int>();          // 겹치지 않게 모으는 주머니
set.Add(1);                            // 넣기
set.Add(1);                            // 또 넣어도 하나만 남는다
set.Add(2);
Console.WriteLine(set.Count);          // 담긴 개수
Console.WriteLine(set.Contains(2));    // 2 가 있나
`,
  "2\nTrue",
  "set[0] 처럼 번호로 꺼내려고 한다. HashSet 에는 번호가 없다.",
  [
    t("따라 치기: a 와 b 를 넣고 담긴 개수를 돌려준다.", "int solution(int a, int b)", `var set = new HashSet<int>();
set.«Add»(a);
set.Add(b);
return set.«Count»;`, [[1,1],1], [[1,2],2]),
    t('서로 다른 값의 개수를 return 한다.', 'int solution(int[] a)', 'return «new HashSet<int>(a)».«Count»;', [[[1, 1, 2, 3, 3]], 3], [[[9]], 1]),
    t('처음으로 다시 나온 값을 return 한다. 없으면 -1.', 'int solution(int[] a)', `
var seen = new HashSet<int>();
foreach (var x in a)
    if («!seen.Add(x)») return x;
return -1;`, [[[3, 1, 4, 1, 3]], 1], [[[1, 2]], -1])
  ]);

unit('자료구조', 'stack', "나중에 넣은 것 먼저 (Stack)",
  "괄호 짝 맞추기, 되돌리기에 쓴다. 접시 더미다. 맨 위에 올리고 맨 위부터 꺼낸다.",
  `
var st = new Stack<char>();
st.Push(x);  st.Pop();  st.Peek();  st.Count
st.TryPop(out var v)    st.TryPeek(out var t)
`,
  `
var st = new Stack<int>();
st.Push(1);                     // 위에 올리기
st.Push(2);
Console.WriteLine(st.Peek());   // 맨 위를 보기만
Console.WriteLine(st.Pop());    // 맨 위를 꺼내기
Console.WriteLine(st.Count);    // 남은 개수
`,
  "2\n2\n1",
  "비었는데 Pop 을 하면 실행 중에 오류가 난다. st.Count > 0 인지 먼저 본다.",
  [
    t("따라 치기: a, b 순서로 올리고 먼저 꺼낸 것을 돌려준다.", "int solution(int a, int b)", `var st = new Stack<int>();
st.«Push»(a);
st.Push(b);
return st.«Pop»();`, [[1,2],2], [[9,3],3]),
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

unit('자료구조', 'queue', "먼저 온 사람 먼저 (Queue)",
  "순서대로 처리할 때 쓴다. 가게 앞 줄서기다. 뒤에 서고 앞에서 나간다.",
  `
var q = new Queue<int>();
q.Enqueue(x);  q.Dequeue();  q.Peek();  q.Count
var q2 = new Queue<int>(arr);
var qp = new Queue<(int y, int x)>();   var (y, x) = qp.Dequeue();
`,
  `
var q = new Queue<string>();
q.Enqueue("kim");                  // 줄 뒤에 서기
q.Enqueue("lee");
Console.WriteLine(q.Dequeue());    // 맨 앞 사람 내보내기
Console.WriteLine(q.Peek());       // 이제 맨 앞이 누구인지 보기만
Console.WriteLine(q.Count);        // 줄에 남은 수
`,
  "kim\nlee\n1",
  "Stack 과 헷갈린다. Queue 는 먼저 넣은 것이 먼저 나온다.",
  [
    t("따라 치기: a, b 순서로 줄 세우고 먼저 나오는 것을 돌려준다.", "int solution(int a, int b)", `var q = new Queue<int>();
q.«Enqueue»(a);
q.Enqueue(b);
return q.«Dequeue»();`, [[1,2],1], [[9,3],9]),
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

unit('자료구조', 'pqueue', "급한 것 먼저 (PriorityQueue)",
  "넣은 순서와 상관없이 번호가 가장 작은 것부터 꺼낼 때 쓴다. 응급실은 온 순서가 아니라 급한 순서다.",
  `
var pq = new PriorityQueue<string, int>();
pq.Enqueue(item, priority);
pq.Dequeue()  pq.Peek()  pq.Count
pq.TryDequeue(out var item, out var pri)
pq.Enqueue(x, -x);       // 큰 것부터
// 없는 환경: SortedSet<(int val, int idx)> 의 Min, Max, Remove
`,
  `
var pq = new PriorityQueue<string, int>();   // <넣는 것, 급한 순서 번호>
pq.Enqueue("감기", 3);                        // 번호가 작을수록 급하다
pq.Enqueue("골절", 1);
pq.Enqueue("화상", 2);
Console.WriteLine(pq.Dequeue());             // 번호가 가장 작은 것
Console.WriteLine(pq.Dequeue());
`,
  "골절\n화상",
  "큰 것부터 나온다고 생각한다. 작은 번호가 먼저다. (프로그래머스에서 되는지는 확인하지 못했다. 시험 전에 한 번 넣어 본다.)",
  [
    t("따라 치기: 두 수 중 작은 것을 먼저 꺼낸다.", "int solution(int a, int b)", `var pq = new PriorityQueue<int, int>();
pq.«Enqueue»(a, a);
pq.Enqueue(b, b);
return pq.«Dequeue»();`, [[5,2],2], [[1,9],1]),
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
unit('LINQ·수', 'linq', "한 줄로 고르고 더하기 (LINQ)",
  "「짝수만 골라 합」 같은 일을 for 없이 한 줄로 쓸 때 쓴다. 체로 거르는 것이다.",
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
Console.WriteLine(a.Sum());                          // 모두 더하기
Console.WriteLine(a.Max());                          // 가장 큰 값
var even = a.Where(x => x % 2 == 0);                 // x => … 는 「x 마다 이 조건」. 짝수만
Console.WriteLine(string.Join(",", even));
Console.WriteLine(string.Join(",", a.Select(x => x * 10)));   // 하나하나 바꾸기
`,
  "10\n4\n2,4\n10,20,30,40",
  "Where 나 Select 결과를 배열로 돌려줘야 하는데 ToArray() 를 빼먹는다.",
  [
    t("따라 치기: 배열의 합을 돌려준다.", "int solution(int[] a)", `return a.«Sum»();`, [[[1,2,3,4]],10], [[[5]],5]),
    t('짝수만 골라 제곱해 return 한다.', 'int[] solution(int[] a)', 'return a.«Where»(x => x % 2 == 0).«Select»(x => x * x).«ToArray»();', [[[1, 2, 3, 4]], [4, 16]], [[[1]], []]),
    t('1 부터 n 까지 3의 배수의 합을 return 한다.', 'int solution(int n)', 'return Enumerable.«Range»(1, n).Where(x => «x % 3 == 0»).«Sum»();', [[10], 18], [[2], 0])
  ]);

unit('LINQ·수', 'order', "기준 정해 줄 세우고 묶기 (OrderBy)",
  "「짧은 낱말부터」처럼 기준이 있는 줄 세우기, 같은 것끼리 모으기에 쓴다. 빨래를 색깔별로 나누는 것이다.",
  `
a.OrderBy(x => x)  a.OrderByDescending(x => x)
w.OrderBy(s => s.Length).ThenBy(s => s, StringComparer.Ordinal)
w.GroupBy(s => s[0])          // g.Key, g.Count(), g.Sum(…)
  .OrderByDescending(g => g.Count()).Select(g => g.Key)
a.ToDictionary(x => x, x => 0)   // 열쇠가 겹치면 오류
`,
  `
string[] w = { "ccc", "a", "bb" };
var sorted = w.OrderBy(s => s.Length);          // 글자 수가 적은 것부터
Console.WriteLine(string.Join(",", sorted));
int[] n = { 2, 1, 2 };
foreach (var g in n.GroupBy(x => x))            // 같은 값끼리 묶음을 만든다
    Console.WriteLine(g.Key + " " + g.Count()); // Key: 묶은 기준 값, Count: 개수
`,
  "a,bb,ccc\n2 2\n1 1",
  "기준이 두 개일 때 OrderBy 를 두 번 쓴다. 둘째 기준은 ThenBy 다.",
  [
    t("따라 치기: 작은 수부터 줄 세워 돌려준다.", "int[] solution(int[] a)", `return a.«OrderBy»(x => x).«ToArray»();`, [[[3,1,2]],[1,2,3]], [[[1]],[1]]),
    t('길이순, 같으면 사전순으로 return 한다.', 'string[] solution(string[] w)', 'return w.«OrderBy»(s => s.Length).«ThenBy»(s => s, StringComparer.Ordinal).ToArray();', [[['cc', 'b', 'a']], ['a', 'b', 'cc']]),
    t('값별 개수를 값이 작은 순서로 return 한다.', 'int[] solution(int[] a)', 'return a.«GroupBy»(x => x).OrderBy(g => «g.Key»).Select(g => «g.Count()»).ToArray();', [[[2, 1, 2, 2]], [1, 3]], [[[7]], [1]])
  ]);

unit('LINQ·수', 'math', "계산 도구 (Math)",
  "부호 떼기, 큰 쪽 고르기, 올림처럼 자주 하는 계산에 쓴다. 계산기의 특수 단추다.",
  `
Math.Abs(x)  Math.Max(a, b)  Math.Min(a, b)
Math.Pow(2, 10)   // double
Math.Sqrt(n)      // double
Math.Ceiling(a / (double)b)   Math.Floor(x)
(a + b - 1) / b   // 양수의 올림 나눗셈
int.MaxValue  int.MinValue  long.MaxValue
`,
  `
Console.WriteLine(Math.Abs(-3));      // 부호를 뗀 값
Console.WriteLine(Math.Max(2, 9));    // 둘 중 큰 것
Console.WriteLine(Math.Min(2, 9));    // 둘 중 작은 것
Console.WriteLine((7 + 3 - 1) / 3);   // 7개를 3개씩 담으면 몇 상자 (올림)
`,
  "3\n9\n2\n3",
  "Math.Ceiling(7 / 3) 으로 올림하려 한다. 7 / 3 이 먼저 2 가 되어 버려 2 가 나온다.",
  [
    t("따라 치기: 두 수의 차이를 양수로 돌려준다.", "int solution(int a, int b)", `return Math.«Abs»(a - b);`, [[3,10],7], [[10,3],7]),
    t('쪽마다 b개씩 a개를 담는 데 필요한 쪽 수.', 'int solution(int a, int b)', 'return «(a + b - 1) / b»;', [[7, 3], 3], [[6, 3], 2]),
    t('n 이 제곱수면 true.', 'bool solution(int n)', `
int r = (int)Math.«Sqrt»(n);
return «r * r» == n;`, [[16], true], [[15], false])
  ]);

unit('LINQ·수', 'long', "큰 수 (long)",
  "int 는 약 21억까지만 담는다. 그보다 커질 수 있는 합이나 곱에 long 을 쓴다. 더 큰 지갑이다.",
  `
long sum = 0;  foreach (var x in a) sum += x;
long p = (long)a * b;            // 곱하기 전에 바꾼다
a.Sum(x => (long)x)
const int MOD = 1_000_000_007;
ans = (ans + x) % MOD;
`,
  `
int big = 100000;                      // 10만
long ok = (long)big * big;             // 곱하기 전에 long 으로 바꾼다
Console.WriteLine(ok);                 // 100억
Console.WriteLine(big * big);          // int 끼리 곱하면 넘쳐서 엉뚱한 값
`,
  "10000000000\n1410065408",
  "long r = a * b; 라고 쓴다. int 끼리 먼저 곱해 넘친 뒤에 long 에 담긴다. (long)a * b 가 맞다.",
  [
    t("따라 치기: a 에 1000 을 곱해 돌려준다.", "long solution(int a)", `return («long»)a * 1000;`, [[3000000],3000000000], [[1],1000]),
    t('두 수의 곱을 return 한다.', 'long solution(int a, int b)', 'return «(long)a * b»;', [[100000, 100000], 10000000000], [[3, 4], 12]),
    t('배열의 합을 return 한다.', 'long solution(int[] a)', 'return a.Sum(x => «(long)x»);', [[[2000000000, 2000000000]], 4000000000], [[[1, 2]], 3])
  ]);

unit('LINQ·수', 'base', "2진수 바꾸기 (진법)",
  "0 과 1 로만 쓴 수(2진수)가 나오는 문제에 쓴다. 전등 켜짐·꺼짐으로 수를 적는 것이다.",
  `
Convert.ToString(n, 2)          // "101"
Convert.ToInt32("101", 2)       // 5   (ToInt64 는 long)
s.PadLeft(8, '0')
while (n > 0) { sb.Append(n % k); n /= k; }  // 뒤집어야 답
`,
  `
string two = Convert.ToString(5, 2);          // 5 를 2진수 글자로
Console.WriteLine(two);
Console.WriteLine(Convert.ToInt32("110", 2)); // 2진수 글자를 다시 보통 수로
Console.WriteLine(two.PadLeft(8, '0'));       // 8칸이 되게 앞을 0 으로
`,
  "101\n6\n00000101",
  "Convert.ToString(n, 3) 처럼 3진법도 될 거라고 생각한다. 2, 8, 10, 16 만 된다.",
  [
    t("따라 치기: n 을 2진수 글자로 돌려준다.", "string solution(int n)", `return Convert.«ToString»(n, «2»);`, [[5],"101"], [[8],"1000"]),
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

unit('LINQ·수', 'number', "나누어떨어지나 (약수·소수)",
  "「몇으로 나누어지는가」를 묻는 문제에 쓴다. 사탕을 남김없이 나눠 줄 수 있는지 보는 것이다.",
  `
bool IsPrime(int n) { if (n < 2) return false;
  for (int i = 2; (long)i * i <= n; i++) if (n % i == 0) return false; return true; }
int Gcd(int a, int b) => b == 0 ? a : Gcd(b, a % b);
long lcm = (long)a / Gcd(a, b) * b;
var no = new bool[n + 1];   // 체
for (int i = 2; (long)i * i <= n; i++) if (!no[i]) for (int j = i * i; j <= n; j += i) no[j] = true;
`,
  `
int n = 12;
int count = 0;
for (int i = 1; i <= n; i++)
    if (n % i == 0)              // 나머지가 0 이면 i 는 n 의 약수(나누어떨어지게 하는 수)
        count++;                 // count 를 1 늘린다
Console.WriteLine(count);        // 1,2,3,4,6,12
`,
  "6",
  "% 를 「백분율」로 읽는다. 여기서는 「나눈 나머지」다.",
  [
    t("따라 치기: n 이 k 로 나누어떨어지면 true.", "bool solution(int n, int k)", `return n «%» k == «0»;`, [[12,3],true], [[12,5],false]),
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
unit('알고리즘', 'tuple', "두 값 묶기와 작은 함수",
  "좌표(줄, 칸)처럼 함께 다니는 값, 여러 번 쓰는 계산에 쓴다. 값 둘 묶음을 「튜플」, 이름 붙인 일 묶음을 「함수」라고 부른다.",
  `
var p = (y: 1, x: 2);   p.y
var (a, b) = (1, 2);    (a, b) = (b, a);   // 바꾸기
var list = new List<(string name, int score)>();
int Twice(int v) => v * 2;       // solution 안에 적는다
void Visit(int i) { … }
`,
  `
var p = (y: 1, x: 2);              // 두 값을 묶고 y, x 라는 이름을 붙인다
Console.WriteLine(p.x);
var (a, b) = p;                    // 묶음을 다시 두 상자로 푼다
int Twice(int v) => v * 2;         // 함수: v 를 받아 v*2 를 돌려준다
Console.WriteLine(Twice(a + b));
`,
  "2\n6",
  "튜플 (1, 2) 를 그대로 답으로 돌려주려 한다. 문제는 보통 배열 new[] { 1, 2 } 를 원한다.",
  [
    t("따라 치기: 두 배를 돌려주는 함수를 만들어 쓴다.", "int solution(int n)", `int Twice(int v) => v «*» 2;
return «Twice»(n);`, [[4],8], [[0],0]),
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

unit('알고리즘', 'recursion', "자기를 다시 부르기 (재귀)",
  "큰 문제가 「똑같은 모양의 작은 문제」로 줄어들 때 쓴다. 인형 속에 더 작은 인형이 든 것이다.",
  `
int F(int n) {
    if (n <= 1) return 1;          // 1) 끝
    return n * F(n - 1);           // 2) 더 작게
}
`,
  `
int Sum(int n)                 // 1 부터 n 까지의 합을 돌려주는 함수
{
    if (n == 0) return 0;      // 끝내는 조건. 이 줄이 없으면 영원히 부른다
    return n + Sum(n - 1);     // n + (하나 작은 문제의 답)
}
Console.WriteLine(Sum(3));     // 3 + 2 + 1 + 0
`,
  "6",
  "끝내는 조건을 빼먹는다. 함수를 너무 많이 불러 프로그램이 죽는다(Stack overflow 오류).",
  [
    t("따라 치기: 1 부터 n 까지의 합을 재귀로 구한다.", "int solution(int n)", `if (n == 0) return «0»;
return n + «solution»(n - 1);`, [[3],6], [[10],55]),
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

unit('알고리즘', 'backtrack', "골라 보고 되돌리기 (백트래킹)",
  "가능한 경우를 전부 해 봐야 할 때 쓴다. 옷을 하나 입어 보고, 벗고, 다른 것을 입어 보는 것이다.",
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
var pick = new List<int>();          // 지금 고른 것
void Go(int start)                   // start 번부터 고를 수 있다. void: 돌려주는 값 없음
{
    if (pick.Count == 2)             // 두 개를 골랐으면 출력
    {
        Console.WriteLine(string.Join(",", pick));
        return;
    }
    for (int i = start; i <= 3; i++)
    {
        pick.Add(i);                 // 고른다
        Go(i + 1);                   // 다음 것을 고르러 간다
        pick.RemoveAt(pick.Count - 1);   // 방금 고른 것을 뺀다 (되돌리기)
    }
}
Go(1);
`,
  "1,2\n1,3\n2,3",
  "되돌리는 RemoveAt 줄을 빼먹는다. 고른 것이 계속 쌓인다.",
  [
    t("따라 치기: 1~n 중 하나를 고르는 경우를 센다.", "int solution(int n)", `var pick = new List<int>();
int count = 0;
for (int i = 1; i <= n; i++)
{
    pick.«Add»(i);
    count++;
    pick.«RemoveAt»(pick.Count - 1);
}
return count;`, [[3],3], [[5],5]),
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

unit('알고리즘', 'dfs', "한 길 끝까지 가기 (DFS)",
  "서로 이어진 것들을 따라갈 때 쓴다. 미로에서 한 길을 막힐 때까지 가고 돌아오는 것이다.",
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
int[][] next = { new[] { 1, 2 }, new[] { 3 }, new int[0], new int[0] };  // next[0] = 0번과 이어진 곳
var visited = new bool[4];               // 가 본 곳 표시. bool 은 참/거짓
void Dfs(int v)                          // v 번 장소에 들어간다
{
    visited[v] = true;                   // 왔다고 표시
    Console.Write(v + " ");
    foreach (var u in next[v])           // 이어진 곳마다
        if (!visited[u]) Dfs(u);         // ! 는 「아니면」. 안 가 봤으면 간다
}
Dfs(0);
`,
  "0 1 3 2",
  "가 봤다는 표시를 안 한다. 두 곳 사이를 영원히 왔다 갔다 한다.",
  [
    t("따라 치기: 0번에서 갈 수 있는 곳의 수를 센다(0번 포함).", "int solution(int[][] next)", `var visited = new bool[next.Length];
int count = 0;
void Dfs(int v)
{
    visited[v] = «true»;
    count++;
    foreach (var u in next[v])
        if (!visited[u]) «Dfs»(u);
}
Dfs(0);
return count;`, [[[[1,2],[3],[],[]]],4], [[[[],[]]],1]),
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

unit('알고리즘', 'bfs', "가까운 곳부터 퍼지기 (BFS)",
  "「가장 빨리 몇 번에 가나」를 물을 때 쓴다. 물에 돌을 던지면 동그라미가 가까운 곳부터 퍼진다.",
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
var dist = new int[5];              // 각 칸까지 몇 걸음인지. 0 은 아직 안 감
var q = new Queue<int>();           // 다음에 살펴볼 칸의 줄
q.Enqueue(0);                       // 0번 칸에서 시작
dist[0] = 1;                        // 시작 칸은 1걸음으로 센다
while (q.Count > 0)                 // 줄이 빌 때까지
{
    int v = q.Dequeue();            // 한 칸 꺼내서
    int u = v + 1;                  // 옆 칸
    if (u < 5 && dist[u] == 0)      // 판 안이고 안 가 봤으면 (&& 는 「그리고」)
    {
        dist[u] = dist[v] + 1;      // 걸음 수를 적고
        q.Enqueue(u);               // 줄에 세운다
    }
}
Console.WriteLine(string.Join(",", dist));
`,
  "1,2,3,4,5",
  "가 봤다는 표시를 꺼낼 때 한다. 줄에 넣을 때 해야 같은 칸이 두 번 안 들어간다.",
  [
    t("따라 치기: 0번 칸에서 마지막 칸까지의 걸음 수(시작 칸 포함).", "int solution(int n)", `var dist = new int[n];
var q = new Queue<int>();
q.Enqueue(0);
dist[0] = 1;
while (q.Count > 0)
{
    int v = q.«Dequeue»();
    int u = v + 1;
    if (u < n && dist[u] == 0)
    {
        dist[u] = dist[v] + 1;
        q.«Enqueue»(u);
    }
}
return dist[n - 1];`, [[5],5], [[1],1]),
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

unit('알고리즘', 'binary', "반씩 버려 찾기 (이분 탐색)",
  "순서대로 놓인 것에서 빨리 찾을 때 쓴다. 숫자 맞히기에서 「더 커? 작아?」로 반씩 줄이는 것이다.",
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
int[] a = { 1, 3, 5, 7, 9 };
int lo = 0, hi = a.Length - 1;        // 찾는 범위의 처음과 끝 번호
while (lo <= hi)
{
    int mid = (lo + hi) / 2;          // 가운데 번호
    if (a[mid] == 7) { Console.WriteLine(mid); break; }   // break: 반복 끝
    if (a[mid] < 7) lo = mid + 1;     // 작으면 왼쪽 반을 버린다
    else hi = mid - 1;                // 크면 오른쪽 반을 버린다
}
`,
  "3",
  "순서대로가 아닌 배열에 쓴다. 반을 버려도 되는 까닭이 「순서대로 있어서」다.",
  [
    t("따라 치기: 작은 것부터 놓인 a 에서 x 의 번호를 돌려준다. 없으면 -1.", "int solution(int[] a, int x)", `int lo = 0, hi = a.Length - 1;
while (lo <= hi)
{
    int mid = (lo + hi) / 2;
    if (a[mid] == x) return mid;
    if (a[mid] < x) lo = mid «+ 1»;
    else hi = mid «- 1»;
}
return -1;`, [[[1,3,5,7,9],7],3], [[[1,3],2],-1]),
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

unit('알고리즘', 'twopointer', "미리 더해 두기 (누적 합)",
  "「2번째부터 4번째까지 합」을 여러 번 물을 때 쓴다. 가계부에 그날까지의 총액을 적어 두면 빼기 한 번이면 된다.",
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
var pre = new int[a.Length + 1];       // pre[i] = 앞에서 i개의 합. 한 칸 더 크게
for (int i = 0; i < a.Length; i++)
    pre[i + 1] = pre[i] + a[i];
Console.WriteLine(string.Join(",", pre));
Console.WriteLine(pre[4] - pre[1]);    // 뒤 3개의 합 = 전체 - 앞 1개
`,
  "0,1,3,6,10\n9",
  "pre 를 a 와 같은 크기로 만든다. 「0개의 합」 칸이 있어야 해서 한 칸 더 필요하다.",
  [
    t("따라 치기: 누적 합을 만들어 전체 합을 돌려준다.", "int solution(int[] a)", `var pre = new int[a.Length + 1];
for (int i = 0; i < a.Length; i++)
    pre[i + 1] = pre[i] «+» a[i];
return pre[«a.Length»];`, [[[1,2,3,4]],10], [[[5]],5]),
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

unit('알고리즘', 'dp', "적어 두고 다시 쓰기 (DP)",
  "작은 답들로 큰 답이 만들어질 때 쓴다. 계단 오르는 방법 수를 1칸, 2칸… 순서로 표에 적어 가는 것이다.",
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
var dp = new int[6];            // dp[i] = i번째 계단까지 오르는 방법 수
dp[0] = 1;                      // 처음 값
dp[1] = 1;
for (int i = 2; i <= 5; i++)
    dp[i] = dp[i - 1] + dp[i - 2];   // 한 칸 아래에서 오거나, 두 칸 아래에서 온다
Console.WriteLine(dp[5]);
`,
  "8",
  "n 이 작을 때(0, 1) 칸이 모자라 오류가 난다. 배열을 넉넉히 만든다.",
  [
    t("따라 치기: 각 칸이 「앞 칸 + 2」인 표를 만들어 n번 칸을 돌려준다.", "int solution(int n)", `var dp = new int[n + 1];
dp[0] = 0;
for (int i = 1; i <= n; i++)
    dp[i] = dp[i «- 1»] + 2;
return dp[«n»];`, [[3],6], [[0],0]),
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

// ── 직접 다 치는 시험 ── using, 입력 읽기, 출력 (배열에서는 types 바로 뒤로 옮긴다)
// 'fn' 은 solution 을 부르는 시험, 'io' 는 [입력 글, 나와야 할 출력]
const full = (q, body, ...cases) => ({ q, kind: 'io', ret: '', params: [], body: body.trim() + '\n', cases });
const fn = (q, signature, body, ...cases) => {
  const [, ret, list] = /^(\S+) solution\((.*)\)$/.exec(signature);
  return { q, kind: 'fn', ret, params: list.split(', ').map(p => p.split(' ')), body: body.trim() + '\n', cases };
};

unit('기본', 'using', 'using 적기 (도구 상자 가져오기)',
  'List, StringBuilder, Sum 같은 도구를 쓰려면 파일 맨 위에 「어느 도구 상자를 열지」를 using 줄로 적어야 한다. 서랍을 열어야 안의 가위를 쓸 수 있는 것과 같다. 프로그래머스는 몇 줄을 미리 적어 주지만, 빈 화면 시험에서는 직접 적는다.',
  `
using System;                        // Console, Math, Array
using System.Collections.Generic;    // List, Dictionary, Stack, Queue
using System.Linq;                   // Sum, Where, OrderBy
using System.Text;                   // StringBuilder
`,
  `
using System;                        // Console(출력), Math
using System.Collections.Generic;    // List
using System.Linq;                   // Sum
using System.Text;                   // StringBuilder

public static class Example {
    public static void Run() {
        var list = new List<int> { 1, 2 };     // List(숫자를 줄 세워 담는 목록). var 는 종류를 알아서 정하라는 말
        var sb = new StringBuilder("합 ");     // StringBuilder(글자를 이어 붙이는 도구)
        sb.Append(list.Sum());                 // Sum: 목록의 합. Append: 뒤에 붙이기
        Console.WriteLine(sb.ToString());      // 화면에 출력
    }
}
`,
  '합 3',
  '「... could not be found」 오류가 나면 이름을 잘못 쳤거나 using 을 빼먹은 것이다.',
  [
    fn('따라 치기: List 를 쓸 수 있게 using 한 줄을 채운다.', 'int solution(int a)', `
using «System.Collections.Generic»;

public class Solution {
    public int solution(int a) {
        var list = new List<int> { a };
        return list.Count;
    }
}`, [[5], 1]),
    fn('StringBuilder 를 쓸 수 있게 채운다.', 'string solution(string s)', `
using «System.Text»;

public class Solution {
    public string solution(string s) {
        return new StringBuilder(s).Append('!').ToString();
    }
}`, [['hi'], 'hi!']),
    fn('using 두 줄을 채운다. Console 과 Sum 을 쓴다.', 'int solution(int[] a)', `
using «System»;
using «System.Linq»;

public class Solution {
    public int solution(int[] a) {
        Console.WriteLine(a.Length);
        return a.Sum();
    }
}`, [[[1, 2, 3]], 6])
  ]);

unit('기본', 'stdin', '입력 직접 읽기 (Main, ReadLine)',
  'solution 함수가 없는 시험에서는 프로그램을 처음부터 끝까지 내가 쓴다. Main 은 프로그램이 시작하는 곳이고, Console.ReadLine() 은 입력을 「한 줄」 읽는다.',
  `
int n = int.Parse(Console.ReadLine());     // 한 줄 읽어 숫자로
string[] p = Console.ReadLine().Split();   // 한 줄을 빈칸마다 자르기
int[] a = new int[n];
for (int i = 0; i < n; i++) a[i] = int.Parse(p[i]);
`,
  `
using System;

public class Program {
    public static void Main() {
        int n = int.Parse(Console.ReadLine());        // 첫 줄: 개수
        string[] p = Console.ReadLine().Split();      // 둘째 줄: 빈칸마다 자른다
        int sum = 0;
        for (int i = 0; i < n; i++)
            sum += int.Parse(p[i]);                   // 글자를 숫자로 바꿔 더한다
        Console.WriteLine(sum);                       // 답은 return 이 아니라 출력
    }
}
`,
  '6',
  '읽은 것은 모두 글자다. 계산하려면 int.Parse 를 거쳐야 한다.',
  [
    full('따라 치기: 수 하나를 읽어 두 배를 출력한다.', `
using System;

public class Program {
    public static void Main() {
        int n = int.Parse(Console.«ReadLine»());
        Console.«WriteLine»(n * 2);
    }
}`, ['4', '8'], ['0', '0']),
    full('한 줄에 빈칸으로 나뉜 두 수를 읽어 합을 출력한다.', `
using System;

public class Program {
    public static void Main() {
        string[] p = Console.ReadLine().«Split»();
        int a = int.«Parse»(p[0]);
        int b = int.Parse(«p[1]»);
        Console.WriteLine(a + b);
    }
}`, ['3 4', '7'], ['10 20', '30']),
    full('첫 줄에 N, 다음 N줄에 수가 하나씩 온다. 가장 큰 수를 출력한다.', `
using System;

public class Program {
    public static void Main() {
        int n = int.Parse(«Console.ReadLine()»);
        int best = int.MinValue;
        for (int i = 0; i < «n»; i++)
            best = Math.Max(best, «int.Parse(Console.ReadLine())»);
        Console.WriteLine(best);
    }
}`, ['3\n5\n9\n2', '9'], ['1\n-4', '-4'])
  ]);
UNITS[UNITS.length - 1].stdin = '3\n1 2 3';

unit('기본', 'stdout', '출력하기 (모아서 한 번에)',
  '프로그래머스는 return 만 하면 된다. 출력(Console.WriteLine)이 답이 되는 것은 입력을 직접 읽는 시험이다. 줄이 많으면 모아 두었다가 한 번에 출력해야 빠르다.',
  `
Console.WriteLine(x);                  // 출력하고 줄바꿈
Console.Write(x);                      // 줄바꿈 없이
Console.WriteLine(string.Join(" ", a)); // 배열을 한 줄로
var sb = new StringBuilder();          // 여러 줄은 모아서
sb.AppendLine("a");
Console.Write(sb);
`,
  `
using System;
using System.Text;

public static class Example {
    public static void Run() {
        var sb = new StringBuilder();           // 모아 둘 공책
        for (int i = 1; i <= 3; i++)
            sb.AppendLine(i.ToString());        // 한 줄씩 적기
        Console.Write(sb);                      // 한 번에 출력
        Console.WriteLine(string.Join(" ", new[] { 4, 5 }));
    }
}
`,
  '1\n2\n3\n4 5',
  '함수에 return 해야 하는 시험에서 출력만 하면 틀린다. 반대로 입출력 시험에서 return 만 하면 아무것도 안 나온다.',
  [
    full('따라 치기: N 을 읽어 1부터 N 까지 한 줄에 하나씩 출력한다.', `
using System;
using System.Text;

public class Program {
    public static void Main() {
        int n = int.Parse(Console.ReadLine());
        var sb = new StringBuilder();
        for (int i = 1; i <= n; i++) sb.«AppendLine»(i.ToString());
        Console.«Write»(sb);
    }
}`, ['3', '1\n2\n3'], ['1', '1']),
    full('한 줄의 수들을 거꾸로 해서 빈칸으로 이어 출력한다.', `
using System;

public class Program {
    public static void Main() {
        string[] p = Console.ReadLine().Split();
        Array.«Reverse»(p);
        Console.WriteLine(«string.Join»(" ", p));
    }
}`, ['1 2 3', '3 2 1'], ['7', '7']),
    full('수 하나를 읽어 짝수면 YES, 아니면 NO 를 출력한다.', `
using System;

public class Program {
    public static void Main() {
        int n = «int.Parse(Console.ReadLine())»;
        Console.WriteLine(«n % 2 == 0» ? "YES" : "NO");
    }
}`, ['4', 'YES'], ['7', 'NO'])
  ]);

// 배열 순서가 배우는 순서다: 변수 → using → 조건·반복 → 배열 → 입력 → 출력
const moved = UNITS.splice(-3);
UNITS.splice(1, 0, moved[0]);
UNITS.splice(4, 0, moved[1], moved[2]);

// 빈칸마다 무엇을 넣는 자리인지 (위에서부터). 따라 치기 문제는 예제를 보고 친다
const TIPS = {
  'using-1': ['List 가 든 상자 이름'], 'using-2': ['StringBuilder 가 든 상자 이름'], 'using-3': ['Console 이 든 상자 이름', 'Sum 이 든 상자 이름'],
  'stdin-2': ['한 줄을 빈칸마다 자르는 말', '글자를 숫자로 바꾸는 말', '두 번째 조각'],
  'stdin-3': ['첫 줄 한 줄 읽기', '몇 번 읽을지', '한 줄 읽어 숫자로 바꾼 것'],
  'stdout-2': ['앞뒤를 뒤집는 말', '조각을 이어 붙이는 말'], 'stdout-3': ['한 줄 읽어 숫자로', '짝수인지 묻는 조건'],
  'types-2': ['평균 식. 소수가 나오게 나눈다'], 'types-3': ['몇 분인지 구하는 기호', '남은 초를 구하는 기호'],
  'flow-2': ['언제까지 반복하는지(조건)', '한 바퀴마다 i 를 늘리는 말'], 'flow-3': ['마지막 자리 숫자를 떼어 보는 기호', '마지막 자리를 버리는 기호(나눠서 다시 담기)'],
  'array-2': ['뒤에서 i번째 칸의 번호'], 'array-3': ['지금 값이 지금까지 1등보다 큰지 묻는 조건'],
  'grid-2': ['줄 수', '그 줄의 칸 수', 'y번 줄 x번 칸의 값'], 'grid-3': ['가로 n, 세로 n 인 판 만들기', '마지막 줄의 x번 칸'],
  'string-2': ['일부를 잘라 오는 말', '대문자로 바꾸는 말'], 'string-3': ['글자 배열로 바꾸는 말', '글자 배열을 다시 글자 묶음으로'],
  'char-2': ['글자 c 를 숫자 값으로'], 'char-3': ['지금 글자가 a 에서 몇 칸인지', '알파벳 26개를 넘으면 처음으로 돌리는 계산'],
  'builder-2': ['이어 쓰는 공책의 종류 이름', '뒤에 붙이는 말', '글자 묶음으로 꺼내는 말'], 'builder-3': ['마지막 글자 하나를 지운다(길이를 1 줄인다)'],
  'split-2': ['빈칸에서 자르는 말', '조각을 이어 붙이는 말'], 'split-3': ['시와 분을 나누는 글자(작은따옴표)', '분이 든 조각'],
  'parse-2': ['글자를 숫자로 바꾸는 말', '숫자를 글자로 바꾸는 말'], 'parse-3': ['두 자리로 채우는 형식 글자', '두 자리로 채우는 형식 글자'],
  'sort-2': ['y 를 앞세우는 비교(큰 것부터)'], 'sort-3': ['길이끼리 비교', '길이가 같을 때 글자 순 비교'],
  'list-2': ['정수를 담는 늘어나는 줄의 종류', '맨 뒤에 넣는 말', '배열로 바꾸는 말'], 'list-3': ['비어 있거나, 마지막 것과 x 가 다를 때'],
  'dict-2': ['없으면 0 을 주며 꺼내는 말', '지금까지 1등의 개수'], 'dict-3': ['i번째 이름에 i번째 점수 적기', '있는지 보면서 꺼내는 말'],
  'hashset-2': ['배열을 넣어 만든 HashSet', '담긴 개수'], 'hashset-3': ['x 를 넣어 봤는데 이미 있었다(Add 가 false)'],
  'stack-2': ['위에 올리는 말', '짝지을 여는 괄호가 없는 경우', '맨 위를 꺼내는 말'], 'stack-3': ['맨 위를 보기만 하는 말', '꺼낸 순서를 뒤집어 원래 순서로'],
  'queue-2': ['뒤에 세우는 말', '앞에서 꺼내는 말', '맨 앞을 보기만 하는 말'], 'queue-3': ['두 명 이상 남은 동안', '뒤로 보낼 사람 수'],
  'pqueue-2': ['넣는 말', '작을수록 먼저 나오는 번호(값 자체)', '꺼내는 말'], 'pqueue-3': ['큰 것이 먼저 나오게 하는 번호', '두 개 이상 남은 동안'],
  'linq-2': ['조건에 맞는 것만 고르는 말', '하나하나 바꾸는 말', '배열로 바꾸는 말'], 'linq-3': ['1부터 n개의 수를 만드는 말', '3의 배수인지 묻는 조건', '더하는 말'],
  'order-2': ['첫 번째 기준으로 줄 세우는 말', '두 번째 기준을 더하는 말'], 'order-3': ['같은 값끼리 묶는 말', '묶음의 기준 값', '묶음에 든 개수'],
  'math-2': ['올림 나눗셈 식'], 'math-3': ['루트(제곱근)를 구하는 말', 'r 을 두 번 곱한 값'],
  'long-2': ['곱하기 전에 하나를 long 으로 바꾼 곱'], 'long-3': ['x 를 long 으로 바꾸기'],
  'base-2': ['숫자를 글자로 바꾸는 말', '몇 진법인지'], 'base-3': ['k 로 나눈 나머지', 'n 을 k 로 나눠 다시 담기', '앞뒤를 뒤집는 말'],
  'number-2': ['루트까지만 도는 조건', '짝이 되는 약수가 자기 자신일 때의 조건'], 'number-3': ['다음 a', '다음 b(나머지)'],
  'tuple-2': ['가장 작은 값의 처음 값', '[작은, 큰] 배열'], 'tuple-3': ['v 를 두 번 곱해 돌려주는 함수 한 줄'],
  'recursion-2': ['더 쪼갤 필요 없는 경우', '앞의 두 수를 다시 불러 더한 것'], 'recursion-3': ['더 할 일이 없는 경우', '자릿수 합으로 다시 부르기'],
  'backtrack-2': ['다음에 고를 수 있는 시작 번호', '방금 고른 것 빼기'], 'backtrack-3': ['이미 쓴 글자인지', '한 칸 더 깊이', '되돌릴 때의 표시'],
  'dfs-2': ['v 에 왔다고 표시', 'u 를 아직 안 가 봤다는 조건', '새 덩어리를 끝까지 가 보기'], 'dfs-3': ['반대 방향도 잇기', '이미 가 본 곳이면(넣기에 실패하면)'],
  'bfs-2': ['줄 맨 앞 칸 꺼내기', '판 밖인지 검사', '지금 칸보다 한 걸음 더'], 'bfs-3': ['시작점까지의 횟수', '아직 안 가 본 수인지', '줄에 세우기'],
  'binary-2': ['가운데 값이 target 이상인지', '끝을 어디로 줄일지', '처음을 어디로 올릴지'], 'binary-3': ['되면 더 긴 쪽을 본다', '안 되면 더 짧은 쪽을 본다'],
  'twopointer-2': ['앞까지의 합에 지금 값 더하기', '뒤 끝까지의 합에서 앞부분 빼기'], 'twopointer-3': ['합이 k 를 넘는 동안', '왼쪽 값을 빼고 왼쪽을 한 칸 옮기기', '지금 구간의 길이'],
  'dp-2': ['한 칸 아래와 두 칸 아래의 합', '답이 있는 칸'], 'dp-3': ['이번 칸을 안 고를 때와 고를 때 중 큰 것', '마지막 최댓값']
};
for (const u of UNITS) for (const x of u.tasks) x.tips = TIPS[x.id] || [];

// 문제 풀이 화면에서 이어 보는 단원 (문제 id → 단원 id)
const RELATED = {
  potion: ['array', 'linq'], evenfloor: ['flow', 'long'], clap: ['flow', 'array'], triangle: ['string', 'linq'], levelup: ['flow'],
  mvp: ['array'], mirror: ['string'], rle: ['builder', 'string'], rotate: ['array'], rangesum: ['twopointer'],
  ranking: ['order', 'tuple'], votes: ['dict'], pair: ['hashset'], anagram: ['char', 'sort'], meeting: ['hashset'],
  bracket: ['stack'], undo: ['stack', 'long'], queue: ['queue', 'split'], taller: ['stack'], circle: ['queue'],
  three: ['flow', 'number'], subset: ['backtrack', 'recursion'], island: ['grid', 'dfs'], maze: ['grid', 'bfs'], infect: ['dfs', 'bfs'],
  coins: ['math', 'flow'], rooms: ['sort'], stairs: ['dp'], loot: ['dp'], mincoin: ['dp'],
  heal: ['math', 'flow'], parity: ['flow'], timeconv: ['math', 'array'], armor: ['math'], rank: ['flow'],
  passcount: ['flow', 'array'], table: ['array', 'flow'], minmax: ['array', 'linq'], average: ['long', 'array'], digits: ['number', 'flow'],
  streak: ['flow', 'array'], shop: ['flow'], countdown: ['array', 'string'], split: ['number', 'flow'], reverse: ['string', 'char'],
  vowel: ['char', 'linq'], nickname: ['string'], second: ['array', 'flow'], compact: ['array'], caesar: ['char'],
  move: ['char', 'flow'], board: ['grid', 'flow'], longword: ['split', 'string'], mask: ['string'], window: ['twopointer', 'long'],
  turnmap: ['grid', 'char'], mines: ['grid'], tictactoe: ['string', 'list'], scoreset: ['sort', 'linq'], kth: ['sort'],
  first: ['dict', 'char'], stack: ['dict', 'order'], dup: ['hashset'], ping: ['sort'], jobbest: ['dict', 'order'],
  closest: ['sort'], decode: ['dict', 'char'], idfix: ['dict'], wordgroup: ['hashset', 'sort'], atmost: ['binary'],
  bubbles: ['stack', 'builder'], keys: ['builder', 'stack'], 'rooms-back': ['stack'], depth: ['stack', 'char'], monsterline: ['queue', 'tuple'],
  recent: ['queue'], postfix: ['stack', 'parse'], warehouse: ['stack'], paint: ['grid', 'dfs'], area: ['grid', 'dfs'],
  intro: ['bfs', 'queue'], portal: ['bfs', 'dict'], teams: ['recursion', 'backtrack'], paths: ['backtrack', 'grid'], share: ['sort', 'twopointer'],
  waitsum: ['sort', 'long'], minpower: ['binary', 'long'], goldpath: ['dp', 'grid'], toll: ['dp'], hotstreak: ['dp', 'long']
};

module.exports = { UNITS, RELATED };
