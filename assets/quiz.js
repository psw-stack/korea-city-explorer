'use strict';

window.cityQuiz = (() => {
 const key = 'korea-city-explorer:quiz-v3';
 const legacyKey = 'korea-city-explorer:quiz-v2';
 const padlet = 'https://padlet.com/ai03_3/padlet-s0268rwd1j95pdyqc3ty';
 const knownIds = new Set(window.catalog.cities.map(city => city.id));
 const requiredCities = 10;
 const questionCount = 6;

 function read(storage, storageKey) {
  try { return JSON.parse(window[storage].getItem(storageKey)); } catch { return null; }
 }
 const current = read('localStorage', key) || read('sessionStorage', key);
 const saved = current || read('sessionStorage', legacyKey) || {};
 const completed = new Set(Array.isArray(saved.cities) ? saved.cities.filter(id => knownIds.has(id)) : []);
 const savedCertificate = typeof saved.certificate === 'string'
  ? { date: saved.certificate, count: completed.size, name: '' }
  : saved.certificate;
 const certificate = typeof savedCertificate?.date === 'string' && savedCertificate.date && completed.size >= requiredCities
  ? { date: savedCertificate.date, count: Number.isInteger(savedCertificate.count) && savedCertificate.count >= requiredCities && savedCertificate.count <= completed.size ? savedCertificate.count : completed.size, name: cleanName(savedCertificate.name) }
  : null;

 function normalizeAttempt(value, amount) {
  return {
   answers: Array.from({length: amount}, (_, i) => [0, 1, 2].includes(value?.answers?.[i]) ? value.answers[i] : null),
   graded: value?.graded === true
  };
 }
 function validRefs(refs) {
  return Array.isArray(refs) && refs.length === questionCount &&
   new Set(refs.map(ref => ref?.id)).size === questionCount &&
   refs.every(ref => completed.has(ref?.id) && [0, 1, 2].includes(ref.index));
 }
 function validResume(href) {
  if (href === '#final') return href;
  if (typeof href !== 'string') return '';
  const match = /^#city\/([a-z]+)(?:\/city-quiz)?$/.exec(href);
  return match && knownIds.has(match[1]) ? href : '';
 }
 const state = {
  drafts: Object.fromEntries(Object.entries(saved.drafts || {})
   .filter(([id]) => knownIds.has(id)).map(([id, attempt]) => [id, normalizeAttempt(attempt, 3)])),
  final: validRefs(saved.final?.refs) ? { refs: saved.final.refs, ...normalizeAttempt(saved.final, questionCount) } : null,
  certificate,
  resume: validResume(saved.resume)
 };

 function save() {
  const value = JSON.stringify({ cities: [...completed], ...state });
  try { localStorage.setItem(key, value); }
  catch { try { sessionStorage.setItem(key, value); } catch {} }
 }
 if (!current && completed.size) save();

 function remember(href) {
  const next = validResume(href);
  if (state.resume !== next) {
   state.resume = next;
   save();
  }
 }
 function complete(id) {
  completed.add(id);
  state.resume = '';
  save();
 }
 function reset() {
  completed.clear();
  Object.assign(state, { drafts: {}, final: null, certificate: null, resume: '' });
  save();
 }
 function cityAttempt(id) {
  return state.drafts[id] ??= normalizeAttempt(null, 3);
 }
 function hasProgress() {
  return completed.size > 0 || Boolean(state.resume);
 }
 function canOpenFinal() {
  return completed.size >= requiredCities;
 }
 function finalAttempt(newAttempt = false) {
  if (!canOpenFinal()) return null;
  if (state.final && !newAttempt) return state.final;
  const ids = [...completed];
  for (let i = ids.length - 1; i > 0; i--) {
   const j = Math.floor(Math.random() * (i + 1));
   [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const previous = new Map(state.final?.refs.map(ref => [ref.id, ref.index]));
  const refs = ids.slice(0, questionCount).map(id => {
   const choices = [0, 1, 2].filter(index => index !== previous.get(id));
   return { id, index: choices[Math.floor(Math.random() * choices.length)] };
  });
  state.final = { refs, ...normalizeAttempt(null, questionCount) };
  state.resume = '#final';
  save();
  return state.final;
 }
 function finish() {
  const date = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long', timeZone: 'Asia/Seoul' }).format(new Date());
  state.certificate = { date, count: completed.size, name: state.certificate?.name || '' };
  save();
 }

 function form(questions, buttonText, escape) {
  return `<form class="quiz-form">
  ${questions.map(({ question, options }, i) => `<fieldset class="quiz-question">
    <legend><span class="quiz-index">${i+1}</span> ${escape(question)}</legend>
    <div class="quiz-options">${options.map((option, j) => `<label><input type="radio" name="answer-${i}" value="${j}" required><span>${escape(option)}</span></label>`).join('')}</div>
    <p class="answer-feedback" hidden></p>
  </fieldset>`).join('')}
  <div class="quiz-submit"><button class="primary-btn" type="submit">${buttonText}</button><p class="quiz-result" role="status" aria-live="polite"></p></div>
  </form>`;
 }
 function bind(form, questions, attempt, options) {
  const fields = [...form.querySelectorAll('.quiz-question')];
  const result = form.querySelector('.quiz-result');
  const fieldIndex = new Map(fields.map((field, i) => [field, i]));
  function paint() {
   let correct = 0;
   questions.forEach(({ answer, explanation }, i) => {
    const field = fields[i];
    const feedback = field.querySelector('.answer-feedback');
    if (!attempt.graded) {
     field.removeAttribute('data-result');
     feedback.hidden = true;
     return;
    }
    const matches = attempt.answers[i] === answer;
    if (matches) correct++;
    field.dataset.result = matches ? 'correct' : 'incorrect';
    feedback.textContent = (matches ? '맞았어요! ' : '다시 살펴봐요. ') + explanation;
    feedback.hidden = false;
   });
   result.textContent = attempt.graded
    ? questions.length+'문제 중 '+correct+'문제를 맞혔어요. 각 문제 아래에 풀이가 있어요.'
    : '';
  }
  fields.forEach((field, i) => {
   const value = attempt.answers[i];
   if (value !== null) field.querySelectorAll('input[type=radio]')[value].checked = true;
  });
  paint();
  form.addEventListener('change', event => {
   const field = event.target.closest('.quiz-question');
   if (!field) return;
   attempt.answers[fieldIndex.get(field)] = Number(event.target.value);
   attempt.graded = false;
   state.resume = options.resume;
   save();
   paint();
  });
  form.addEventListener('submit', event => {
   event.preventDefault();
   if (!form.reportValidity()) return;
   const answers = new FormData(form);
   attempt.answers = questions.map((_, i) => Number(answers.get('answer-'+i)));
   attempt.graded = true;
   paint();
   options.onSubmit();
  });
 }

 function cleanName(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 24);
 }
 function certificateMarkup(escape) {
  const record = state.certificate;
  if (!record) return '';
  return `<section class="certificate" aria-labelledby="certificate-title">
   <label class="certificate-name-field">이름 <input type="text" id="certificate-name" value="${escape(record.name)}" placeholder="인증서에 넣을 이름" maxlength="24" autocomplete="off" aria-describedby="certificate-storage"></label>
   <p class="certificate-storage" id="certificate-storage">이름과 탐구 기록은 이 브라우저에만 저장돼요.</p>
   <div class="certificate-inner">
    <p class="eyebrow">우리나라 도시 탐구 여행</p>
    <h2 id="certificate-title" tabindex="-1">도시 탐구 완료 인증서</h2>
    <p class="certificate-holder" ${record.name?'':'hidden'}>${escape(record.name)}</p>
    <p>${record.count}곳의 도시 퀴즈와 마지막 퀴즈를 모두 마쳤어요.</p>
    <p class="certificate-date">${escape(record.date)}</p>
   </div>
   <p>인증서를 사진으로 저장하거나, 글을 복사해 패들렛에 붙여넣을 수 있어요.</p>
   <div class="certificate-actions">
    <button class="primary-btn" type="button" data-save>저장</button>
    <button class="secondary-btn" type="button" data-copy>복사</button>
    <a class="secondary-btn" href="${padlet}" target="_blank" rel="noopener noreferrer">패들렛에 붙여넣기 <span class="sr">(새 탭)</span></a>
   </div>
   <p class="copy-status" role="status" aria-live="polite"></p>
   <label class="copy-fallback" hidden>인증서 내용 <textarea rows="5" readonly></textarea></label>
  </section>`;
 }
 function downloadCertificate(record) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');
  const fonts = '"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
  const line = (text, y, size, color, weight = 500) => {
   ctx.font = weight+' '+size+'px '+fonts;
   ctx.fillStyle = color;
   ctx.fillText(text, 600, y, 1010);
  };
  ctx.fillStyle = '#f4f7eb';
  ctx.fillRect(0, 0, 1200, 800);
  ctx.strokeStyle = '#225c48';
  ctx.lineWidth = 6;
  ctx.strokeRect(30, 30, 1140, 740);
  ctx.strokeStyle = '#c0d4bf';
  ctx.lineWidth = 2;
  ctx.strokeRect(49, 49, 1102, 702);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  line('우리나라 도시 탐구 여행', 148, 32, '#35624b', 700);
  line('도시 탐구 완료 인증서', 250, 64, '#173b2d', 800);
  if (record.name) line(record.name, 388, 68, '#173b2d', 800);
  line(record.count+'곳의 도시 퀴즈와 마지막 퀴즈를', 508, 37, '#264f3a');
  line('모두 마쳤어요.', 568, 37, '#264f3a');
  line(record.date, 665, 28, '#496b57');
  const file = document.createElement('a');
  file.href = canvas.toDataURL('image/png');
  file.download = '도시-탐구-완료-인증서.png';
  document.body.append(file);
  file.click();
  file.remove();
 }
 function bindCertificate(section) {
  const status = section.querySelector('.copy-status');
  const fallback = section.querySelector('.copy-fallback');
  const holder = section.querySelector('.certificate-holder');
  const input = section.querySelector('#certificate-name');
  input.addEventListener('input', () => {
   const name = cleanName(input.value);
   state.certificate.name = name;
   holder.textContent = name;
   holder.hidden = !name;
   fallback.hidden = true;
   status.textContent = '';
   save();
  });
  section.querySelector('[data-save]').addEventListener('click', () => {
   downloadCertificate(state.certificate);
   status.textContent = '사진 파일(PNG) 저장을 시작했어요.';
  });
  section.querySelector('[data-copy]').addEventListener('click', async () => {
   const { name, date, count } = state.certificate;
   const certificateText = [
    '도시 탐구 완료 인증서', '우리나라 도시 탐구 여행', name && '이름 '+name,
    count+'곳의 도시 퀴즈와 마지막 퀴즈를 모두 마쳤어요.', '완료일 '+date
   ].filter(Boolean).join('\n');
   try {
    await navigator.clipboard.writeText(certificateText);
    fallback.hidden = true;
    status.textContent = '인증서를 복사했어요.';
   } catch {
    const field = fallback.querySelector('textarea');
    field.value = certificateText;
    fallback.hidden = false;
    field.focus();
    field.select();
    status.textContent = '아래 글을 선택해 복사해 주세요.';
   }
  });
 }
 return {
  completed, requiredCities, questionCount, complete, remember, reset, hasProgress, canOpenFinal,
  get resume() { return state.resume; }, cityAttempt, finalAttempt, finish, form, bind, certificateMarkup, bindCertificate
 };
})();
