/**
 * 노트 글자 다루기. 구글 서비스를 쓰지 않아 PC(Node)에서도 돈다.
 *
 * 한 건은 항목 줄 하나와 그 아래 들여쓴 줄들이다. 옵시디언에서 그대로 읽힌다.
 *
 *   - [ ] 설정 화면 글자 겹침 고치기 ^k3x9a2
 *       날짜:: 2026-11-25
 *       상태:: 진행 중
 *       손으로 쓴 메모 줄은 건드리지 않고 그대로 둔다
 *
 * 서버는 번호(^...)로 건을 찾아 바뀐 항목의 줄만 고친다. 나머지 줄은 읽은 그대로 돌려준다.
 */

// 종류별 파일과 항목 이름(화면이 쓰는 짧은 이름 → 노트에 적는 이름). 여기 없는 이름은 받지 않는다
const KINDS = {
  tasks: { file: '할 일.md', check: true,
    keys: { d: '날짜', s: '상태', p: '프로젝트', y: '유형', r: '우선순위', c: '분류', k: '핵심업무', star: '포트폴리오', detail: '세부', note: '비고', out: '성과', fin: '완료일',
      // ⭐ 경험의 근거 세 칸: 문제 → 판단·실행 → 결과·검증(성과 줄을 그대로 쓴다)
      prob: '문제', act: '판단·실행' } },
  memo: { file: '메모.md', check: false,
    keys: { k: '종류', pin: '고정', st: '상태', at: '작성' } },
  // title: 제목으로 쓰는 항목 이름(없으면 t). num: 숫자로 읽을 항목. keepFalse: 꺼짐(false)도 줄로 적어야 하는 항목
  habit: { file: '습관.md', check: false, title: 'n', num: ['o', 'g'], keepFalse: ['on'],
    keys: { i: '아이콘', o: '순서', on: '사용', g: '주간 목표', dates: '체크 날짜' } },
  // 근태: 야근(시간)과 휴가(일수) 기록. 연차: 해마다 총 일수 한 줄
  att: { file: '근태.md', check: false, num: ['h', 'days', 'taxi'],
    keys: { type: '유형', d: '날짜', h: '시간', days: '휴가 일수', reason: '사유', taxi: '택시비', paid: '택시비 받음' } },
  leave: { file: '연차.md', check: false, title: 'y', num: ['total', 'special'],
    keys: { total: '총 연차', special: '특별휴가' } },
  // 급여: 달마다 한 줄. 평소 읽기에는 넣지 않고 따로 요청할 때만 준다
  pay: { file: '급여.md', check: false, title: 'm', num: ['g', 'ded', 'net'],
    keys: { d: '지급일', g: '지급총액', ded: '공제총액', net: '실수령액', note: '비고' } },
  // 커리어: 지원처와 지원 서류. list: 번호 목록으로 드는 항목(쉼표로 이어 한 줄에 적는다)
  job: { file: '지원처.md', check: false, title: 'n', num: ['sal'],
    keys: { role: '직무', st: '단계', d: '마감', ap: '지원일', link: '링크', memo: '메모', chk: '진행 체크', post: '공고 내용',
      // 어디에 무엇으로 냈나: 지원 경로, 지원서를 다시 여는 주소, 낸 서류(쉼표로 이은 이름), 희망 연봉(만원)
      via: '지원 경로', apl: '지원서 주소', sent: '낸 서류', sal: '희망 연봉',
      // 공고 본문(글과 그림)을 「공고 보관」 폴더에 한 파일로 보관한 날. 공고 주소가 사라져도 낸 공고를 다시 본다
      arc: '공고 보관',
      // 제출에 넣을 ⭐ 경험과 경험마다 판단 근거 한 줄. 화면이 JSON 한 줄로 적는다
      ev: '제출 경험' } },
  doc: { file: '지원 서류.md', check: false, num: ['lim', 'o'], list: ['job'],
    keys: { job: '지원처', kind: '종류', st: '상태', lim: '글자 제한', o: '순서', body: '내용', memo: '메모', file: '파일' } },
  // 카테고리: 업무의 프로젝트 칸에서 고르는 이름 목록. fav가 true면 즐겨찾기라 단추로 바로 고른다
  cat: { file: '카테고리.md', check: false, title: 'n', num: ['o'], keys: { fav: '즐겨찾기', o: '순서' } },
};
const DONE = '완료', TODO = '시작 전';
const MAX_TEXT = 20000;

