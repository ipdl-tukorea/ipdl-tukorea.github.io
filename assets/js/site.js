/* IPDL 홈페이지 렌더링 스크립트
   - 콘텐츠: data/site-data.js (window.IPDL), data/publications.js (window.IPDL_PUBLICATIONS)
   - 각 HTML 파일의 <body data-page="..."> 값에 따라 본문을 그립니다. */
(function () {
  'use strict';
  const D = window.IPDL;

  /* 언어: KO(기본) / EN. 선택은 브라우저에 저장. 영문은 data/i18n-en.js 사전 사용 */
  let LANG = 'ko';
  try { LANG = localStorage.getItem('ipdl-lang') === 'en' ? 'en' : 'ko'; } catch (e) { /* 저장소 차단 시 KO */ }
  const EN = LANG === 'en';
  const DICT = window.IPDL_EN || {};
  const tr = s => (EN && s && DICT[s]) || s;          // 데이터 문장 번역
  const T = (ko, en) => (EN ? en : ko);                 // 화면 문구
  const nameOf = m => EN ? (m.nameEn || m.nameKo) : m.nameKo;
  const cohortOf = c => !c ? '' : EN ? 'Cohort ' + String(c).replace('기', '') : c;
  document.documentElement.lang = LANG;

  /* 연구과제 상태: period("YYYY.MM – YYYY.MM")와 오늘 날짜로 자동 판단 (예정 / 진행중 / 종료) */
  (function () {
    const now = new Date();
    const ym = now.getFullYear() * 100 + now.getMonth() + 1;
    const rank = { '진행중': 0, '예정': 1, '종료': 2 };
    (D.projects || []).forEach(p => {
      const m = String(p.period || '').match(/(\d{4})\.(\d{1,2})\D+(\d{4})\.(\d{1,2})/);
      if (!m) return;
      p._s = +m[1] * 100 + +m[2]; p._e = +m[3] * 100 + +m[4];
      p.status = ym < p._s ? '예정' : ym > p._e ? '종료' : '진행중';
    });
    D.projects.sort((a, b) => (rank[a.status] ?? 3) - (rank[b.status] ?? 3)
      || (a.status === '종료' ? (b._e || 0) - (a._e || 0) : (b._s || 0) - (a._s || 0)));
  })();
  const P = (window.IPDL_PUBLICATIONS && window.IPDL_PUBLICATIONS.items) || [];
  const page = document.body.dataset.page;

  const NAV = [
    ['index.html', 'Home', 'home'],
    ['research.html', 'Research', 'research'],
    ['professor.html', 'Professor', 'professor'],
    ['members.html', 'Members', 'members'],
    ['projects.html', 'Projects', 'projects'],
    ['publications.html', 'Publications', 'publications'],
    ['news.html', 'News', 'news'],
    ['gallery.html', 'Gallery', 'gallery'],
    ['contact.html', 'Join & Contact', 'contact']
  ];

  const CAT = EN ? {
    ij: 'International Journals', ic: 'International Conferences', dj: 'Domestic Journals', dc: 'Domestic Conferences', ms: 'Under Review', etc: 'Others'
  } : {
    ij: '국제 저널', ic: '국제 학술대회', dj: '국내 저널', dc: '국내 학술대회', ms: '심사 중', etc: '기타'
  };
  const MONTHS = ['', 'Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = sel => document.querySelector(sel);
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z\uac00-\ud7a3]/g, '');

  /* ---------- 저자명 강조 (교수님 굵게, 학생 밑줄) ---------- */
  const PROF_KEYS = new Set([norm('Su Sik Bang'), norm('Su-Sik Bang'), norm('방수식'), norm('S. S. Bang')]);
  const STUDENT_KEYS = new Set();
  D.members.concat(D.alumni).forEach(m => {
    [m.nameEn, m.nameKo].concat(m.aliases || []).forEach(n => {
      if (!n) return;
      STUDENT_KEYS.add(norm(n));
      // "Jong Jae Lee" ↔ "Jongjae Lee" ↔ "Lee Jong Jae" 모두 허용
      const parts = n.split(/\s+/);
      if (parts.length >= 2 && /[a-z]/i.test(n)) STUDENT_KEYS.add(norm(parts[parts.length - 1] + parts.slice(0, -1).join('')));
    });
  });

  function authorsHtml(p) {
    const list = p.authors || [];
    const corr = new Set(p.corr || []);
    const parts = list.map((a, i) => {
      const k = norm(a);
      let h = esc(a);
      if (PROF_KEYS.has(k)) h = '<b>' + h + '</b>';
      else if (STUDENT_KEYS.has(k)) h = '<u>' + h + '</u>';
      if (corr.has(i)) h += '*';
      return h;
    });
    if (parts.length <= 1) return parts.join('');
    const ko = list.some(a => /[\uac00-\ud7a3]/.test(a));
    const last = ko ? ' 및 ' : (parts.length > 2 ? ', and ' : ' and ');
    return parts.slice(0, -1).join(', ') + last + parts[parts.length - 1];
  }

  /* 특허 발명자 문자열("A, B 및 C")에도 같은 강조 적용 */
  function namesHtml(str) {
    return esc(str).split(/(,\s*|\s+및\s+|\s+and\s+)/).map(tok => {
      const k = norm(tok);
      if (!k || /^(,|및|and)$/.test(tok.trim())) return tok;
      if (PROF_KEYS.has(k) || /bang$/.test(k) && /^s/.test(k)) return '<b>' + tok + '</b>';
      if (STUDENT_KEYS.has(k)) return '<u>' + tok + '</u>';
      return tok;
    }).join('');
  }

  /* 저널 지표: Q등급 + JCR 상위 % + IF */
  const JMAP = {};
  (D.journals || []).forEach(j => j.names.forEach(n => { JMAP[norm(n)] = j; }));
  const quart = top => top <= 25 ? 1 : top <= 50 ? 2 : top <= 75 ? 3 : 4;
  function metricsHtml(p) {
    if (p.category === 'ij') {
      const j = JMAP[norm(p.venue)];
      if (!j) return '';
      const q = quart(j.top);
      const pub = j.publisher ? `<span class="publisher publisher-${esc(j.publisher.toLowerCase())}">${esc(j.publisher)}</span>` : '';
      return `<div class="metrics">${pub}<span class="q q${q}">Q${q}</span><span>${T('JCR 상위 ' + j.top + '%', 'JCR Top ' + j.top + '%')}</span><span>IF ${j.if.toFixed(1)}</span><span class="idx">${esc(j.index)}</span></div>`;
    }
    if (p.index) return `<div class="metrics">${String(p.index).split('·').map(s => s.trim()).filter(Boolean)
      .map(s => `<span class="idx ${/scopus/i.test(s) ? 'scopus' : /우수/.test(s) ? 'kci best' : 'kci'}">${esc(s)}</span>`).join('')}</div>`;
    return '';
  }

  function venueHtml(p) {
    const bits = ['<i>' + esc(p.venue || '') + '</i>'];
    if (p.status) bits.push(esc(p.status));
    if (p.volume) bits.push('vol. ' + esc(p.volume));
    if (p.issue) bits.push('no. ' + esc(p.issue));
    // IEEE 저널의 '1-5' 같은 값은 실제 쪽수가 아니라 논문 내부 쪽수이므로 표시하지 않음
    const pg = String(p.pages || '');
    if (pg && !/^1-\d+$/.test(pg)) bits.push(/^Art/.test(pg) ? esc(pg) : (pg.includes('-') ? 'pp. ' : 'p. ') + esc(pg));
    if (p.year && p.category !== 'ms') {
      const ko = p.category === 'dj' || p.category === 'dc';
      bits.push(ko ? p.year + (p.month ? '. ' + String(p.month).padStart(2, '0') + '.' : '.') : (p.month ? MONTHS[p.month] + ' ' : '') + p.year);
    }
    return bits.join(', ');
  }

  const pubLink = p => p.doi ? 'https://doi.org/' + p.doi : (p.url || '');

  /* ---------- 공통 레이아웃 ---------- */
  function header() {
    const links = NAV.map(([href, label, key]) =>
      `<a href="${href}"${key === page ? ' class="active" aria-current="page"' : ''}>${label}</a>`).join('');
    const el = document.createElement('header');
    el.className = 'site-header';
    el.innerHTML = `<div class="bar">
      <a class="brand" href="index.html" aria-label="${esc(T(D.lab.nameKo + ' 홈', 'IPDL Home'))}"><img class="sym" src="assets/img/mark-navy.png" alt=""><img class="wm" src="assets/img/wordmark-navy.png" alt="IPDL — Intelligent Prognostics &amp; Diagnostics Lab."></a>
      <button class="menu-btn" aria-label="${T('메뉴 열기', 'Open menu')}" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav" aria-label="${T('주 메뉴', 'Main menu')}">${links}</nav>
      <div class="lang" role="group" aria-label="Language"><button data-l="ko" aria-pressed="${!EN}">KO</button><button data-l="en" aria-pressed="${EN}">EN</button></div></div>`;
    document.body.prepend(el);
    const skip = document.createElement('a');
    skip.className = 'skip'; skip.href = '#main'; skip.textContent = T('본문 바로가기', 'Skip to content');
    document.body.prepend(skip);
    const btn = el.querySelector('.menu-btn'), nav = el.querySelector('.nav');
    btn.onclick = () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); };
    el.querySelectorAll('.lang button').forEach(b => b.onclick = () => {
      if (b.dataset.l === LANG) return;
      try { localStorage.setItem('ipdl-lang', b.dataset.l); } catch (e) { /* 무시 */ }
      location.reload();
    });
  }

  function footer() {
    const L = D.lab;
    const el = document.createElement('footer');
    el.className = 'site-footer';
    el.innerHTML = `<div class="wrap">
      <div>
        <div class="brand foot"><img class="sym" src="assets/img/mark-white.png" alt=""><img class="wm" src="assets/img/wordmark-white.png" alt="IPDL — Intelligent Prognostics &amp; Diagnostics Lab."></div>
        <div>${EN ? esc(L.nameEn + ', ' + L.univEn) : esc(L.univ) + ' ' + esc(L.nameKo)}</div>
        <div>${esc(EN ? L.addressEn : L.address)}</div>
        <div>T. ${esc(EN ? '+82-31-8041-0479' : L.tel)} · E. <a href="mailto:${esc(L.email)}">${esc(L.email)}</a></div>
      </div>
      <nav class="fnav" aria-label="${T('하단 메뉴', 'Footer menu')}">${NAV.slice(1).map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</nav>
      <div class="copy">© ${new Date().getFullYear()} ${esc(L.nameEn)}, ${esc(L.univEn)}. All rights reserved.</div>
    </div>`;
    document.body.append(el);
  }

  function pageHead(eyebrow, title, sub) {
    return `<section class="page-head"><div class="wrap"><div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div></section>`;
  }

  const main = () => $('#main');

  /* ---------- Home ---------- */
  // 연구 분야 그림: site-data.js의 research 순서와 같음 (그리는 코드는 home-visuals.js)
  const AREA_ART = [['tfr', T('입사파와 결함 반사파의 시간-주파수 분포', 'Time-frequency distribution of the incident wave and the defect reflection')], ['ridges', T('여러 센서 채널의 시계열에서 나타난 이상 징후', 'An anomaly appearing across multi-channel sensor data')]];
  const ART_WORDS = { found: T('결함 탐지', 'Defect detected'), incident: T('입사파', 'Incident wave'), reflected: T('결함 반사파', 'Defect reflection'), anomaly: T('이상 징후', 'Anomaly') };
  const areaArt = i => `<canvas class="art" role="img" aria-label="${AREA_ART[i][1]}"></canvas>`;
  const drawAreas = () => document.querySelectorAll('.art').forEach((c, i) => window.IPDL_VISUALS[AREA_ART[i][0]](c, ART_WORDS));

  function renderHome() {
    const L = D.lab;
    const ongoing = D.projects.filter(p => p.status === '진행중');
    main().innerHTML = `
      <section class="hero"><canvas class="hero-art" aria-hidden="true"></canvas><div class="wrap">
        <h1>Intelligent Prognostics<br>&amp; Diagnostics Lab.</h1>
        <div class="ko">${EN ? 'Tech University of Korea' : esc(L.univ) + ' · ' + esc(L.nameKo)}</div>
        <p class="tagline">${esc(tr(L.tagline))}</p>
        <p class="intro">${L.intro.map(s => esc(tr(s))).join(' ')}</p>
        <div class="actions"><a class="btn" href="research.html">${T('연구 분야 보기 →', 'Our Research →')}</a><a class="btn ghost" href="contact.html">${T('모집 안내', 'Join Us')}</a></div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="sec-title"><div><h2>Research Areas</h2><div class="sub">${T('산업 인프라의 상태진단·모니터링과 센서 데이터 분석 기술을 연구합니다.', 'We study condition diagnosis and monitoring of industrial infrastructure and sensor data analytics.')}</div></div><a class="more" href="research.html">${T('자세히 →', 'More →')}</a></div>
        <div class="areas">${D.research.map((a, i) => `
          <article class="card area">${areaArt(i)}<div class="body">
            <h3>${esc(EN ? a.en : a.ko)}</h3>${EN ? '' : `<div class="en">${esc(a.en)}</div>`}<p>${esc(tr(a.text))}</p>
            <div class="kw">${a.keywords.map(k => `<span class="tag">${esc(tr(k))}</span>`).join('')}</div></div></article>`).join('')}
        </div>
      </div></section>

      <section class="section soft"><div class="wrap home-grid">
        <div>
          <div class="sec-title"><h2>Lab News</h2><a class="more" href="news.html">${T('전체 소식 →', 'All News →')}</a></div>
          <ul class="news-list">${D.news.slice(0, 6).map(n => `<li><span class="date">${esc(n.date)}</span><span><span class="tag">${esc(tr(n.tag))}</span>${esc(tr(n.text))}</span></li>`).join('')}</ul>
        </div>
        <div>
          <div class="sec-title"><h2>Ongoing Projects</h2><a class="more" href="projects.html">${T('전체 과제 →', 'All Projects →')}</a></div>
          <ul class="proj-mini">${ongoing.slice(0, 6).map(p => `<li><span class="t">${esc(tr(p.title))}</span><span class="a">${esc(tr(p.agency))}</span></li>`).join('')}</ul>
        </div>
      </div></section>

      <section class="section"><div class="wrap"><div class="join-band">
        <div><h2>Join IPDL</h2><p>${T('예측·진단 연구를 함께할 대학원생과 학부연구생을 기다립니다.', 'We are looking for graduate students and undergraduate researchers to join our prognostics and diagnostics research.')}</p></div>
        <a class="btn" href="contact.html" style="background:#fff;color:var(--navy)">${T('모집 안내 보기 →', 'How to Join →')}</a>
      </div></div></section>`;
    window.IPDL_VISUALS.pipe($('.hero-art'), ART_WORDS);
    drawAreas();
  }

  /* ---------- Research ---------- */
  function renderResearch() {
    main().innerHTML = pageHead('Research', 'Research Areas', T('산업 인프라 진단 · 센서 신호 분석 · 인공지능', 'Infrastructure Diagnostics · Sensor Signal Analysis · Artificial Intelligence')) + `
      <section class="section"><div class="wrap">
        ${D.research.map((a, i) => `<div class="area-detail">
          ${areaArt(i)}
          <div><div class="num">${esc(a.no)}</div><h2>${esc(EN ? a.en : a.ko)}</h2>${EN ? '' : `<div class="en">${esc(a.en)}</div>`}
            <p>${esc(tr(a.text))}</p>
            <div class="kw">${a.keywords.map(k => `<span class="tag">${esc(tr(k))}</span>`).join('')}</div>
            <p class="partners"><b>${T('연구 파트너', 'Partners')}</b> · ${esc(tr(a.partners))}</p></div></div>`).join('')}
        <div class="sec-title" style="margin-top:48px"><h2>Overview</h2></div>
        <img class="overview-img" src="assets/img/research/overview${EN ? '-en' : ''}.svg?v=4" alt="${T('연구 흐름(계측, 신호·데이터 처리, AI 진단·예측, 산업 현장 적용)과 Wave 기반 진단 기술, 산업 데이터 처리 두 연구 분야 및 협력 연구기관', 'Research flow (sensing, signal processing, AI diagnosis and prognosis, field deployment) and our two research areas with partner institutions')}">
      </div></section>`;
    drawAreas();
  }

  /* ---------- Professor ---------- */
  function renderProfessor() {
    const p = D.professor, L = D.lab;
    const row = r => `<div class="cv-row"><div class="p">${esc(r.period)}</div><div><div class="w">${esc(r.what)}</div>${r.where ? `<div>${esc(r.where)}</div>` : ''}${r.note ? `<div class="s">${esc(r.note)}</div>` : ''}</div></div>`;
    main().innerHTML = pageHead('People', 'Professor', T(`${p.nameKo} 교수 · ${p.nameEn}`, `Prof. ${p.nameEn}`)) + `
      <section class="section"><div class="wrap">
        <div class="prof">
          <img src="${p.photo}" alt="${esc(T(p.nameKo + ' 교수', 'Prof. ' + p.nameEn))}">
          <div>
            <div class="label">Principal Investigator</div>
            <h2>${EN ? esc(p.nameEn) + '<small>Ph.D.</small>' : esc(p.nameKo) + '<small>' + esc(p.nameEn) + ', Ph.D.</small>'}</h2>
            <div class="pos">${esc(p.title)}</div>
            <div class="dept">${esc(p.dept)}</div>
            <dl class="info">
              <dt>E-mail</dt><dd><a href="mailto:${esc(L.email)}">${esc(L.email)}</a></dd>
              <dt>Tel</dt><dd><a href="tel:${esc(L.telIntl)}">${esc(L.tel)}</a></dd>
              <dt>Office</dt><dd>${esc(L.addressEn)}</dd>
            </dl>
            <div class="links"><a href="${esc(L.scholar)}" target="_blank" rel="noopener">Google Scholar ↗</a><a href="${esc(L.orcid)}" target="_blank" rel="noopener">ORCID ↗</a><a href="publications.html">Publications →</a></div>
          </div>
        </div>
        <div class="two-col">
          <div class="cv-block"><h3>Education</h3>${p.education.map(row).join('')}</div>
          <div class="cv-block"><h3>Work Experience</h3>${p.career.map(row).join('')}</div>
        </div>
        <div class="two-col">
          <div class="cv-block"><h3>Professional Activities</h3>${p.activities.map(a => `<div class="cv-row" style="grid-template-columns:1fr">${esc(tr(a))}</div>`).join('')}</div>
          <div class="cv-block"><h3>Honors &amp; Awards</h3>${p.honors.map(h => `<div class="cv-row"><div class="p">${esc(h.year)}</div><div>${esc(tr(h.what))}</div></div>`).join('')}</div>
        </div>
      </div></section>`;
  }

  /* ---------- Members (벤치마크 배치: Current / Alumni 탭, 구분별 2열 가로 카드) ---------- */
  function renderMembers() {
    const nophoto = `<div class="nophoto">${T('사진 준비 중', 'Photo coming soon')}</div>`;
    const nameH = m => EN ? esc(m.nameEn) : `${esc(m.nameKo)}<small>${esc(m.nameEn)}</small>`;
    const card = m => `<article class="mcard">
        ${m.photo ? `<img src="${m.photo}" alt="${esc(nameOf(m))}" loading="lazy">` : nophoto}
        <div>
          <h3>${nameH(m)}</h3>
          <div class="course">${esc(m.course)}${m.role ? ' · ' + esc(m.role) : ''}${m.cohort ? ' · ' + esc(cohortOf(m.cohort)) : ''}</div>
          ${m.award ? `<div class="award">${esc(tr(m.award))}</div>` : ''}
          ${m.interests && m.interests.length ? `<div class="lbl">Research Interests</div><div class="val">${m.interests.map(esc).join(' · ')}</div>` : ''}
          ${m.email ? `<div class="lbl">E-mail</div><div class="val"><a href="mailto:${esc(m.email)}">${esc(m.email)}</a></div>` : ''}
        </div></article>`;
    const alumCard = a => `<article class="mcard">
        ${a.photo ? `<img src="${a.photo}" alt="${esc(nameOf(a))}" loading="lazy">` : nophoto}
        <div>
          <h3>${nameH(a)}</h3>
          <div class="course">${esc(a.degree)} · ${EN ? 'Graduated ' + esc(a.graduated) : esc(a.graduated) + ' 졸업'}</div>
          ${a.thesis ? `<div class="lbl">Thesis</div><div class="val">${esc(a.thesis)}</div>` : ''}
          ${a.next ? `<div class="lbl">Current</div><div class="val">${esc(a.next)}</div>` : ''}
        </div></article>`;
    const group = (title, list, soft) => list.length ? `<section class="mgroup${soft ? ' soft' : ''}"><div class="wrap">
        <h2 class="mgroup-h">${title}</h2><div class="mgrid">${list.map(card).join('')}</div></div></section>` : '';

    main().innerHTML = pageHead('People', 'Members', T(`연구실 재학생(대학원생, 학부연구생)과 졸업생입니다. · 학생연구실 ${D.lab.studentRoom}`, `Current graduate and undergraduate researchers and alumni · Student office: ${tr(D.lab.studentRoom)}`)) + `
      <div class="wrap" style="padding-top:36px"><div class="tabs" role="tablist" aria-label="${T('구성원 구분', 'Member groups')}">
        <button role="tab" data-g="current" aria-selected="true">Current Members</button>
        <button role="tab" data-g="alumni" aria-selected="false">Alumni</button></div></div>
      <div id="mlist"></div>`;
    const render = g => {
      if (g === 'alumni') {
        $('#mlist').innerHTML = D.alumni.length
          ? `<section class="mgroup"><div class="wrap"><h2 class="mgroup-h">Alumni</h2><div class="mgrid">${D.alumni.map(alumCard).join('')}</div></div></section>`
          : `<div class="wrap"><p class="empty">${T('졸업생 정보는 구성원이 학위를 마치면 이곳에 추가됩니다.', 'Alumni will be listed here as members graduate.')}</p></div>`;
        return;
      }
      $('#mlist').innerHTML =
        group('Graduate Students', D.members.filter(m => m.group === 'graduate'), false) +
        group('Undergraduate Researchers', D.members.filter(m => m.group === 'undergrad'), true);
    };
    document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
      document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
      render(b.dataset.g);
    });
    render(location.hash === '#alumni' ? 'alumni' : 'current');
    if (location.hash === '#alumni') document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', x.dataset.g === 'alumni'));
  }

  /* ---------- Projects ---------- */
  function renderProjects() {
    main().innerHTML = pageHead('Research', 'Projects', T('수행 중이거나 수행한 연구과제', 'Ongoing and completed research projects')) + `
      <section class="section"><div class="wrap">
        <div class="tabs" role="tablist">${['전체', '진행중', '예정', '종료'].filter(s => s === '전체' || D.projects.some(p => p.status === s)).map((s, i) => `<button role="tab" data-s="${s}" aria-selected="${i === 0}">${tr(s)}<span class="n">${s === '전체' ? D.projects.length : D.projects.filter(p => p.status === s).length}</span></button>`).join('')}</div>
        <div class="projects" id="plist"></div></div></section>`;
    const render = s => {
      const list = D.projects.filter(p => s === '전체' || p.status === s);
      $('#plist').innerHTML = list.map(p => `<div class="project">
        <span class="tag ${p.status === '진행중' ? '' : p.status === '예정' ? 'soon' : 'gray'}">${esc(tr(p.status))}</span>
        <div><div class="t">${esc(tr(p.title))}</div><div class="a">${esc(tr(p.agency))}</div></div>
        <div class="p">${esc(p.period)}<div class="r">${esc(tr(p.role))}</div></div></div>`).join('');
    };
    document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
      document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
      render(b.dataset.s);
    });
    render('전체');
  }

  /* ---------- Publications (벤치마크 배치: 구분 탭 + 연도 막대 + 왼쪽 연도 열) ---------- */
  function renderPublications() {
    const KR_MONTH = d => { const [y, m, dd] = String(d || '').split('-'); return y ? y + (m ? '. ' + m + '.' : '.') + (dd ? ' ' + dd + '.' : '') : ''; };
    const patYear = p => +String(p.status === '등록' ? p.regDate : p.appDate).slice(0, 4);
    const patLink = p => p.noLink ? '' : (p.link || (p.country === '대한민국' ? 'https://doi.org/10.8080/' + p.appNo.replace(/\D/g, '') : ''));
    const patList = D.patents.slice().sort((a, b) => String(b.status === '등록' ? b.regDate : b.appDate).localeCompare(String(a.status === '등록' ? a.regDate : a.appDate)));

    const cats = ['ij', 'ic', 'dj', 'dc', 'ms', 'patent'].filter(c => c === 'patent' || P.some(p => p.category === c));
    const label = c => c === 'patent' ? T('특허', 'Patents') : CAT[c];
    const n = c => c === 'patent' ? D.patents.length : P.filter(p => p.category === c).length;
    const updated = window.IPDL_PUBLICATIONS ? window.IPDL_PUBLICATIONS.updated : '';
    let cat = location.hash ? decodeURIComponent(location.hash.slice(1)) : 'ij';
    if (!cats.includes(cat)) cat = 'ij';
    let year = null, q = '';

    main().innerHTML = pageHead('Publications', 'Publications', T('국제·국내 학술지 논문, 학술대회 발표 및 특허 실적입니다.', 'Journal papers, conference papers and patents.')) + `
      <section class="section"><div class="wrap">
        <div class="tabs" role="tablist" aria-label="${T('실적 구분', 'Categories')}">${cats.map(c => `<button role="tab" data-c="${c}" aria-selected="${c === cat}">${label(c)}<span class="n">${n(c)}</span></button>`).join('')}</div>
        <p class="legend">${T('<b>굵게</b> 방수식 교수 · <u>밑줄</u> IPDL 학생 · * 교신저자 · Q등급과 상위 %는 JCR 최신 기준', '<b>Bold</b> Prof. Su Sik Bang · <u>Underline</u> IPDL students · * Corresponding author · Quartile and top % from the latest JCR')}</p>
        <div class="pub-tools">
          <label class="search"><input type="search" id="q" placeholder="${T('제목, 저자, 저널, 연도 검색', 'Search title, author, venue, year')}" aria-label="${T('실적 검색', 'Search')}"></label>
          <span class="count-line" id="cnt"></span>
        </div>
        <div id="yb"></div><div id="plist"></div>
        <p class="updated">${T('논문은 OpenAlex·ORCID·Crossref(자동)와 DBpia, 특허는 KIPRIS에서 확인한 자료입니다. 게재일은 실제 출판(인쇄)일 기준입니다. 마지막 갱신: ', 'Papers are collected from OpenAlex, ORCID and Crossref (automatically) and DBpia; patents are verified on KIPRIS. Dates are print publication dates. Last updated: ')}${esc(updated)}</p>
      </div></section>`;
    $('#q').oninput = e => { q = e.target.value; list(); };

    function items(ignoreYear) {
      const qq = q.trim().toLowerCase();
      if (cat === 'patent') return patList.filter(p => (ignoreYear || !year || String(patYear(p)) === year)
        && (!qq || [p.title, p.inventors, p.appNo, p.regNo, p.country, patYear(p)].join(' ').toLowerCase().includes(qq)));
      return P.filter(p => p.category === cat && (ignoreYear || !year || String(p.year) === year)
        && (!qq || [p.title, p.venue, p.year, (p.authors || []).join(' ')].join(' ').toLowerCase().includes(qq)));
    }
    const yOf = it => cat === 'patent' ? patYear(it) : it.year;

    function yearbar() {
      if (cat === 'ms') { $('#yb').innerHTML = ''; return; }
      const ys = items(true).map(yOf).filter(Boolean);
      if (!ys.length) { $('#yb').innerHTML = ''; return; }
      const min = Math.min(...ys), max = Math.max(...ys);
      const counts = []; for (let y = min; y <= max; y++) counts.push([y, ys.filter(v => v === y).length]);
      const top = Math.max(...counts.map(c => c[1]));
      $('#yb').innerHTML = `<div class="yearbar" aria-label="${T('연도별 실적 수 (막대를 누르면 그 연도만 표시)', 'Items per year (click a bar to filter)')}">${counts.map(([y, c]) =>
        `<button class="${String(y) === year ? 'on' : ''}" data-y="${y}" aria-label="${T(y + '년 ' + c + '건', y + ': ' + c)}" title="${T(y + '년 ' + c + '건', y + ': ' + c)}"><span class="c">${c || ''}</span><span class="bar" style="height:${c ? Math.max(6, c / top * 80) : 2}px"></span></button>`).join('')}</div>
        <div class="yearlabels">${counts.map(([y]) => `<span>'${String(y).slice(2)}</span>`).join('')}</div>`;
      document.querySelectorAll('.yearbar button').forEach(b => b.onclick = () => { year = year === b.dataset.y ? null : b.dataset.y; list(); });
    }

    const pubHtml = p => {
      const link = pubLink(p);
      return `<li class="entry">
        ${link ? `<a class="t" href="${esc(link)}" target="_blank" rel="noopener">${esc(p.title)} <span class="ext">↗</span></a>` : `<span class="t">${esc(p.title)}</span>`}
        <div class="au">${authorsHtml(p)}</div>
        <div class="v">${venueHtml(p)}${p.note ? ` <span class="tag gray">${esc(tr(p.note))}</span>` : ''}</div>
        ${metricsHtml(p)}</li>`;
    };
    const patHtml = p => {
      const link = patLink(p);
      const kind = EN ? (p.country === '대한민국' ? 'Korean' : 'U.S.') + ' Patent ' + (p.status === '등록' ? 'Registered' : 'Application')
        : (p.country === '대한민국' ? '대한민국' : p.country) + ' 특허 ' + p.status;
      const num = p.status === '등록' ? p.regNo : p.appNo;
      const numTxt = p.country === '대한민국' && !EN ? '제' + num + '호' : (EN ? 'No. ' : '') + num;
      return `<li class="entry">
        ${link ? `<a class="t" href="${esc(link)}" target="_blank" rel="noopener">${esc(p.title)} <span class="ext">↗</span></a>` : `<span class="t">${esc(p.title)}</span>`}
        ${p.inventors ? `<div class="au">${namesHtml(p.inventors)}</div>` : ''}
        <div class="v"><i>${esc(kind)}</i>, ${esc(numTxt)}, ${esc(KR_MONTH(p.status === '등록' ? p.regDate : p.appDate))}</div>
        ${p.applicant ? `<div class="sub">${p.status === '등록' ? T('권리자', 'Assignee') : T('출원인', 'Applicant')}: ${esc(p.applicant.replace(/;\s*/g, ', '))}${p.status === '등록' ? ` · ${T('출원', 'Filed')} ${esc(p.appNo)} (${esc(KR_MONTH(p.appDate))})` : ''}</div>` : ''}
      </li>`;
    };

    function list() {
      yearbar();
      const L = items(false);
      $('#cnt').innerHTML = EN
        ? `${esc(label(cat))} <b>${L.length}</b>${year ? ` · ${year} <a href="#" id="clr">Show all years</a>` : ''}`
        : `${esc(label(cat))} <b>${L.length}</b>건${year ? ` · ${year}년 <a href="#" id="clr">전체 연도 보기</a>` : ''}`;
      const groups = new Map();
      L.forEach(it => { const k = cat === 'ms' ? 'Under Review' : (yOf(it) || '—'); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(it); });
      $('#plist').innerHTML = L.length ? [...groups].map(([k, arr]) => `<div class="ygroup"><div class="yh">${esc(k)}</div><ol class="entries">${arr.map(cat === 'patent' ? patHtml : pubHtml).join('')}</ol></div>`).join('')
        : `<p class="empty">${T('검색 결과가 없습니다.', 'No results.')}</p>`;
      const clr = $('#clr'); if (clr) clr.onclick = e => { e.preventDefault(); year = null; list(); };
    }

    document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
      document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
      cat = b.dataset.c; year = null; history.replaceState(null, '', '#' + cat); list();
    });
    list();
  }

  /* ---------- News ---------- */
  function renderNews() {
    const by = {};
    D.news.forEach(n => (by[n.date.slice(0, 4)] = by[n.date.slice(0, 4)] || []).push(n));
    main().innerHTML = pageHead('Lab News', 'Lab News', T('IPDL의 수상, 연구과제, 논문 및 학술대회 소식', 'Awards, projects, papers and conferences at IPDL')) + `
      <section class="section"><div class="wrap news-full">
        ${Object.keys(by).sort().reverse().map(y => `<h2 class="year-h">${y}</h2><ul>${by[y].map(n => `<li><span class="date">${esc(n.date)}</span><span><span class="tag">${esc(tr(n.tag))}</span></span><span>${esc(tr(n.text))}${n.link ? ` <a href="${esc(n.link)}" target="_blank" rel="noopener">${T('링크', 'Link')} ↗</a>` : ''}</span></li>`).join('')}</ul>`).join('')}
      </div></section>`;
  }

  /* ---------- Gallery ---------- */
  function renderGallery() {
    const G = D.gallery;
    main().innerHTML = pageHead('Gallery', 'Gallery', T('학술활동과 연구실의 일상', 'Conferences, events and everyday life at IPDL')) + `
      <section class="section"><div class="wrap"><div class="gallery">${G.map((g, i) => `
        <article class="card album">
          <button class="cover" data-i="${i}" style="background-image:url('assets/img/gallery/${g.photos[0]}')" aria-label="${esc(tr(g.title))} ${T('사진 ' + g.photos.length + '장 보기', '(' + g.photos.length + ' photos)')}"><span class="n">${T(g.photos.length + '장', g.photos.length + ' photos')}</span></button>
          <div class="body"><div class="date">${esc(g.date)}</div><h3>${esc(tr(g.title))}</h3>${g.desc ? `<p>${esc(tr(g.desc))}</p>` : ''}</div>
        </article>`).join('')}</div></div></section>
      <div class="lightbox" role="dialog" aria-modal="true" aria-label="${T('사진 보기', 'Photo viewer')}"><button class="x" aria-label="${T('닫기', 'Close')}">×</button><button class="prev" aria-label="${T('이전', 'Previous')}">‹</button><img alt=""><div class="cap"></div><button class="next" aria-label="${T('다음', 'Next')}">›</button></div>`;
    const lb = $('.lightbox'); let a = 0, k = 0;
    const show = () => { const g = G[a]; lb.querySelector('img').src = 'assets/img/gallery/' + g.photos[k]; lb.querySelector('img').alt = tr(g.title); lb.querySelector('.cap').textContent = `${tr(g.title)} (${k + 1}/${g.photos.length})`; };
    document.querySelectorAll('.album .cover').forEach(b => b.onclick = () => { a = +b.dataset.i; k = 0; show(); lb.classList.add('open'); lb.querySelector('.x').focus(); });
    const step = d => { k = (k + d + G[a].photos.length) % G[a].photos.length; show(); };
    lb.querySelector('.x').onclick = () => lb.classList.remove('open');
    lb.querySelector('.prev').onclick = () => step(-1);
    lb.querySelector('.next').onclick = () => step(1);
    lb.onclick = e => { if (e.target === lb) lb.classList.remove('open'); };
    document.addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') lb.classList.remove('open'); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  }

  /* ---------- Join & Contact ---------- */
  function renderContact() {
    const L = D.lab, J = D.joinUs;
    main().innerHTML = pageHead('Join & Contact', 'Join Us', T('IPDL과 함께 성장할 연구자를 기다립니다.', 'We are looking for researchers to grow with IPDL.')) + `
      <section class="section"><div class="wrap join-sec">
        <p>${T('대학원 진학 및 학부연구생 참여에 관심 있는 학생들의 문의를 환영합니다.', 'Students interested in graduate study or undergraduate research are welcome to contact us.')}</p>
        <h3>${T('모집 안내', 'Openings')} <span class="tag gray">${T('기준일', 'As of')} ${esc(J.asOf)}</span></h3>
        <div class="openings">${J.openings.map(o => `<div class="card opening"><h3 style="margin:0">${esc(tr(o.title))}</h3><p>${esc(tr(o.desc))}</p></div>`).join('')}</div>
        <h3>${T('지원 요건', 'Requirements')}</h3><p>${esc(tr(J.requirement))}</p>
        <h3>${T('지원 절차', 'Process')}</h3><div class="steps">${J.process.map(s => `<span>${esc(tr(s))}</span>`).join('<i>→</i>')}</div>
        <h3>${T('지원 및 문의', 'Apply & Inquiries')}</h3><p>${T(esc(D.professor.nameKo) + ' 교수', 'Prof. ' + esc(D.professor.nameEn))} · <a href="mailto:${esc(L.email)}">${esc(L.email)}</a><br><span style="color:var(--muted)">${T('모집 일정과 별개로 대학원 진학 및 학부연구생 참여에 대한 문의는 언제든 환영합니다.', 'Inquiries about graduate study or undergraduate research are welcome at any time, regardless of the recruiting schedule.')}</span></p>
      </div></section>
      <section class="section soft"><div class="wrap">
        <div class="sec-title"><h2>Contact</h2></div>
        <div class="contact-grid">
          <div class="card contact-card"><h3>ADDRESS</h3><p>${EN ? esc(L.addressEn) : esc(L.address) + '<br><span style="color:var(--muted);font-size:14px">' + esc(L.addressEn) + '</span>'}</p></div>
          <div class="card contact-card"><h3>CONTACT</h3><p>T. <a href="tel:${esc(L.telIntl)}">${esc(EN ? '+82-31-8041-0479' : L.tel)}</a><br>E. <a href="mailto:${esc(L.email)}">${esc(L.email)}</a><br><span style="color:var(--muted);font-size:14px">${T('교수연구실 509호 · 학생연구실 ' + esc(L.studentRoom), "Professor's office: Room 509 · Student office: Room 721")}</span></p></div>
        </div>
        <iframe class="map" title="${T('한국공학대학교 산학융합본부 지도', 'Map: Tech University of Korea')}" loading="lazy" src="https://maps.google.com/maps?q=%ED%95%9C%EA%B5%AD%EA%B3%B5%ED%95%99%EB%8C%80%ED%95%99%EA%B5%90%20%EC%82%B0%ED%95%99%EC%9C%B5%ED%95%A9%EB%B3%B8%EB%B6%80&z=16&output=embed"></iframe>
      </div></section>`;
  }

  header();
  ({ home: renderHome, research: renderResearch, professor: renderProfessor, members: renderMembers, projects: renderProjects,
     publications: renderPublications, news: renderNews, gallery: renderGallery, contact: renderContact }[page] || (() => {}))();
  footer();
})();
