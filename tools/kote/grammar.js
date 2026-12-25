// 코테에서 쓰는 C# 문법. 처음 배우는 사람 기준: 한 문장 설명 → 짧은 예제 → 값이 바뀌는 과정 → 실행 결과 → 직접 짜기 3개.
// 화면에 보이는 코드에는 주석을 넣지 않는다(설명은 글로). 배열 순서가 30일 계획 순서다. 고치거나 더하면 node tools/kote/check.js 로 확인한다
'use strict';
const { source, frame } = require('./problems.js');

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
      const sol = x.body;
      return { id: `${id}-${i + 1}`, q: x.q, kind: x.kind, ret: x.ret, params: x.params, cases: x.cases, sol, frame: frame(sol, x) };
    }
    const [, ret, list] = /^(\S+) solution\((.*)\)$/.exec(x.signature);
    const params = list.split(', ').map(p => p.split(' '));
    const make = body => withText(source(ret, params, body));
    const sol = make(x.body);
    return { id: `${id}-${i + 1}`, q: x.q, ret, params, cases: x.cases, sol, frame: frame(sol, { ret, params }) };
  })
});

// ── 1. 기본 ──
unit('기본', 'types', "숫자와 글자 담기 (변수)",
  "값을 담는 이름표를 변수라고 하고, 무엇을 담는지(int 정수, double 소수)를 앞에 적는다.",
  `
int a = 7;  long b = 1L << 40;  double d = 3.5;  bool ok = a > 3;
var x = a / 2;
double y = a / 2.0;
int n = (int)d;
int r = (int)Math.Round(d);
`,
  `
int a = 7;
Console.WriteLine(a / 2);
Console.WriteLine(a % 2);
Console.WriteLine(a / 2.0);
`,
  "3\n1\n3.5",
  "7 / 2 가 3.5 일 거라고 생각하기 쉽다. 둘 다 정수면 3 이다. 소수가 필요하면 2 대신 2.0 으로 나눈다.",
  [
    t("정수 a 를 받아 2 로 나눈 몫을 돌려준다. a 가 7 이면 3.", "int solution(int a)", `return a / 2;`, [[7],3], [[10],5]),
    t("두 점수의 평균을 소수까지 돌려준다. 3, 4 면 3.5.", 'double solution(int a, int b)', 'return (a + b) / 2.0;', [[3, 4], 3.5], [[10, 20], 15]),
    t("초를 받아 [몇 분, 남은 초] 배열을 돌려준다. 125 면 [2, 5].", 'int[] solution(int sec)', 'return new int[] { sec / 60, sec % 60 };', [[125], [2, 5]], [[59], [0, 59]])
  ]);

unit('기본', 'flow', "반복문: 1부터 n까지 더하기 (for, if)",
  "sum 이라는 빈 통을 두고 숫자를 하나씩 꺼내 넣는다.",
  `
for (int i = 0; i < n; i++) { }
for (int i = n - 1; i >= 0; i--) { }
foreach (var x in arr) { }
while (n > 0) { n /= 10; }
var s = n > 0 ? "양수" : "아니오";
`,
  `
int n = 5;
int sum = 0;
for (int i = 1; i <= n; i++)
{
    sum += i;
}
Console.WriteLine(sum);
`,
  "15",
  "i < 5 와 i <= 5 를 헷갈린다. < 는 5 를 빼고, <= 는 5 까지 돈다.",
  [
    t("1 부터 n 중 짝수만 더해 돌려준다. n 이 5 면 6.", "int solution(int n)", `int sum = 0;
for (int i = 1; i <= n; i++)
{
    if (i % 2 == 0) sum += i;
}
return sum;`, [[5],6], [[10],30]),
    t("1 부터 n 까지 모두 더해 돌려준다. n 이 10 이면 55.", 'int solution(int n)', `
int sum = 0;
for (int i = 1; i <= n; i++) sum += i;
return sum;`, [[10], 55], [[1], 1]),
    t("n 의 각 자리 숫자를 더해 돌려준다. 1234 면 10.", 'int solution(int n)', `
int sum = 0;
while (n > 0)
{
    sum += n % 10;
    n /= 10;
}
return sum;`, [[1234], 10], [[900], 9])
  ]);

unit('기본', 'array', "칸이 정해진 줄 (배열)",
  "배열은 번호가 0 부터 붙은 칸 여러 개이고, 번호로 값을 꺼내거나 바꾼다.",
  `
int[] a = new int[n];
int[] b = { 3, 1, 2 };
a.Length        b[b.Length - 1]   b[^1]
var c = (int[])b.Clone();
Array.Fill(a, -1);
Array.IndexOf(b, 1)
b[1..]
`,
  `
int[] a = { 3, 1, 2 };
Console.WriteLine(a[0]);
Console.WriteLine(a.Length);
a[1] = 50;
Console.WriteLine(string.Join(",", a));
`,
  "3\n3\n3,50,2",
  "마지막 칸 번호는 칸 수보다 1 작다. 3칸이면 a[2] 가 마지막이고, a[3] 은 실행 중에 오류가 난다.",
  [
    t("첫 칸과 마지막 칸의 합을 돌려준다. [3, 1, 2] 면 5.", "int solution(int[] a)", `return a[0] + a[a.Length - 1];`, [[[3,1,2]],5], [[[7]],14]),
    t("배열을 뒤집은 새 배열을 돌려준다. [1, 2, 3] 이면 [3, 2, 1].", 'int[] solution(int[] a)', `
var b = new int[a.Length];
for (int i = 0; i < a.Length; i++)
    b[i] = a[a.Length - 1 - i];
return b;`, [[[1, 2, 3]], [3, 2, 1]], [[[5]], [5]]),
    t("가장 큰 값의 번호를 돌려준다. 여럿이면 앞의 것. [3, 9, 2, 9] 면 1.", 'int solution(int[] a)', `
int best = 0;
for (int i = 1; i < a.Length; i++)
    if (a[i] > a[best]) best = i;
return best;`, [[[3, 9, 2, 9]], 1], [[[7]], 0])
  ]);

unit('기본', 'grid', "바둑판 모양 (2차원 배열)",
  "int[][] 는 배열 여러 줄이고, [줄 번호][칸 번호] 로 값을 꺼낸다.",
  `
int[,] g = new int[h, w];   g[y, x]   g.GetLength(0)   g.GetLength(1)
int[][] j = new int[h][];   j[0] = new int[w];   j[y][x]   j.Length   j[y].Length
var board = new char[h][];  board[y] = maps[y].ToCharArray();
int[] dy = { -1, 1, 0, 0 }, dx = { 0, 0, -1, 1 };
bool inside = ny >= 0 && ny < h && nx >= 0 && nx < w;
`,
  `
int[][] g =
{
    new[] { 1, 2, 3 },
    new[] { 4, 5, 6 }
};
Console.WriteLine(g[1][2]);
Console.WriteLine(g.Length);
Console.WriteLine(g[0].Length);
`,
  "6\n2\n3",
  "[줄][칸] 순서를 거꾸로 쓴다. 먼저 몇 번째 줄인지, 그다음 몇 번째 칸인지다.",
  [
    t("1번 줄 0번 칸의 값을 돌려준다. {{1,2},{3,4}} 면 3.", "int solution(int[][] g)", `return g[1][0];`, [[[[1,2],[3,4]]],3], [[[[0],[9]]],9]),
    t("표의 모든 값의 합을 돌려준다. {{1,2},{3,4}} 면 10.", 'int solution(int[][] board)', `
int sum = 0;
for (int y = 0; y < board.Length; y++)
    for (int x = 0; x < board[y].Length; x++)
        sum += board[y][x];
return sum;`, [[[[1, 2], [3, 4]]], 10], [[[[5]]], 5]),
    t("n×n 표의 (y, x) 칸에 y*n+x+1 을 넣고 마지막 줄을 돌려준다. n 이 3 이면 [7, 8, 9].", 'int[] solution(int n)', `
var g = new int[n, n];
for (int y = 0; y < n; y++)
    for (int x = 0; x < n; x++)
        g[y, x] = y * n + x + 1;
var row = new int[n];
for (int x = 0; x < n; x++) row[x] = g[n - 1, x];
return row;`, [[3], [7, 8, 9]], [[1], [1]])
  ]);

// ── 2. 문자열 ──
unit('문자열', 'string', "글자 묶음 (string)",
  "string 은 글자가 한 줄로 이어진 것이고, 번호로 한 글자를 꺼내거나 일부를 잘라 낸다.",
  `
s.Length   s[i]   s[^1]
s.Substring(start, length)   s[1..3]
s.IndexOf("ab")  s.Contains("a")  s.StartsWith("a")  s.EndsWith("z")
s.ToUpper()  s.ToLower()  s.Trim()  s.Replace("a", "b")
new string('*', 3)     new string(chars)     s.ToCharArray()
string.Compare(a, b, StringComparison.Ordinal)
`,
  `
string s = "hello";
Console.WriteLine(s[0]);
Console.WriteLine(s.Length);
Console.WriteLine(s.Substring(1, 3));
Console.WriteLine(s.ToUpper());
`,
  "h\n5\nell\nHELLO",
  "Substring(1, 3) 의 3 은 끝 번호가 아니라 「몇 글자」다.",
  [
    t("문자열의 앞 2글자를 돌려준다. \"hello\" 면 \"he\".", "string solution(string s)", `return s.Substring(0, 2);`, [["hello"],"he"], [["ab"],"ab"]),
    t("앞 3글자를 대문자로 바꿔 돌려준다. \"kotlin\" 이면 \"KOT\".", 'string solution(string s)', 'return s.Substring(0, 3).ToUpper();', [['kotlin'], 'KOT'], [['abc'], 'ABC']),
    t("문자열을 뒤집어 돌려준다. \"abc\" 면 \"cba\".", 'string solution(string s)', `
char[] c = s.ToCharArray();
Array.Reverse(c);
return new string(c);`, [['abc'], 'cba'], [['a'], 'a'])
  ]);