const ITEM_RE = /^- \[(.)\]( .*)?$/;
// 옵시디언 블록 번호 모양 전부를 번호로 본다(서버가 만드는 것은 6글자지만 손으로 쓴 ^a1도 받아들인다)
const ID_RE = / \^([A-Za-z0-9-]+)\s*$/;
const INDENT_RE = /^(\t| {4})\s*\S/;
const FIELD_RE = /^(?:\t| {4})([^:\s][^:]*):: ?(.*)$/;
// 줄을 끊는 글자들. \u2028, \u2029는 웹에서 복사할 때 딸려 오는 보이지 않는 줄 구분 문자다
const BREAK_RE = /[\r\n\u2028\u2029]+/g;
const NOT_FOUND = '항목을 찾을 수 없습니다';
const has_ = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

function kind_(kind) {
  if (!has_(KINDS, kind)) throw new Error('알 수 없는 종류입니다: ' + kind);
  return KINDS[kind];
}

/**
 * 글을 줄 배열로 쪼갠다. 줄바꿈 종류와 파일 맨 앞 표식 글자(BOM)를 기억해 쓸 때 그대로 쓴다.
 * 두 가지 줄바꿈이 섞인 파일도 줄 단위로 읽는다(쓸 때는 많이 쓰인 쪽 하나로 맞춘다).
 */
function splitLines_(text) {
  const bom = text.charAt(0) === '\uFEFF' ? '\uFEFF' : '';
  const body = bom ? text.slice(1) : text;
  const eol = body.indexOf('\r\n') >= 0 ? '\r\n' : '\n';
  return { lines: body.split(/\r?\n/), eol: eol, bom: bom };
}

function join_(s) { return s.bom + s.lines.join(s.eol); }

/** 줄 배열에서 건을 찾는다. start는 항목 줄, end는 딸린 줄이 끝난 다음 줄 번호다. */
function scan_(lines) {
  const found = [];
  for (let i = 0; i < lines.length; i++) {
    const m = ITEM_RE.exec(lines[i]);
    if (!m) continue;
    let rest = m[2] || '', id = '';
    const idM = ID_RE.exec(rest);
    if (idM) { id = idM[1]; rest = rest.slice(0, idM.index); }
    // 쓰다 만 빈 체크 줄은 건이 아니다. 건드리지 않고 지나간다
    if (!rest.trim()) continue;
    let end = i + 1;
    while (end < lines.length && INDENT_RE.test(lines[end])) end++;
    found.push({ id: id, mark: m[1], title: rest.trim(), start: i, end: end });
    i = end - 1;
  }
  return found;
}

