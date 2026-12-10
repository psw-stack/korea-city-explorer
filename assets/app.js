'use strict';
const { cities, regions, mapCredit, populationSource, photo } = window.catalog;
const cityById = new Map(cities.map(city => [city.id, city]));
const main = document.querySelector('main');
const topButton = document.getElementById('top');
const icons = {
 pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
 search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
 grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 people: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m2-15a3 3 0 0 1 0 6m4 9v-2a4 4 0 0 0-3-4"/>',
 rail: '<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14M9 15h.01m6 0h.01M8 18l-2 3m10-3 2 3"/>',
 work: '<path d="M3 21V9l6 4V8l6 4V5h5l1 16H3Z"/><path d="M7 17h1m4 0h1m4 0h1"/>',
 hill: '<path d="m2 20 7-12 5 7 3-5 5 10H2Z"/><circle cx="16" cy="5" r="2"/>',
 idea: '<path d="M9 18h6m-5 3h4M8 15a6 6 0 1 1 8 0l-1 1H9l-1-1Z"/>',
 compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z"/>',
 chevron: '<path d="m9 6 6 6-6 6"/>'
};
const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const external = (url, label) => '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
const numeral = new Intl.NumberFormat('ko-KR');
const jump = [
 ['population','인구','people'],
 ['transport','교통','rail'],
 ['industry','산업','work'],
 ['features','도시의 특징','hill'],
 ['questions','생각해 보기','idea']
];
const cityHref = city => '#city/'+city.id;
const region = id => regions.find(item => item.id === id);
function credit(image){
 if(!image)return '';
 return external(image.link, '사진 원본')+' · '+esc(image.author)+' · '+external(image.licenseUrl,image.license)+' · 크기 조정';
}
function figure(image, className, priority = false){
 if(!image)return '';
 return '<figure class="'+className+'"><img src="images/'+esc(image.file)+'" alt="'+esc(image.caption)+'" '+(priority?'fetchpriority="high"':'loading="lazy"')+' decoding="async"><figcaption><strong>'+esc(image.caption)+'</strong><span>'+credit(image)+'</span></figcaption></figure>';
}
function cityList(filter = ''){
 return regions.map(group=>{
  const matching = cities.filter(city=>city.region===group.id && (city.name+' '+city.full).includes(filter));
  if(!matching.length)return '';
  return '<div class="region-row" data-region="'+group.id+'"><h3><i></i>'+group.name+'</h3><div class="city-list">'+matching.map(city=>'<a href="'+cityHref(city)+'">'+city.name+'</a>').join('')+'</div></div>';
 }).join('');
}
function mapView(){
 const marks = cities.map(city=>'<g class="map-mark" data-region="'+city.region+'"><line x1="'+city.x+'" y1="'+city.y+'" x2="'+city.lx+'" y2="'+city.ly+'"/><circle cx="'+city.x+'" cy="'+city.y+'" r="5.5"/></g>').join('');
 const labels = cities.map(city=>'<a class="map-city" data-region="'+city.region+'" href="'+cityHref(city)+'" style="--x:'+city.lx/7.6+'%;--y:'+city.ly/6.8+'%" aria-label="'+city.name+' 탐구하기">'+city.name+'</a>').join('');
 return `<section class="map-card" aria-labelledby="map-title">
 <div class="card-head"><div class="card-icon">${icon('map')}</div><div><h2 id="map-title">지도에서 도시 찾기</h2><p>도시 이름을 누르면 탐구 자료가 열려요.</p></div></div>
 <div class="map-scroll" tabindex="0" aria-label="대한민국 지도, 작은 화면에서는 좌우로 이동할 수 있어요">
 <div class="map-board"><img class="map-bg" src="assets/korea.svg" alt="" width="760" height="680">
 <span class="sea sea-west">서해</span><span class="sea sea-east">동해</span><span class="sea sea-south">남해</span>
 <div class="north" aria-hidden="true"><b>북</b>${icon('compass')}</div>
 <svg class="map-marks" viewBox="0 0 760 680" aria-hidden="true">${marks}</svg>${labels}</div>
 </div>
 <div class="map-foot"><span class="tap-tip">옆으로 밀어 지도 전체를 볼 수 있어요.</span><span>점은 도시 중심의 위치예요.</span>${external(mapCredit,'지도 자료')}</div>
 </section>`;
}
function renderHome(){
 document.title = '우리나라 도시 탐구 여행';
 main.innerHTML = `<div class="wrap home">
 <section class="home-intro"><div><p class="eyebrow">${icon('compass')} 초등 사회 · 다양한 환경과 삶의 모습</p><h1>우리나라 도시<br class="mobile-break"> 탐구 여행<span>.</span></h1><p>지도를 따라 22개 도시를 만나고, 그곳 사람들의 삶을 살펴봐요.</p></div>
 <a class="intro-link" href="#regions">${icon('grid')} 도시 목록 보기</a></section>
 <div class="home-layout">${mapView()}
 <aside class="side">
 <section class="directory" id="regions" tabindex="-1" aria-labelledby="regions-title">
 <div class="card-head"><div class="card-icon">${icon('grid')}</div><div><h2 id="regions-title">지역별 도시</h2><p>찾고 싶은 도시 이름을 입력해요.</p></div></div>
 <form class="search" role="search"><label class="sr" for="city-search">도시 이름 검색</label>${icon('search')}<input id="city-search" type="search" placeholder="서울, 제주처럼 검색해요" autocomplete="off"><button type="submit">검색</button></form>
 <p id="result-count" class="sr" role="status"></p><div id="region-results" class="regions">${cityList()}</div>
 </section>
 <section class="guide"><div class="guide-text">${icon('pin')}<h2>어떤 도시를 탐구하고 싶나요?</h2><p>지도에서 도시를 선택해 보세요!</p></div>${figure(photo,'guide-photo')}</section>
 </aside></div></div>`;
 const input = document.getElementById('city-search');
 input.addEventListener('input', ()=>{
  const query = input.value.replace(/\s/g,'');
  const matches = cities.filter(city=>(city.name+' '+city.full).includes(query));
  document.getElementById('result-count').textContent = matches.length+'개 도시';
  document.getElementById('region-results').innerHTML = cityList(query)||'<p class="none">검색한 도시가 없어요.<br>도시 이름을 다시 확인해 보세요.</p>';
 });
 input.form.addEventListener('submit', event=>{
  event.preventDefault();
  const matches = [...document.querySelectorAll('#region-results a')];
  if(matches.length===1)location.hash=matches[0].hash;
  else if(matches.length)matches[0].focus();
  else input.focus();
 });
 const scroller=document.querySelector('.map-scroll');
 scroller.scrollLeft=(scroller.scrollWidth-scroller.clientWidth)/2;
}
function renderItems(items){
 return items.map(({ title, text, source, label })=>'<article class="fact"><h3>'+esc(title)+'</h3><p>'+esc(text)+'</p><div class="source">'+external(source,label||'자료 출처')+'</div></article>').join('');
}
let requestId = 0;
const loaded = new Map();
window.registerCity = data => loaded.set(data.id,data);
function loadCity(id){
 if(loaded.has(id))return Promise.resolve(loaded.get(id));
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='data/cities/'+id+'.js';
  script.onload=()=>{script.remove();loaded.has(id)?resolve(loaded.get(id)):reject(new Error('자료가 비어 있어요.'));};
  script.onerror=()=>{script.remove();reject(new Error('도시 자료를 불러오지 못했어요.'));};
  document.head.append(script);
 });
}
const section = (id,title,symbol,inner) => `<section class="explore-section ${id}" id="${id}"><h2><span>${icon(symbol)}</span>${title}</h2>${inner}</section>`;
async function renderCity(city, version, anchor){
 const group=region(city.region);
 document.title=city.name+' 탐구 | 우리나라 도시 탐구 여행';
 main.innerHTML='<div class="wrap detail"><p role="status">도시 자료를 불러오고 있어요.</p></div>';
 try {
 const data=await loadCity(city.id);
 if(version!==requestId)return;
 main.innerHTML=`<div class="wrap detail">
 <nav class="breadcrumb" aria-label="현재 위치"><a href="#home">탐구 지도</a>${icon('chevron')}<a href="#regions">${group.name}</a>${icon('chevron')}<span>${city.name}</span></nav>
 <section class="city-hero">
 <div class="city-intro"><p class="eyebrow">${icon('pin')} ${esc(group.name)} · ${esc(city.full)}</p><h1>${city.name}</h1><p>${esc(city.intro)}</p>${data.introSource?'<p class="source">'+external(data.introSource,'도시 소개 출처')+'</p>':''}</div>
 ${figure(data.photos.hero,'hero-photo',true)}</section>
 <nav class="jump" aria-label="도시 자료 바로 가기">${jump.map(([id,title,symbol])=>'<a data-section="'+id+'" href="'+cityHref(city)+'/'+id+'">'+icon(symbol)+title+'</a>').join('')}</nav>
 <div class="detail-body">
 ${section('population','인구','people',`<div class="pop-panel"><div class="pop-number"><p>주민등록인구</p><strong>${numeral.format(data.population)}<small>명</small></strong></div>
 <div class="pop-explain"><strong>약 ${numeral.format(Math.round(data.population/10000))}만 명</strong><p>${esc(window.catalog.period)} 말 기준 · 주민등록 기준이며 외국인은 제외해요.</p>
 ${data.populationNote?'<p>'+esc(data.populationNote)+'</p>':''}<div class="source">${external(populationSource,'행정안전부 주민등록 인구통계')}</div></div></div>`)}
 ${section('transport','교통','rail','<div class="facts-with-photo"><div class="fact-list">'+renderItems(data.transport)+'</div>'+figure(data.photos.transport,'section-photo')+'</div>')}
 ${section('industry','산업','work','<div class="facts-with-photo"><div class="fact-list">'+renderItems(data.industry)+'</div>'+figure(data.photos.industry,'section-photo')+'</div>')}
 ${section('features','도시의 특징','hill','<div class="feature-list">'+renderItems(data.features)+'</div>')}
 ${section('questions','생각해 보기','idea','<div class="question-panel"><p>위에서 읽은 자료에서 단서를 찾아요. 생각한 까닭을 조사한 사실과 함께 적어 보세요.</p><ol>'+data.questions.map(question=>'<li>'+esc(question)+'</li>').join('')+'</ol></div>')}
 <div class="detail-actions"><a href="#home" class="secondary-btn">${icon('map')} 메인 지도로 돌아가기</a><a href="#regions" class="primary-btn">${icon('compass')} 다른 도시 탐구하기</a></div>
 </div></div>`;
 if(anchor)document.getElementById(anchor)?.scrollIntoView();
 else {window.scrollTo(0,0);main.focus({preventScroll:true});}
 } catch(error){
  if(version===requestId)main.innerHTML='<div class="wrap detail"><h1>'+city.name+'</h1><p>'+esc(error.message)+'</p><a href="#home">메인 지도로 돌아가기</a></div>';
 }
}
let activeCity = '';
function route(){
 const hash=location.hash.slice(1);
 const [kind,id,anchor]=hash.split('/');
 const city=kind==='city'&&cityById.get(id);
 if(city&&activeCity===id&&anchor&&document.getElementById(anchor)){
  document.getElementById(anchor).scrollIntoView({behavior:'smooth'});
  return;
 }
 const version=++requestId;
 if(city){activeCity=id;renderCity(city,version,anchor);return;}
 activeCity='';
 if(!document.querySelector('.home'))renderHome();
 if(hash==='regions'){
  document.getElementById('regions').focus({preventScroll:true});
  document.getElementById('regions').scrollIntoView({block:'start'});
 } else if(hash!=='main')window.scrollTo(0,0);
}
topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
window.addEventListener('scroll',()=>{topButton.hidden=window.scrollY<540;},{passive:true});
window.addEventListener('hashchange',route);
document.querySelector('.skip').addEventListener('click',event=>{
 event.preventDefault();
 main.focus();
 main.scrollIntoView();
});
route();