unit('문자열', 'char', "글자 하나 계산하기 (char)",
  "char 는 글자 하나이고, 글자마다 번호가 있어서 빼고 더할 수 있다.",
  `
char.IsDigit(c)  char.IsLetter(c)  char.IsUpper(c)  char.IsLower(c)
char.ToUpper(c)  char.ToLower(c)
int d = c - '0';
int k = c - 'a';
char next = (char)('a' + (k + 1) % 26);
`,
  `
char c = 'c';
Console.WriteLine(c - 'a');
Console.WriteLine((char)(c + 1));
Console.WriteLine('7' - '0');
`,
  "2\nd\n7",
  "'7' 은 글자라서 그대로 숫자로 바꾸면 55 가 된다. '7' - '0' 으로 빼야 7 이다.",
  [
    t("첫 글자가 a 에서 몇 칸 떨어졌는지 돌려준다. \"c\" 면 2.", "int solution(string s)", `char c = s[0];
return c - 'a';`, [["c"],2], [["a"],0]),
    t("숫자로 된 문자열의 각 자리 합을 돌려준다. \"123\" 이면 6.", 'int solution(string s)', `
int sum = 0;
foreach (char c in s) sum += c - '0';
return sum;`, [['123'], 6], [['9990'], 27]),
    t("소문자 문자열의 글자를 k칸 민다. z 다음은 a. \"abz\", 1 이면 \"bca\".", 'string solution(string s, int k)', `
var r = new char[s.Length];
for (int i = 0; i < s.Length; i++)
    r[i] = (char)('a' + (s[i] - 'a' + k) % 26);
return new string(r);`, [['abz', 1], 'bca'], [['a', 26], 'a'])
  ]);

unit('문자열', 'builder', "글자 이어 붙이기 (StringBuilder)",
  "StringBuilder 는 글자를 뒤에 계속 붙일 때 쓰고, 다 붙인 뒤 ToString() 으로 꺼낸다.",
  `
using System.Text;
var sb = new StringBuilder();
sb.Append('a').Append("bc").Append(3);
sb.Length   sb[0] = 'z';   sb.Length--;
sb.Insert(0, "x");  sb.Remove(0, 1);
sb.ToString()
`,
  `
var sb = new StringBuilder();
sb.Append("ab");
sb.Append('c');
sb.Append(1);
Console.WriteLine(sb.ToString());
`,
  "abc1",
  "맨 위의 using System.Text; (이 도구를 가져오겠다는 줄)를 빼먹으면 실행이 안 된다.",
  [
    t("StringBuilder 로 s 뒤에 ! 를 붙여 돌려준다. \"hi\" 면 \"hi!\".", "string solution(string s)", `var sb = new StringBuilder();
sb.Append(s);
sb.Append('!');
return sb.ToString();`, [["hi"],"hi!"], [["a"],"a!"]),
    t("글자마다 두 번씩 반복한 문자열을 돌려준다. \"ab\" 면 \"aabb\".", 'string solution(string s)', `
var sb = new StringBuilder();
foreach (char c in s) sb.Append(c).Append(c);
return sb.ToString();`, [['ab'], 'aabb'], [['z'], 'zz']),
    t("1 부터 n 까지를 \"1-2-3\" 꼴로 돌려준다.", 'string solution(int n)', `
var sb = new StringBuilder();
for (int i = 1; i <= n; i++) sb.Append(i).Append('-');
sb.Length--;
return sb.ToString();`, [[3], '1-2-3'], [[1], '1'])
  ]);

unit('문자열', 'split', "자르고 합치기 (Split, Join)",
  "Split 은 한 문자열을 잘라 배열로 만들고, string.Join 은 배열을 한 문자열로 잇는다.",
  `
string[] p = s.Split(' ');
s.Split(',', StringSplitOptions.RemoveEmptyEntries)
s.Split(new[] { ':', ' ' })
string.Join(" ", p)      string.Join("", chars)
`,
  `
string s = "a b c";
string[] p = s.Split(' ');
Console.WriteLine(p.Length);
Console.WriteLine(p[1]);
Console.WriteLine(string.Join("-", p));
`,
  "3\nb\na-b-c",
  "합칠 때 p.Join(\"-\") 이라고 쓴다. string.Join(\"-\", p) 가 맞다.",
  [
    t("빈칸으로 나눈 낱말 수를 돌려준다. \"a b c\" 면 3.", "int solution(string s)", `string[] p = s.Split(' ');
return p.Length;`, [["a b c"],3], [["hi"],1]),
    t("낱말 순서를 뒤집어 돌려준다. \"a b c\" 면 \"c b a\".", 'string solution(string s)', `
var p = s.Split(' ');
Array.Reverse(p);
return string.Join(" ", p);`, [['a b c'], 'c b a'], [['one'], 'one']),
    t("\"HH:MM\" 을 분으로 바꿔 돌려준다. \"01:30\" 이면 90.", 'int solution(string time)', `
var p = time.Split(':');
return int.Parse(p[0]) * 60 + int.Parse(p[1]);`, [['01:30'], 90], [['00:05'], 5])
  ]);

unit('문자열', 'parse', "글자와 숫자 바꾸기 (Parse)",
  "입력으로 받은 \"12\" 는 글자라서, 계산하려면 int.Parse 로 숫자로 바꾼다.",
  `
int.Parse("12")   long.Parse(s)   double.Parse(s)
int.TryParse(s, out int v)
n.ToString()   n.ToString("D3")   d.ToString("F2")
$"{h:D2}:{m:D2}"
`,
  `
int n = int.Parse("12");
Console.WriteLine(n + 3);
Console.WriteLine("12" + 3);
Console.WriteLine(n.ToString("D3"));
`,
  "15\n123\n012",
  "글자 \"12\" 에 3 을 더하면 15 가 아니라 \"123\" 이다. 먼저 int.Parse 를 한다.",
  [
    t("글자로 받은 수에 1 을 더해 돌려준다. \"12\" 면 13.", "int solution(string s)", `return int.Parse(s) + 1;`, [["12"],13], [["0"],1]),
    t("문자열 두 수의 합을 문자열로 돌려준다. \"12\", \"30\" 이면 \"42\".", 'string solution(string a, string b)', 'return (int.Parse(a) + int.Parse(b)).ToString();', [['12', '30'], '42'], [['0', '7'], '7']),
    t("분을 \"HH:MM\" 으로 돌려준다. 90 이면 \"01:30\".", 'string solution(int min)', 'return $"{min / 60:D2}:{min % 60:D2}";', [[90], '01:30'], [[5], '00:05'])
  ]);

// ── 3. 자료구조 ──
unit('자료구조', 'sort', "줄 세우기 (Sort)",
  "Array.Sort 는 배열 자체를 작은 순서로 바꾸고, Array.Reverse 는 앞뒤를 뒤집는다.",
  `
Array.Sort(a);
Array.Reverse(a);
Array.Sort(a, (x, y) => y.CompareTo(x));
list.Sort((x, y) => x[1] != y[1] ? x[1].CompareTo(y[1]) : x[0].CompareTo(y[0]));
Array.Sort(s, string.CompareOrdinal);
`,
  `
int[] a = { 3, 1, 2 };
Array.Sort(a);
Console.WriteLine(string.Join(",", a));
Array.Reverse(a);
Console.WriteLine(string.Join(",", a));
`,
  "1,2,3\n3,2,1",
  "var b = Array.Sort(a) 라고 쓴다. Sort 는 아무것도 돌려주지 않고 a 를 직접 바꾼다.",
  [
    t("작은 것부터 정렬해 돌려준다. [3, 1, 2] 면 [1, 2, 3].", "int[] solution(int[] a)", `Array.Sort(a);
return a;`, [[[3,1,2]],[1,2,3]], [[[1]],[1]]),
    t("큰 것부터 정렬해 돌려준다. [2, 5, 1] 이면 [5, 2, 1].", 'int[] solution(int[] a)', `
Array.Sort(a, (x, y) => y.CompareTo(x));
return a;`, [[[2, 5, 1]], [5, 2, 1]], [[[1]], [1]]),
    t("짧은 낱말 먼저, 길이가 같으면 사전순으로 돌려준다.", 'string[] solution(string[] w)', `
Array.Sort(w, (x, y) => x.Length != y.Length
    ? x.Length.CompareTo(y.Length)
    : string.CompareOrdinal(x, y));
return w;`, [[['bb', 'a', 'ab']], ['a', 'ab', 'bb']], [[['z', 'y']], ['y', 'z']])
  ]);