/** 값을 한 줄 글자로. 글자는 되도록 그대로 적고, 그대로 적으면 다르게 읽힐 것만 따옴표로 감싼다. */
function encode_(v) {
  if (typeof v !== 'string') return String(JSON.stringify(v));
  const plain = !/[\r\n\u2028\u2029]/.test(v) && v === v.trim() && v !== 'true' && v !== 'false' && v.charAt(0) !== '"';
  return plain ? v : JSON.stringify(v).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

/**
 * 노트의 값 글자를 읽는다. 서버가 따옴표로 감싸 쓴 것과 true, false만 풀고, 나머지는 글자 그대로 둔다.
 * 손으로 쓴 2048이나 "인용"이 숫자로 바뀌거나 따옴표가 벗겨지지 않는다.
 */
function decode_(s) {
  try {
    const v = JSON.parse(s);
    if ((typeof v === 'string' || typeof v === 'boolean') && encode_(v) === s) return v;
  } catch (e) {}
  return s;
}

const isDone_ = function (mark) { return mark === 'x' || mark === 'X'; };
const blank_ = function (v) { return v === null || v === undefined || v === '' || v === false; };
const titleKey_ = function (K) { return K.title || 't'; };
const isList_ = function (K, key) { return !!K.list && K.list.indexOf(key) >= 0; };
/** 목록 값은 쉼표로 이어 한 줄 글자로 적는다. */
const flat_ = function (v) { return Array.isArray(v) ? v.join(',') : v; };
/** 이 값이면 줄을 적지 않는가. 꺼짐을 적어야 하는 항목의 false는 적는다. */
const omit_ = function (K, key, v) { return blank_(v) && !(v === false && K.keepFalse && K.keepFalse.indexOf(key) >= 0); };

/**
 * 건의 딸린 줄에서 항목을 읽는다. fields는 값, at은 그 항목이 적힌 줄 번호다.
 * 같은 이름이 또 나오면 첫 줄만 항목으로 보고 나머지는 손으로 쓴 줄로 둔다.
 */
function readBlock_(lines, f, K) {
  const byLabel = {};
  for (const key in K.keys) byLabel[K.keys[key]] = key;
  const fields = {}, at = {};
  for (let i = f.start + 1; i < f.end; i++) {
    const m = FIELD_RE.exec(lines[i]);
    const key = m && has_(byLabel, m[1].trim()) ? byLabel[m[1].trim()] : null;
    if (key && !has_(at, key)) { fields[key] = decode_(m[2]); at[key] = i; }
  }
  // 체크 표시가 완료 여부의 정본이다. 옵시디언에서 손으로 체크해도 완료로 읽힌다
  if (K.check) fields.s = isDone_(f.mark) ? DONE : (fields.s && fields.s !== DONE ? fields.s : TODO);
  return { fields: fields, at: at };
}

function fieldLine_(K, key, v) { return '    ' + K.keys[key] + ':: ' + encode_(v); }

/** 체크 종류에서 상태 줄을 따로 적지 않는 값인가(체크 표시가 대신 말한다). */
function impliedStatus_(K, key, v) { return K.check && key === 's' && (v === DONE || v === TODO); }

function itemLine_(mark, title, id) { return '- [' + mark + '] ' + title + (id ? ' ^' + id : ''); }

/** 화면이 보낸 항목을 검사한다. 모르는 이름과 엉뚱한 값은 노트에 닿기 전에 거절한다. */
function checkFields_(K, fields) {
  Object.keys(fields || {}).forEach(function (key) {
    if (key !== titleKey_(K) && !has_(K.keys, key)) throw new Error('알 수 없는 항목입니다: ' + key);
    const v = fields[key];
    // 목록은 번호(영문, 숫자, -)만 받는다. 쉼표나 줄바꿈이 섞이면 다른 값으로 읽히기 때문이다
    const listOk = isList_(K, key) && Array.isArray(v) && v.length <= 50 && v.every(function (x) { return typeof x === 'string' && /^[A-Za-z0-9-]{1,40}$/.test(x); });
    const ok = listOk || v === null || typeof v === 'boolean' || (typeof v === 'number' && isFinite(v)) || (typeof v === 'string' && v.length <= MAX_TEXT);
    if (!ok) throw new Error('값 형식이 잘못되었습니다: ' + key);
  });
}

/** 제목으로 쓸 수 있게 다듬는다: 줄바꿈은 공백으로, 끝의 번호 모양은 뺀다. */
function cleanTitle(s) {
  return String(s == null ? '' : s).replace(BREAK_RE, ' ').replace(ID_RE, '').trim();
}

/** 화면에 주는 모양: { id, t, 그리고 종류의 항목 전부(없으면 null) }. */
function listRecords(text, kind) {
  const K = kind_(kind), s = splitLines_(text);
  return scan_(s.lines).map(function (f) {
    const b = readBlock_(s.lines, f, K), o = { id: f.id };
    o[titleKey_(K)] = f.title;
    for (const key in K.keys) {
      let v = has_(b.fields, key) ? b.fields[key] : null;
      if (K.num && K.num.indexOf(key) >= 0 && typeof v === 'string' && v.trim() !== '' && isFinite(Number(v))) v = Number(v);
      if (isList_(K, key)) v = v ? String(v).split(',').filter(function (x) { return x; }) : [];
      o[key] = v;
    }
    return o;
  });
}

/** 번호 없는 항목 줄에 makeId()로 번호를 붙인다. 같은 번호가 또 나오면(줄 복제) 뒤쪽에 새 번호를 준다. */
function ensureIds(text, makeId) {
  const s = splitLines_(text);
  const seen = Object.create(null);
  let changed = false;
  scan_(s.lines).forEach(function (f) {
    if (f.id && !seen[f.id]) { seen[f.id] = true; return; }
    const id = makeId();
    seen[id] = true;
    s.lines[f.start] = s.lines[f.start].replace(ID_RE, '').replace(/\s+$/, '') + ' ^' + id;
    changed = true;
  });
  return { text: changed ? join_(s) : text, changed: changed };
}

/** 파일 끝에 한 건을 붙인다. fields.t가 제목이다. */
function addRecord(text, kind, fields, id) {
  const K = kind_(kind);
  checkFields_(K, fields);
  const title = cleanTitle(fields && fields[titleKey_(K)]);
  if (!title) throw new Error('제목이 비었습니다');
  const eol = splitLines_(text).eol;
  const block = [itemLine_(K.check && fields.s === DONE ? 'x' : ' ', title, id)];
  for (const key in K.keys) {
    const v = flat_(fields[key]);
    if (!omit_(K, key, v) && !impliedStatus_(K, key, v)) block.push(fieldLine_(K, key, v));
  }
  return text + (text && !/\n$/.test(text) ? eol : '') + block.join(eol) + eol;
}

/**
 * 보낸 항목의 줄만 제자리에서 고친다. 안 보낸 항목 줄, 손으로 쓴 메모 줄, 줄 순서는 그대로다.
 * 새로 생기는 항목은 마지막 항목 줄 뒤(없으면 항목 줄 바로 아래)에 붙는다.
 */
function updateRecord(text, kind, id, fields) {
  const K = kind_(kind);
  checkFields_(K, fields);
  const s = splitLines_(text);
  const f = find_(s.lines, id);
  const b = readBlock_(s.lines, f, K);
  const drop = [], append = [];
  let mark = f.mark, title = f.title;

  Object.keys(fields).forEach(function (key) {
    const v = flat_(fields[key]);
    if (key === titleKey_(K)) {
      title = cleanTitle(v);
      if (!title) throw new Error('제목이 비었습니다');
      return;
    }
    // 완료 여부가 실제로 바뀔 때만 체크 표시를 새로 쓴다. 손으로 쓴 [X], [-]는 무관한 수정에 그대로 남는다
    if (K.check && key === 's' && (v === DONE) !== isDone_(mark)) mark = v === DONE ? 'x' : ' ';
    const gone = omit_(K, key, v) || impliedStatus_(K, key, v);
    if (has_(b.at, key)) {
      if (gone) drop.push(b.at[key]); else s.lines[b.at[key]] = fieldLine_(K, key, v);
    } else if (!gone) append.push(fieldLine_(K, key, v));
  });

  s.lines[f.start] = itemLine_(mark, title, f.id);
  let last = f.start;
  for (const key in b.at) if (drop.indexOf(b.at[key]) < 0 && b.at[key] > last) last = b.at[key];
  Array.prototype.splice.apply(s.lines, [last + 1, 0].concat(append));
  // 뒤에서부터 빼야 앞 줄 번호가 안 밀린다. last 뒤에 붙인 줄 수만큼 뒤쪽 번호를 옮긴다
  drop.sort(function (x, y) { return y - x; }).forEach(function (i) { s.lines.splice(i > last ? i + append.length : i, 1); });
  return join_(s);
}

/** 한 건을 통째로 꺼낸다(휴지통으로 옮길 때). block은 꺼낸 줄들이다. */
function takeRecord(text, id) {
  const s = splitLines_(text);
  const f = find_(s.lines, id);
  const block = s.lines.splice(f.start, f.end - f.start);
  return { text: join_(s), block: block.join(s.eol) + s.eol };
}

function find_(lines, id) {
  const hit = id ? scan_(lines).filter(function (f) { return f.id === id; })[0] : null;
  if (!hit) throw new Error(NOT_FOUND);
  return hit;
}

/* ───────── 작업 로그 ───────── */
// 아직 정리되지 않았다는 뜻의 말. '커밋은 안 함'은 기록마다 붙는 말이라 넣지 않는다
const OPEN_RE = /대기|확인 필요|확인 못|확인하지 못|남은 문제|남은 것|남은 일|남은 위험/;
const LOG_HEAD_RE = /^## (\d{4}-\d{2}-\d{2})\s+(.+?)\s*$/;

/**
 * 작업 로그 글을 날짜별 기록으로 나눈다. '## 2026-11-24 제목' 줄이 기록의 시작이다.
 * 최근 것부터 limit개를 준다. open은 그 기록에서 아직 정리되지 않았다고 읽히는 문장들이다.
 */
function parseLog(text, limit) {
  const lines = splitLines_(text).lines;
  const out = [];
  let cur = null;
  lines.forEach(function (line) {
    const m = LOG_HEAD_RE.exec(line);
    if (m) { cur = { d: m[1], t: m[2], body: [] }; out.push(cur); return; }
    if (/^## /.test(line)) { cur = null; return; }          // 날짜 없는 절은 기록이 아니다
    if (cur) cur.body.push(line);
  });
  return out.reverse().slice(0, limit).map(function (e) {
    const body = e.body.join('\n').trim();
    const open = body.split(/(?<=\.)\s+|\n+/).map(function (s) { return s.trim(); }).filter(function (s) { return s && OPEN_RE.test(s); });
    return { d: e.d, t: e.t, body: body.length > 2000 ? body.slice(0, 2000) + '…' : body, open: open.slice(0, 20) };
  });
}

// 작업 내역 한 줄: "- 날짜 커밋번호 프로젝트 | 제목". PC의 tools/sync-git.js가 깃 기록에서 만든다
const COMMIT_RE = /^- (\d{4}-\d{2}-\d{2}) ([0-9a-f]{7,40}) (\S+) \| (.+?)\s*$/;
// 커밋 제목 머리말을 화면의 업무 유형으로 바꾼다. 여기 없는 머리말은 「기타」로 두고 제목에 남긴다
const COMMIT_TYPES = { feat: '기능', fix: '버그', refactor: '리팩토링', docs: '문서', ui: 'UI', style: 'UI' };

/**
 * 작업 내역 파일의 글을 끝낸 일과 같은 모양의 목록으로 바꾼다. 파일에 적힌 순서(최근 것부터) 그대로다.
 * 포트폴리오 화면이 끝낸 일 목록 하나로 통계를 그리므로, 같은 모양으로 주면 화면을 고치지 않아도 된다.
 */
function parseCommits(text) {
  const out = [];
  splitLines_(text).lines.forEach(function (line) {
    const m = COMMIT_RE.exec(line);
    if (!m) return;
    const head = /^([A-Za-z]+)\s*:\s*(.+)$/.exec(m[4]);
    const type = head && COMMIT_TYPES[head[1].toLowerCase()];
    out.push({ id: 'git-' + m[2], t: type ? head[2] : m[4], d: m[1], p: m[3], y: type || '기타', s: DONE, git: true });
  });
  return out;
}

/** HTML을 줄 단위 글로 바꾼다. 머리말, 스크립트, 꾸밈은 버리고 문단과 목록은 줄로 나눈다. */
function htmlText_(html) {
  return String(html || '')
    .replace(/<head[\s\S]*?<\/head>|<(script|style)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi, '')
    .replace(/<br\s*\/?>|<\/(p|div|li|tr|h\d|dd|dt|ul|ol|table)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(+n); }).replace(/&amp;/g, '&')
    .split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(function (l) { return l; }).join('\n');
}

const JOB_POST_MAX = 12000;

/**
 * 채용 공고 페이지 한 장을 지원처 칸으로 바꾼다. html은 공고 페이지, bodyHtml은 그 안의 본문 틀이다.
 * 요약 칸은 「이름표(dt) → 값(dd)」 쌍으로 들어 있어 통째로 읽는다. 마감이 날짜가 아니면(「채용시 마감」) d를 비운다.
 * 본문을 그림으로만 올린 공고는 여기서 글이 나오지 않는다. 그림은 jobImages로 주소를 뽑아 서버가 따로 읽는다.
 */
function parseJobPage(html, bodyHtml) {
  const page = String(html || '').replace(/<script[\s\S]*?<\/script>/gi, '');
  const first = function (re) { const m = re.exec(page); return m ? htmlText_(m[1]).replace(/\n/g, ' ') : ''; };
  const og = /^\[([^\]]+)\]\s*(.*)$/.exec(first(/<meta property="og:title" content="([^"]*)"/i));
  const pairs = [];
  const re = /<dt class="recruit-data-title">([\s\S]*?)<\/dt>\s*<dd class="recruit-data-text">([\s\S]*?)<\/dd>/gi;
  let m;
  while ((m = re.exec(page))) pairs.push([htmlText_(m[1]).replace(/\n/g, ' '), htmlText_(m[2]).replace(/\n/g, ' ').replace(/\s*연봉검색$/, '')]);   // 급여 칸에 딸려 오는 단추 글자를 뗀다
  const area = first(/<a id="goArea"[^>]*>([\s\S]*?)<\/a>/i);
  if (area) pairs.push(['근무지역', area]);
  const end = (pairs.filter(function (p) { return p[0] === '마감일'; })[0] || [])[1] || '';
  const date = /(\d{4})[.\-\/]\s*(\d{1,2})[.\-\/]\s*(\d{1,2})/.exec(end);
  const two = function (s) { return ('0' + s).slice(-2); };
  const post = htmlText_(bodyHtml);
  return {
    n: og ? og[1] : '', role: og ? og[2] : first(/<title>([\s\S]*?)<\/title>/i),
    d: date ? date[1] + '-' + two(date[2]) + '-' + two(date[3]) : null,
    memo: pairs.filter(function (p) { return p[0] && p[1]; }).map(function (p) { return p[0] + ': ' + p[1]; }).join(' · ').slice(0, 1000),
    info: pairs.reduce(function (o, p) { if (p[0] && p[1] && !has_(o, p[0])) o[p[0]] = p[1]; return o; }, {}),
    post: post.slice(0, JOB_POST_MAX),
  };
}

