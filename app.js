/* ============================================================
   PACE — app
   Free books & films collected from the Amim Ahsan Archive.
   ============================================================ */
(function () {
  'use strict';

  const LIB = window.PACE_LIBRARY || { books: [], films: [] };
  const BN = window.PACE_BN || { folder: 'জবর দে', books: [] };
  const STORE_KEY = 'pace.v2';
  const SRC_SITE = 'https://afnanaadi003-dev.github.io/amimahsanarchive/';
  const SCRIPT_SITE = 'https://afnanaadi003-dev.github.io/aiscriptgenerator/';

  const app = document.getElementById('app');
  const header = document.getElementById('site-header');
  const foot = document.getElementById('site-foot');
  const sidebar = document.getElementById('sidebar');
  const shellScrim = document.getElementById('shellScrim');

  /* ---------------- state ---------------- */
  let state = { view: 'home', tab: 'all', q: '', genre: 'all', reading: null, watching: null, navOpen: false };
  let prefs = loadPrefs();

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return Object.assign(defaultPrefs(), JSON.parse(raw));
    } catch (e) {}
    return defaultPrefs();
  }
  function defaultPrefs() {
    return { theme: 'night', size: 1, progress: {}, lastBook: null, lastFilm: null, recentlyOpened: [] };
  }
  function savePrefs() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(prefs)); } catch (e) {}
  }
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const words = s => (s || '').trim().split(/\s+/).filter(Boolean).length;
  const fmtNum = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n);

  const all = () => LIB.books.concat(LIB.films);

  function findWork(kind, id) {
    const list = kind === 'book' ? LIB.books : LIB.films;
    return list.find(w => w.id === id);
  }

  /* ---------------- routing ---------------- */
  function go(view, opts) {
    opts = opts || {};
    state.view = view;
    if (view !== 'reader' && view !== 'cinema') state.reading = null;
    if (view !== 'bn-reader') state.bn = null;
    if (opts.tab) state.tab = opts.tab;
    else if (view === 'films') state.tab = 'film';
    else if (view === 'library' || view === 'home') state.tab = 'all';
    state.genre = opts.genre || 'all';
    render(opts);
    if (!opts.keepScroll) window.scrollTo({ top: 0 });
    syncHash();
  }

  function syncHash() {
    let h = '#/' + state.view;
    if (state.view === 'reader' && state.reading) h += '/' + state.reading.id + '/' + (state.reading.index + 1);
    if (state.view === 'cinema' && state.watching) h += '/' + state.watching.id + '/' + (state.watching.index + 1);
    if (state.view === 'bn-reader' && state.bn) h += '/' + state.bn.slug + '/' + (state.bn.index + 1);
    if (location.hash !== encodeURI(h)) history.replaceState(null, '', h);
  }

  function readHash() {
    const m = location.hash.match(/^#\/([\w-]+)(?:\/([^/]+))?(?:\/(\d+))?/);
    if (!m) return null;
    const raw = m[2] != null ? decodeURIComponent(m[2]) : null;
    return { view: m[1], slug: raw, id: raw != null && /^\d+$/.test(raw) ? +raw : null, index: m[3] != null ? +m[3] - 1 : 0 };
  }

  /* ---------------- chrome ---------------- */
  function setImmersive(on) {
    document.body.classList.toggle('immersive', !!on);
    header.style.display = on ? 'none' : '';
    foot.style.display = on ? 'none' : '';
    if (sidebar) sidebar.style.display = on ? 'none' : '';
    if (on) setNav(false);
  }

  /* ---------------- sidebar ---------------- */
  function setNav(open) {
    state.navOpen = !!open;
    if (sidebar) sidebar.classList.toggle('open', state.navOpen);
    if (shellScrim) {
      shellScrim.classList.toggle('open', state.navOpen);
      shellScrim.hidden = false;
    }
    const btn = header.querySelector('.nav-btn');
    if (btn) btn.setAttribute('aria-expanded', String(state.navOpen));
    document.body.style.overflow = state.navOpen ? 'hidden' : '';
  }

  function navItem(view, label, icon, opts) {
    opts = opts || {};
    return `<button class="side-link ${opts.active ? 'active' : ''}" data-view="${view}" ${opts.tab ? `data-tab="${opts.tab}"` : ''}>
        <span class="ic" aria-hidden="true">${icon}</span>
        <span class="lbl">${label}</span>
        ${opts.count != null ? `<span class="cnt">${opts.count}</span>` : ''}
      </button>`;
  }

  function renderSidebar() {
    if (!sidebar) return;
    const booksActive = state.view === 'library' && state.tab === 'book';
    const filmsActive = state.view === 'films' || (state.view === 'library' && state.tab === 'film');
    const reading = prefs.lastBook != null ? findWork('book', prefs.lastBook) : null;
    const watching = prefs.lastFilm != null ? findWork('film', prefs.lastFilm) : null;
    const readingProg = reading ? (prefs.progress['book:' + reading.id] || { index: 0 }) : null;

    const current = state.view === 'reader' && state.reading ? findWork('book', state.reading.id) : reading;
    const currentIdx = state.view === 'reader' && state.reading ? state.reading.index : (readingProg ? readingProg.index : 0);

    sidebar.innerHTML = `
      <div class="side-top">
        <span class="side-brand">PACE<small>BOOKS &amp; FILMS</small></span>
        <button class="side-close" type="button" aria-label="Close menu">✕</button>
      </div>
      <div class="side-group">
        <h2>Browse</h2>
        ${navItem('home', 'Home', '⌂', { active: state.view === 'home' })}
        ${navItem('library', 'Books', '▤', { tab: 'book', count: LIB.books.length, active: booksActive })}
        ${navItem('films', 'Films', '▶', { tab: 'film', count: LIB.films.length, active: filmsActive })}
        <div class="side-expander ${state.bnOpen || state.view === 'bn' || state.view === 'bn-reader' ? 'open' : ''}">
          <button class="side-link side-toggle ${state.view === 'bn' || state.view === 'bn-reader' ? 'active' : ''}" type="button" data-bn-toggle aria-expanded="${!!(state.bnOpen || state.view === 'bn' || state.view === 'bn-reader')}">
            <span class="ic" aria-hidden="true">অ</span>
            <span class="lbl">বাংলা বই <em>Bengali</em></span>
            <span class="cnt">${BN.books.length}</span>
            <span class="chev" aria-hidden="true">▾</span>
          </button>
          <div class="side-sub">
            <button class="side-link side-sub-item ${state.view === 'bn' ? 'active' : ''}" type="button" data-bn-all>
              <span class="lbl">সব বই <em>All books</em></span>
            </button>
            ${BN.books.map(b => `<button class="side-link side-sub-item ${state.view === 'bn-reader' && state.bn && state.bn.slug === b.slug ? 'active' : ''}" type="button" data-bn-book="${b.slug}">
              <span class="lbl">${esc(b.title)}</span>
            </button>`).join('')}
          </div>
        </div>
        <a class="side-link side-ext" href="${SCRIPT_SITE}" target="_blank" rel="noopener">
          <span class="ic" aria-hidden="true">✎</span><span class="lbl">Script Writer</span><span class="ext" aria-hidden="true">↗</span>
        </a>
        ${navItem('library', 'All titles', '❖', { tab: 'all', count: LIB.books.length + LIB.films.length, active: state.view === 'library' && state.tab === 'all' })}
      </div>
      ${current ? `<div class="side-group">
        <h2>Continue reading</h2>
        <button class="side-continue" data-view="reader" data-id="${current.id}" data-index="${Math.min(currentIdx, current.chapters.length - 1)}">
          <span class="thumb">${current.cover ? `<img src="${esc(current.cover)}" alt="" onerror="this.remove()">` : ''}</span>
          <span class="txt"><b>${esc(current.title)}</b><span>Chapter ${Math.min(currentIdx, current.chapters.length - 1) + 1} of ${current.chapters.length}</span></span>
        </button>
      </div>` : ''}
      ${watching ? `<div class="side-group">
        <h2>Keep watching</h2>
        <button class="side-continue" data-view="cinema" data-id="${watching.id}" data-index="0">
          <span class="thumb">${watching.cover ? `<img src="${esc(watching.cover)}" alt="" onerror="this.remove()">` : ''}</span>
          <span class="txt"><b>${esc(watching.title)}</b><span>${watching.chapters.length} scenes · ${esc(watching.genre)}</span></span>
        </button>
      </div>` : ''}
      <div class="side-group">
        <h2>Genres</h2>
        ${[...new Set(all().map(w => w.genre))].sort().slice(0, 8).map(g =>
          `<button class="side-link" data-genre-link="${esc(g)}"><span class="ic" aria-hidden="true">•</span><span class="lbl">${esc(g)}</span></button>`
        ).join('')}
      </div>
      <div class="side-group">
        <h2>Source</h2>
        <a class="side-link" href="${SRC_SITE}" target="_blank" rel="noopener">
          <span class="ic" aria-hidden="true">↗</span><span class="lbl">Amim Ahsan Archive</span>
        </a>
      </div>
      <div class="side-foot">Free · no login · ${LIB.books.length + LIB.films.length} titles</div>`;

    sidebar.querySelector('.side-close').addEventListener('click', () => setNav(false));
    sidebar.querySelectorAll('[data-view]').forEach(el => {
      el.addEventListener('click', () => {
        const v = el.dataset.view;
        if (v === 'reader') { openReader(+el.dataset.id, +el.dataset.index); }
        else if (v === 'cinema') { openFilm(+el.dataset.id, +el.dataset.index); }
        else { go(v, el.dataset.tab ? { tab: el.dataset.tab } : {}); }
        setNav(false);
      });
    });
    sidebar.querySelectorAll('[data-genre-link]').forEach(el => {
      el.addEventListener('click', () => {
        go('library', { tab: 'all', genre: el.dataset.genreLink });
        setNav(false);
      });
    });
    const bnToggle = sidebar.querySelector('[data-bn-toggle]');
    if (bnToggle) {
      bnToggle.addEventListener('click', () => {
        const exp = sidebar.querySelector('.side-expander');
        const open = !exp.classList.contains('open');
        state.bnOpen = open;
        exp.classList.toggle('open', open);
        bnToggle.setAttribute('aria-expanded', String(open));
      });
    }
    const bnAll = sidebar.querySelector('[data-bn-all]');
    if (bnAll) bnAll.addEventListener('click', () => { go('bn'); setNav(false); });
    sidebar.querySelectorAll('[data-bn-book]').forEach(el => {
      el.addEventListener('click', () => { stopBnPlay(); openBn(el.dataset.bnBook, 0); setNav(false); });
    });
    if (sidebar) {
      sidebar.querySelectorAll('[data-genre-link]').forEach(el => {
        el.classList.toggle('active', state.view === 'library' && state.genre === el.dataset.genreLink);
      });
    }
  }

  function renderHeader() {
    header.innerHTML = `
      <button class="nav-btn" type="button" aria-label="Toggle library menu" aria-expanded="false" aria-controls="sidebar">☰</button>
      <a class="brand" href="#/home" aria-label="PACE home">
        <svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="#141a2e" stroke="#ffc98a" stroke-width="1.5"/><path d="M10 24 L17 10 L24 24 Z" fill="#ffc98a"/><circle cx="17" cy="17" r="3" fill="#0a0e1a"/></svg>
        <span>PACE<small>BOOKS &amp; FILMS</small></span>
      </a>
      <nav class="mainnav" aria-label="Sections">
        <button data-view="home" class="${state.view === 'home' ? 'active' : ''}">Home</button>
        <button data-view="library" data-tab="book" class="${state.view === 'library' && state.tab === 'book' ? 'active' : ''}">Books</button>
        <button data-view="films" data-tab="film" class="${state.view === 'films' ? 'active' : ''}">Films</button>
        <div class="nav-drop ${state.view === 'bn' || state.view === 'bn-reader' ? 'is-active' : ''}">
          <button class="nav-drop-btn" type="button" data-view="bn" aria-haspopup="true" aria-expanded="false">বাংলা বই <span class="caret" aria-hidden="true">▾</span></button>
          <div class="nav-menu" role="menu">
            <span class="nav-menu-head">জবর দে · Bengali books</span>
            <a href="#/bn" role="menuitem"><b>সব বই</b><span>All ${BN.books.length} books</span></a>
            ${BN.books.map(b => `<a href="#/bn-reader/${b.slug}/1" role="menuitem"><b>${esc(b.title)}</b><span>${esc(b.latin)} · ${b.pages.length} pages</span></a>`).join('')}
          </div>
        </div>
        <a class="nav-ext" href="${SCRIPT_SITE}" target="_blank" rel="noopener">Script Writer <span aria-hidden="true">↗</span></a>
      </nav>
      <span class="badge-free">Free · no login</span>
      <form class="search" role="search">
        <input id="q" type="search" placeholder="Search titles, genres, scenes…" value="${esc(state.q)}" aria-label="Search the library">
        <button type="submit">Search</button>
      </form>`;

    header.querySelector('.nav-btn').addEventListener('click', () => setNav(!state.navOpen));

    header.querySelectorAll('.mainnav button').forEach(b => {
      b.addEventListener('click', () => {
        go(b.dataset.view, b.dataset.tab ? { tab: b.dataset.tab } : {});
      });
    });

    const drop = header.querySelector('.nav-drop');
    if (drop) {
      const btn = drop.querySelector('.nav-drop-btn');
      const setOpen = on => {
        drop.classList.toggle('open', on);
        btn.setAttribute('aria-expanded', String(on));
      };
      btn.addEventListener('click', e => {
        e.preventDefault();
        if (window.matchMedia('(hover: none)').matches) { setOpen(!drop.classList.contains('open')); }
        else { go('bn'); }
      });
      drop.addEventListener('mouseenter', () => setOpen(true));
      drop.addEventListener('mouseleave', () => setOpen(false));
      drop.addEventListener('focusin', () => setOpen(true));
      drop.addEventListener('focusout', e => { if (!drop.contains(e.relatedTarget)) setOpen(false); });
      drop.querySelectorAll('.nav-menu a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    }
    const form = header.querySelector('.search');
    const input = header.querySelector('#q');
    form.addEventListener('submit', e => {
      e.preventDefault();
      state.q = input.value.trim();
      if (state.view === 'reader' || state.view === 'cinema' || state.view === 'home') { go('library'); return; }
      renderMain();
    });
    input.addEventListener('input', () => {
      state.q = input.value.trim();
      clearTimeout(input._t);
      input._t = setTimeout(() => {
        if (state.view === 'home' || state.view === 'library' || state.view === 'films') {
          if (state.view === 'home' && state.q) { go('library', { keepFocus: true }); return; }
          renderMain();
        }
      }, 180);
    });
  }

  /* ---------------- home ---------------- */
  function fallbackHtml(w) {
    const hue = (w.id * 47 + (w.kind === 'film' ? 190 : 20)) % 360;
    return `<span class="fallback" style="--h:${hue}">
        <span class="fb-kicker">${w.kind === 'film' ? 'PACE Film' : 'PACE Library'}</span>
        <span class="fb-title">${esc(w.title)}</span>
        <span class="fb-rule"></span>
        <span class="fb-author">${esc(w.author || 'Amim Ahsan')}</span>
      </span>`;
  }

  function coverHtml(w) {
    if (w.cover) {
      return `<img src="${esc(w.cover)}" alt="" loading="lazy"
          onload="this.parentElement.classList.add('has-img')"
          onerror="this.remove();this.parentElement.classList.add('no-img')">
        ${fallbackHtml(w)}`;
    }
    return fallbackHtml(w);
  }

  function cardHtml(w) {
    const kindTag = w.kind === 'film' ? 'Film' : 'Book';
    const meta = w.kind === 'film' ? (w.series || w.genre) : (w.series || w.genre);
    const open = w.kind === 'film' ? `openFilm(${w.id},0)` : `openReader(${w.id},0)`;
    return `<button class="card" onclick="${open}" aria-label="Open ${esc(w.title)}">
      <div class="thumb">
        ${coverHtml(w)}
        <span class="tag ${w.kind === 'film' ? 'film' : ''}">${kindTag}</span>
      </div>
      <h3>${esc(w.title)}</h3>
      <div class="meta">${esc(meta)}</div>
      <div class="chips">
        <span>${w.chapters.length} ${w.kind === 'film' ? 'scenes' : 'chapters'}</span>
        <span>${fmtNum(w.words)} words</span>
      </div>
    </button>`;
  }

  function resumeHtml() {
    const last = prefs.lastBook != null ? findWork('book', prefs.lastBook) : null;
    if (!last) return '';
    const prog = prefs.progress['book:' + last.id] || { index: 0 };
    const idx = Math.min(prog.index || 0, last.chapters.length - 1);
    return `<div class="resume">
      <div class="thumb">${last.cover ? `<img src="${esc(last.cover)}" alt="">` : ''}</div>
      <div class="info">
        <b>Continue reading</b>
        <span>${esc(last.title)} — chapter ${idx + 1} of ${last.chapters.length}</span>
      </div>
      <button class="btn primary" onclick="openReader(${last.id},${idx})">Resume</button>
    </div>`;
  }

  function heroHtml() {
    const bookCount = LIB.books.length, filmCount = LIB.films.length;
    const wordCount = all().reduce((s, w) => s + w.words, 0);
    return `<section class="hero">
      <span class="eyebrow">The Amim Ahsan Library · free to read</span>
      <h1>Books &amp; films, open at any page.</h1>
      <p>Every novel, story collection and screenplay published on the Amim Ahsan Archive — collected here with the full text, a chapter slider, and a reader built for phones.</p>
      <div class="hero-actions">
        <button class="btn primary" onclick="go('library')">Browse the library</button>
        <button class="btn ghost" onclick="go('films')">Watch films</button>
      </div>
      <div class="hero-stats">
        <span class="stat"><b>${bookCount}</b> books</span>
        <span class="stat"><b>${filmCount}</b> films</span>
        <span class="stat"><b>${fmtNum(wordCount)}</b> words</span>
        <span class="stat"><b>0</b> logins</span>
      </div>
    </section>`;
  }

  /* ---------------- library view ---------------- */
  function filtered() {
    let list = all();
    if (state.tab === 'book') list = LIB.books;
    if (state.tab === 'film') list = LIB.films;
    const q = state.q.toLowerCase();
    if (q) {
      // search across the whole catalogue, not just the active tab
      list = all().filter(w => {
        if ((w.title + ' ' + (w.series || '') + ' ' + w.genre + ' ' + w.author + ' ' + w.blurb).toLowerCase().includes(q)) return true;
        return w.chapters.some(c => (c.title + ' ' + c.text).toLowerCase().includes(q));
      });
    }
    if (state.genre !== 'all') list = list.filter(w => w.genre === state.genre);
    return list;
  }

  function genresFor(tab) {
    const list = tab === 'book' ? LIB.books : tab === 'film' ? LIB.films : all();
    return [...new Set(list.map(w => w.genre))].sort();
  }

  function renderHome() {
    setImmersive(false);
    const featured = LIB.books.slice(0, 6).concat(LIB.films.slice(0, 6));
    const recent = prefs.recentlyOpened
      .map(x => findWork(x.kind, x.id)).filter(Boolean).slice(0, 6);
    app.innerHTML = `
      ${heroHtml()}
      ${resumeHtml()}
      ${recent.length ? `<div class="section-head"><h2>Recently opened</h2></div>
        <div class="grid">${recent.map(w => cardHtml(w)).join('')}</div>` : ''}
      <div class="section-head">
        <h2>Books</h2><p>Novels, stories and research</p>
        <span class="spacer"></span>
        <button class="btn ghost" onclick="go('library')">All ${LIB.books.length} books →</button>
      </div>
      <div class="grid">${LIB.books.slice(0, 12).map(w => cardHtml(w)).join('')}</div>
      <div class="section-head">
        <h2>Films</h2><p>Screenplays you can watch as a scene-by-scene cut</p>
        <span class="spacer"></span>
        <button class="btn ghost" onclick="go('films')">All ${LIB.films.length} films →</button>
      </div>
      <div class="grid">${LIB.films.map(w => cardHtml(w)).join('')}</div>`;
  }

  function renderList(view) {
    setImmersive(false);
    const isFilms = view === 'films';
    const tab = isFilms ? 'film' : state.tab;
    const list = filtered();
    const genres = genresFor(tab);
    const heading = isFilms ? 'Films' : (tab === 'book' ? 'Books' : 'The Library');
    const sub = isFilms
      ? 'Screenplays, serials and features'
      : tab === 'book'
        ? 'Novels, stories and research from the archive'
        : 'Every book and film collected from the archive';
    app.innerHTML = `
      <div class="section-head">
        <h2>${heading}</h2>
        <p>${sub}</p>
        <span class="spacer"></span>
        <span class="count">${list.length} title${list.length === 1 ? '' : 's'}${state.q ? ' matching “' + esc(state.q) + '”' : ''}</span>
      </div>
      <div class="filters">
        <button class="${state.genre === 'all' ? 'active' : ''}" data-genre="all">All genres</button>
        ${genres.map(g => `<button class="${state.genre === g ? 'active' : ''}" data-genre="${esc(g)}">${esc(g)}</button>`).join('')}
      </div>
      ${list.length ? `<div class="grid">${list.map(w => cardHtml(w)).join('')}</div>` : `<p class="empty">Nothing found. Try another title, genre or keyword.</p>`}`;

    app.querySelectorAll('.filters button').forEach(b => {
      b.addEventListener('click', () => { state.genre = b.dataset.genre; renderMain(); });
    });
  }

  window.setGenre = function (g) { state.genre = g; render(); };

  /* ---------------- Bengali books (Jobor De) ---------------- */
  const bnBook = slug => BN.books.find(b => b.slug === slug);
  const bnNum = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[+d]);

  function bnCard(b) {
    const first = b.pages[0] ? b.pages[0].src : '';
    return `<article class="card bn-card" data-bn="${b.slug}" tabindex="0" role="button" aria-label="${esc(b.title)}">
      <div class="cover bn-cover">
        ${first ? `<img src="${esc(first)}" alt="" loading="lazy">` : ''}
        <span class="bn-tag">বাংলা</span>
      </div>
      <h3>${esc(b.title)}</h3>
      <p class="sub">${esc(b.latin)}</p>
      <div class="meta"><span>${b.pages.length} pages</span><span>PDF scan</span></div>
    </article>`;
  }

  function renderBnList() {
    setImmersive(false);
    app.innerHTML = `
      <div class="section-head">
        <h2>বাংলা বই <span class="ournal">জবর দে</span></h2>
        <p>Bengali books from the Jobor De collection, read page by page</p>
        <span class="spacer"></span>
        <span class="count">${BN.books.length} books · ${BN.books.reduce((a, b) => a + b.pages.length, 0)} pages</span>
      </div>
      <div class="grid bn-grid">${BN.books.map(bnCard).join('')}</div>`;
    app.querySelectorAll('[data-bn]').forEach(el => {
      const open = () => openBn(el.dataset.bn, 0);
      el.addEventListener('click', open);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }

  function openBn(slug, pageIndex) {
    const b = bnBook(slug);
    if (!b) return;
    setImmersive(true);
    state.view = 'bn-reader';
    state.bn = { slug, index: clamp(pageIndex || 0, 0, b.pages.length - 1) };
    prefs.lastBn = { slug, index: state.bn.index };
    savePrefs();
    renderBnReader();
    syncHash();
  }

  function goBnPage(n) {
    const b = state.bn && bnBook(state.bn.slug);
    if (!b) return;
    state.bn.index = clamp(n, 0, b.pages.length - 1);
    prefs.lastBn = { slug: b.slug, index: state.bn.index };
    savePrefs();
    renderBnReader(true);
    syncHash();
  }

  function renderBnReader(keepScroll) {
    const b = bnBook(state.bn.slug);
    if (!b) return;
    const i = state.bn.index;
    const page = b.pages[i];
    const others = BN.books.filter(o => o.slug !== b.slug);

    app.innerHTML = `
      <div class="bn-player">
        <div class="bn-topbar">
          <button class="icon-btn bn-back" type="button" aria-label="Back to Bengali books">←</button>
          <div class="bn-title">
            <b>${esc(b.title)}</b>
            <span>${esc(b.latin)} · ${esc(b.subtitle || '')}</span>
          </div>
          <span class="bn-count">পৃষ্ঠা ${bnNum(i + 1)} / ${bnNum(b.pages.length)}</span>
        </div>

        <div class="bn-stage">
          <button class="bn-nav prev" type="button" aria-label="Previous page" ${i === 0 ? 'disabled' : ''}>‹</button>
          <figure class="bn-sheet"><img src="${esc(page.src)}" alt="${esc(b.title)} — page ${i + 1}"></figure>
          <button class="bn-nav next" type="button" aria-label="Next page" ${i === b.pages.length - 1 ? 'disabled' : ''}>›</button>
        </div>

        <div class="bn-controls">
          <button class="play-btn bn-play" type="button" aria-label="Play pages">
            <span aria-hidden="true">▶</span>
          </button>
          <button class="icon-btn bn-prev" type="button" aria-label="Previous page">⏮</button>
          <input class="bn-slider" type="range" min="1" max="${b.pages.length}" value="${i + 1}" step="1" aria-label="Page slider">
          <button class="icon-btn bn-next" type="button" aria-label="Next page">⏭</button>
          <span class="bn-time" data-page="${i + 1}" data-total="${b.pages.length}" aria-live="polite">${bnNum(i + 1)} / ${bnNum(b.pages.length)}</span>
          <button class="icon-btn bn-full" type="button" aria-label="Fullscreen">⛶</button>
        </div>

        <div class="bn-tools">
          <button class="icon-btn bn-zoom-out" type="button" aria-label="Zoom out">−</button>
          <button class="icon-btn bn-zoom-in" type="button" aria-label="Zoom in">+</button>
          <span class="bn-hint">Arrow keys flip pages · Space plays</span>
        </div>

        <aside class="bn-side">
          <h2>এই সিরিজের অন্য বই</h2>
          <p class="bn-side-sub">More books from জবর দে</p>
          ${others.map(o => `
            <button class="bn-sugg" type="button" data-sugg="${o.slug}">
              <span class="bn-sugg-img">${o.pages[0] ? `<img src="${esc(o.pages[0].src)}" alt="" loading="lazy">` : ''}</span>
              <span class="bn-sugg-tx"><b>${esc(o.title)}</b><span>${esc(o.latin)}</span><span>${o.pages.length} pages</span></span>
            </button>`).join('')}
        </aside>
      </div>`;

    const $ = s => app.querySelector(s);
    $('.bn-back').addEventListener('click', () => { go('bn'); });
    $('.bn-nav.prev').addEventListener('click', () => goBnPage(i - 1));
    $('.bn-nav.next').addEventListener('click', () => goBnPage(i + 1));
    $('.bn-prev').addEventListener('click', () => goBnPage(i - 1));
    $('.bn-next').addEventListener('click', () => goBnPage(i + 1));
    $('.bn-slider').addEventListener('input', e => goBnPage(+e.target.value - 1));
    $('.bn-play').addEventListener('click', toggleBnPlay);
    $('.bn-full').addEventListener('click', () => {
      const stage = $('.bn-stage');
      if (!document.fullscreenElement) stage.requestFullscreen && stage.requestFullscreen();
      else document.exitFullscreen();
    });
    let zoom = 1;
    const sheet = $('.bn-sheet');
    const applyZoom = () => { sheet.style.transform = `scale(${zoom})`; sheet.classList.toggle('zoomed', zoom > 1); };
    $('.bn-zoom-in').addEventListener('click', () => { zoom = Math.min(3, zoom + 0.2); applyZoom(); });
    $('.bn-zoom-out').addEventListener('click', () => { zoom = Math.max(1, zoom - 0.2); applyZoom(); });
    app.querySelectorAll('[data-sugg]').forEach(el => {
      el.addEventListener('click', () => { stopBnPlay(); openBn(el.dataset.sugg, 0); });
    });
    if (!keepScroll) window.scrollTo({ top: 0 });
  }

  let bnTimer = null;
  function stopBnPlay() {
    if (bnTimer) { clearInterval(bnTimer); bnTimer = null; }
    const btn = app.querySelector('.bn-play');
    if (btn) { btn.classList.remove('playing'); btn.innerHTML = '<span aria-hidden="true">▶</span>'; }
  }
  function toggleBnPlay() {
    const btn = app.querySelector('.bn-play');
    if (bnTimer) { stopBnPlay(); return; }
    if (btn) { btn.classList.add('playing'); btn.innerHTML = '<span aria-hidden="true">❚❚</span>'; }
    bnTimer = setInterval(() => {
      const b = bnBook(state.bn.slug);
      if (!b) { stopBnPlay(); return; }
      if (state.bn.index >= b.pages.length - 1) { stopBnPlay(); return; }
      goBnPage(state.bn.index + 1);
    }, 4500);
  }

  /* ---------------- reader ---------------- */
  function openReader(id, chapterIndex) {
    const w = findWork('book', id);
    if (!w) return;
    setImmersive(true);
    state.view = 'reader';
    state.reading = { id, index: clamp(chapterIndex || 0, 0, w.chapters.length - 1) };
    prefs.lastBook = id;
    touchRecent('book', id);
    savePrefs();
    renderReader();
    syncHash();
  }
  window.openReader = openReader;

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function touchRecent(kind, id) {
    prefs.recentlyOpened = [{ kind, id }].concat(prefs.recentlyOpened.filter(x => !(x.kind === kind && x.id === id))).slice(0, 8);
  }

  function paragraphise(text) {
    const blocks = String(text).replace(/\r/g, '').split(/\n{2,}/);
    return blocks.map(block => {
      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
      const isScript = lines.length > 1 && /^[A-Z][A-Z0-9 .'\-—()\/]{1,38}$/.test(lines[0]);
      if (isScript) {
        const who = lines[0];
        const rest = lines.slice(1).join(' ');
        return `<span class="script-line"><strong>${esc(who)}</strong><br>${esc(rest)}</span>`;
      }
      if (/^(INT|EXT|I\/E)[.\s]/i.test(block.trim())) {
        return `<span class="script-line"><strong>${esc(block.trim())}</strong></span>`;
      }
      return '<p>' + esc(block.trim()).replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }

  function renderReader() {
    const w = findWork('book', state.reading.id);
    if (!w) return go('home');
    const i = state.reading.index;
    const ch = w.chapters[i];
    const total = w.chapters.length;
    const pct = total > 1 ? (i / (total - 1)) * 100 : 100;

    app.innerHTML = `
      <div class="reader" data-theme="${prefs.theme}">
        <div class="reader-bar">
          <button class="icon-btn toc-toggle" onclick="toggleToc()" aria-label="Contents">☰</button>
          <button class="icon-btn" onclick="closeReader()" aria-label="Back to library">←</button>
          <div class="rb-title">
            <b>${esc(w.title)}</b>
            <span>${esc(w.author)} · ${esc(w.series || w.genre)}</span>
          </div>
          <div class="rb-actions">
            <button class="icon-btn theme" onclick="cycleTheme()" aria-label="Reading theme" title="Reading theme">◐</button>
            <button class="font-step" onclick="stepFont(-1)" aria-label="Smaller text">A−</button>
            <button class="font-step" onclick="stepFont(1)" aria-label="Larger text">A+</button>
          </div>
        </div>
        <div class="reader-scrim" id="tocScrim" onclick="toggleToc(false)"></div>
        <div class="reader-body">
          <nav class="reader-toc" id="toc" aria-label="Chapters">
            <h3>${w.chapters.length} chapters</h3>
            ${w.chapters.map((c, n) => `<button class="toc-item ${n === i ? 'active' : ''}" onclick="gotoChapter(${n})"><i>${String(n + 1).padStart(2, '0')}</i><span>${esc(c.title)}</span></button>`).join('')}
          </nav>
          <div class="reader-scroll" id="readerScroll">
            <article class="reader-page" style="font-size:${(18 * prefs.size).toFixed(1)}px" id="readerPage">
              <span class="eyebrow">Chapter ${i + 1} of ${total}</span>
              <h1>${esc(ch.title)}</h1>
              <div class="r-meta">
                <span>${esc(w.author)}</span>
                <span>${esc(w.genre)}</span>
                <span>${fmtNum(words(ch.text))} words</span>
                <span>${Math.max(1, Math.round(words(ch.text) / 230))} min read</span>
              </div>
              <div class="reader-text" style="font-size:${(18 * prefs.size).toFixed(1)}px">${paragraphise(ch.text)}</div>
              <div class="reader-foot">
                <button class="btn" onclick="gotoChapter(${i - 1})" ${i === 0 ? 'disabled style="opacity:.4"' : ''}>← Previous</button>
                <button class="btn primary" onclick="gotoChapter(${i + 1})" ${i === total - 1 ? 'disabled style="opacity:.4"' : ''}>Next chapter →</button>
              </div>
            </article>
          </div>
        </div>
        <div class="reader-slider">
          <button class="icon-btn" onclick="gotoChapter(${i - 1})" aria-label="Previous chapter" ${i === 0 ? 'disabled style="opacity:.35"' : ''}>‹</button>
          <div class="slider-wrap">
            <input class="slider" type="range" min="0" max="${total - 1}" step="1" value="${i}" style="--fill:${pct}%"
              oninput="previewChapter(this.value)" onchange="gotoChapter(this.value)" aria-label="Chapter slider">
            <div class="slider-labels"><span>${esc((ch.title || '').slice(0, 34))}${(ch.title || '').length > 34 ? '…' : ''}</span><span>${i + 1} / ${total}</span></div>
          </div>
          <button class="icon-btn" onclick="gotoChapter(${i + 1})" aria-label="Next chapter" ${i === total - 1 ? 'disabled style="opacity:.35"' : ''}>›</button>
        </div>
      </div>`;

    const scroller = document.getElementById('readerScroll');
    scroller.addEventListener('scroll', onReaderScroll);
    const saved = prefs.progress['book:' + w.id];
    if (saved && saved.index === i && saved.scroll > 0) {
      requestAnimationFrame(() => {
        scroller.scrollTop = (saved.scroll / 100) * Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      });
    } else {
      scroller.scrollTop = 0;
    }
    recordProgress();
  }

  let scrollTick = null;
  function onReaderScroll() {
    const el = document.getElementById('readerScroll');
    if (!el || !state.reading) return;
    const pct = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight);
    clearTimeout(scrollTick);
    scrollTick = setTimeout(() => {
      prefs.progress['book:' + state.reading.id] = { index: state.reading.index, scroll: Math.round(pct * 100) };
      savePrefs();
    }, 400);
  }

  function recordProgress() {
    const prev = prefs.progress['book:' + state.reading.id];
    prefs.progress['book:' + state.reading.id] = {
      index: state.reading.index,
      scroll: prev && prev.index === state.reading.index ? (prev.scroll || 0) : 0
    };
    const w = findWork('book', state.reading.id);
    prefs.readPct = prefs.readPct || {};
    const done = (state.reading.index + 1) / w.chapters.length;
    prefs.readPct[state.reading.id] = Math.round(done * 100);
    savePrefs();
  }

  window.gotoChapter = function (n) {
    const w = findWork('book', state.reading.id);
    if (!w) return;
    state.reading.index = clamp(parseInt(n, 10) || 0, 0, w.chapters.length - 1);
    savePrefs();
    renderReader();
    syncHash();
    const el = document.getElementById('readerScroll');
    if (el) el.scrollTop = 0;
  };

  window.previewChapter = function (n) {
    const w = findWork('book', state.reading.id);
    const label = document.querySelector('.slider-labels');
    if (label && w) {
      const c = w.chapters[clamp(+n, 0, w.chapters.length - 1)];
      label.firstElementChild.textContent = c.title.slice(0, 34) + (c.title.length > 34 ? '…' : '');
      document.querySelector('.reader-slider .slider').style.setProperty('--fill', (n / (w.chapters.length - 1)) * 100 + '%');
    }
  };

  window.toggleToc = function (force) {
    const toc = document.getElementById('toc');
    const scrim = document.getElementById('tocScrim');
    if (!toc) return;
    const open = force != null ? force : !toc.classList.contains('open');
    toc.classList.toggle('open', open);
    if (scrim) scrim.classList.toggle('open', open);
  };

  window.cycleTheme = function () {
    const order = ['night', 'sepia', 'light'];
    prefs.theme = order[(order.indexOf(prefs.theme) + 1) % order.length];
    savePrefs();
    const r = document.querySelector('.reader');
    if (r) r.dataset.theme = prefs.theme;
  };

  window.stepFont = function (d) {
    prefs.size = clamp(+(prefs.size + d * 0.1).toFixed(2), 0.8, 1.6);
    savePrefs();
    document.querySelectorAll('.reader-text, .reader-page').forEach(el => el.style.fontSize = (18 * prefs.size).toFixed(1) + 'px');
  };

  window.closeReader = function () {
    setImmersive(false);
    state.reading = null;
    go('library');
  };

  /* ---------------- cinema ---------------- */
  function openFilm(id, sceneIndex) {
    const w = findWork('film', id);
    if (!w) return;
    setImmersive(true);
    state.view = 'cinema';
    state.watching = { id, index: clamp(sceneIndex || 0, 0, w.chapters.length - 1), playing: false, t: 0 };
    prefs.lastFilm = id;
    touchRecent('film', id);
    savePrefs();
    renderCinema();
    syncHash();
  }
  window.openFilm = openFilm;

  let cineTimer = null;

  function renderCinema() {
    const w = findWork('film', state.watching.id);
    if (!w) return go('home');
    const i = state.watching.index;
    const sc = w.chapters[i];
    const total = w.chapters.length;
    const pct = total > 1 ? (i / (total - 1)) * 100 : 100;
    const bg = w.cover ? `background-image:url('${esc(w.cover)}')` : '';
    const dur = Math.max(90, words(sc.text) * 3);

    app.innerHTML = `
      <div class="cinema">
        <div class="cinema-bar">
          <button class="icon-btn" onclick="closeFilm()" aria-label="Back">←</button>
          <div class="cb-title">
            <b>${esc(w.title)}</b>
            <span>${esc(w.genre)} · ${esc(w.author)}</span>
          </div>
          <button class="icon-btn" onclick="toggleFullscreen()" aria-label="Fullscreen">⛶</button>
        </div>

        <div class="screen" id="screen">
          <div class="bg" style="${bg}"></div>
          <div class="stage">
            <div class="poster">${w.cover ? `<img src="${esc(w.cover)}" alt="">` : ''}</div>
          </div>
          <div class="frame">
            <span class="scene-tag">Scene ${i + 1} of ${total} · ${esc((sc.title || '').split('—')[0].slice(0, 40))}</span>
            <h1 class="scene-title">${esc(sc.title)}</h1>
            <div class="scene-text" id="sceneText">${esc(sc.text)}</div>
          </div>
          <div class="big-play ${state.watching.playing ? 'hidden' : ''}" id="bigPlay">
            <button onclick="togglePlay()" aria-label="Play">▶</button>
          </div>
        </div>

        <div class="cinema-controls">
          <button class="play-btn" onclick="togglePlay()" aria-label="Play or pause" id="playBtn">${state.watching.playing ? '❚❚' : '▶'}</button>
          <div class="timeline">
            <input class="slider" type="range" min="0" max="${total - 1}" step="1" value="${i}" style="--fill:${pct}%"
              oninput="previewScene(this.value)" onchange="seekScene(this.value)" aria-label="Scene slider">
          </div>
          <span class="time-code" id="timeCode">${fmtTime(state.watching.t)} / ${fmtTime(dur)}</span>
        </div>

        <div class="cinema-body">
          <div class="film-headline">
            <h1>${esc(w.title)}</h1>
            <span class="free">Free · full screenplay</span>
          </div>
          <div class="film-sub">${esc(w.series || w.meta || '')} · ${total} scenes · ${fmtNum(w.words)} words</div>
          <p class="film-blurb">${esc(w.blurb)}</p>

          <div class="script-panel">
            <h2>Now showing · scene ${i + 1}</h2>
            <div class="scene-full" id="sceneFull">${paragraphise(sc.text)}</div>
          </div>

          <div class="script-panel">
            <h2>Scene list</h2>
            <p class="hint">Tap a scene to cut to it, or drag the slider. Play runs the scenes as a read-through.</p>
            <div class="scene-list">
              ${w.chapters.map((c, n) => `
                <button class="scene-row ${n === i ? 'active' : ''}" onclick="seekScene(${n})">
                  <i>${String(n + 1).padStart(2, '0')}</i>
                  <span>${esc(c.title)}</span>
                </button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;

    if (state.watching.playing) startPlayback();
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m + ':' + String(s).padStart(2, '0');
  }

  function startPlayback() {
    stopPlayback();
    const w = findWork('film', state.watching.id);
    const sc = w.chapters[state.watching.index];
    const dur = Math.max(90, words(sc.text) * 3);
    cineTimer = setInterval(() => {
      state.watching.t += 1;
      const code = document.getElementById('timeCode');
      if (code) code.textContent = fmtTime(state.watching.t) + ' / ' + fmtTime(dur);
      if (state.watching.t >= dur) nextScene();
    }, 1000);
  }
  function stopPlayback() {
    if (cineTimer) { clearInterval(cineTimer); cineTimer = null; }
  }
  function nextScene() {
    const w = findWork('film', state.watching.id);
    if (state.watching.index < w.chapters.length - 1) {
      const wasPlaying = state.watching.playing;
      seekScene(state.watching.index + 1, { silent: true });
      if (wasPlaying) startPlayback();
    } else {
      state.watching.playing = false;
      state.watching.t = 0;
      stopPlayback();
      const b = document.getElementById('playBtn');
      if (b) b.textContent = '▶';
      const bp = document.getElementById('bigPlay');
      if (bp) bp.classList.remove('hidden');
      const code = document.getElementById('timeCode');
      if (code) code.textContent = '0:00 / ' + fmtTime(Math.max(90, words(w.chapters[state.watching.index].text) * 3));
    }
  }

  /* change scene in place, preserving playback state */
  function seekScene(index, opts) {
    opts = opts || {};
    const w = findWork('film', state.watching.id);
    if (!w) return;
    const i = clamp(parseInt(index, 10) || 0, 0, w.chapters.length - 1);
    const wasPlaying = state.watching.playing;
    stopPlayback();
    state.watching.index = i;
    state.watching.t = 0;
    renderCinema();
    syncHash();
    if (wasPlaying) startPlayback();
    if (!opts.silent) {
      const scroller = document.getElementById('screen');
      if (scroller) scroller.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  window.seekScene = seekScene;

  window.openFilm = openFilm;

  window.togglePlay = function () {
    state.watching.playing = !state.watching.playing;
    const b = document.getElementById('playBtn');
    const bp = document.getElementById('bigPlay');
    if (b) b.textContent = state.watching.playing ? '❚❚' : '▶';
    if (bp) bp.classList.toggle('hidden', state.watching.playing);
    if (state.watching.playing) startPlayback(); else stopPlayback();
  };

  window.previewScene = function (n) {
    const w = findWork('film', state.watching.id);
    if (!w) return;
    const idx = clamp(+n, 0, w.chapters.length - 1);
    const title = document.querySelector('.scene-title');
    const tag = document.querySelector('.scene-tag');
    const text = document.getElementById('sceneText');
    const c = w.chapters[idx];
    if (title) title.textContent = c.title;
    if (tag) tag.textContent = 'Scene ' + (idx + 1) + ' of ' + w.chapters.length;
    if (text) {
      text.textContent = c.text;
      text.style.animation = 'none'; void text.offsetWidth; text.style.animation = '';
    }
    const full = document.getElementById('sceneFull');
    if (full) full.innerHTML = paragraphise(c.text);
    const heading = document.querySelector('.script-panel h2');
    if (heading) heading.textContent = 'Now showing · scene ' + (idx + 1);
  };

  window.toggleFullscreen = function () {
    const el = document.getElementById('screen');
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  };

  window.closeFilm = function () {
    stopPlayback();
    setImmersive(false);
    state.watching = null;
    go('films');
  };

  /* ---------------- boot ---------------- */
  function renderMain() {
    if (state.view === 'home') renderHome();
    else if (state.view === 'library') renderList('library');
    else if (state.view === 'films') renderList('films');
    else if (state.view === 'bn') renderBnList();
    else if (state.view === 'bn-reader') renderBnReader();
    else if (state.view === 'reader') renderReader();
    else if (state.view === 'cinema') renderCinema();
  }

  function render(opts) {
    opts = opts || {};
    renderMain();
    renderHeader();
    renderSidebar();
    if (opts.keepFocus) {
      const input = document.getElementById('q');
      if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
    }
  }

  window.go = function (v) { go(v); };

  window.addEventListener('hashchange', () => {
    const h = readHash();
    if (!h) return;
    if (h.view === 'reader' && h.id != null) {
      const w = findWork('book', h.id);
      if (w) { setImmersive(true); state.view = 'reader'; state.reading = { id: h.id, index: clamp(h.index, 0, w.chapters.length - 1) }; renderReader(); return; }
    }
    if (h.view === 'cinema' && h.id != null) {
      const w = findWork('film', h.id);
      if (w) { setImmersive(true); state.view = 'cinema'; state.watching = { id: h.id, index: clamp(h.index, 0, w.chapters.length - 1), playing: false, t: 0 }; renderCinema(); return; }
    }
    if (h.view === 'bn-reader' && h.slug) {
      const b = bnBook(h.slug);
      if (b) { setImmersive(true); state.view = 'bn-reader'; state.bn = { slug: h.slug, index: clamp(h.index, 0, b.pages.length - 1) }; renderBnReader(); return; }
    }
    if (h.view === 'bn') {
      setImmersive(false);
      state.view = 'bn';
      state.bn = null;
      render();
      return;
    }
    if (h.view === 'library' || h.view === 'films' || h.view === 'home') {
      setImmersive(false);
      state.view = h.view;
      if (h.view === 'films') state.tab = 'film';
      else if (h.view === 'library') state.tab = 'all';
      render();
    }
  });

  document.addEventListener('keydown', e => {
    const inField = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''));
    if (e.key === 'Escape') {
      if (state.navOpen) { setNav(false); return; }
      if (state.view === 'reader') closeReader();
      else if (state.view === 'cinema') closeFilm();
      else toggleToc(false);
      return;
    }
    if (inField || e.metaKey || e.ctrlKey || e.altKey) return;
    if (state.view === 'reader') {
      if (e.key === 'ArrowRight') { e.preventDefault(); gotoChapter(state.reading.index + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); gotoChapter(state.reading.index - 1); }
    }
    if (state.view === 'bn-reader') {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goBnPage(state.bn.index + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goBnPage(state.bn.index - 1); }
      if (e.key === ' ') { e.preventDefault(); toggleBnPlay(); }
    }
    if (state.view === 'cinema') {
      if (e.key === 'ArrowRight') { e.preventDefault(); seekScene(state.watching.index + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); seekScene(state.watching.index - 1); }
      if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    }
  });

  if (shellScrim) shellScrim.addEventListener('click', () => setNav(false));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 860 && state.navOpen) setNav(false);
  });

  renderHeader();

  const boot = readHash();
  if (boot && boot.view === 'reader' && boot.id != null && findWork('book', boot.id)) {
    openReader(boot.id, boot.index);
  } else if (boot && boot.view === 'cinema' && boot.id != null && findWork('film', boot.id)) {
    openFilm(boot.id, boot.index);
  } else if (boot && boot.view === 'bn-reader' && boot.slug && bnBook(boot.slug)) {
    openBn(boot.slug, boot.index);
  } else {
    if (boot && (boot.view === 'library' || boot.view === 'films' || boot.view === 'home' || boot.view === 'bn')) state.view = boot.view;
    renderSidebar();
    render();
  }
})();