unit('자료구조', 'list', "늘어나는 줄 (List)",
  "List 는 칸 수를 미리 정하지 않고 Add 로 뒤에 계속 넣는 배열이다.",
  `
var list = new List<int>();
list.Add(x);  list.AddRange(arr);  list.Insert(0, x);
list[i]  list.Count  list[^1]
list.Remove(x)   list.RemoveAt(i)
list.Contains(x)  list.IndexOf(x)  list.Sort()  list.Reverse()
list.ToArray()
`,
  `
var list = new List<int>();
list.Add(5);
list.Add(7);
Console.WriteLine(list.Count);
Console.WriteLine(list[0]);
Console.WriteLine(string.Join(",", list));
`,
  "2\n5\n5,7",
  "개수를 배열처럼 Length 로 쓴다. List 는 Count 다.",
  [
    t("a 와 b 를 차례로 담은 배열을 돌려준다.", "int[] solution(int a, int b)", `var list = new List<int>();
list.Add(a);
list.Add(b);
return list.ToArray();`, [[5,7],[5,7]], [[1,1],[1,1]]),
    t("짝수만 순서대로 담아 돌려준다. [1, 2, 3, 4] 면 [2, 4].", 'int[] solution(int[] a)', `
var r = new List<int>();
foreach (var x in a)
    if (x % 2 == 0) r.Add(x);
return r.ToArray();`, [[[1, 2, 3, 4]], [2, 4]], [[[1]], []]),
    t("연달아 같은 값은 하나만 남긴다. [1, 1, 3, 3, 1] 이면 [1, 3, 1].", 'int[] solution(int[] a)', `
var r = new List<int>();
foreach (var x in a)
    if (r.Count == 0 || r[^1] != x) r.Add(x);
return r.ToArray();`, [[[1, 1, 3, 3, 1]], [1, 3, 1]], [[[4]], [4]])
  ]);

unit('자료구조', 'dict', "이름으로 찾기 (Dictionary)",
  "Dictionary 는 이름(열쇠)을 대고 값을 저장하고 찾는다.",
  `
var d = new Dictionary<string, int>();
d[k] = 1;
d.ContainsKey(k)
d.TryGetValue(k, out int v)
d[k] = d.GetValueOrDefault(k) + 1;
foreach (var (key, value) in d) { }
d.Keys  d.Values  d.Count  d.Remove(k)
`,
  `
var d = new Dictionary<string, int>();
d["apple"] = 3;
d["banana"] = 5;
Console.WriteLine(d["apple"]);
Console.WriteLine(d.ContainsKey("kiwi"));
Console.WriteLine(d.Count);
`,
  "3\nFalse\n2",
  "없는 열쇠를 d[\"kiwi\"] 로 읽으면 실행 중에 오류가 난다. 먼저 ContainsKey 로 있는지 본다.",
  [
    t("name 에 score 를 저장한 뒤 다시 꺼내 돌려준다.", "int solution(string name, int score)", `var d = new Dictionary<string, int>();
d[name] = score;
return d[name];`, [["kim",90],90], [["lee",0],0]),
    t("가장 많이 나온 낱말을 돌려준다. [\"a\", \"b\", \"b\"] 면 \"b\".", 'string solution(string[] w)', `
var d = new Dictionary<string, int>();
foreach (var x in w) d[x] = d.GetValueOrDefault(x) + 1;
string best = w[0];
foreach (var (k, v) in d)
    if (v > d[best]) best = k;
return best;`, [[['a', 'b', 'b']], 'b'], [[['x']], 'x']),
    t("names 순서대로 점수를 담는다. 없는 이름은 0.", 'int[] solution(string[] ids, int[] scores, string[] names)', `
var d = new Dictionary<string, int>();
for (int i = 0; i < ids.Length; i++) d[ids[i]] = scores[i];
var r = new int[names.Length];
for (int i = 0; i < names.Length; i++)
    r[i] = d.TryGetValue(names[i], out int v) ? v : 0;
return r;`, [[['a', 'b'], [10, 20], ['b', 'c']], [20, 0]], [[['z'], [1], ['z']], [1]])
  ]);

unit('자료구조', 'hashset', "본 적 있나 (HashSet)",
  "HashSet 은 같은 값을 한 번만 담아서, 이미 본 값인지 바로 알 수 있다.",
  `
var set = new HashSet<int>(arr);
set.Add(x)
set.Contains(x)  set.Remove(x)  set.Count
a.IntersectWith(b)  a.UnionWith(b)  a.ExceptWith(b)
`,
  `
var set = new HashSet<int>();
set.Add(1);
set.Add(1);
set.Add(2);
Console.WriteLine(set.Count);
Console.WriteLine(set.Contains(2));
`,
  "2\nTrue",
  "set[0] 처럼 번호로 꺼내려고 한다. HashSet 에는 번호가 없다.",
  [
    t("a 와 b 를 넣고 담긴 개수를 돌려준다. 1, 1 이면 1.", "int solution(int a, int b)", `var set = new HashSet<int>();
set.Add(a);
set.Add(b);
return set.Count;`, [[1,1],1], [[1,2],2]),
    t("서로 다른 값의 개수를 돌려준다. [1, 1, 2, 3, 3] 이면 3.", 'int solution(int[] a)', 'return new HashSet<int>(a).Count;', [[[1, 1, 2, 3, 3]], 3], [[[9]], 1]),
    t("처음으로 다시 나온 값을 돌려준다. 없으면 -1.", 'int solution(int[] a)', `
var seen = new HashSet<int>();
foreach (var x in a)
    if (!seen.Add(x)) return x;
return -1;`, [[[3, 1, 4, 1, 3]], 1], [[[1, 2]], -1])
  ]);

unit('자료구조', 'stack', "나중에 넣은 것 먼저 (Stack)",
  "Stack 은 마지막에 넣은 것을 가장 먼저 꺼낸다.",
  `
var st = new Stack<char>();
st.Push(x);  st.Pop();  st.Peek();  st.Count
st.TryPop(out var v)    st.TryPeek(out var t)
`,
  `
var st = new Stack<int>();
st.Push(1);
st.Push(2);
Console.WriteLine(st.Peek());
Console.WriteLine(st.Pop());
Console.WriteLine(st.Count);
`,
  "2\n2\n1",
  "비었는데 Pop 을 하면 실행 중에 오류가 난다. st.Count > 0 인지 먼저 본다.",
  [
    t("a, b 순서로 Stack 에 넣고 하나 꺼내 돌려준다.", "int solution(int a, int b)", `var st = new Stack<int>();
st.Push(a);
st.Push(b);
return st.Pop();`, [[1,2],2], [[9,3],3]),
    t("( ) 의 짝이 맞으면 true 를 돌려준다.", 'bool solution(string s)', `
var st = new Stack<char>();
foreach (var c in s)
{
    if (c == '(') st.Push(c);
    else
    {
        if (st.Count == 0) return false;
        st.Pop();
    }
}
return st.Count == 0;`, [['(())()'], true], [[')('], false], [['(()'], false]),
    t("붙어 있는 같은 글자 두 개를 계속 지운 결과를 돌려준다. \"abbac\" 면 \"c\".", 'string solution(string s)', `
var st = new Stack<char>();
foreach (var c in s)
{
    if (st.Count > 0 && st.Peek() == c) st.Pop();
    else st.Push(c);
}
var r = st.ToArray();
Array.Reverse(r);
return new string(r);`, [['abbac'], 'c'], [['ab'], 'ab'])
  ]);

unit('자료구조', 'queue', "먼저 온 사람 먼저 (Queue)",
  "Queue 는 먼저 넣은 것을 먼저 꺼낸다.",
  `
var q = new Queue<int>();
q.Enqueue(x);  q.Dequeue();  q.Peek();  q.Count
var q2 = new Queue<int>(arr);
var qp = new Queue<(int y, int x)>();   var (y, x) = qp.Dequeue();
`,
  `
var q = new Queue<string>();
q.Enqueue("kim");
q.Enqueue("lee");
Console.WriteLine(q.Dequeue());
Console.WriteLine(q.Peek());
Console.WriteLine(q.Count);
`,
  "kim\nlee\n1",
  "Stack 과 헷갈린다. Queue 는 먼저 넣은 것이 먼저 나온다.",
  [
    t("a, b 순서로 Queue 에 넣고 하나 꺼내 돌려준다.", "int solution(int a, int b)", `var q = new Queue<int>();
q.Enqueue(a);
q.Enqueue(b);
return q.Dequeue();`, [[1,2],1], [[9,3],9]),
    t("맨 앞을 맨 뒤로 보내기를 k 번 한 뒤 맨 앞 값을 돌려준다.", 'int solution(int[] a, int k)', `
var q = new Queue<int>(a);
for (int i = 0; i < k; i++) q.Enqueue(q.Dequeue());
return q.Peek();`, [[[1, 2, 3], 1], 2], [[[1, 2, 3], 3], 1]),
    t("1~n 이 원으로 서서 k번째마다 빠질 때 마지막 번호를 돌려준다.", 'int solution(int n, int k)', `
var q = new Queue<int>();
for (int i = 1; i <= n; i++) q.Enqueue(i);
while (q.Count > 1)
{
    for (int i = 0; i < k - 1; i++) q.Enqueue(q.Dequeue());
    q.Dequeue();
}
return q.Peek();`, [[5, 2], 3], [[1, 3], 1])
  ]);