/**
 * 채용 목록 페이지 한 장에서 공고마다 번호, 회사, 제목, 직무, 플랫폼, 근무지, 마감 표시를 뽑는다.
 * 목록의 공고 링크에 이 값들이 정돈돼 들어 있어서, 공고를 하나씩 열지 않고 한 장으로 요약 목록이 나온다.
 * 같은 공고가 여러 구역에 겹쳐 나오면 처음 것만 쓴다.
 */
function parseJobList(html) {
  const out = [], seen = {};
  const arg = "'((?:[^'\\\\]|\\\\.)*)'", wrapped = "IsNullOrWhiteSpace\\('((?:[^'\\\\]|\\\\.)*)'\\)";
  const re = new RegExp('GI_Read/View\\?GI_No=(\\d+)" onclick="GA_Application_Prdt\\(' + ["'[^']*'", "'[^']*'", arg, "'\\d+'", arg, "'[^']*'", wrapped, wrapped, "'[^']*'", wrapped].join(',\\s*') +
    '\\);"[^>]*>[\\s\\S]*?</a>(?:\\s*<span class="dday">([^<]*)</span>)?', 'g');
  const txt = function (s) { return htmlText_(s).replace(/\n/g, ' ').replace(/[,\s]+$/, ''); };
  let m;
  while ((m = re.exec(String(html || '')))) {
    if (seen[m[1]]) continue;
    seen[m[1]] = true;
    out.push({ no: m[1], n: txt(m[3]), role: txt(m[2]), duty: txt(m[4]), plat: txt(m[5]), area: txt(m[6]), end: txt(m[7] || '') });
  }
  return out;
}

