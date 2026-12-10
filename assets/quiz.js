'use strict';

window.cityQuiz = (() => {
 const key = 'korea-city-explorer:quiz-v2';
 const padlet = 'https://padlet.com/ai03_3/padlet-s0268rwd1j95pdyqc3ty';
 const knownIds = new Set(window.catalog.cities.map(city => city.id));
 let saved;
 try { saved = JSON.parse(sessionStorage.getItem(key)); } catch {}
 const completed = new Set(Array.isArray(saved?.cities) ? saved.cities.filter(id => knownIds.has(id)) : []);
 let certificate = typeof saved?.certificate === 'string' && saved.certificate ? saved.certificate : '';

 function save() {
  try { sessionStorage.setItem(key, JSON.stringify({ cities: [...completed], certificate })); } catch {}
 }
 function complete(id) {
  if (knownIds.has(id)) { completed.add(id); save(); }
 }
 function finish() {
  if (certificate) return;
  certificate = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long' }).format(new Date());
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
 function bind(form, questions, onSubmit) {
  const fields = [...form.querySelectorAll('.quiz-question')];
  const result = form.querySelector('.quiz-result');
  form.addEventListener('change', event => {
   const field = event.target.closest('.quiz-question');
   if (!field) return;
   field.removeAttribute('data-result');
   field.querySelector('.answer-feedback').hidden = true;
   result.textContent = '';
  });
  form.addEventListener('submit', event => {
   event.preventDefault();
   if (!form.reportValidity()) return;
   const answers = new FormData(form);
   let correct = 0;
   questions.forEach(({ answer, explanation }, i) => {
    const matches = Number(answers.get('answer-'+i)) === answer;
    if (matches) correct++;
    const field = fields[i];
    field.dataset.result = matches ? 'correct' : 'incorrect';
    const feedback = field.querySelector('.answer-feedback');
    feedback.textContent = (matches ? '맞았어요! ' : '다시 살펴봐요. ') + explanation;
    feedback.hidden = false;
   });
   result.textContent = questions.length+'문제 중 '+correct+'문제를 맞혔어요. 각 문제 아래에 풀이가 있어요.';
   onSubmit();
  });
 }
 function certificateMarkup(escape) {
  if (!certificate) return '';
  return `<section class="certificate" aria-labelledby="certificate-title">
   <div class="certificate-inner">
    <p class="eyebrow">우리나라 도시 탐구 여행</p>
    <h2 id="certificate-title" tabindex="-1">도시 탐구 완료 인증서</h2>
    <p>${knownIds.size}개 도시의 자료를 읽고 도시 퀴즈와 마지막 퀴즈를 모두 마쳤어요.</p>
    <p class="certificate-date">${escape(certificate)}</p>
   </div>
   <p>인증서를 복사한 뒤 패들렛을 열어 글쓰기 칸에 붙여넣으세요.</p>
   <div class="certificate-actions">
    <button class="primary-btn" type="button" data-copy>복사</button>
    <a class="secondary-btn" href="${padlet}" target="_blank" rel="noopener noreferrer">패들렛에 붙여넣기 <span class="sr">(새 탭)</span></a>
   </div>
   <p class="copy-status" role="status" aria-live="polite"></p>
   <label class="copy-fallback" hidden>인증서 내용 <textarea rows="5" readonly></textarea></label>
  </section>`;
 }
 function bindCertificate(section) {
  const status = section.querySelector('.copy-status');
  const fallback = section.querySelector('.copy-fallback');
  const certificateText = [
   '도시 탐구 완료 인증서',
   '우리나라 도시 탐구 여행',
   knownIds.size+'개 도시를 탐구하고 도시 퀴즈와 마지막 퀴즈를 모두 마쳤어요.',
   '완료일 '+certificate
  ].join('\n');
  section.querySelector('[data-copy]').addEventListener('click', async () => {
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
 return { completed, complete, finish, form, bind, certificateMarkup, bindCertificate };
})();