unit('자료구조', 'pqueue', "급한 것 먼저 (PriorityQueue)",
  "PriorityQueue 는 함께 넣은 번호가 가장 작은 것부터 꺼낸다.",
  `
var pq = new PriorityQueue<string, int>();
pq.Enqueue(item, priority);
pq.Dequeue()  pq.Peek()  pq.Count
pq.TryDequeue(out var item, out var pri)
pq.Enqueue(x, -x);
`,
  `
var pq = new PriorityQueue<string, int>();
pq.Enqueue("감기", 3);
pq.Enqueue("골절", 1);
pq.Enqueue("화상", 2);
Console.WriteLine(pq.Dequeue());
Console.WriteLine(pq.Dequeue());
`,
  "골절\n화상",
  "큰 것부터 나온다고 생각한다. 작은 번호가 먼저다. (프로그래머스에서 되는지는 확인하지 못했다. 시험 전에 한 번 넣어 본다.)",
  [
    t("PriorityQueue 에 두 수를 넣고 작은 것을 꺼내 돌려준다.", "int solution(int a, int b)", `var pq = new PriorityQueue<int, int>();
pq.Enqueue(a, a);
pq.Enqueue(b, b);
return pq.Dequeue();`, [[5,2],2], [[1,9],1]),
    t("PriorityQueue 로 작은 수부터 꺼내 정렬된 배열을 돌려준다.", 'int[] solution(int[] a)', `
var pq = new PriorityQueue<int, int>();
foreach (var x in a) pq.Enqueue(x, x);
var r = new int[a.Length];
for (int i = 0; i < r.Length; i++) r[i] = pq.Dequeue();
return r;`, [[[3, 1, 2]], [1, 2, 3]], [[[5, 5]], [5, 5]]),
    t("가장 큰 두 수를 꺼내 (큰 수 - 작은 수)를 다시 넣기를 하나 남을 때까지 한다.", 'int solution(int[] a)', `
var pq = new PriorityQueue<int, int>();
foreach (var x in a) pq.Enqueue(x, -x);
while (pq.Count > 1)
{
    int big = pq.Dequeue(), small = pq.Dequeue();
    pq.Enqueue(big - small, -(big - small));
}
return pq.Dequeue();`, [[[2, 7, 4, 1, 8, 1]], 1], [[[5]], 5])
  ]);

// ── 4. LINQ·수 ──
unit('LINQ·수', 'linq', "한 줄로 고르고 더하기 (LINQ)",
  "LINQ 는 배열에 Sum, Where, Select 를 붙여 for 없이 더하고 고르고 바꾼다.",
  `
a.Sum()  a.Max()  a.Min()  a.Average()
a.Count(x => x > 0)   a.Any(x => x == 1)   a.All(x => x > 0)
a.Where(x => x % 2 == 0).ToArray()
a.Select(x => x * 2).ToArray()
a.Select((x, i) => x * i)
a.First()  a.Last()  a.Take(3)  a.Skip(1)  a.Distinct()  a.Reverse()
Enumerable.Range(1, n)
Enumerable.Repeat(0, n).ToArray()
s.Count(c => c == 'a')
`,
  `
int[] a = { 1, 2, 3, 4 };
Console.WriteLine(a.Sum());
Console.WriteLine(a.Max());
var even = a.Where(x => x % 2 == 0);
Console.WriteLine(string.Join(",", even));
Console.WriteLine(string.Join(",", a.Select(x => x * 10)));
`,
  "10\n4\n2,4\n10,20,30,40",
  "Where 나 Select 결과를 배열로 돌려줘야 하는데 ToArray() 를 빼먹는다.",
  [
    t("배열의 합을 돌려준다.", "int solution(int[] a)", `return a.Sum();`, [[[1,2,3,4]],10], [[[5]],5]),
    t("짝수만 골라 제곱한 배열을 돌려준다. [1, 2, 3, 4] 면 [4, 16].", 'int[] solution(int[] a)', 'return a.Where(x => x % 2 == 0).Select(x => x * x).ToArray();', [[[1, 2, 3, 4]], [4, 16]], [[[1]], []]),
    t("1 부터 n 까지 3 의 배수의 합을 돌려준다. n 이 10 이면 18.", 'int solution(int n)', 'return Enumerable.Range(1, n).Where(x => x % 3 == 0).Sum();', [[10], 18], [[2], 0])
  ]);

unit('LINQ·수', 'order', "기준 정해 줄 세우고 묶기 (OrderBy)",
  "OrderBy 는 기준을 정해 순서를 맞추고, GroupBy 는 같은 값끼리 묶는다.",
  `
a.OrderBy(x => x)  a.OrderByDescending(x => x)
w.OrderBy(s => s.Length).ThenBy(s => s, StringComparer.Ordinal)
w.GroupBy(s => s[0])
  .OrderByDescending(g => g.Count()).Select(g => g.Key)
a.ToDictionary(x => x, x => 0)
`,
  `
string[] w = { "ccc", "a", "bb" };
var sorted = w.OrderBy(s => s.Length);
Console.WriteLine(string.Join(",", sorted));
int[] n = { 2, 1, 2 };
foreach (var g in n.GroupBy(x => x))
    Console.WriteLine(g.Key + " " + g.Count());
`,
  "a,bb,ccc\n2 2\n1 1",
  "기준이 두 개일 때 OrderBy 를 두 번 쓴다. 둘째 기준은 ThenBy 다.",
  [
    t("OrderBy 로 작은 수부터 정렬한 배열을 돌려준다.", "int[] solution(int[] a)", `return a.OrderBy(x => x).ToArray();`, [[[3,1,2]],[1,2,3]], [[[1]],[1]]),
    t("짧은 낱말 먼저, 같으면 사전순으로 돌려준다.", 'string[] solution(string[] w)', 'return w.OrderBy(s => s.Length).ThenBy(s => s, StringComparer.Ordinal).ToArray();', [[['cc', 'b', 'a']], ['a', 'b', 'cc']]),
    t("값별 개수를 값이 작은 순서로 돌려준다. [2, 1, 2, 2] 면 [1, 3].", 'int[] solution(int[] a)', 'return a.GroupBy(x => x).OrderBy(g => g.Key).Select(g => g.Count()).ToArray();', [[[2, 1, 2, 2]], [1, 3]], [[[7]], [1]])
  ]);

unit('LINQ·수', 'math', "계산 도구 (Math)",
  "Math 에는 절댓값, 큰 값, 작은 값 같은 계산이 미리 만들어져 있다.",
  `
Math.Abs(x)  Math.Max(a, b)  Math.Min(a, b)
Math.Pow(2, 10)
Math.Sqrt(n)
Math.Ceiling(a / (double)b)   Math.Floor(x)
(a + b - 1) / b
int.MaxValue  int.MinValue  long.MaxValue
`,
  `
Console.WriteLine(Math.Abs(-3));
Console.WriteLine(Math.Max(2, 9));
Console.WriteLine(Math.Min(2, 9));
Console.WriteLine((7 + 3 - 1) / 3);
`,
  "3\n9\n2\n3",
  "Math.Ceiling(7 / 3) 으로 올림하려 한다. 7 / 3 이 먼저 2 가 되어 버려 2 가 나온다.",
  [
    t("두 수의 차이를 양수로 돌려준다. 3, 10 이면 7.", "int solution(int a, int b)", `return Math.Abs(a - b);`, [[3,10],7], [[10,3],7]),
    t("a 개를 b개씩 담을 때 필요한 묶음 수를 돌려준다. 7, 3 이면 3.", 'int solution(int a, int b)', 'return (a + b - 1) / b;', [[7, 3], 3], [[6, 3], 2]),
    t("n 이 어떤 정수의 제곱이면 true 를 돌려준다.", 'bool solution(int n)', `
int r = (int)Math.Sqrt(n);
return r * r == n;`, [[16], true], [[15], false])
  ]);

unit('LINQ·수', 'long', "큰 수 (long)",
  "int 는 약 21억까지라서, 더 커질 수 있는 합이나 곱에는 long 을 쓴다.",
  `
long sum = 0;  foreach (var x in a) sum += x;
long p = (long)a * b;
a.Sum(x => (long)x)
const int MOD = 1_000_000_007;
ans = (ans + x) % MOD;
`,
  `
int big = 100000;
long ok = (long)big * big;
Console.WriteLine(ok);
Console.WriteLine(big * big);
`,
  "10000000000\n1410065408",
  "long r = a * b; 라고 쓴다. int 끼리 먼저 곱해 넘친 뒤에 long 에 담긴다. (long)a * b 가 맞다.",
  [
    t("a 에 1000 을 곱해 long 으로 돌려준다.", "long solution(int a)", `return (long)a * 1000;`, [[3000000],3000000000], [[1],1000]),
    t("두 int 의 곱을 long 으로 돌려준다.", 'long solution(int a, int b)', 'return (long)a * b;', [[100000, 100000], 10000000000], [[3, 4], 12]),
    t("int 배열의 합을 long 으로 돌려준다.", 'long solution(int[] a)', 'return a.Sum(x => (long)x);', [[[2000000000, 2000000000]], 4000000000], [[[1, 2]], 3])
  ]);