/**
 * 사람인 검색 결과 한 장에서 공고마다 번호, 회사, 제목, 근무지, 경력, 고용형태, 직무 키워드, 마감 표시를 뽑는다.
 * 목록 칸에 조건이 다 있어 공고를 하나씩 열지 않는다. 번호는 게임잡 번호와 겹치지 않게 sr-를 붙인다.
 */
function parseSaraminList(html) {
  const out = [], seen = {}, parts = String(html || '').split(/<div class="item_recruit" value="/).slice(1);
  const txt = function (s) { return htmlText_(s).replace(/\n/g, ' ').trim(); };
  parts.forEach(function (p) {
    const id = /^(\d+)"/.exec(p);
    if (!id || seen[id[1]]) return;
    seen[id[1]] = true;
    const title = /<h2 class="job_tit">\s*<a[^>]*title="([^"]*)"/.exec(p);
    const corp = /<strong class="corp_name">\s*<a[^>]*>([\s\S]*?)<\/a>/.exec(p);
    const csn = /<strong class="corp_name">\s*<a[^>]*csn=([A-Za-z0-9%=]+)/.exec(p);   // 회사 정보 페이지 번호(설립·사원 수는 그 페이지에 있다)
    const cond = /<div class="job_condition">([\s\S]*?)<\/div>/.exec(p);
    const spans = cond ? (cond[1].match(/<span>[\s\S]*?<\/span>/g) || []).map(txt) : [];
    const sector = /<div class="job_sector">([\s\S]*?)<span class="job_day">/.exec(p);
    const end = /<span class="date">([^<]*)<\/span>/.exec(p);
    const info = {};
    if (spans[1]) info['경력'] = spans[1];
    if (spans[3]) info['고용형태'] = spans[3];
    if (sector) info['키워드'] = txt(sector[1]).replace(/\s*외$/, '');
    if (spans[0]) info['근무지역'] = spans[0];
    out.push({ no: 'sr-' + id[1], n: corp ? txt(corp[1]) : '', role: title ? txt(title[1]) : '', duty: info['키워드'] || '', plat: '', area: spans[0] || '',
      end: end ? txt(end[1]) : '', info: info, csn: csn ? decodeURIComponent(csn[1]) : '' });
  });
  return out;
}

