/* IPDL 홈페이지 렌더링 스크립트
   - 콘텐츠: data/site-data.js (window.IPDL), data/publications.js (window.IPDL_PUBLICATIONS)
   - 각 HTML 파일의 <body data-page="..."> 값에 따라 본문을 그립니다. */
(function () {
  'use strict';
  const D = window.IPDL;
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

  const CAT = {
    ij: '국제 저널', ic: '국제 학술대회', dj: '국내 저널', dc: '국내 학술대회', ms: '심사 중 · 프리프린트', etc: '기타'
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
    return parts.slice(0, -1).join(', ') + (parts.length > 2 ? ', and ' : ' and ') + parts[parts.length - 1];
  }

  function venueHtml(p) {
    const bits = ['<i>' + esc(p.venue || '') + '</i>'];
    if (p.status) bits.push(esc(p.status));
    if (p.volume) bits.push('vol. ' + esc(p.volume));
    if (p.issue) bits.push('no. ' + esc(p.issue));
    if (p.pages) bits.push((String(p.pages).includes('-') ? 'pp. ' : 'p. ') + esc(p.pages));
    if (p.year && p.category !== 'ms') bits.push((p.month ? MONTHS[p.month] + ' ' : '') + p.year);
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
      <a class="brand" href="index.html" aria-label="${esc(D.lab.nameKo)} 홈"><img src="assets/img/logo.png" alt="IPDL — ${esc(D.lab.nameEn)}"></a>
      <button class="menu-btn" aria-label="메뉴 열기" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav" aria-label="주 메뉴">${links}</nav></div>`;
    document.body.prepend(el);
    const skip = document.createElement('a');
    skip.className = 'skip'; skip.href = '#main'; skip.textContent = '본문 바로가기';
    document.body.prepend(skip);
    const btn = el.querySelector('.menu-btn'), nav = el.querySelector('.nav');
    btn.onclick = () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); };
  }

  function footer() {
    const L = D.lab;
    const el = document.createElement('footer');
    el.className = 'site-footer';
    el.innerHTML = `<div class="wrap">
      <div>
        <img src="assets/img/logo-wide.png" alt="IPDL">
        <div>${esc(L.univ)} ${esc(L.nameKo)}</div>
        <div>${esc(L.address)}</div>
        <div>T. ${esc(L.tel)} · E. <a href="mailto:${esc(L.email)}">${esc(L.email)}</a></div>
      </div>
      <nav class="fnav" aria-label="하단 메뉴">${NAV.slice(1).map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</nav>
      <div class="copy">© ${new Date().getFullYear()} ${esc(L.nameEn)}, ${esc(L.univEn)}. All rights reserved.</div>
    </div>`;
    document.body.append(el);
  }

  function pageHead(eyebrow, title, sub) {
    return `<section class="page-head"><div class="wrap"><div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div></section>`;
  }

  const main = () => $('#main');

  /* ---------- Home ---------- */
  function renderHome() {
    const L = D.lab;
    const journals = P.filter(p => p.category === 'ij' || p.category === 'dj').length;
    const ongoing = D.projects.filter(p => p.status === '진행중');
    const featured = P.filter(p => p.figure && p.category !== 'ms').slice(0, 3);
    const recent = P.filter(p => p.category !== 'ms').slice(0, 5);
    main().innerHTML = `
      <section class="hero"><div class="wrap">
        <div class="label">${esc(L.univEn)}</div>
        <h1>Intelligent Prognostics<br>&amp; Diagnostics Lab.</h1>
        <div class="ko">${esc(L.univ)} · ${esc(L.nameKo)}</div>
        <p class="tagline">${esc(L.tagline)}</p>
        <p class="intro">${L.intro.map(esc).join(' ')}</p>
        <div class="actions"><a class="btn" href="research.html">연구 분야 보기 →</a><a class="btn ghost" href="contact.html">대학원생·학부연구생 모집</a></div>
      </div></section>
      <div class="wrap"><div class="stats">
        <div class="stat"><b>${journals}</b><span>학술지 논문</span></div>
        <div class="stat"><b>${P.filter(p => p.category === 'ic' || p.category === 'dc').length}</b><span>학술대회 논문</span></div>
        <div class="stat"><b>${D.patents.length}</b><span>특허</span></div>
        <div class="stat"><b>${ongoing.length}</b><span>진행 중 연구과제</span></div>
      </div></div>

      <section class="section"><div class="wrap">
        <div class="sec-title"><div><h2>Research Areas</h2><div class="sub">산업 인프라의 상태진단·모니터링과 센서 데이터 분석 기술을 연구합니다.</div></div><a class="more" href="research.html">자세히 →</a></div>
        <div class="areas">${D.research.map(a => `
          <article class="card area"><div class="img" style="background-image:url('${a.image}')"></div><div class="body">
            <div class="label">${esc(a.no)} · ${esc(a.en)}</div><h3>${esc(a.ko)}</h3><p>${esc(a.text)}</p>
            <div class="kw">${a.keywords.map(k => `<span class="tag">${esc(k)}</span>`).join('')}</div></div></article>`).join('')}
        </div>
      </div></section>

      ${featured.length ? `<section class="section soft"><div class="wrap">
        <div class="sec-title"><div><h2>Featured Publications</h2><div class="sub">최근 주요 연구 성과</div></div><a class="more" href="publications.html">전체 논문 →</a></div>
        <div class="feature-pubs">${featured.map(p => `
          <a class="card feature-pub" href="${esc(pubLink(p))}" target="_blank" rel="noopener">
            <div class="fig" style="background-image:url('${esc(p.figure)}')"></div>
            <div class="body"><div class="t">${esc(p.title)}</div><div class="v">${esc(p.venue)} · ${p.year}</div></div></a>`).join('')}
        </div></div></section>` : ''}

      <section class="section"><div class="wrap home-grid">
        <div>
          <div class="sec-title"><h2>Lab News</h2><a class="more" href="news.html">전체 소식 →</a></div>
          <ul class="news-list">${D.news.slice(0, 6).map(n => `<li><span class="date">${esc(n.date)}</span><span><span class="tag">${esc(n.tag)}</span>${esc(n.text)}</span></li>`).join('')}</ul>
        </div>
        <div>
          <div class="sec-title"><h2>Recent Papers</h2><a class="more" href="publications.html">전체 논문 →</a></div>
          <ul class="pub-mini">${recent.map(p => `<li><a class="t" href="${esc(pubLink(p))}" target="_blank" rel="noopener">${esc(p.title)}</a><div class="v">${esc(p.venue)} · ${p.year}</div></li>`).join('')}</ul>
        </div>
      </div></section>

      <section class="section soft"><div class="wrap">
        <div class="sec-title"><div><h2>Ongoing Projects</h2><div class="sub">진행 중인 연구과제</div></div><a class="more" href="projects.html">전체 과제 →</a></div>
        <ul class="proj-mini">${ongoing.slice(0, 6).map(p => `<li><span class="t">${esc(p.title)}</span><span class="a">${esc(p.agency)}</span></li>`).join('')}</ul>
      </div></section>

      <section class="section"><div class="wrap"><div class="join-band">
        <div><h2>Join IPDL</h2><p>예측·진단 연구를 함께할 대학원생과 학부연구생을 기다립니다.</p></div>
        <a class="btn" href="contact.html" style="background:#fff;color:var(--navy)">모집 안내 보기 →</a>
      </div></div></section>`;
  }

  /* ---------- Research ---------- */
  function renderResearch() {
    main().innerHTML = pageHead('Research', 'Research Areas', '산업 인프라 진단 · 센서 신호 분석 · 인공지능') + `
      <section class="section"><div class="wrap">
        ${D.research.map(a => `<div class="area-detail">
          <img src="${a.image}" alt="">
          <div><div class="num">${esc(a.no)}</div><h2>${esc(a.ko)}</h2><div class="en">${esc(a.en)}</div>
            <p>${esc(a.text)}</p>
            <div class="kw">${a.keywords.map(k => `<span class="tag">${esc(k)}</span>`).join('')}</div>
            <p class="partners"><b>연구 파트너</b> · ${esc(a.partners)}</p></div></div>`).join('')}
        <div class="sec-title" style="margin-top:48px"><h2>Overview</h2></div>
        <img class="overview-img" src="assets/img/research/overview.png" alt="Wave 기반 진단 기술과 산업 데이터 처리 연구 개요 및 협력 연구기관">
      </div></section>`;
  }

  /* ---------- Professor ---------- */
  function renderProfessor() {
    const p = D.professor, L = D.lab;
    const row = r => `<div class="cv-row"><div class="p">${esc(r.period)}</div><div><div class="w">${esc(r.what)}</div>${r.where ? `<div>${esc(r.where)}</div>` : ''}${r.note ? `<div class="s">${esc(r.note)}</div>` : ''}</div></div>`;
    main().innerHTML = pageHead('People', 'Professor', `${p.nameKo} 교수 · ${p.nameEn}`) + `
      <section class="section"><div class="wrap">
        <div class="prof">
          <img src="${p.photo}" alt="${esc(p.nameKo)} 교수">
          <div>
            <div class="label">Principal Investigator</div>
            <h2>${esc(p.nameKo)}<small>${esc(p.nameEn)}, Ph.D.</small></h2>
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
          <div class="cv-block"><h3>Professional Activities</h3>${p.activities.map(a => `<div class="cv-row" style="grid-template-columns:1fr">${esc(a)}</div>`).join('')}</div>
          <div class="cv-block"><h3>Honors &amp; Awards</h3>${p.honors.map(h => `<div class="cv-row"><div class="p">${esc(h.year)}</div><div>${esc(h.what)}</div></div>`).join('')}</div>
        </div>
      </div></section>`;
  }

  /* ---------- Members ---------- */
  function renderMembers() {
    const groups = [['graduate', '대학원생'], ['undergrad', '학부연구생'], ['alumni', '졸업생']];
    const count = g => g === 'alumni' ? D.alumni.length : D.members.filter(m => m.group === g).length;
    main().innerHTML = pageHead('People', 'Members', `IPDL 연구원 · 학생연구실 ${D.lab.studentRoom}`) + `
      <section class="section"><div class="wrap">
        <div class="tabs" role="tablist">${groups.map(([g, l], i) => `<button role="tab" data-g="${g}" aria-selected="${i === 0}">${l}<span class="n">${count(g)}</span></button>`).join('')}</div>
        <div id="mlist"></div>
      </div></section>`;
    const render = g => {
      if (g === 'alumni') {
        $('#mlist').innerHTML = D.alumni.length ? `<div class="alumni">${D.alumni.map(a => `<div class="card alum">
          <div class="photo" style="background-image:url('${a.photo || ''}')"></div>
          <div><h3>${esc(a.nameKo)} <small style="font-weight:500;color:var(--muted)">${esc(a.nameEn)}</small></h3>
          <div class="meta">${esc(a.degree)} · ${esc(a.graduated)} 졸업${a.next ? ' · ' + esc(a.next) : ''}</div>
          ${a.thesis ? `<div class="thesis">학위논문: ${esc(a.thesis)}</div>` : ''}</div></div>`).join('')}</div>` : '<p class="empty">등록된 졸업생이 없습니다.</p>';
        return;
      }
      const list = D.members.filter(m => m.group === g);
      $('#mlist').innerHTML = `<div class="members">${list.map(m => `<article class="card member">
        <div class="photo" ${m.photo ? `style="background-image:url('${m.photo}')"` : ''}>${m.photo ? '' : '사진 준비 중'}</div>
        <div class="body"><h3>${esc(m.nameKo)}<small>${esc(m.nameEn)}</small></h3>
          <div class="course">${esc(m.course)}${m.role ? ' (' + esc(m.role) + ')' : ''} · ${esc(m.cohort)}</div>
          ${m.award ? `<div class="award">${esc(m.award)}</div>` : ''}
          <ul>${m.interests.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></article>`).join('')}</div>`;
    };
    document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
      document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
      render(b.dataset.g);
    });
    render('graduate');
  }

  /* ---------- Projects ---------- */
  function renderProjects() {
    main().innerHTML = pageHead('Research', 'Projects', '수행 중이거나 수행한 연구과제') + `
      <section class="section"><div class="wrap">
        <div class="tabs" role="tablist">${['전체', '진행중', '완료'].map((s, i) => `<button role="tab" data-s="${s}" aria-selected="${i === 0}">${s}<span class="n">${s === '전체' ? D.projects.length : D.projects.filter(p => p.status === s).length}</span></button>`).join('')}</div>
        <div class="projects" id="plist"></div></div></section>`;
    const render = s => {
      const list = D.projects.filter(p => s === '전체' || p.status === s);
      $('#plist').innerHTML = list.map(p => `<div class="project">
        <span class="tag ${p.status === '진행중' ? '' : 'gray'}">${esc(p.status)}</span>
        <div><div class="t">${esc(p.title)}</div><div class="a">${esc(p.agency)}</div></div>
        <div class="p">${esc(p.period)}<div class="r">${esc(p.role)}</div></div></div>`).join('');
    };
    document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
      document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
      render(b.dataset.s);
    });
    render('전체');
  }

  /* ---------- Publications ---------- */
  function renderPublications() {
    const cats = ['all', 'ij', 'ic', 'dj', 'dc', 'ms', 'patent'].filter(c => c === 'all' || c === 'patent' || P.some(p => p.category === c));
    const label = c => c === 'all' ? '전체 논문' : c === 'patent' ? '특허' : CAT[c];
    const n = c => c === 'all' ? P.length : c === 'patent' ? D.patents.length : P.filter(p => p.category === c).length;
    const updated = window.IPDL_PUBLICATIONS ? window.IPDL_PUBLICATIONS.updated : '';
    main().innerHTML = pageHead('Publications', 'Publications', '국제·국내 학술지 논문, 학술대회 발표 및 특허') + `
      <section class="section"><div class="wrap">
        <div class="tabs" role="tablist">${cats.map((c, i) => `<button role="tab" data-c="${c}" aria-selected="${i === 0}">${label(c)}<span class="n">${n(c)}</span></button>`).join('')}</div>
        <div id="pubbody"></div>
        <p class="updated">논문 목록은 OpenAlex·ORCID에서 자동으로 수집됩니다. 마지막 갱신: ${esc(updated)}</p>
      </div></section>`;

    let cat = 'all', year = null, q = '';

    function shell() {
      if (cat === 'patent') {
        const sec = (r, t) => { const l = D.patents.filter(p => p.region === r); return l.length ? `<h3>${t}</h3>${l.map(p => `<div class="patent"><div>${esc(p.title)}</div><div class="n">${esc(p.number)}${p.country ? ' (' + esc(p.country) + ')' : ''}</div><div class="d">${esc(p.date)}</div></div>`).join('')}` : ''; };
        $('#pubbody').innerHTML = `<div class="patents">${sec('international', 'International Patents')}${sec('domestic', 'Domestic Patents')}</div>`;
        return;
      }
      $('#pubbody').innerHTML = `
        <div class="pub-tools">
          <label class="search"><input type="search" id="q" placeholder="제목, 저자, 저널, 연도 검색" aria-label="논문 검색" value="${esc(q)}"></label>
          <span class="legend"><b>굵게</b> 방수식 교수 · <u>밑줄</u> IPDL 학생 · * 교신저자</span>
        </div>
        <div id="yb"></div><div id="plist"></div>`;
      $('#q').oninput = e => { q = e.target.value; list(); };
      list();
    }

    function filtered(ignoreYear) {
      const qq = q.trim().toLowerCase();
      return P.filter(p => (cat === 'all' || p.category === cat)
        && (ignoreYear || !year || String(p.year) === year)
        && (!qq || [p.title, p.venue, p.year, (p.authors || []).join(' ')].join(' ').toLowerCase().includes(qq)));
    }

    function yearbar() {
      const base = filtered(true).filter(p => p.category !== 'ms');
      const ys = base.map(p => p.year).filter(Boolean);
      if (!ys.length) { $('#yb').innerHTML = ''; return; }
      const min = Math.min(...ys), max = Math.max(...ys);
      const counts = []; for (let y = min; y <= max; y++) counts.push([y, ys.filter(v => v === y).length]);
      const top = Math.max(...counts.map(c => c[1]));
      $('#yb').innerHTML = `<div class="yearbar" aria-label="연도별 논문 수 (막대를 누르면 그 연도만 표시)">${counts.map(([y, c]) =>
        `<button class="${String(y) === year ? 'on' : ''}" data-y="${y}" aria-label="${y}년 ${c}건" title="${y}년 ${c}건"><span class="c">${c || ''}</span><span class="bar" style="height:${c ? Math.max(6, c / top * 80) : 2}px"></span></button>`).join('')}</div>
        <div class="yearlabels">${counts.map(([y]) => `<span>'${String(y).slice(2)}</span>`).join('')}</div>`;
      document.querySelectorAll('.yearbar button').forEach(b => b.onclick = () => { year = year === b.dataset.y ? null : b.dataset.y; list(); });
    }

    function list() {
      yearbar();
      const items = filtered(false);
      const groups = {};
      items.forEach(p => { const k = p.category === 'ms' ? 'Under Review / Preprint' : (p.year || '—'); (groups[k] = groups[k] || []).push(p); });
      const keys = Object.keys(groups).sort((a, b) => (isNaN(b) ? 1e9 : b) - (isNaN(a) ? 1e9 : a));
      $('#plist').innerHTML = `<div class="count-line">${year ? year + '년 · ' : ''}<b>${items.length}</b>건${year ? ' <a href="#" id="clr">· 전체 연도 보기</a>' : ''}</div>` +
        (items.length ? keys.map(k => `<h2 class="year-h">${esc(k)}</h2>${groups[k].map(p => `
          <article class="pub"><div>
            <div class="t">${esc(p.title)}</div>
            <div class="au">${authorsHtml(p)}</div>
            <div class="v">${venueHtml(p)}</div>
            <div class="meta"><span class="tag ${p.category[0] === 'd' ? 'navy' : ''}">${esc(CAT[p.category] || '')}</span>
              ${p.note ? `<span class="tag gray">${esc(p.note)}</span>` : ''}
              ${pubLink(p) ? `<a href="${esc(pubLink(p))}" target="_blank" rel="noopener">${p.doi ? 'DOI' : 'Link'} ↗</a>` : ''}
              ${p.cited ? `<span class="tag gray">Cited ${p.cited}</span>` : ''}</div>
          </div>${p.figure ? `<div class="fig" style="background-image:url('${esc(p.figure)}')" role="img" aria-label="대표 그림"></div>` : ''}</article>`).join('')}`).join('')
          : '<p class="empty">검색 결과가 없습니다.</p>');
      const clr = $('#clr'); if (clr) clr.onclick = e => { e.preventDefault(); year = null; list(); };
    }

    document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
      document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
      cat = b.dataset.c; year = null; shell();
    });
    shell();
  }

  /* ---------- News ---------- */
  function renderNews() {
    const by = {};
    D.news.forEach(n => (by[n.date.slice(0, 4)] = by[n.date.slice(0, 4)] || []).push(n));
    main().innerHTML = pageHead('Lab News', 'Lab News', 'IPDL의 수상, 연구과제, 논문 및 학술대회 소식') + `
      <section class="section"><div class="wrap news-full">
        ${Object.keys(by).sort().reverse().map(y => `<h2 class="year-h">${y}</h2><ul>${by[y].map(n => `<li><span class="date">${esc(n.date)}</span><span><span class="tag">${esc(n.tag)}</span></span><span>${esc(n.text)}${n.link ? ` <a href="${esc(n.link)}" target="_blank" rel="noopener">링크 ↗</a>` : ''}</span></li>`).join('')}</ul>`).join('')}
      </div></section>`;
  }

  /* ---------- Gallery ---------- */
  function renderGallery() {
    const G = D.gallery;
    main().innerHTML = pageHead('Gallery', 'Gallery', '학술활동과 연구실의 일상') + `
      <section class="section"><div class="wrap"><div class="gallery">${G.map((g, i) => `
        <article class="card album">
          <button class="cover" data-i="${i}" style="background-image:url('assets/img/gallery/${g.photos[0]}')" aria-label="${esc(g.title)} 사진 ${g.photos.length}장 보기"><span class="n">${g.photos.length}장</span></button>
          <div class="body"><div class="date">${esc(g.date)}</div><h3>${esc(g.title)}</h3>${g.desc ? `<p>${esc(g.desc)}</p>` : ''}</div>
        </article>`).join('')}</div></div></section>
      <div class="lightbox" role="dialog" aria-modal="true" aria-label="사진 보기"><button class="x" aria-label="닫기">×</button><button class="prev" aria-label="이전">‹</button><img alt=""><div class="cap"></div><button class="next" aria-label="다음">›</button></div>`;
    const lb = $('.lightbox'); let a = 0, k = 0;
    const show = () => { const g = G[a]; lb.querySelector('img').src = 'assets/img/gallery/' + g.photos[k]; lb.querySelector('img').alt = g.title; lb.querySelector('.cap').textContent = `${g.title} (${k + 1}/${g.photos.length})`; };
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
    main().innerHTML = pageHead('Join & Contact', 'Join Us', 'IPDL과 함께 성장할 연구자를 기다립니다.') + `
      <section class="section"><div class="wrap join-sec">
        <p>대학원 진학 및 학부연구생 참여에 관심 있는 학생들의 문의를 환영합니다.</p>
        <h3>모집 안내 <span class="tag gray">기준일 ${esc(J.asOf)}</span></h3>
        <div class="openings">${J.openings.map(o => `<div class="card opening"><h3 style="margin:0">${esc(o.title)}</h3><p>${esc(o.desc)}</p></div>`).join('')}</div>
        <h3>지원 요건</h3><p>${esc(J.requirement)}</p>
        <h3>지원 절차</h3><div class="steps">${J.process.map(s => `<span>${esc(s)}</span>`).join('<i>→</i>')}</div>
        <h3>지원 및 문의</h3><p>${esc(D.professor.nameKo)} 교수 · <a href="mailto:${esc(L.email)}">${esc(L.email)}</a><br><span style="color:var(--muted)">모집 일정과 별개로 대학원 진학 및 학부연구생 참여에 대한 문의는 언제든 환영합니다.</span></p>
      </div></section>
      <section class="section soft"><div class="wrap">
        <div class="sec-title"><h2>Contact</h2></div>
        <div class="contact-grid">
          <div class="card contact-card"><h3>ADDRESS</h3><p>${esc(L.address)}<br><span style="color:var(--muted);font-size:14px">${esc(L.addressEn)}</span></p></div>
          <div class="card contact-card"><h3>CONTACT</h3><p>T. <a href="tel:${esc(L.telIntl)}">${esc(L.tel)}</a><br>E. <a href="mailto:${esc(L.email)}">${esc(L.email)}</a><br><span style="color:var(--muted);font-size:14px">교수연구실 509호 · 학생연구실 ${esc(L.studentRoom)}</span></p></div>
        </div>
        <iframe class="map" title="한국공학대학교 산학융합본부 지도" loading="lazy" src="https://maps.google.com/maps?q=%ED%95%9C%EA%B5%AD%EA%B3%B5%ED%95%99%EB%8C%80%ED%95%99%EA%B5%90%20%EC%82%B0%ED%95%99%EC%9C%B5%ED%95%A9%EB%B3%B8%EB%B6%80&z=16&output=embed"></iframe>
      </div></section>`;
  }

  header();
  ({ home: renderHome, research: renderResearch, professor: renderProfessor, members: renderMembers, projects: renderProjects,
     publications: renderPublications, news: renderNews, gallery: renderGallery, contact: renderContact }[page] || (() => {}))();
  footer();
})();