unit('LINQ·수', 'base', "2진수 바꾸기 (진법)",
  "Convert 는 수를 2진수 글자로 바꾸거나 2진수 글자를 다시 수로 바꾼다.",
  `
Convert.ToString(n, 2)
Convert.ToInt32("101", 2)
s.PadLeft(8, '0')
while (n > 0) { sb.Append(n % k); n /= k; }
`,
  `
string two = Convert.ToString(5, 2);
Console.WriteLine(two);
Console.WriteLine(Convert.ToInt32("110", 2));
Console.WriteLine(two.PadLeft(8, '0'));
`,
  "101\n6\n00000101",
  "Convert.ToString(n, 3) 처럼 3진법도 될 거라고 생각한다. 2, 8, 10, 16 만 된다.",
  [
    t("n 을 2진수 문자열로 돌려준다. 5 면 \"101\".", "string solution(int n)", `return Convert.ToString(n, 2);`, [[5],"101"], [[8],"1000"]),
    t("n 을 2진수로 바꿨을 때 1 의 개수를 돌려준다.", 'int solution(int n)', `return Convert.ToString(n, 2).Count(c => c == '1');`, [[10], 2], [[7], 3]),
    t("양수 n 을 k 진법 문자열로 돌려준다(k 는 2~9).", 'string solution(int n, int k)', `
var r = new List<int>();
while (n > 0)
{
    r.Add(n % k);
    n /= k;
}
r.Reverse();
return string.Join("", r);`, [[45, 3], '1200'], [[5, 2], '101'])
  ]);

unit('LINQ·수', 'number', "나누어떨어지나 (약수·소수)",
  "나머지(%)가 0 이면 나누어떨어지는 것이고, 그런 수를 약수라고 한다.",
  `
bool IsPrime(int n) { if (n < 2) return false;
  for (int i = 2; (long)i * i <= n; i++) if (n % i == 0) return false; return true; }
int Gcd(int a, int b) => b == 0 ? a : Gcd(b, a % b);
long lcm = (long)a / Gcd(a, b) * b;
var no = new bool[n + 1];
for (int i = 2; (long)i * i <= n; i++) if (!no[i]) for (int j = i * i; j <= n; j += i) no[j] = true;
`,
  `
int n = 12;
int count = 0;
for (int i = 1; i <= n; i++)
    if (n % i == 0)
        count++;
Console.WriteLine(count);
`,
  "6",
  "% 를 「백분율」로 읽는다. 여기서는 「나눈 나머지」다.",
  [
    t("n 이 k 로 나누어떨어지면 true 를 돌려준다.", "bool solution(int n, int k)", `return n % k == 0;`, [[12,3],true], [[12,5],false]),
    t("n 의 약수 개수를 돌려준다. 12 면 6.", 'int solution(int n)', `
int count = 0;
for (int i = 1; i * i <= n; i++)
    if (n % i == 0) count += i * i == n ? 1 : 2;
return count;`, [[12], 6], [[16], 5]),
    t("두 수의 최대공약수를 돌려준다. 12, 18 이면 6.", 'int solution(int a, int b)', `
while (b != 0)
    (a, b) = (b, a % b);
return a;`, [[12, 18], 6], [[7, 3], 1])
  ]);

// ── 5. 알고리즘 뼈대 ──
unit('알고리즘', 'tuple', "두 값 묶기와 작은 함수",
  "괄호로 두 값을 한 번에 묶고, solution 안에 작은 함수를 따로 만들 수 있다.",
  `
var p = (y: 1, x: 2);   p.y
var (a, b) = (1, 2);    (a, b) = (b, a);
var list = new List<(string name, int score)>();
int Twice(int v) => v * 2;
void Visit(int i) { … }
`,
  `
var p = (y: 1, x: 2);
Console.WriteLine(p.x);
var (a, b) = p;
int Twice(int v) => v * 2;
Console.WriteLine(Twice(a + b));
`,
  "2\n6",
  "튜플 (1, 2) 를 그대로 답으로 돌려주려 한다. 문제는 보통 배열 new[] { 1, 2 } 를 원한다.",
  [
    t("안에 Twice 함수를 만들어 n 의 두 배를 돌려준다.", "int solution(int n)", `int Twice(int v) => v * 2;
return Twice(n);`, [[4],8], [[0],0]),
    t("[가장 작은 값, 가장 큰 값] 을 돌려준다.", 'int[] solution(int[] a)', `
var (lo, hi) = (a[0], a[0]);
foreach (var x in a) (lo, hi) = (Math.Min(lo, x), Math.Max(hi, x));
return new[] { lo, hi };`, [[[3, 1, 9]], [1, 9]], [[[4]], [4, 4]]),
    t("안에 Square 함수를 만들어 제곱의 합을 돌려준다.", 'int solution(int[] a)', `
int Square(int v) => v * v;
int sum = 0;
foreach (var x in a) sum += Square(x);
return sum;`, [[[1, 2, 3]], 14])
  ]);

unit('알고리즘', 'recursion', "자기를 다시 부르기 (재귀)",
  "함수가 더 작은 문제를 풀려고 자기 자신을 다시 부르는 것이 재귀다.",
  `
int F(int n) {
    if (n <= 1) return 1;
    return n * F(n - 1);
}
`,
  `
int Sum(int n)
{
    if (n == 0) return 0;
    return n + Sum(n - 1);
}
Console.WriteLine(Sum(3));
`,
  "6",
  "끝내는 조건을 빼먹는다. 함수를 너무 많이 불러 프로그램이 죽는다(Stack overflow 오류).",
  [
    t("재귀로 1 부터 n 까지의 합을 돌려준다.", "int solution(int n)", `if (n == 0) return 0;
return n + solution(n - 1);`, [[3],6], [[10],55]),
    t("n번째 피보나치 수를 돌려준다(1, 1, 2, 3, 5, …).", 'int solution(int n)', `
var memo = new int[n + 1];
int Fib(int k)
{
    if (k <= 2) return 1;
    if (memo[k] != 0) return memo[k];
    return memo[k] = Fib(k - 1) + Fib(k - 2);
}
return Fib(n);`, [[10], 55], [[30], 832040]),
    t("각 자리 합을 한 자리가 될 때까지 반복한 값을 돌려준다.", 'int solution(int n)', `
if (n < 10) return n;
int sum = 0;
while (n > 0) { sum += n % 10; n /= 10; }
return solution(sum);`, [[9875], 2], [[5], 5])
  ]);

unit('알고리즘', 'backtrack', "골라 보고 되돌리기 (백트래킹)",
  "하나를 고르고 다음으로 간 뒤, 돌아오면 고른 것을 빼고 다른 것을 고른다.",
  `
void Perm(int depth) {
    if (depth == n) { return; }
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
var pick = new List<int>();
void Go(int start)
{
    if (pick.Count == 2)
    {
        Console.WriteLine(string.Join(",", pick));
        return;
    }
    for (int i = start; i <= 3; i++)
    {
        pick.Add(i);
        Go(i + 1);
        pick.RemoveAt(pick.Count - 1);
    }
}
Go(1);
`,
  "1,2\n1,3\n2,3",
  "되돌리는 RemoveAt 줄을 빼먹는다. 고른 것이 계속 쌓인다.",
  [
    t("List 에 하나 넣고 세고 빼기를 반복해 1~n 중 하나 고르는 방법 수를 돌려준다.", "int solution(int n)", `var pick = new List<int>();
int count = 0;
for (int i = 1; i <= n; i++)
{
    pick.Add(i);
    count++;
    pick.RemoveAt(pick.Count - 1);
}
return count;`, [[3],3], [[5],5]),
    t("두 수를 골라 합이 target 인 방법의 수를 돌려준다.", 'int solution(int[] a, int target)', `
int count = 0;
var pick = new List<int>();
void Go(int start)
{
    if (pick.Count == 2) { if (pick.Sum() == target) count++; return; }
    for (int i = start; i < a.Length; i++)
    {
        pick.Add(a[i]);
        Go(i + 1);
        pick.RemoveAt(pick.Count - 1);
    }
}
Go(0);
return count;`, [[[1, 2, 3, 4], 5], 2], [[[1, 1, 1], 2], 3]),
    t("서로 다른 글자 s 를 줄 세우는 방법의 수를 돌려준다. \"abc\" 면 6.", 'int solution(string s)', `
var used = new bool[s.Length];
int count = 0;
void Go(int depth)
{
    if (depth == s.Length) { count++; return; }
    for (int i = 0; i < s.Length; i++)
    {
        if (used[i]) continue;
        used[i] = true;
        Go(depth + 1);
        used[i] = false;
    }
}
Go(0);
return count;`, [['abc'], 6], [['ab'], 2])
  ]);