/**
 * 잡코리아 검색 결과 한 장에서 공고마다 번호, 제목, 회사, 근무지, 업종, 경력을 뽑는다. 카드 안 글자가
 * 「(꾸밈 글) · 스크랩 · 제목 · 회사 · 근무지 · 업종 · 지원 방식 · 경력 …」 순서라 스크랩 다음부터 읽는다. 번호에는 jk-를 붙인다.
 */
function parseJobkoreaList(html) {
  const out = [], seen = {};
  String(html || '').split('data-sentry-component="CardJob"').slice(1).forEach(function (p) {
    const id = /jobkorea\.co\.kr\/Recruit\/GI_Read\/(\d+)/.exec(p);
    if (!id || seen[id[1]]) return;
    seen[id[1]] = true;
    const t = p.replace(/<[^>]+>/g, '\n').split('\n').map(function (s) { return htmlText_(s).trim(); }).filter(function (s) { return s && s !== ',' && s !== '•'; });
    const i = t.indexOf('스크랩');
    if (i < 0) return;
    const career = t.slice(i + 5).filter(function (s) { return /^(경력|신입)/.test(s); })[0] || '';
    const info = {};
    if (career) info['경력'] = career;
    if (t[i + 4]) info['키워드'] = t[i + 4];
    if (t[i + 3]) info['근무지역'] = t[i + 3];
    out.push({ no: 'jk-' + id[1], n: t[i + 2] || '', role: t[i + 1] || '', duty: t[i + 4] || '', plat: '', area: t[i + 3] || '', end: '', info: info });
  });
  return out;
}

