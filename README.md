# 우리나라 도시 탐구 여행

초등학교 4학년 사회 「다양한 환경과 삶의 모습」 탐구 자료입니다. 학생은 지도·검색·지역별 목록에서 도시를 선택한 뒤, 인구·교통·산업·도시의 특징을 읽고 생활 모습을 스스로 추론할 수 있습니다.

## 컴퓨터에서 미리 보기

압축을 풀고 이 폴더의 `index.html`을 브라우저에서 엽니다. 같은 폴더 구조 안에 지도, 조사 자료, 사진이 있으면 작동합니다. 인터넷은 외부 자료 출처를 열 때 필요합니다.

## GitHub Pages에 올리기

1. GitHub에 로그인해 [새 저장소](https://github.com/new)를 만듭니다. 예시 이름은 `korea-city-explorer`입니다. GitHub 무료 계정에서는 공개 저장소를 선택합니다.
2. 저장소의 **Add file → Upload files**에서 이 폴더 안의 `index.html`, `assets`, `data`, `images`, `README.md`를 함께 끌어 놓고 **Commit changes**를 누릅니다. `index.html`이 저장소 첫 화면에 보이도록 올립니다. ZIP 파일은 먼저 압축을 풉니다.
3. 같은 저장소에서 **Settings → Pages**로 이동합니다. **Source**에서 **Deploy from a branch**, 브랜치 **main**, 폴더 **/(root)**를 선택하고 **Save**를 누릅니다.
4. 배포가 완료되면 **Settings → Pages**에 표시되는 주소를 열어 봅니다. 예시 형식은 `https://계정명.github.io/korea-city-explorer/`입니다. 이 주소로 학생은 로그인 없이 접속할 수 있습니다.

[GitHub Pages 공식 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 도시 자료 수정하기

- `data/cities/`의 각 파일에는 도시 한 곳의 인구, 사진 정보, 교통, 산업, 도시의 특징, 생각해 보기 질문이 들어 있습니다. `text`가 학생에게 보이는 설명이고 `source`와 `label`은 출처 주소와 이름입니다.
- `data/catalog.js`에서는 도시 이름과 소개, 지역 분류, 위·경도, 지도에 보이는 점과 이름표 위치를 바꿀 수 있습니다. 도시를 추가하려면 기존 도시 파일 하나를 복사해 새 ID로 바꾼 뒤 목록에도 같은 ID를 추가합니다. 지도는 760×680 좌표이며 경도가 `lon`, 위도가 `lat`일 때 점의 좌표는 `x = 115 + (lon - 125.4) × 130`, `y = 527 - (lat - 34.4) × 125`로 계산합니다. `lx`, `ly`는 이름표 위치입니다. 모바일 지도에서 이름표가 겹치지 않는지 확인하세요.
- 인구를 새 달 자료로 갱신할 때는 22개 도시의 인구수, `data/catalog.js`의 `period`와 근거 CSV를 함께 바꿉니다. 인구를 만 명 단위로 반올림하는 표시는 자동으로 갱신됩니다.
- 새 사진은 `images/`에 넣고 도시 파일의 `file`, `caption`, `author`, `link`, `license`, `licenseUrl`을 수정합니다. 사진 원본과 재사용 허가를 먼저 확인하세요.

## 통계와 지도

- 인구는 행정안전부의 2026년 11월 말 **주민등록 인구 및 세대현황**에서 각 도시의 총인구수를 가져왔습니다. 외국인은 집계에서 제외됩니다. 사이트에 사용한 원본 행을 `data/population-2026-11.csv`에 담았습니다. [행정안전부 주민등록 인구통계](https://jumin.mois.go.kr/statMonth.do)
- 2026년 7월 1일 전남광주통합특별시가 출범했습니다. 광주의 조사 범위는 옛 광주광역시의 동구·서구·남구·북구·광산구입니다. 주민등록인구는 해당 5개 구를 합산했습니다. 여수와 목포는 각 시의 주민등록인구, 제주는 제주시의 주민등록인구입니다. [행정안전부 행정구역 통합 안내](https://www.mois.go.kr/frt/bbs/type010/commonSelectBoardArticle.do?bbsId=BBSMSTR_000000000008&nttId=126845)
- 지도 윤곽은 geoBoundaries에 공개된 Natural Earth의 2021년 자료를 학습용으로 가공했습니다. 색은 사이트에서 사용하는 탐구 권역을 나타냅니다. 점은 도시 중심부의 위치이며, 겹침을 줄이기 위해 이름표에 연결선을 사용했습니다. [geoBoundaries 지도 자료](https://www.geoboundaries.org/api/current/gbOpen/KOR/ADM1/) · [Natural Earth 이용 조건](https://www.naturalearthdata.com/about/terms-of-use/)
- 각 도시에서 항목별 원문과 사진의 원본·저작자·이용허락을 확인할 수 있습니다. 사이트 사진은 빠르게 열리도록 크기와 파일 형식을 조정했습니다.

사이트는 별도 서비스나 API 키 없이 작동합니다. 학생의 입력은 현재 페이지의 도시 검색에만 사용됩니다. 학교 태블릿에서는 기본 브라우저로 공유 주소를 열면 됩니다.
