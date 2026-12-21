# IPDL 홈페이지

한국공학대학교 지능형 예측·진단 연구실(IPDL) 홈페이지입니다. GitHub Pages로 무료 호스팅합니다.

## 폴더 구성

| 경로 | 내용 | 누가 고치나 |
|---|---|---|
| `data/publications.js` | 논문 목록 | **자동 생성** (직접 고치지 않음) |
| `data/publications-manual.json` | 심사 중 원고, 국문 제목, 대표 그림, 숨길 논문 | 필요할 때만 |
| `data/site-data.js` | 교수 정보, 멤버, 졸업생, 과제, 소식, 갤러리, 특허, 모집 안내 | 직접 / Claude |
| `assets/img/` | 로고, 사진, 갤러리, 논문 그림 | 직접 / Claude |
| `scripts/update-publications.ps1` | 논문 자동 수집 스크립트 | — |
| `.github/workflows/update-publications.yml` | 매주 월요일 자동 실행 설정 | — |

## 논문은 어떻게 자동으로 들어오나

`scripts/update-publications.ps1`이 다음 순서로 동작합니다.

1. **OpenAlex**(무료 공개 학술 DB)에서 방수식 교수님 저자 ID(`A5004655851`, `A5064255951`)의 논문을 모두 가져옵니다.
2. **ORCID**(`0000-0001-9041-6437`)에서 OpenAlex에 없는 논문을 보충합니다.
3. 중복을 정리한 뒤 국제/국내, 저널/학회로 자동 분류합니다.
4. `publications-manual.json`의 보충 정보를 합쳐 `data/publications.js`를 씁니다.

GitHub에 올린 뒤에는 **매주 월요일 새벽에 자동으로** 실행됩니다. 바로 갱신하려면 GitHub 저장소의 Actions 탭에서 "논문 목록 자동 갱신"을 열고 Run workflow를 누르면 됩니다.

> Google Scholar는 자동 수집을 차단하므로 쓰지 않습니다. 대신 ORCID에 논문을 등록해 두면 가장 확실하게 반영됩니다.

## 내 PC에서 직접 갱신

```powershell
powershell -ExecutionPolicy Bypass -File scripts/update-publications.ps1
```

## 자주 하는 수정

- **멤버 추가/졸업 처리**: `data/site-data.js`의 `members`, `alumni`. 사진은 `assets/img/people/`에 넣습니다.
- **소식 추가**: `news` 맨 위에 한 줄을 추가합니다.
- **갤러리 추가**: 사진을 `assets/img/gallery/`에 넣고 `gallery`에 항목을 추가합니다.
- **심사 중 논문 추가**: `publications-manual.json`의 `extra`. 출판되어 DB에 잡히면 그 항목은 지웁니다.
- **논문 숨기기·국문 제목·대표 그림**: `publications-manual.json`의 `overrides`(doi로 찾음).

- **국내 학술대회**: DBpia(저자 '방수식', 기계공학 동명이인 제외)에서 확인해 `publications-manual.json`의 `extra`에 넣습니다.
- **특허**: KIPRIS(발명자 '방수식')에서 확인해 `site-data.js`의 `patents`에 넣습니다. 출원이 등록되면 상태, 등록번호, 등록일을 고칩니다.
- **저널 Q등급·상위 %**: `site-data.js`의 `journals`에 있습니다. 매년 6월 JCR이 발표되면 IF와 상위 %를 고칩니다. Q등급은 상위 %로 자동 계산합니다.

## 표시 규칙

- 게재일은 Crossref의 실제 인쇄 출판일 기준입니다. 권·호가 아직 정해지지 않은 논문만 온라인 게재일로 표시합니다.
- 프리프린트(SSRN, arXiv 등)는 표시하지 않습니다. 심사 중 원고만 `status: "Under Review"`로 직접 넣습니다.

- 저자 중 **방수식 교수는 굵게**, IPDL 학생은 밑줄로 표시합니다. 학생은 `members`/`alumni`의 영문·국문 이름과 `aliases`로 찾습니다.
- 교신저자(*)는 `publications-manual.json`의 `corr`(0부터 센 저자 순번)로 지정합니다.
- 연구과제의 진행중·종료·예정은 `period`(예: `2024.10 – 2026.09`)를 보고 화면에서 자동으로 정합니다. `status`는 고칠 필요가 없습니다.

## 한글/영문 (KO / EN)

- 오른쪽 위 KO/EN 버튼으로 바꿉니다. 선택은 방문자 브라우저에 저장됩니다.
- 화면 문구는 `assets/js/site.js`, 데이터 문장(소식·과제·갤러리 등)의 영문은 `data/i18n-en.js` 사전에 있습니다.
- **소식·과제·갤러리를 새로 넣으면** `i18n-en.js`에도 같은 한글 문장을 왼쪽에, 영문을 오른쪽에 추가하세요. 빠지면 EN 화면에서 한글로 보입니다.
- 국내 논문·특허 제목은 원문(한글) 그대로 둡니다.
- 연구 Overview 그림은 `overview.svg`(한글)와 `overview-en.svg`(영문) 두 장입니다.

## 수정 후 반영이 안 보일 때

- GitHub Pages는 파일을 약 10분간 브라우저에 캐시합니다. 각 HTML의 `site.css`, `site.js` 등 링크 끝 `?v=숫자`를 바꾸면 바로 새 파일을 받습니다.