/**
 * 사람인·잡코리아 공고 페이지 한 장을 지원처 칸으로 바꾼다. 두 곳 다 공유용 요약(og:title, og:description)에
 * 회사·제목과 「경력: …, 마감일: …」 조건이 들어 있어 그것을 읽는다. bodyHtml은 따로 받은 본문 틀이다.
 */
function parseOgJob(html, bodyHtml) {
  const page = String(html || '');
  const meta = function (k) { const m = new RegExp('<meta property="og:' + k + '" content="([^"]*)"', 'i').exec(page); return m ? htmlText_(m[1]).replace(/\n/g, ' ') : ''; };
  const title = meta('title').replace(/\s*(\| 잡코리아|- 사람인)\s*$/, '').replace(/\s*\(D-\d+\)\s*$/, '');
  const m = /^\[([^\]]+)\]\s*(.+)$/.exec(title) || /^(.+?) 채용 - (.+)$/.exec(title);
  const info = {};
  meta('description').split(/,\s*/).forEach(function (s) {
    const kv = /^\s*([^:]{1,10}?)\s*:\s*(.+)$/.exec(s);
    if (kv && !has_(info, kv[1])) info[kv[1]] = kv[2].trim();
  });
  const date = /(\d{4})[.\-\/]\s*(\d{1,2})[.\-\/]\s*(\d{1,2})/.exec(info['마감일'] || '');
  const two = function (s) { return ('0' + s).slice(-2); };
  return {
    n: m ? m[1] : '', role: m ? m[2] : title,
    d: date ? date[1] + '-' + two(date[2]) + '-' + two(date[3]) : null,
    memo: Object.keys(info).map(function (k) { return k + ': ' + info[k]; }).join(' · ').slice(0, 1000),
    info: info, post: htmlText_(bodyHtml).slice(0, JOB_POST_MAX),
  };
}

/**
 * 공고 본문 글에 나온 엔진·언어 이름. 화면이 고른 엔진과 다른 공고를 내릴 때 쓴다(목록의 직무 꼬리표는 회사가 아무렇게나 붙여서 믿지 않는다).
 * 그림으로 올린 공고처럼 글이 거의 없으면 모른다는 뜻으로 null을 준다.
 */
/**
 * 회사가 오래갈지 볼 단서(설립 연도, 사원 수, 기업 형태, 업종)를 공고·회사 페이지 글에서 뽑는다. 사이트마다 적는 모양이 달라 셋을 다 본다.
 * 게임잡 공고 「설립연도 2020년 사원수 280 명 … 기업형태 비상장(대기업 계열사·자회사)」, 잡코리아 공고 「설립 24년차 … 사원수 50명 이하 기업구분 중소기업 (비상장) 산업(업종) …」,
 * 사람인 회사 페이지 「2025년 11월 6일 설립 … 15 명 출처: 국민연금 사원수 … 업종 …」. 처음 나온 것만 쓴다(아래쪽은 다른 회사 추천 칸이다).
 * 하나도 못 찾으면 빈 객체를 돌려준다.
 */
function jobCompany(html, year) {
  const t = htmlText_(html).replace(/\n/g, ' '), out = {}, now = year || new Date().getFullYear();
  const pick = function (re) { const m = re.exec(t); return m ? m : null; };
  let m = pick(/설립연도\s*(\d{4})\s*년/) || pick(/(\d{4})년\s*\d{1,2}월\s*\d{1,2}일\s*설립/);
  if (m) out['설립'] = m[1] + '년';
  else if ((m = pick(/설립\s*(\d{1,3})\s*년차/))) out['설립'] = (now - Number(m[1]) + 1) + '년';
  m = pick(/사원수\s*([\d,]+)\s*명(?!\s*(?:이하|이상))/) || pick(/([\d,]+)\s*명\s*출처\s*:\s*국민연금\s*사원수/);
  if (m) out['사원수'] = m[1].replace(/,/g, '') + '명';
  else if ((m = pick(/사원수\s*([\d,]+\s*(?:~\s*[\d,]+\s*명|명\s*(?:이하|이상)))/))) out['사원수'] = m[1].replace(/\s+/g, ' ');
  m = pick(/기업형태\s*((?:비상장|상장|코스피|코스닥)?\s*\([^)]*\)\)?)/) || pick(/기업구분\s*(\S+\s*\([^)]*\))/) || pick(/(대기업|중견기업|중소기업|스타트업)\s*기업형태/);
  if (m) out['기업형태'] = m[1].trim();
  m = pick(/산업\(업종\)\s*(\S+)/) || pick(/업종\s+(.+?)\s+(?:대표자명|대표자|지도보기|홈페이지|사업내용|주소)/);
  if (m) out['업종'] = m[1].trim().slice(0, 40);
  return out;
}

