// solution 문제를 「입력을 직접 읽고 출력하는」 시험 꼴로 바꾼다. 문제와 테스트는 그대로 쓴다
'use strict';

// 값 하나를 입력 줄들로: 배열은 첫 줄에 개수, 글 배열은 한 줄에 하나, 2차원은 줄마다 빈칸으로
function lines(type, value) {
  if (type === 'string[]') return [String(value.length), ...value];
  if (type === 'int[][]') return [String(value.length), ...value.map(row => row.join(' '))];
  if (type.endsWith('[]')) return [String(value.length), value.join(' ')];
  return [String(value)];
}
const toStdin = (params, args) => args.flatMap((v, i) => lines(params[i][0], v)).join('\n');

// 답: 값 하나는 한 줄, 수 배열은 빈칸으로 이어 한 줄, 글 배열은 한 줄에 하나
function toStdout(type, value) {
  if (type === 'string[]') return value.join('\n');
  if (type.endsWith('[]')) return value.join(' ');
  return String(value);
}

function format(params, ret) {
  const input = params.map(([type, name]) =>
    type === 'string[]' ? `${name}: 첫 줄에 개수, 다음 줄부터 한 줄에 하나`
      : type === 'int[][]' ? `${name}: 첫 줄에 줄 수, 다음 줄부터 한 줄에 빈칸으로 나눈 수`
        : type.endsWith('[]') ? `${name}: 첫 줄에 개수, 다음 줄에 빈칸으로 나눈 값`
          : `${name}: 한 줄`);
  const output = ret === 'string[]' ? '한 줄에 하나씩' : ret.endsWith('[]') ? '한 줄에 빈칸으로 이어서'
    : ret === 'bool' ? 'true 또는 false 한 줄 (소문자)' : '한 줄';
  return { input, output };
}

// 빈 줄 끝의 공백과 마지막 줄바꿈은 따지지 않는다
const normal = text => String(text).replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').trim();

module.exports = { toStdin, toStdout, format, normal };
