/*
  IPDL 홈페이지 콘텐츠 데이터
  - 논문은 data/publications.js (자동 생성)에 있습니다.
  - 이 파일은 멤버·과제·소식·갤러리·특허 등 직접 관리하는 내용입니다.
  - 항목을 추가할 때는 기존 항목을 복사해서 값만 바꾸면 됩니다. (쉼표 주의)
*/
window.IPDL = {
  lab: {
    nameEn: "Intelligent Prognostics & Diagnostics Lab.",
    nameKo: "지능형 예측·진단 연구실",
    short: "IPDL",
    univ: "한국공학대학교",
    univEn: "Tech University of Korea",
    tagline: "데이터로 상태를 진단하고, 미래를 예측합니다.",
    intro: [
      "IPDL은 인공지능과 산업 센서 데이터를 바탕으로 설비의 상태를 진단하고 모니터링합니다.",
      "산업 인프라의 신뢰성을 높이는 진단 기술과 데이터 처리·분석 방법을 연구합니다."
    ],
    address: "경기도 시흥시 산기대학로 237 한국공학대학교 산학융합본부 509호",
    addressEn: "Room 509, Industry-University Convergence Center, 237 Sangidaehak-ro, Siheung-si, Gyeonggi-do 15073, Korea",
    studentRoom: "산학융합본부 721호",
    tel: "031-8041-0479",
    telIntl: "+82318041479",
    email: "bang@tukorea.ac.kr",
    scholar: "https://scholar.google.com/citations?user=7WJtSzgAAAAJ&hl=ko",
    orcid: "https://orcid.org/0000-0001-9041-6437"
  },

  professor: {
    nameKo: "방수식",
    nameEn: "Su Sik Bang",
    title: "Assistant Professor",
    dept: "Department of Electronics Engineering, Tech University of Korea",
    photo: "assets/img/people/professor.png",
    office: "산학융합본부 509호",
    education: [
      { period: "2015.03 – 2021.02", what: "Ph.D. in Electrical & Electronic Engineering (Combined M.S. & Ph.D.)", where: "Yonsei University, Seoul, Korea", note: "Advisor: Yong-June Shin" },
      { period: "2008.03 – 2015.02", what: "B.S. in Electrical & Electronic Engineering", where: "Yonsei University, Seoul, Korea", note: "Military Service: 2010.10 – 2012.08" },
      { period: "2006.03 – 2008.02", what: "Ulsan Science High School", where: "", note: "" }
    ],
    career: [
      { period: "2022 – Present", what: "Assistant Professor", where: "Department of Electronics Engineering, Tech University of Korea" },
      { period: "2021 – 2022", what: "Senior Researcher", where: "Korea Electronics Technology Institute (KETI)" }
    ],
    activities: [
      "Member, IEEE",
      "Associate Editor, Journal of Electrical Engineering & Technology",
      "편집위원, 대한전기학회 논문지",
      "학술이사, 대한전기학회 전기물성응용 부문회",
      "Reviewer for Numerous IEEE Transactions",
      "심의위원, 한국도시가스협회 단체표준심의위원회"
    ],
    honors: [
      { year: "2024", what: "한국공학대학교 우수교수상 (연구부문)" },
      { year: "2022–2026", what: "우수편집인상, 대한전기학회" }
    ]
  },

  research: [
    {
      no: "01",
      en: "Industrial Infrastructure Diagnostics & Monitoring",
      ko: "산업 인프라 진단 및 모니터링",
      image: "assets/img/research/research.png",
      text: "설비 진단 관련 원천 특허를 기반으로 연구를 확장하고, 인공지능을 접목해 진단 기술의 신뢰성과 성능을 높입니다. 신호 계측·처리·분석과 센서 최적화를 통해 산업 인프라의 상태를 파악합니다.",
      keywords: ["AI 기반 기술 고도화", "신호 계측·처리·분석", "센서 최적화", "유도초음파(GW-TFDR)", "반사파 계측법"],
      partners: "한국전자통신연구원, (주)그리드큐어"
    },
    {
      no: "02",
      en: "Industrial Data Processing & Analytics",
      ko: "산업 데이터 처리 및 분석",
      image: "assets/img/research/publications.png",
      text: "스마트공장과 설비의 다양한 센서에서 취득한 산업 데이터를 효과적으로 처리·분석합니다. AI 기반 데이터 처리와 IoT·센서 데이터 정제, 시각화 및 자동화 기술을 연구합니다.",
      keywords: ["AI 기반 데이터 처리", "IoT·센서 데이터 정제", "시계열 이상 탐지", "Edge AI", "시각화·자동화 플랫폼"],
      partners: "한국전자기술연구원, 한국전자통신연구원, (주)에이알"
    }
  ],

  /* 학생: group = "graduate"(대학원생) | "undergrad"(학부연구생)
     aliases = 논문 저자명에서 이 학생을 찾기 위한 영문 표기들 (공백·하이픈 무시) */
  members: [
    { id: "M001", nameKo: "이종재", nameEn: "Jong Jae Lee", group: "graduate", course: "Ph.D. Course", cohort: "1기", photo: "assets/img/people/M001.jpg", interests: ["Defect Detection Using AI", "Pipeline Diagnostic Using GW-TFDR", "Pipeline Monitoring System"] },
    { id: "M002", nameKo: "최영은", nameEn: "Young Eun Choi", group: "graduate", course: "M.S. Course", cohort: "1기", photo: "assets/img/people/M002.jpg", interests: ["Time Series Anomaly Detection", "Sensor Module Modeling"] },
    { id: "M003", nameKo: "정기범", nameEn: "Gi Bum Joung", aliases: ["Gibum Joung"], group: "graduate", course: "M.S. Course", cohort: "1.5기", award: "한국연구재단 석사과정생지원사업 선정", photo: "assets/img/people/M003.jpg", interests: ["Optimization of EMAT Architecture for GW-TFDR Pipeline Diagnostics", "Time-Frequency Domain Data Processing"] },
    { id: "M004", nameKo: "양동제", nameEn: "Dong Je Yang", group: "graduate", course: "M.S. Course", cohort: "1.5기", photo: "assets/img/people/M004.jpg", interests: ["Time Series Anomaly Detection", "Model Compression"] },
    { id: "M005", nameKo: "최현용", nameEn: "Hyun Yong Choi", group: "graduate", course: "M.S. Course", role: "Lab Leader", cohort: "2기", photo: "assets/img/people/M005.jpg", interests: ["Defect Detection Using AI", "Sensor Module Modeling", "Pipeline Gas Composition Estimation"] },
    { id: "M006", nameKo: "김관건", nameEn: "Kwan Geon Kim", aliases: ["Kwangeon Kim"], group: "graduate", course: "M.S. Course", cohort: "2기", photo: "assets/img/people/M006.jpg", interests: ["Pipeline Diagnostic Using GW-TFDR", "Pipeline Monitoring System"] },
    { id: "M007", nameKo: "박홍기", nameEn: "Hong Gi Park", aliases: ["Park Hong Gi"], group: "graduate", course: "M.S. Course", cohort: "2기", photo: "assets/img/people/M007.jpg", interests: ["Time-Frequency Domain Anomaly Diagnosis"] },
    { id: "M008", nameKo: "기나혜", nameEn: "Na Hye Ki", aliases: ["Nahye Ki"], group: "graduate", course: "M.S. Course", cohort: "2.5기", award: "한국연구재단 석사과정생연구장려금지원사업 선정", photo: "assets/img/people/M008.jpg", interests: ["Artificial Intelligence for Edge Computing", "Time Series Data Analysis"] },
    { id: "M009", nameKo: "김규동", nameEn: "Gyu Dong Kim", group: "graduate", course: "M.S. Course", cohort: "2.5기", photo: "assets/img/people/M009.jpg", interests: ["Time-Frequency Distribution Based Signal Processing"] },
    { id: "M010", nameKo: "조한나", nameEn: "Han Na Jo", group: "undergrad", course: "Undergraduate Researcher", cohort: "4기", photo: "assets/img/people/M010.jpg", interests: ["Artificial Intelligence"] },
    { id: "M011", nameKo: "천용재", nameEn: "Yong Jae Cheon", group: "undergrad", course: "Undergraduate Researcher", cohort: "4기", photo: "assets/img/people/M011.jpg", interests: ["Time-Frequency Domain Anomaly Diagnosis"] },
    { id: "M012", nameKo: "김준원", nameEn: "Jun Won Kim", group: "undergrad", course: "Undergraduate Researcher", cohort: "4.5기", photo: "assets/img/people/M012.jpg", interests: ["Time-Frequency Domain Anomaly Diagnosis"] }
  ],

  alumni: [
    { nameKo: "이슬인", nameEn: "Seul In Lee", degree: "M.S.", graduated: "2026.02", photo: "assets/img/people/M013.jpg", thesis: "Stochastic Defect Localization in Pipe Bends Considering Curved-Surface Guided Wave Propagation", next: "" }
  ],

  /* 과제: status = "진행중" | "완료" */
  projects: [
    { status: "진행중", title: "감지선 단선 위치 측정 정확도 향상 방안 연구", agency: "한국지역난방공사", period: "2026.08 – 2028.02", role: "참여연구원" },
    { status: "진행중", title: "액침냉각 데이터센터의 안전성 확보를 위한 냉각유 매질 기반 Self-Evolving 진단 프레임워크 개발", agency: "한국연구재단(NRF)", period: "2026.03 – 2031.02", role: "연구책임자" },
    { status: "진행중", title: "산업단지 환경 지능화를 위한 AI 내장형 입체 사물통신망 연구", agency: "한국공학대학교", period: "2026.03 – 2028.02", role: "참여연구원" },
    { status: "진행중", title: "초고감도 플렉시블 나노센서 기반 수 마이크로미터급 배관 균열 탐지 기술", agency: "한국공학대학교", period: "2026.03 – 2027.02", role: "연구책임자" },
    { status: "진행중", title: "정전없는 Energy Grid 구축을 위한, 정전이 필요없는 AI기반 반사파계측법이 적용된 IoT 진단기기 및 구독형 플랫폼 서비스", agency: "중소기업기술정보진흥원", period: "2025.06 – 2028.05", role: "참여연구원" },
    { status: "진행중", title: "Edge-Device 기반 실시간 진단 기능이 탑재된 스마트 항온항습기 개발", agency: "중소기업기술정보진흥원", period: "2024.10 – 2026.09", role: "(위탁)연구책임자" },
    { status: "진행중", title: "ICT혁신인재 4.0 - 산업단지 환경감시 및 재난방지를 위한 ICT융합 기술개발", agency: "정보통신기획평가원(IITP)", period: "2022.07 – 2026.12", role: "참여연구원" },
    { status: "진행중", title: "첨단분야 혁신융합대학사업 (지능형로봇분야)", agency: "한국연구재단(NRF)", period: "2022.04 – 2027.02", role: "참여연구원" },
    { status: "완료", title: "수소혼입 가스배관망을 위한 지능형 진단 및 모니터링 기술", agency: "한국연구재단(NRF)", period: "2023.06 – 2026.02", role: "연구책임자" },
    { status: "완료", title: "배관 결함 감시 알고리즘 현장 신뢰성 향상 연구", agency: "한국전자통신연구원(ETRI)", period: "2025.07 – 2025.10", role: "연구책임자" },
    { status: "완료", title: "수소 및 암모니아 배관을 위한 유도초음파 기반 모니터링 기술 개발", agency: "중소기업기술정보진흥원", period: "2024.08 – 2025.10", role: "(위탁)연구책임자" },
    { status: "완료", title: "실시간 배관 모니터링 센서 최적화 및 알고리즘 개발", agency: "한국전자통신연구원(ETRI)", period: "2024.11 – 2025.03", role: "연구책임자" },
    { status: "완료", title: "유도초음파 기반 배관 진단기술 고도화 및 시뮬레이션 구현", agency: "한국전자통신연구원(ETRI)", period: "2024.01 – 2024.07", role: "연구책임자" },
    { status: "완료", title: "유도초음파 기반 스팀배관 진단에 대한 연구", agency: "한국전자통신연구원(ETRI)", period: "2023.01 – 2023.04", role: "연구책임자" },
    { status: "완료", title: "인공지능 기반 연구 데이터 자동 분석 기술 개발", agency: "한국공학대학교 산학협력단", period: "2022.04 – 2024.03", role: "연구책임자" }
  ],

  /* 소식: 최신이 위로. tag = 수상 | 과제 | 논문 | 학술대회 | 연구지원 | 연구실 */
  news: [
    { date: "2026.09.12", tag: "수상", text: "최영은 연구원, ICEE 2026 Best Poster Presentation Award 수상" },
    { date: "2026.08.31", tag: "연구지원", text: "기나혜 연구원, 한국연구재단 석사과정생연구장려금지원사업 선정 (26.09–27.08, 12개월)" },
    { date: "2026.07.11", tag: "수상", text: "박혜영 연구원, 대한전기학회 제57회 하계학술대회 우수논문상 수상" },
    { date: "2026.07.08", tag: "학술대회", text: "대한전기학회 제57회 하계학술대회 참석 (IPDL 구성원 전원) 및 발표 (박혜영, 배민규)" },
    { date: "2026.03.13", tag: "과제", text: "\"액침냉각 데이터센터의 안전성 확보를 위한 냉각유 매질 기반 Self-Evolving 진단 프레임워크 개발\" 과제 선정 (한국연구재단-신진B)" },
    { date: "2026.01.09", tag: "논문", text: "최영은 연구원 1저자 논문, IEEE Transactions on Instrumentation and Measurement (JCR 상위 10%) 게재 확정", link: "https://doi.org/10.1109/TIM.2026.3660412" },
    { date: "2025.08.28", tag: "연구지원", text: "정기범 연구원, 한국연구재단 석사과정생지원사업 선정 (25.09–26.08, 12개월)" },
    { date: "2025.07.16", tag: "학술대회", text: "대한전기학회 제56회 하계학술대회 참석 (IPDL 구성원 전원) 및 발표 (양동제, 김관건, 박홍기, 기나혜)" },
    { date: "2025.07.10", tag: "과제", text: "\"배관 결함 감시 알고리즘 현장 신뢰성 향상 연구\" 과제 수주 (한국전자통신연구원)" },
    { date: "2024.12.13", tag: "연구지원", text: "김관건 연구원, 한국전자통신연구원 동계 연구연수생 합격 (25.01–02, 2개월 파견)" },
    { date: "2024.11.26", tag: "과제", text: "\"실시간 배관 모니터링 센서 최적화 및 알고리즘 개발\" 과제 수주 (한국전자통신연구원)" },
    { date: "2024.10.04", tag: "과제", text: "\"Edge-Device 기반 실시간 진단 기능이 탑재된 스마트 항온항습기 개발\" 과제 선정 (중소기업기술정보진흥원)" },
    { date: "2024.08.16", tag: "과제", text: "\"수소 및 암모니아 배관을 위한 유도초음파 기반 모니터링 기술 개발\" 과제 선정 (중소기업기술정보진흥원)" },
    { date: "2024.07.10", tag: "학술대회", text: "대한전기학회 제55회 하계학술대회 참석 (IPDL 구성원 전원) 및 발표 (이슬인, 최영은, 정기범)" },
    { date: "2024.06.11", tag: "연구지원", text: "최영은 연구원, 한국전자통신연구원 하계 연구연수생 합격 (24.07–08, 2개월 파견)" },
    { date: "2024.01.05", tag: "과제", text: "\"유도초음파 기반 배관 진단기술 고도화 및 시뮬레이션 구현\" 과제 수주 (한국전자통신연구원)" },
    { date: "2023.07.12", tag: "학술대회", text: "대한전기학회 제54회 하계학술대회 참석 (IPDL 구성원 전원) 및 발표 (이종재)" },
    { date: "2023.06.01", tag: "과제", text: "\"수소혼입 가스배관망을 위한 지능형 진단 및 모니터링 기술\" 과제 선정 (한국연구재단-기본연구)" },
    { date: "2023.04.20", tag: "논문", text: "방수식 교수 1저자 논문, IEEE Transactions on Industrial Electronics (JCR 상위 5%) 게재 확정", link: "https://doi.org/10.1109/TIE.2023.3274867" },
    { date: "2023.03.01", tag: "연구실", text: "지능형 예측·진단 연구실 정식 출범 (1기 대학원생 및 학부연구생)" }
  ],

  /* 갤러리: photos 는 assets/img/gallery 폴더의 파일 */
  gallery: [
    { date: "2026.08.14", title: "최영은 석사 졸업", desc: "", photos: ["g01-1.jpg", "g01-2.jpg", "g01-3.jpg"] },
    { date: "2026.07.08", title: "2026 대한전기학회 하계학술대회", desc: "박혜영, 배민규 학부연구생 논문 발표 · 박혜영 우수논문상 수상", photos: ["g02-1.jpg", "g02-2.jpg", "g02-3.jpg", "g02-4.jpg"] },
    { date: "2026.07.07", title: "The 17th ICUFN", desc: "기나혜 석사과정 국제학술대회 논문 발표", photos: ["g03-1.jpg", "g03-2.jpg"] },
    { date: "2026.07.05", title: "ICEE 2026", desc: "최영은 석사과정 국제학술대회 논문 발표", photos: ["g04-1.jpg", "g04-2.jpg"] },
    { date: "2026.02.20", title: "이슬인 석사 졸업", desc: "", photos: ["g05-1.jpg", "g05-2.jpg", "g05-3.jpg"] },
    { date: "2025.07.16", title: "2025 대한전기학회 하계학술대회", desc: "양동제 석사과정 · 기나혜, 김관건, 박홍기 학부연구생 논문 발표", photos: ["g06-1.jpg", "g06-2.jpg", "g06-3.jpg", "g06-4.jpg", "g06-5.jpg"] },
    { date: "2025.07.08", title: "The 16th ICUFN", desc: "이슬인 석사과정 국제학술대회 논문 발표", photos: ["g07-1.jpg", "g07-2.jpg", "g07-3.jpg"] },
    { date: "2025.05.19", title: "IEEE I2MTC 2025", desc: "최영은 석사과정 국제학술대회 논문 발표", photos: ["g08-1.jpg", "g08-2.jpg", "g08-3.jpg"] },
    { date: "2025.02.21", title: "제2회 스마트 설비 진단 기술 연구회 워크샵", desc: "이종재 석사과정 연구 내용 발표", photos: ["g09-1.jpg", "g09-2.jpg", "g09-3.jpg"] },
    { date: "2025.02.21", title: "이종재 석사 졸업", desc: "", photos: ["g10-1.jpg", "g10-2.jpg", "g10-3.jpg"] },
    { date: "2025.02.05", title: "2025 한국통신학회 동계종합학술발표회", desc: "최현용 학부연구생 논문 발표", photos: ["g11-1.jpg", "g11-2.jpg"] },
    { date: "2024.07.10", title: "2024 대한전기학회 하계학술대회", desc: "이슬인 석사과정 · 정기범, 최영은 학부연구생 논문 발표", photos: ["g12-1.jpg", "g12-2.jpg", "g12-3.jpg", "g12-4.jpg"] },
    { date: "2024.07.02", title: "The 15th ICUFN", desc: "이종재 석사과정 국제학술대회 논문 발표", photos: ["g13-1.jpg", "g13-2.jpg", "g13-3.jpg", "g13-4.jpg"] },
    { date: "2023.07.12", title: "2023 대한전기학회 하계학술대회", desc: "이종재 석사과정 논문 발표", photos: ["g14-1.jpg", "g14-2.jpg"] }
  ],

  /* 특허 (KIPRIS·Google Patents 확인, 2026.12.22)
     status = "등록" | "출원" / country = "대한민국" | "미국"
     appNo·appDate = 출원번호·출원일, regNo·regDate = 등록번호·등록일 (출원 상태면 비움)
     link 는 국내 특허면 비워도 출원번호로 KIPRIS DOI 링크를 자동으로 만듭니다. */
  patents: [
    { status: "등록", country: "대한민국", title: "디지털 액자에 이미지를 제공하는 전자 장치 및 이의 동작 방법", inventors: "방수식, 이종재, 정기범, 최영은, 이슬인, 박시은, 양동제 및 양지웅", appNo: "10-2024-0049241", appDate: "2024-04-12", regNo: "10-3013367", regDate: "2026-08-28", applicant: "한국공학대학교 산학협력단" },
    { status: "등록", country: "대한민국", title: "반사파 계측법을 이용한 케이블 진단 장치", inventors: "박대진, 손시호, 김남열, 장경훈, 신용준, 방수식, 이영호, 권구영 및 임호빈", appNo: "10-2020-0164721", appDate: "2020-11-30", regNo: "10-2984629", regDate: "2026-06-26", applicant: "엘에스전선 주식회사; 연세대학교 산학협력단" },
    { status: "등록", country: "대한민국", title: "반사파 계측법을 이용한 케이블 진단 장치 및 방법", inventors: "김남열, 손시호, 박대진, 장경훈, 신용준, 방수식, 이영호, 권구영 및 임호빈", appNo: "10-2020-0164720", appDate: "2020-11-30", regNo: "10-2978023", regDate: "2026-06-11", applicant: "엘에스전선 주식회사; 연세대학교 산학협력단" },
    { status: "등록", country: "대한민국", title: "반사파계측법을 위한 강화학습 기반 기준 신호 설계를 수행하는 신호 설계 장치 및 신호 설계 방법", inventors: "방수식", appNo: "10-2023-0110406", appDate: "2023-08-23", regNo: "10-2945328", regDate: "2026-03-24", applicant: "한국공학대학교 산학협력단" },
    { status: "출원", country: "대한민국", title: "압전 트랜스듀서 어레이", inventors: "신한솔, 방수식, 김선혁, 도윤미, 이슬인 및 최영은", appNo: "10-2025-0101664", appDate: "2025-07-25", applicant: "한국전자통신연구원" },
    { status: "등록", country: "대한민국", title: "산업용 IoT 디바이스의 전원 관리를 위한 일차전지 잔존용량 예측방법", inventors: "이승우, 권영민, 김성섭 및 방수식", appNo: "10-2021-0193808", appDate: "2021-12-31", regNo: "10-2868521", regDate: "2025-09-30", applicant: "한국전자기술연구원" },
    { status: "출원", country: "대한민국", title: "센서 장치, 배관 결함 모니터링 장치 및 방법", inventors: "김선혁, 방수식, 도윤미, 권순현, 신영미, 이상금, 이종재 및 이좌형", appNo: "10-2024-0017631", appDate: "2024-02-05", applicant: "한국전자통신연구원" },
    { status: "출원", country: "대한민국", title: "배관 시스템 결함 모니터링 시스템의 검출 능력 향상 방법", inventors: "", appNo: "10-2023-0057921", appDate: "2023-05", applicant: "", noLink: true },
    { status: "등록", country: "미국", title: "Multi-core cable fault classification system and method", inventors: "Y.-J. Shin and S. S. Bang", appNo: "US 16/999,272", appDate: "2020-08-21", regNo: "US 11,762,007", regDate: "2023-09-19", applicant: "Industry Academic Cooperation Foundation of Yonsei University", link: "https://patents.google.com/patent/US11762007B2" },
    { status: "등록", country: "대한민국", title: "마이데이터 관리 체계 기반의 에너지 빅데이터 시스템", inventors: "김성섭, 권영민, 이승우 및 방수식", appNo: "10-2021-0194204", appDate: "2021-12-31", regNo: "10-2508308", regDate: "2023-03-06", applicant: "한국전자기술연구원" },
    { status: "등록", country: "대한민국", title: "계량기 사용 환경 정보를 연계한 에너지 빅데이터 시스템 및 운영 관리 방법", inventors: "김성섭, 권영민, 이승우 및 방수식", appNo: "10-2021-0194201", appDate: "2021-12-31", regNo: "10-2479258", regDate: "2022-12-15", applicant: "한국전자기술연구원" },
    { status: "등록", country: "대한민국", title: "기온 보정 기반 전월 대비 가스 사용량 제공 방법", inventors: "방수식, 권영민, 이승우 및 김성섭", appNo: "10-2021-0193792", appDate: "2021-12-31", regNo: "10-2455121", regDate: "2022-10-12", applicant: "한국전자기술연구원" },
    { status: "등록", country: "미국", title: "Reflected-wave processing apparatus", inventors: "S.-H. Sohn, S.-C. Han, H.-S. Yang, S.-W. Yim, Y.-J. Shin, G.-S. Lee, S.-S. Bang, Y.-H. Lee and G.-Y. Kwon", appNo: "US 16/345,694", appDate: "2016-11-22", regNo: "US 10,942,210", regDate: "2021-03-09", applicant: "Korea Electric Power Corporation", link: "https://patents.google.com/patent/US10942210B2" },
    { status: "등록", country: "대한민국", title: "배관 고장 예측 장치 및 방법", inventors: "신용준, 방수식 및 이영호", appNo: "10-2019-0052359", appDate: "2019-05-03", regNo: "10-2193739", regDate: "2020-12-15", applicant: "연세대학교 산학협력단" },
    { status: "등록", country: "대한민국", title: "멀티코어 케이블 결함 분류 시스템 및 방법", inventors: "신용준 및 방수식", appNo: "10-2019-0102640", appDate: "2019-08-21", regNo: "10-2180748", regDate: "2020-11-13", applicant: "연세대학교 산학협력단" },
    { status: "등록", country: "대한민국", title: "시간 영역 반사파 계측법 및 일반 회귀 신경망을 이용한 케이블 모델링 시스템 및 방법", inventors: "신용준, 권구영, 방수식, 이건석 및 이영호", appNo: "10-2019-0085241", appDate: "2019-07-15", regNo: "10-2163619", regDate: "2020-09-29", applicant: "연세대학교 산학협력단" },
    { status: "등록", country: "대한민국", title: "반사파 처리 장치", inventors: "손송호, 한상철, 양형석, 임성우, 신용준, 이건석, 방수식, 이영호 및 권구영", appNo: "10-2016-0142899", appDate: "2016-10-31", regNo: "10-2014582", regDate: "2019-08-20", applicant: "한국전력공사" },
    { status: "등록", country: "대한민국", title: "반사파 처리 장치", inventors: "손송호, 신용준, 양형석, 임성우, 한상철, 권구영, 방수식, 이건석 및 이영호", appNo: "10-2017-0105092", appDate: "2017-08-18", regNo: "10-1958299", regDate: "2019-03-08", applicant: "한국전력공사" },
    { status: "등록", country: "대한민국", title: "전기적 신호를 이용한 구조물 보강재 진단 방법 및 장치", inventors: "임윤묵, 신용준, 방수식 및 윤승현", appNo: "10-2017-0048955", appDate: "2017-04-17", regNo: "10-1904320", regDate: "2018-09-27", applicant: "연세대학교 산학협력단" }
  ],

  /* 저널 지표 (JCR 최신 기준). top = JCR 상위 %(JIF 백분위 기준), Q등급은 자동 계산
     (상위 25% 이하 Q1, 50% 이하 Q2, 75% 이하 Q3, 그 외 Q4).
     names 는 논문 DB에 찍히는 저널명 표기들입니다. 매년 6월 JCR 발표 후 갱신하세요. */
  journals: [
    { names: ["IEEE Transactions on Industrial Electronics"], publisher: "IEEE", index: "SCIE", if: 7.4, top: 4.3 },
    { names: ["IEEE Transactions on Instrumentation and Measurement"], publisher: "IEEE", index: "SCIE", if: 7.0, top: 5.6 },
    { names: ["Measurement"], publisher: "Elsevier", index: "SCIE", if: 6.1, top: 10.3 },
    { names: ["IEEE Sensors Journal"], publisher: "IEEE", index: "SCIE", if: 4.5, top: 24.1 },
    { names: ["IEEE Access"], publisher: "IEEE", index: "SCIE", if: 3.6, top: 41.8, check: "JCR 2024 기준 값, 최신 값 확인 필요" },
    { names: ["IEEE Transactions on Applied Superconductivity"], publisher: "IEEE", index: "SCIE", if: 1.8, top: 72.0 },
    { names: ["Physica C: Superconductivity and its Applications", "Physica C Superconductivity"], publisher: "Elsevier", index: "SCIE", if: 1.5, top: 75.9 }
  ],

  joinUs: {
    asOf: "2026.09.03",
    openings: [
      { title: "4.5기 학부연구생", desc: "2026년 기준 3·4학년 대상 · 2026년 9월 현재 모집 중" },
      { title: "5기 학부연구생 인턴", desc: "2027년 기준 3학년 진학자 대상 · 2026년 9월 현재 모집 중" }
    ],
    requirement: "직전 학기 학점 평량평균 3.25 / 4.5 이상",
    process: ["지원 의사 전달", "1차 면담", "지원서 제출", "2차 면담 또는 발표평가", "합격자 안내"]
  }
};