function jobEngines(html) {
  const t = htmlText_(html).toLowerCase();
  if (t.length < 200) return null;
  return [['Unity', /unity|유니티/], ['Unreal', /unreal|언리얼|\bue[45]\b/], ['C#', /c#/], ['C++', /c\+\+/], ['Cocos', /cocos/]]
    .filter(function (e) { return e[1].test(t); }).map(function (e) { return e[0]; }).join(', ');
}

/** 본문 틀에 넣은 그림의 주소. 공고를 그림으로 올린 회사가 많다. https만, 겹친 것은 한 번만, max장까지(기본 4, 글자 읽기용). */
function jobImages(bodyHtml, max) {
  const out = [], re = /<img[^>]+src=["']([^"']+)["']/gi, n = max || 4;
  let m;
  while ((m = re.exec(String(bodyHtml || ''))) && out.length < n) {
    const u = m[1].trim().replace(/^\/\//, 'https://');
    if (/^https:\/\//i.test(u) && out.indexOf(u) < 0) out.push(u);
  }
  return out;
}

/**
 * 공고 본문을 한 파일로 보관할 HTML. 본문 틀의 글은 그대로, 그림은 받아 둔 data 주소(imgs: 원래 주소 → data 주소)로 바꿔 넣는다.
 * 보관본은 읽기만 하므로 스크립트, 안쪽 틀, 이벤트 속성은 뺀다. 머리에 회사, 직무, 원래 주소, 보관한 날을 적는다.
 * read는 그림에서 읽은 글이다. 있으면 본문 아래에 따로 붙인다(그림만 있는 공고도 글로 찾아 읽게).
 */
function jobArchiveHtml(meta, bodyHtml, imgs, read) {
  const src = String(bodyHtml || ''), m = /<body[^>]*>([\s\S]*)<\/body>/i.exec(src);
  const styles = (src.match(/<style[\s\S]*?<\/style>|<link[^>]+rel=["']?stylesheet[^>]*>/gi) || []).join('\n');
  const body = (m ? m[1] : src).replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(<img[^>]+src=["'])([^"']+)(["'])/gi, function (all, a, u, b) {
      const k = u.trim().replace(/^\/\//, 'https://');
      return imgs && Object.prototype.hasOwnProperty.call(imgs, k) ? a + imgs[k] + b : all;
    });
  const esc = function (s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  return '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>' + esc(meta.n) + ' · ' + esc(meta.role) + '</title>\n' + styles +
    '\n<style>body{margin:0;background:#fff;color:#111}.desk-arc{font:13px/1.6 sans-serif;padding:10px 16px;background:#eef0f3;border-bottom:1px solid #d5d8dd;color:#333}' +
    '.desk-arc b{font-size:14px;color:#111}.desk-read{margin:0 16px 16px;padding:12px 14px;background:#f5f6f8;border-radius:8px;font:13px/1.7 sans-serif;color:#222}' +
    '.desk-read pre{white-space:pre-wrap;font:inherit;margin:6px 0 0}.desk-body{padding:16px}.desk-body img{max-width:100%;height:auto}' +
    // 잡코리아 본문은 처음에 숨겨 두고 페이지 스크립트가 보이게 바꾼다. 보관본에는 스크립트가 없어 여기서 보이게 한다
    '.desk-body .invisible{visibility:visible!important}.desk-body .opacity-0{opacity:1!important}</style></head><body>' +
    '<div class="desk-arc"><b>' + esc(meta.n) + '</b> · ' + esc(meta.role) + '<br>' + esc(meta.at) + ' 보관 · 원래 주소 ' + esc(meta.link) + '</div>' +
    '<div class="desk-body">' + body + '</div>' +
    (read ? '<div class="desk-read"><b>그림에서 읽은 글</b><pre>' + esc(read) + '</pre></div>' : '') + '</body></html>';
}

if (typeof module !== 'undefined') {
  module.exports = {
    KINDS: KINDS, listRecords: listRecords, ensureIds: ensureIds, addRecord: addRecord,
    updateRecord: updateRecord, takeRecord: takeRecord, cleanTitle: cleanTitle, parseLog: parseLog, parseCommits: parseCommits, parseJobPage: parseJobPage, jobImages: jobImages, jobCompany: jobCompany, parseJobList: parseJobList, parseSaraminList: parseSaraminList, parseJobkoreaList: parseJobkoreaList, parseOgJob: parseOgJob, jobEngines: jobEngines, jobArchiveHtml: jobArchiveHtml,
  };
}