unit('알고리즘', 'dfs', "한 길 끝까지 가기 (DFS)",
  "한 곳에 가면 표시하고, 아직 안 간 이웃으로 끝까지 들어갔다가 돌아온다.",
  `
var visited = new bool[n];
void Dfs(int v) {
    visited[v] = true;
    for (int u = 0; u < n; u++)
        if (computers[v][u] == 1 && !visited[u]) Dfs(u);
}
int groups = 0;
for (int i = 0; i < n; i++) if (!visited[i]) { Dfs(i); groups++; }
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
  "0 1 3 2",
  "가 봤다는 표시를 안 한다. 두 곳 사이를 영원히 왔다 갔다 한다.",
  [
    t("0번에서 갈 수 있는 곳의 수(0번 포함)를 돌려준다. next[v] 는 v 와 이어진 번호들이다.", "int solution(int[][] next)", `var visited = new bool[next.Length];
int count = 0;
void Dfs(int v)
{
    visited[v] = true;
    count++;
    foreach (var u in next[v])
        if (!visited[u]) Dfs(u);
}
Dfs(0);
return count;`, [[[[1,2],[3],[],[]]],4], [[[[],[]]],1]),
    t("g[i][j] 가 1 이면 이어진 것이다. 이어진 덩어리 수를 돌려준다.", 'int solution(int n, int[][] g)', `
var visited = new bool[n];
void Dfs(int v)
{
    visited[v] = true;
    for (int u = 0; u < n; u++)
        if (g[v][u] == 1 && !visited[u]) Dfs(u);
}
int count = 0;
for (int i = 0; i < n; i++)
    if (!visited[i]) { Dfs(i); count++; }
return count;`, [[3, [[1, 1, 0], [1, 1, 0], [0, 0, 1]]], 2], [[2, [[1, 0], [0, 1]]], 2]),
    t("edges 의 [a, b] 는 서로 이어졌다. 0번과 이어진 점의 수(0번 포함)를 돌려준다.", 'int solution(int n, int[][] edges)', `
var g = Enumerable.Range(0, n).Select(_ => new List<int>()).ToArray();
foreach (var e in edges) { g[e[0]].Add(e[1]); g[e[1]].Add(e[0]); }
var seen = new HashSet<int>();
void Dfs(int v)
{
    if (!seen.Add(v)) return;
    foreach (var u in g[v]) Dfs(u);
}
Dfs(0);
return seen.Count;`, [[4, [[1, 0], [1, 2]]], 3], [[1, []], 1])
  ]);

unit('알고리즘', 'bfs', "가까운 곳부터 퍼지기 (BFS)",
  "Queue 에 넣은 순서대로 꺼내면 시작점에서 가까운 칸부터 방문한다.",
  `
var dist = new int[h, w];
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
q.Enqueue(0);
dist[0] = 1;
while (q.Count > 0)
{
    int v = q.Dequeue();
    int u = v + 1;
    if (u < 5 && dist[u] == 0)
    {
        dist[u] = dist[v] + 1;
        q.Enqueue(u);
    }
}
Console.WriteLine(string.Join(",", dist));
`,
  "1,2,3,4,5",
  "가 봤다는 표시를 꺼낼 때 한다. 줄에 넣을 때 해야 같은 칸이 두 번 안 들어간다.",
  [
    t("0번 칸에서 마지막 칸까지의 칸 수를 Queue 로 구한다. n 이 5 면 5.", "int solution(int n)", `var dist = new int[n];
var q = new Queue<int>();
q.Enqueue(0);
dist[0] = 1;
while (q.Count > 0)
{
    int v = q.Dequeue();
    int u = v + 1;
    if (u < n && dist[u] == 0)
    {
        dist[u] = dist[v] + 1;
        q.Enqueue(u);
    }
}
return dist[n - 1];`, [[5],5], [[1],1]),
    t("1 은 길, 0 은 벽이다. 왼쪽 위에서 오른쪽 아래까지의 칸 수를 돌려준다. 못 가면 -1.", 'int solution(int[][] maps)', `
int h = maps.Length, w = maps[0].Length;
var dist = new int[h, w];
var q = new Queue<(int y, int x)>();
q.Enqueue((0, 0));
dist[0, 0] = 1;
int[] dy = { -1, 1, 0, 0 }, dx = { 0, 0, -1, 1 };
while (q.Count > 0)
{
    var (y, x) = q.Dequeue();
    for (int d = 0; d < 4; d++)
    {
        int ny = y + dy[d], nx = x + dx[d];
        if (ny < 0 || ny >= h || nx < 0 || nx >= w) continue;
        if (maps[ny][nx] == 0 || dist[ny, nx] != 0) continue;
        dist[ny, nx] = dist[y, x] + 1;
        q.Enqueue((ny, nx));
    }
}
return dist[h - 1, w - 1] == 0 ? -1 : dist[h - 1, w - 1];`, [[[[1, 1], [0, 1]]], 3], [[[[1, 0], [0, 1]]], -1]),
    t("x 에서 +1 또는 ×2 로 y 를 만드는 최소 횟수를 돌려준다.", 'int solution(int x, int y)', `
var dist = new int[y + 1];
Array.Fill(dist, -1);
var q = new Queue<int>();
q.Enqueue(x);
dist[x] = 0;
while (q.Count > 0)
{
    int v = q.Dequeue();
    foreach (var u in new[] { v + 1, v * 2 })
        if (u <= y && dist[u] == -1)
        {
            dist[u] = dist[v] + 1;
            q.Enqueue(u);
        }
}
return dist[y];`, [[1, 10], 4], [[5, 5], 0])
  ]);

unit('알고리즘', 'binary', "반씩 버려 찾기 (이분 탐색)",
  "순서대로 놓인 배열에서 가운데를 보고 필요 없는 절반을 버린다.",
  `
int i = Array.BinarySearch(a, x);
long lo = 최소, hi = 최대;
while (lo < hi) {
    long mid = lo + (hi - lo) / 2;
    if (Ok(mid)) hi = mid; else lo = mid + 1;
}
return lo;
`,
  `
int[] a = { 1, 3, 5, 7, 9 };
int lo = 0, hi = a.Length - 1;
while (lo <= hi)
{
    int mid = (lo + hi) / 2;
    if (a[mid] == 7) { Console.WriteLine(mid); break; }
    if (a[mid] < 7) lo = mid + 1;
    else hi = mid - 1;
}
`,
  "3",
  "순서대로가 아닌 배열에 쓴다. 반을 버려도 되는 까닭이 「순서대로 있어서」다.",
  [
    t("작은 순서의 a 에서 x 의 번호를 돌려준다. 없으면 -1.", "int solution(int[] a, int x)", `int lo = 0, hi = a.Length - 1;
while (lo <= hi)
{
    int mid = (lo + hi) / 2;
    if (a[mid] == x) return mid;
    if (a[mid] < x) lo = mid + 1;
    else hi = mid - 1;
}
return -1;`, [[[1,3,5,7,9],7],3], [[[1,3],2],-1]),
    t("target 이상인 첫 번호를 돌려준다. 없으면 a.Length.", 'int solution(int[] a, int target)', `
int lo = 0, hi = a.Length;
while (lo < hi)
{
    int mid = lo + (hi - lo) / 2;
    if (a[mid] >= target) hi = mid;
    else lo = mid + 1;
}
return lo;`, [[[1, 3, 5], 3], 1], [[[1, 3, 5], 9], 3]),
    t("막대들을 같은 길이 n개 이상으로 자를 때 가장 긴 길이를 돌려준다.", 'int solution(int[] a, int n)', `
long lo = 1, hi = a.Max();
while (lo < hi)
{
    long mid = lo + (hi - lo + 1) / 2;
    if (a.Sum(x => x / mid) >= n) lo = mid;
    else hi = mid - 1;
}
return (int)lo;`, [[[8, 7, 5], 4], 4], [[[10], 3], 3])
  ]);

unit('알고리즘', 'twopointer', "미리 더해 두기 (누적 합)",
  "앞에서부터의 합을 미리 적어 두면 구간 합을 빼기 한 번으로 구한다.",
  `
var pre = new long[n + 1];
for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
pre[r + 1] - pre[l]
int l = 0, sum = 0;
for (int r = 0; r < n; r++) {
    sum += a[r];
    while (sum > k) sum -= a[l++];
}
`,
  `
int[] a = { 1, 2, 3, 4 };
var pre = new int[a.Length + 1];
for (int i = 0; i < a.Length; i++)
    pre[i + 1] = pre[i] + a[i];
Console.WriteLine(string.Join(",", pre));
Console.WriteLine(pre[4] - pre[1]);
`,
  "0,1,3,6,10\n9",
  "pre 를 a 와 같은 크기로 만든다. 「0개의 합」 칸이 있어야 해서 한 칸 더 필요하다.",
  [
    t("누적 합 배열을 만들어 전체 합을 돌려준다.", "int solution(int[] a)", `var pre = new int[a.Length + 1];
for (int i = 0; i < a.Length; i++)
    pre[i + 1] = pre[i] + a[i];
return pre[a.Length];`, [[[1,2,3,4]],10], [[[5]],5]),
    t("q 의 [l, r] 마다 l번부터 r번까지의 합을 돌려준다.", 'int[] solution(int[] a, int[][] q)', `
var pre = new int[a.Length + 1];
for (int i = 0; i < a.Length; i++) pre[i + 1] = pre[i] + a[i];
var res = new int[q.Length];
for (int i = 0; i < q.Length; i++) res[i] = pre[q[i][1] + 1] - pre[q[i][0]];
return res;`, [[[1, 2, 3, 4], [[0, 1], [1, 3]]], [3, 9]]),
    t("양수 배열에서 합이 k 이하인 가장 긴 이어진 구간의 길이를 돌려준다.", 'int solution(int[] a, int k)', `
int l = 0, sum = 0, best = 0;
for (int r = 0; r < a.Length; r++)
{
    sum += a[r];
    while (sum > k) sum -= a[l++];
    best = Math.Max(best, r - l + 1);
}
return best;`, [[[2, 1, 3, 1, 1], 5], 3], [[[9], 1], 0])
  ]);

unit('알고리즘', 'dp', "적어 두고 다시 쓰기 (DP)",
  "작은 문제의 답을 배열에 적어 두고 그것으로 큰 답을 만든다.",
  `
var dp = new long[n + 1];
dp[0] = 1;
for (int i = 1; i <= n; i++) {
    dp[i] = dp[i - 1];
    if (i >= 2) dp[i] = (dp[i] + dp[i - 2]) % 1_000_000_007;
}
`,
  `
var dp = new int[6];
dp[0] = 1;
dp[1] = 1;
for (int i = 2; i <= 5; i++)
    dp[i] = dp[i - 1] + dp[i - 2];
Console.WriteLine(dp[5]);
`,
  "8",
  "n 이 작을 때(0, 1) 칸이 모자라 오류가 난다. 배열을 넉넉히 만든다.",
  [
    t("dp[i] = dp[i - 1] + 2 표를 만들어 dp[n] 을 돌려준다(dp[0] = 0).", "int solution(int n)", `var dp = new int[n + 1];
dp[0] = 0;
for (int i = 1; i <= n; i++)
    dp[i] = dp[i - 1] + 2;
return dp[n];`, [[3],6], [[0],0]),
    t("1칸 또는 2칸씩 n칸을 오르는 방법 수를 돌려준다.", 'int solution(int n)', `
var dp = new int[n + 2];
dp[0] = 1;
dp[1] = 1;
for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
return dp[n];`, [[4], 5], [[1], 1]),
    t("이웃한 칸을 함께 못 고를 때 가장 큰 합을 돌려준다.", 'int solution(int[] a)', `
int prev2 = 0, prev1 = 0;
foreach (var x in a)
    (prev2, prev1) = (prev1, Math.Max(prev1, prev2 + x));
return prev1;`, [[[2, 7, 9, 3, 1]], 12], [[[5]], 5])
  ]);

// ── 직접 다 치는 시험 ── using, 입력 읽기, 출력 (배열에서는 types 바로 뒤로 옮긴다)
// 'fn' 은 solution 을 부르는 시험, 'io' 는 [입력 글, 나와야 할 출력]
const full = (q, body, ...cases) => ({ q, kind: 'io', ret: '', params: [], body: body.trim() + '\n', cases });
const fn = (q, signature, body, ...cases) => {
  const [, ret, list] = /^(\S+) solution\((.*)\)$/.exec(signature);
  return { q, kind: 'fn', ret, params: list.split(', ').map(p => p.split(' ')), body: body.trim() + '\n', cases };
};

unit('기본', 'using', 'using 적기 (도구 상자 가져오기)',
  "List, Sum 같은 도구를 쓰려면 그 도구가 든 곳을 파일 맨 위에 using 줄로 적는다.",
  `
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
`,
  `
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

public static class Example {
    public static void Run() {
        var list = new List<int> { 1, 2 };
        var sb = new StringBuilder("합 ");
        sb.Append(list.Sum());
        Console.WriteLine(sb.ToString());
    }
}
`,
  '합 3',
  '「... could not be found」 오류가 나면 이름을 잘못 쳤거나 using 을 빼먹은 것이다.',
  [
    fn("using 부터 직접 친다. List 에 a 를 담고 담긴 개수를 돌려준다.", 'int solution(int a)', `
using System.Collections.Generic;

public class Solution {
    public int solution(int a) {
        var list = new List<int> { a };
        return list.Count;
    }
}`, [[5], 1]),
    fn("using 부터 직접 친다. StringBuilder 로 s 뒤에 ! 를 붙여 돌려준다.", 'string solution(string s)', `
using System.Text;

public class Solution {
    public string solution(string s) {
        return new StringBuilder(s).Append('!').ToString();
    }
}`, [['hi'], 'hi!']),
    fn("using 두 줄부터 직접 친다. a 의 길이를 화면에 출력하고 합을 돌려준다.", 'int solution(int[] a)', `
using System;
using System.Linq;

public class Solution {
    public int solution(int[] a) {
        Console.WriteLine(a.Length);
        return a.Sum();
    }
}`, [[[1, 2, 3]], 6])
  ]);

unit('기본', 'stdin', '입력 직접 읽기 (Main, ReadLine)',
  "solution 함수가 없는 시험에서는 Main 에서 Console.ReadLine() 으로 입력을 한 줄씩 읽는다.",
  `
int n = int.Parse(Console.ReadLine());
string[] p = Console.ReadLine().Split();
int[] a = new int[n];
for (int i = 0; i < n; i++) a[i] = int.Parse(p[i]);
`,
  `
using System;

public class Program {
    public static void Main() {
        int n = int.Parse(Console.ReadLine());
        string[] p = Console.ReadLine().Split();
        int sum = 0;
        for (int i = 0; i < n; i++)
            sum += int.Parse(p[i]);
        Console.WriteLine(sum);
    }
}
`,
  '6',
  '읽은 것은 모두 글자다. 계산하려면 int.Parse 를 거쳐야 한다.',
  [
    full("수 하나를 읽어 두 배를 출력한다.", `
using System;

public class Program {
    public static void Main() {
        int n = int.Parse(Console.ReadLine());
        Console.WriteLine(n * 2);
    }
}`, ['4', '8'], ['0', '0']),
    full("한 줄에 빈칸으로 나뉜 두 수를 읽어 합을 출력한다.", `
using System;

public class Program {
    public static void Main() {
        string[] p = Console.ReadLine().Split();
        int a = int.Parse(p[0]);
        int b = int.Parse(p[1]);
        Console.WriteLine(a + b);
    }
}`, ['3 4', '7'], ['10 20', '30']),
    full("첫 줄에 N, 다음 N줄에 수가 하나씩 온다. 가장 큰 수를 출력한다.", `
using System;

public class Program {
    public static void Main() {
        int n = int.Parse(Console.ReadLine());
        int best = int.MinValue;
        for (int i = 0; i < n; i++)
            best = Math.Max(best, int.Parse(Console.ReadLine()));
        Console.WriteLine(best);
    }
}`, ['3\n5\n9\n2', '9'], ['1\n-4', '-4'])
  ]);
UNITS[UNITS.length - 1].stdin = '3\n1 2 3';

unit('기본', 'stdout', '출력하기 (모아서 한 번에)',
  "입출력 시험은 return 대신 출력하며, 줄이 많으면 StringBuilder 에 모았다가 한 번에 출력한다.",
  `
Console.WriteLine(x);
Console.Write(x);
Console.WriteLine(string.Join(" ", a));
var sb = new StringBuilder();
sb.AppendLine("a");
Console.Write(sb);
`,
  `
using System;
using System.Text;

public static class Example {
    public static void Run() {
        var sb = new StringBuilder();
        for (int i = 1; i <= 3; i++)
            sb.AppendLine(i.ToString());
        Console.Write(sb);
        Console.WriteLine(string.Join(" ", new[] { 4, 5 }));
    }
}
`,
  '1\n2\n3\n4 5',
  '함수에 return 해야 하는 시험에서 출력만 하면 틀린다. 반대로 입출력 시험에서 return 만 하면 아무것도 안 나온다.',
  [
    full("N 을 읽어 1 부터 N 까지 한 줄에 하나씩 출력한다.", `
using System;
using System.Text;

public class Program {
    public static void Main() {
        int n = int.Parse(Console.ReadLine());
        var sb = new StringBuilder();
        for (int i = 1; i <= n; i++) sb.AppendLine(i.ToString());
        Console.Write(sb);
    }
}`, ['3', '1\n2\n3'], ['1', '1']),
    full("한 줄의 수들을 거꾸로 해서 빈칸으로 이어 출력한다.", `
using System;

public class Program {
    public static void Main() {
        string[] p = Console.ReadLine().Split();
        Array.Reverse(p);
        Console.WriteLine(string.Join(" ", p));
    }
}`, ['1 2 3', '3 2 1'], ['7', '7']),
    full("수 하나를 읽어 짝수면 YES, 아니면 NO 를 출력한다.", `
using System;

public class Program {
    public static void Main() {
        int n = int.Parse(Console.ReadLine());
        Console.WriteLine(n % 2 == 0 ? "YES" : "NO");
    }
}`, ['4', 'YES'], ['7', 'NO'])
  ]);

// 배열 순서가 배우는 순서다: 변수 → using → 조건·반복 → 배열 → 입력 → 출력
const moved = UNITS.splice(-3);
UNITS.splice(1, 0, moved[0]);
UNITS.splice(4, 0, moved[1], moved[2]);

// 예제를 돌리는 동안 값이 바뀌는 과정. 첫 줄은 칸 이름
const TRACE = {
  types: [["실행한 줄","a","화면에 나온 것"],["int a = 7;","7",""],["Console.WriteLine(a / 2);","7","3"],["Console.WriteLine(a % 2);","7","1"],["Console.WriteLine(a / 2.0);","7","3.5"]],
  flow: [["반복","i","sum"],["시작 전","","0"],["1번째","1","1"],["2번째","2","3"],["3번째","3","6"],["4번째","4","10"],["5번째","5","15"]],
  array: [["실행한 줄","a[0]","a[1]","a[2]","화면에 나온 것"],["int[] a = { 3, 1, 2 };","3","1","2",""],["Console.WriteLine(a[0]);","3","1","2","3"],["Console.WriteLine(a.Length);","3","1","2","3"],["a[1] = 50;","3","50","2",""],["Console.WriteLine(string.Join(\",\", a));","3","50","2","3,50,2"]],
  grid: [["줄 번호","0번 칸","1번 칸","2번 칸"],["0번 줄","1","2","3"],["1번 줄","4","5","6"]],
  string: [["번호","0","1","2","3","4"],["s 의 글자","h","e","l","l","o"],["s.Substring(1, 3)","","e","l","l",""]],
  char: [["식","계산","결과"],["c - 'a'","'c' 는 'a' 에서 두 칸 뒤","2"],["(char)(c + 1)","'c' 의 다음 글자","d"],["'7' - '0'","'7' 은 '0' 에서 일곱 칸 뒤","7"]],
  builder: [["실행한 줄","sb 안의 글자"],["var sb = new StringBuilder();","(비어 있음)"],["sb.Append(\"ab\");","ab"],["sb.Append('c');","abc"],["sb.Append(1);","abc1"]],
  split: [["실행한 줄","p[0]","p[1]","p[2]","화면에 나온 것"],["string[] p = s.Split(' ');","a","b","c",""],["Console.WriteLine(p.Length);","a","b","c","3"],["Console.WriteLine(p[1]);","a","b","c","b"],["Console.WriteLine(string.Join(\"-\", p));","a","b","c","a-b-c"]],
  parse: [["실행한 줄","n","화면에 나온 것"],["int n = int.Parse(\"12\");","12",""],["Console.WriteLine(n + 3);","12","15"],["Console.WriteLine(\"12\" + 3);","12","123"],["Console.WriteLine(n.ToString(\"D3\"));","12","012"]],
  sort: [["실행한 줄","a"],["int[] a = { 3, 1, 2 };","3, 1, 2"],["Array.Sort(a);","1, 2, 3"],["Array.Reverse(a);","3, 2, 1"]],
  list: [["실행한 줄","list 안","list.Count"],["var list = new List<int>();","(비어 있음)","0"],["list.Add(5);","5","1"],["list.Add(7);","5, 7","2"]],
  dict: [["실행한 줄","d[\"apple\"]","d[\"banana\"]","d.Count"],["var d = new Dictionary<string, int>();","없음","없음","0"],["d[\"apple\"] = 3;","3","없음","1"],["d[\"banana\"] = 5;","3","5","2"]],
  hashset: [["실행한 줄","set 안","set.Count"],["var set = new HashSet<int>();","(비어 있음)","0"],["set.Add(1);","1","1"],["set.Add(1);","1","1"],["set.Add(2);","1, 2","2"]],
  stack: [["실행한 줄","st 안 (오른쪽이 위)","화면에 나온 것"],["st.Push(1);","1",""],["st.Push(2);","1, 2",""],["Console.WriteLine(st.Peek());","1, 2","2"],["Console.WriteLine(st.Pop());","1","2"],["Console.WriteLine(st.Count);","1","1"]],
  queue: [["실행한 줄","q 안 (왼쪽이 앞)","화면에 나온 것"],["q.Enqueue(\"kim\");","kim",""],["q.Enqueue(\"lee\");","kim, lee",""],["Console.WriteLine(q.Dequeue());","lee","kim"],["Console.WriteLine(q.Peek());","lee","lee"],["Console.WriteLine(q.Count);","lee","1"]],
  pqueue: [["실행한 줄","안에 있는 것(번호)","화면에 나온 것"],["pq.Enqueue(\"감기\", 3);","감기(3)",""],["pq.Enqueue(\"골절\", 1);","감기(3), 골절(1)",""],["pq.Enqueue(\"화상\", 2);","감기(3), 골절(1), 화상(2)",""],["Console.WriteLine(pq.Dequeue());","감기(3), 화상(2)","골절"],["Console.WriteLine(pq.Dequeue());","감기(3)","화상"]],
  linq: [["식","결과"],["a","1, 2, 3, 4"],["a.Sum()","10"],["a.Max()","4"],["a.Where(x => x % 2 == 0)","2, 4"],["a.Select(x => x * 10)","10, 20, 30, 40"]],
  order: [["식","결과"],["w","ccc, a, bb"],["w.OrderBy(s => s.Length)","a, bb, ccc"],["n.GroupBy(x => x) 의 첫 묶음","Key 2, Count 2"],["n.GroupBy(x => x) 의 둘째 묶음","Key 1, Count 1"]],
  math: [["식","결과"],["Math.Abs(-3)","3"],["Math.Max(2, 9)","9"],["Math.Min(2, 9)","2"],["(7 + 3 - 1) / 3","3"]],
  long: [["식","계산하는 종류","결과"],["(long)big * big","long","10000000000"],["big * big","int (넘친다)","1410065408"]],
  base: [["식","결과"],["Convert.ToString(5, 2)","\"101\""],["Convert.ToInt32(\"110\", 2)","6"],["\"101\".PadLeft(8, '0')","\"00000101\""]],
  number: [["i","12 % i","count"],["1","0","1"],["2","0","2"],["3","0","3"],["4","0","4"],["5","2","4"],["6","0","5"],["7~11","0 아님","5"],["12","0","6"]],
  tuple: [["실행한 줄","p.y, p.x","a, b","화면에 나온 것"],["var p = (y: 1, x: 2);","1, 2","",""],["Console.WriteLine(p.x);","1, 2","","2"],["var (a, b) = p;","1, 2","1, 2",""],["Console.WriteLine(Twice(a + b));","1, 2","1, 2","6"]],
  recursion: [["부른 함수","하는 계산","돌려주는 값"],["Sum(3)","3 + Sum(2)","6"],["Sum(2)","2 + Sum(1)","3"],["Sum(1)","1 + Sum(0)","1"],["Sum(0)","끝내는 조건","0"]],
  backtrack: [["한 일","pick"],["1 을 넣는다","1"],["2 를 넣는다 (출력)","1, 2"],["2 를 빼고 3 을 넣는다 (출력)","1, 3"],["3, 1 을 빼고 2 를 넣는다","2"],["3 을 넣는다 (출력)","2, 3"]],
  dfs: [["들어간 곳","visited 가 true 인 곳","화면에 나온 것"],["Dfs(0)","0","0"],["Dfs(1)","0, 1","0 1"],["Dfs(3)","0, 1, 3","0 1 3"],["Dfs(2)","0, 1, 2, 3","0 1 3 2"]],
  bfs: [["꺼낸 칸 v","새로 넣은 칸","dist"],["시작","0","1,0,0,0,0"],["0","1","1,2,0,0,0"],["1","2","1,2,3,0,0"],["2","3","1,2,3,4,0"],["3","4","1,2,3,4,5"],["4","없음","1,2,3,4,5"]],
  binary: [["반복","lo","hi","mid","a[mid]","한 일"],["1번째","0","4","2","5","7 보다 작다 → lo = 3"],["2번째","3","4","3","7","찾았다 → 3 출력"]],
  twopointer: [["i","a[i]","pre[i + 1]"],["0","1","1"],["1","2","3"],["2","3","6"],["3","4","10"]],
  dp: [["i","계산","dp[i]"],["0","처음 값","1"],["1","처음 값","1"],["2","1 + 1","2"],["3","2 + 1","3"],["4","3 + 2","5"],["5","5 + 3","8"]],
  using: [["쓰려는 것","맨 위에 적는 줄"],["Console, Math, Array","using System;"],["List, Dictionary, Stack, Queue","using System.Collections.Generic;"],["Sum, Max, Where, OrderBy","using System.Linq;"],["StringBuilder","using System.Text;"]],
  stdin: [["i","p[i]","sum"],["시작 전","","0"],["0","\"1\"","1"],["1","\"2\"","3"],["2","\"3\"","6"]],
  stdout: [["i","sb 안의 글자"],["1","1"],["2","1, 2 (줄마다)"],["3","1, 2, 3 (줄마다)"]]
};
for (const u of UNITS) u.trace = TRACE[u.id];

// 오늘 분량을 시작할 때 하나씩 돌아가며 친다. 단원 목록에는 넣지 않는다
const WARMUP = {
  id: 'warmup', stage: 1, group: '손풀기', title: '손풀기: 뼈대 직접 치기',
  when: '코드를 쓰기 전에 늘 먼저 치는 줄들을 빈 화면에서 쳐 본다.',
  example: '', output: '', stdin: '', mistake: '세미콜론과 중괄호 짝을 빠뜨린다.', sheet: '', trace: [],
  tasks: [
    { id: 'warmup-1', q: 'using System; 을 적고, class Program 안의 static void Main 에서 hi 를 출력한다.', kind: 'io', ret: '', params: [], cases: [['', 'hi']],
      sol: 'using System;\n\npublic class Program {\n    public static void Main() {\n        Console.WriteLine("hi");\n    }\n}\n' },
    { id: 'warmup-2', q: 'using System; 을 적고, class Solution 안에 solution 함수를 만든다. n 의 두 배를 돌려준다.', ret: 'int', params: [['int', 'n']], cases: [[[4], 8], [[0], 0]],
      sol: 'using System;\n\npublic class Solution {\n    public int solution(int n) {\n        return n * 2;\n    }\n}\n' },
    { id: 'warmup-3', q: '자주 쓰는 using 네 줄(System, System.Collections.Generic, System.Linq, System.Text)을 적고, Main 에서 한 줄을 읽어 그대로 출력한다.', kind: 'io', ret: '', params: [], cases: [['desk', 'desk'], ['1 2', '1 2']],
      sol: 'using System;\nusing System.Collections.Generic;\nusing System.Linq;\nusing System.Text;\n\npublic class Program {\n    public static void Main() {\n        Console.WriteLine(Console.ReadLine());\n    }\n}\n' }
  ]
};
for (const x of WARMUP.tasks) x.frame = frame(x.sol, x);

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

module.exports = { UNITS, RELATED, WARMUP };
