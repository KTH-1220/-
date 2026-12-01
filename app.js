'use strict';
function calculate(account, totalText, riskText) {
  const integer = /^\d{1,9}$/;
  const total = Number(totalText);
  const risk = Number(riskText);
  if (!integer.test(totalText) || total < 1) {
    return { field: 'total', error: '총 적립금은 1~999,999,999 사이 정수로 입력하세요.' };
  }
  if (!integer.test(riskText) || risk > total) {
    return { field: 'risk', error: '일반 위험자산은 0부터 총 적립금까지 정수로 입력하세요.' };
  }
  const cross = 10 * risk - 7 * total;
  const rounded = (risk * 100 / total).toFixed(2);
  let percent = rounded + '%';
  if (rounded === '70.00' && cross !== 0) percent = cross > 0 ? '70% 초과' : '70% 미만';
  if (account === 'savings') return { state: 'exempt', percent };
  const cap = Math.floor(7 * total / 10);
  return { state: risk > cap ? 'over' : 'within', percent, cap, gap: Math.abs(risk - cap) };
}

function money(value) {
  return value.toLocaleString('ko-KR') + '만원';
}

function describe(value) {
  if (value.state === 'exempt') return '연금저축펀드는 동일한 70% 총량 규칙의 적용 대상이 아닙니다. 개별 상품의 편입 가능 여부는 금융회사에서 확인하세요.';
  const cap = '만원 단위 허용액은 ' + money(value.cap) + '입니다. ';
  if (value.state === 'over') return cap + '총액을 유지하면서 일반 위험자산을 최소 ' + money(value.gap) + ' 줄인 구성을 비교해 보세요.';
  return cap + '일반 위험자산 한도까지 여유는 ' + money(value.gap) + '입니다.';
}

function answer(value, question) {
  if (/매수|매도|주문|사야|팔아|수익률|종목.*추천|etf.*추천/i.test(question)) {
    return ['상품 추천, 주문, 수익률 예측은 지원하지 않아요. 계좌별 기준이나 현재 결과를 물어보세요.', false];
  }
  if (/차이|비교|연금저축|계좌별/.test(question)) {
    return ['DC형·IRP에는 일반 위험자산 70% 기본 한도를 적용해요. 연금저축펀드는 이 총량 규칙의 적용 대상이 아니며 편입 가능 상품은 별도 확인이 필요해요.', true];
  }
  if (/70\s*%|한도.*기준/.test(question)) {
    return ['DC형·IRP의 일반 위험자산 금액을 총 적립금으로 나눠 70%와 비교해요. 만원 단위 허용액은 총 적립금의 70%에서 소수점 아래를 버려 계산해요.', true];
  }
  if (/결과|조정|초과|줄|비중|얼마|여유/.test(question)) {
    if (!value) return ['현재 입력에 대한 판정이 없어요. 유효한 값을 입력하고 한도 점검을 눌러 주세요.', false];
    return ['현재 위험자산 비중은 ' + value.percent + '입니다. ' + describe(value), true];
  }
  return ['지원하는 주제는 70% 기준, 계좌별 차이, 현재 결과예요. 추천 질문으로 다시 시작해 보세요.', false];
}

const $ = id => document.getElementById(id);
const type = $('account');
const total = $('total');
const risk = $('risk');
const result = $('result');
const error = $('error');
const apply = $('apply');
const adjusted = $('adjusted');
const historyBox = $('history');
const question = $('question');
const examples = { irp: '750', dc: '700', savings: '750' };
const buttons = [...document.querySelectorAll('[data-case]')];
let latest = null;

function showSelection(selection) {
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.case === selection)));
}

function clearError() {
  error.hidden = true;
  total.removeAttribute('aria-invalid');
  risk.removeAttribute('aria-invalid');
}

function pending(message) {
  latest = null;
  apply.hidden = true;
  adjusted.hidden = true;
  result.dataset.state = 'pending';
  result.textContent = message;
}

function line(text, tag = 'p', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function check() {
  clearError();
  adjusted.hidden = true;
  const value = calculate(type.value, total.value.trim(), risk.value.trim());
  if (value.error) {
    pending('유효한 금액을 입력하면 판정할 수 있습니다.');
    error.textContent = value.error;
    error.hidden = false;
    $(value.field).setAttribute('aria-invalid', 'true');
    $(value.field).focus();
    return;
  }
  latest = value;
  result.dataset.state = value.state;
  const label = { over: '한도 초과', within: '한도 이내', exempt: '70% 규칙 적용 대상 아님' }[value.state];
  result.replaceChildren(line(label, 'strong'), line('위험자산 비중 ' + value.percent, 'p', 'ratio'), line(describe(value)));
  apply.hidden = value.state !== 'over';
}

function load(account) {
  type.value = account;
  total.value = '1000';
  risk.value = examples[account];
  showSelection(account);
  check();
}

function add(speaker, text, source = false) {
  const item = document.createElement('div');
  item.className = speaker === '나' ? 'mine' : 'reply';
  item.append(line(speaker, 'strong'), line(text));
  if (source) {
    const link = line('판정 기준 보기', 'a');
    link.href = '#sources';
    item.append(link);
  }
  historyBox.append(item);
  historyBox.scrollTop = historyBox.scrollHeight;
}

function ask(text) {
  const message = text.trim();
  if (!message) return;
  add('나', message);
  add('연금 챗봇', ...answer(latest, message));
  question.value = '';
}

$('calc').addEventListener('submit', event => {
  event.preventDefault();
  check();
});
$('calc').addEventListener('input', () => {
  clearError();
  showSelection('');
  pending('입력이 바뀌었습니다. 한도 점검을 눌러 새 결과를 확인하세요.');
});
buttons.forEach(button => button.addEventListener('click', () => load(button.dataset.case)));
apply.addEventListener('click', () => {
  if (latest?.state !== 'over') return;
  const gap = latest.gap;
  risk.value = String(latest.cap);
  showSelection('');
  check();
  adjusted.hidden = false;
  adjusted.textContent = '일반 위험자산을 ' + money(gap) + ' 줄인 경우로 다시 계산했습니다.';
  $('check').focus();
});
document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click', () => ask(button.dataset.prompt)));
$('chat').addEventListener('submit', event => {
  event.preventDefault();
  ask(question.value);
});
load('irp');