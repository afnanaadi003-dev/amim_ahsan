/* ============================================================
   PACE — app
   Free books & films collected from the Amim Ahsan Archive.
   ============================================================ */
(function () {
  'use strict';

  const LIB = window.PACE_LIBRARY || { books: [], films: [] };
  const BN = window.PACE_BN || { folder: 'জবর দে', books: [] };
  const STORIES = window.PACE_STORIES || { folder: 'ছোটগল্প বই', author: 'Amim Ahsan', stories: [] };
  const CHOTO_GOLPO = window.PACE_CHOTO_GOLPO || { folder: 'ছোটগল্প', author: 'Amim Ahsan', stories: [] };
  if (Array.isArray(CHOTO_GOLPO.stories) && CHOTO_GOLPO.stories.length) {
    const have = new Set((STORIES.stories || []).map(s => s.slug));
    CHOTO_GOLPO.stories.forEach(s => { if (!have.has(s.slug)) STORIES.stories.push(s); });
  }
  const NOVELS = window.PACE_NOVELS || { folder: 'নভেল', author: 'Amim Ahsan', novels: [] };
  const AM = window.PACE_AM || { folder: '2 AM সিরিজ', series: '2 AM', author: 'Amim Ahsan', books: [] };
  const THREE = window.PACE_THREE || { folder: 'Three Surprises', author: 'Amim Ahsan', books: [] };
  const THREE_ID_BASE = 8000;
  const THREE_BOOKS = (THREE.books || []).map((b, n) => ({
    id: THREE_ID_BASE + n,
    kind: 'book',
    standalone: true,
    slug: b.slug,
    title: b.title,
    subtitle: b.subtitle || '',
    series: b.subtitle || '',
    genre: b.genre || 'Fiction',
    author: b.author || THREE.author || 'Amim Ahsan',
    blurb: b.blurb || '',
    cover: b.cover || '',
    words: b.words || (b.chapters || []).reduce((s, c) => s + (c.text || '').trim().split(/\s+/).filter(Boolean).length, 0),
    chapters: b.chapters || []
  }));
  const GREEN = window.PACE_GREEN || { title: 'Green World', subtitle: 'A Philosophy for a Living Planet', series: 'Philosophy', genre: 'Philosophy & Ecology', author: 'Amim Ahsan', cover: '', blurb: '', count: 0, harms: 0, swaps: 0, places: 0, sites: [], philosophy: [], principles: [], promises: [], entries: [] };
  const GREEN_ENTRIES = Array.isArray(GREEN.entries) ? GREEN.entries : [];
  const GREEN_BOOK = window.PACE_GREEN_BOOK || { folder: 'Green World', author: 'Amim Ahsan', books: [] };
  const GREEN_BOOK_ID_BASE = 10000;
  const GREEN_BOOKS = (GREEN_BOOK.books || []).map((b, n) => ({
    id: GREEN_BOOK_ID_BASE + n,
    kind: 'book',
    standalone: true,
    slug: b.slug,
    title: b.title,
    subtitle: b.subtitle || '',
    series: b.series || 'Philosophy',
    genre: b.genre || 'Philosophy & Ecology',
    author: b.author || GREEN_BOOK.author || 'Amim Ahsan',
    blurb: b.blurb || '',
    cover: b.cover || '',
    words: b.words || (b.chapters || []).reduce((s, c) => s + (c.text || '').trim().split(/\s+/).filter(Boolean).length, 0),
    chapters: b.chapters || []
  }));
  const MEYE = window.PACE_MEYE || { folder: 'Meye Bela', author: 'Amim Ahsan', books: [] };
  const MEYE_ID_BASE = 11000;
  const MEYE_BOOKS = (MEYE.books || []).map((b, n) => ({
    id: MEYE_ID_BASE + n,
    kind: 'book',
    standalone: true,
    slug: b.slug,
    title: b.title,
    subtitle: b.subtitle || '',
    series: b.series || 'Memoir',
    genre: b.genre || 'Memoir',
    author: b.author || MEYE.author || 'Amim Ahsan',
    blurb: b.blurb || '',
    cover: b.cover || '',
    words: b.words || (b.chapters || []).reduce((s, c) => s + (c.text || '').trim().split(/\s+/).filter(Boolean).length, 0),
    chapters: b.chapters || []
  }));
  const EVERGREEN = window.PACE_EVERGREEN || { folder: 'Evergreen', author: 'Amim Ahsan', books: [] };
  const EVERGREEN_ID_BASE = 12000;
  const EVERGREEN_BOOKS = (EVERGREEN.books || []).map((b, n) => ({
    id: EVERGREEN_ID_BASE + n,
    kind: 'book',
    standalone: true,
    slug: b.slug,
    title: b.title,
    subtitle: b.subtitle || '',
    series: b.series || 'Mass-Q-Rade',
    genre: b.genre || 'Biography',
    author: b.author || EVERGREEN.author || 'Amim Ahsan',
    blurb: b.blurb || '',
    cover: b.cover || '',
    words: b.words || (b.chapters || []).reduce((s, c) => s + (c.text || '').trim().split(/\s+/).filter(Boolean).length, 0),
    chapters: b.chapters || []
  }));
  const HISTORY = window.PACE_HISTORY || { folder: 'History Of World', series: 'History Of World', author: 'Amim Ahsan', books: [] };
  const HISTORY_ID_BASE = 9000;
  const HISTORY_BOOKS = (HISTORY.books || []).map((b, n) => ({
    id: HISTORY_ID_BASE + n,
    kind: 'book',
    history: true,
    slug: b.slug,
    title: b.title,
    subtitle: b.subtitle || '',
    volume: b.volume || '',
    series: b.series || HISTORY.series,
    genre: b.genre || 'History',
    author: b.author || HISTORY.author || 'Amim Ahsan',
    blurb: b.blurb || '',
    cover: b.cover || '',
    words: b.words || (b.chapters || []).reduce((s, c) => s + (c.text || '').trim().split(/\s+/).filter(Boolean).length, 0),
    chapters: b.chapters || []
  }));
  LIB.books = (LIB.books || []).concat(HISTORY_BOOKS).concat(THREE_BOOKS).concat(GREEN_BOOKS).concat(MEYE_BOOKS).concat(EVERGREEN_BOOKS);
  const RAAZ = window.PACE_RAAZ && window.PACE_RAAZ.film;
  if (RAAZ && !(LIB.films || []).some(f => f.id === RAAZ.id)) {
    LIB.films = (LIB.films || []).concat([RAAZ]);
  }
  const STORE_KEY = 'pace.v2';
  const SRC_SITE = 'https://afnanaadi003-dev.github.io/amimahsanarchive/';
  const SCRIPT_SITE = 'https://afnanaadi003-dev.github.io/aiscriptgenerator/';

  const app = document.getElementById('app');
  const header = document.getElementById('site-header');
  const foot = document.getElementById('site-foot');
  const sidebar = document.getElementById('sidebar');
  const shellScrim = document.getElementById('shellScrim');

  /* ---------------- state ---------------- */
  let state = { view: 'home', tab: 'all', q: '', genre: 'all', reading: null, watching: null, navOpen: false, greenQ: '', greenPage: 0 };

  /* reader themes — five toggles, cycled by the ◐ button */
  const THEMES = [
    { id: 'olive', label: 'Paper Olive' },
    { id: 'kindle', label: 'Kindle Reader' },
    { id: 'white', label: 'White' },
    { id: 'paper', label: 'Paper' },
    { id: 'ash', label: 'Ash (cold)' },
  ];
  const LEGACY_THEMES = { night: 'ash', sepia: 'paper', light: 'white' };
  const themeLabel = id => (THEMES.find(t => t.id === id) || THEMES[4]).label;

  let prefs = loadPrefs();

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const p = Object.assign(defaultPrefs(), JSON.parse(raw));
        if (!THEMES.some(t => t.id === p.theme)) p.theme = LEGACY_THEMES[p.theme] || 'ash';
        return p;
      }
    } catch (e) {}
    return defaultPrefs();
  }
  function defaultPrefs() {
    return { theme: 'ash', size: 1, progress: {}, lastBook: null, lastFilm: null, recentlyOpened: [] };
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
    if (view !== 'reader') stopReaderPlay();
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
    if ((state.view === 'stories' || state.view === 'novels' || state.view === 'series') && state.bn) h += '/' + state.bn.slug + '/' + (state.bn.index + 1);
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
    const readingHistory = state.view === 'reader' && state.reading && isHistoryWork(findWork('book', state.reading.id));
    const historyActive = state.view === 'history' || !!readingHistory;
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
        <div class="side-expander ${state.historyOpen || historyActive ? 'open' : ''}">
          <button class="side-link side-toggle ${historyActive ? 'active' : ''}" type="button" data-history-toggle aria-expanded="${!!(state.historyOpen || historyActive)}">
            <span class="ic" aria-hidden="true">◷</span>
            <span class="lbl">History Of World</span>
            <span class="cnt">${HISTORY_BOOKS.length}</span>
            <span class="chev" aria-hidden="true">▾</span>
          </button>
          <div class="side-sub">
            <button class="side-link side-sub-item ${state.view === 'history' ? 'active' : ''}" type="button" data-history-all>
              <span class="lbl">All volumes <em>History Of World</em></span>
            </button>
            ${HISTORY_BOOKS.map(b => `<button class="side-link side-sub-item ${state.view === 'reader' && state.reading && state.reading.id === b.id ? 'active' : ''}" type="button" data-history-book="${b.id}">
              <span class="lbl">${esc(b.title)} <em>${esc(b.volume)}</em></span>
            </button>`).join('')}
          </div>
        </div>
        <div class="side-expander ${state.bnOpen || state.view === 'bn' || state.view === 'bn-reader' || state.view === 'stories' || state.view === 'novels' || state.view === 'series' ? 'open' : ''}">
          <button class="side-link side-toggle ${state.view === 'bn' || state.view === 'bn-reader' || state.view === 'stories' || state.view === 'novels' || state.view === 'series' ? 'active' : ''}" type="button" data-bn-toggle aria-expanded="${!!(state.bnOpen || state.view === 'bn' || state.view === 'bn-reader' || state.view === 'stories' || state.view === 'novels' || state.view === 'series')}">
            <span class="ic" aria-hidden="true">অ</span>
            <span class="lbl">Bengali Books</span>
            <span class="cnt">${BN.books.length + STORIES.stories.length + NOVELS.novels.length + AM.books.length}</span>
            <span class="chev" aria-hidden="true">▾</span>
          </button>
          <div class="side-sub">
            <button class="side-link side-sub-item ${state.view === 'bn' ? 'active' : ''}" type="button" data-bn-all>
              <span class="lbl">সব বই <em>All books</em></span>
            </button>
            <button class="side-link side-sub-item ${state.view === 'stories' ? 'active' : ''}" type="button" data-stories-all>
              <span class="lbl">গল্প <em>Stories</em></span>
            </button>
            <button class="side-link side-sub-item ${state.view === 'novels' ? 'active' : ''}" type="button" data-novels-all>
              <span class="lbl">উপন্যাস <em>Novels</em></span>
            </button>
            ${NOVELS.novels.map(n => `<button class="side-link side-sub-item ${state.view === 'novels' && state.bn && state.bn.slug === n.slug ? 'active' : ''}" type="button" data-novel-book="${n.slug}">
              <span class="lbl">${esc(n.title)}</span>
            </button>`).join('')}
            <button class="side-link side-sub-item ${state.view === 'series' ? 'active' : ''}" type="button" data-am-all>
              <span class="lbl">2 AM সিরিজ <em>Series</em></span>
            </button>
            ${AM.books.map(b => `<button class="side-link side-sub-item ${state.view === 'series' && state.bn && state.bn.slug === b.slug ? 'active' : ''}" type="button" data-am-book="${b.slug}">
              <span class="lbl">${esc(b.title)}</span>
            </button>`).join('')}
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
      <div class="side-group">
        <h2>Philosophy</h2>
        ${navItem('greenworld', 'Green World', '❧', { active: state.view === 'greenworld', count: GREEN.count ? fmtNum(GREEN.count) : null })}
        ${(GREEN.sites || []).map(s => `<a class="side-link side-ext" href="${esc(s.href)}" target="_blank" rel="noopener">
          <span class="ic" aria-hidden="true">↗</span><span class="lbl">${esc(s.label)}</span><span class="ext" aria-hidden="true">↗</span>
        </a>`).join('')}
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
    const historyToggle = sidebar.querySelector('[data-history-toggle]');
    if (historyToggle) {
      historyToggle.addEventListener('click', () => {
        const exp = historyToggle.parentElement;
        const open = !exp.classList.contains('open');
        state.historyOpen = open;
        exp.classList.toggle('open', open);
        historyToggle.setAttribute('aria-expanded', String(open));
      });
    }
    const historyAll = sidebar.querySelector('[data-history-all]');
    if (historyAll) historyAll.addEventListener('click', () => { go('history'); setNav(false); });
    sidebar.querySelectorAll('[data-history-book]').forEach(el => {
      el.addEventListener('click', () => { openReader(+el.dataset.historyBook, 0); setNav(false); });
    });
    const bnAll = sidebar.querySelector('[data-bn-all]');
    if (bnAll) bnAll.addEventListener('click', () => { go('bn'); setNav(false); });
    const storiesAll = sidebar.querySelector('[data-stories-all]');
    if (storiesAll) storiesAll.addEventListener('click', () => { stopBnPlay(); go('stories'); setNav(false); });
    const novelsAll = sidebar.querySelector('[data-novels-all]');
    if (novelsAll) novelsAll.addEventListener('click', () => { stopBnPlay(); go('novels'); setNav(false); });
    const amAll = sidebar.querySelector('[data-am-all]');
    if (amAll) amAll.addEventListener('click', () => { stopBnPlay(); go('series'); setNav(false); });
    sidebar.querySelectorAll('[data-am-book]').forEach(el => {
      el.addEventListener('click', () => { stopBnPlay(); openSeries(el.dataset.amBook, 0); setNav(false); });
    });
    sidebar.querySelectorAll('[data-novel-book]').forEach(el => {
      el.addEventListener('click', () => { stopBnPlay(); openNovel(el.dataset.novelBook, 0); setNav(false); });
    });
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
    const readingHistory = state.view === 'reader' && state.reading && isHistoryWork(findWork('book', state.reading.id));
    const historyActive = state.view === 'history' || !!readingHistory;
    const readingStandalone = state.view === 'reader' && state.reading && isStandaloneWork(findWork('book', state.reading.id));
    header.innerHTML = `
      <button class="nav-btn" type="button" aria-label="Toggle library menu" aria-expanded="false" aria-controls="sidebar">☰</button>
      <a class="brand" href="#/home" aria-label="PACE home">
        <svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="#141a2e" stroke="#ffc98a" stroke-width="1.5"/><path d="M10 24 L17 10 L24 24 Z" fill="#ffc98a"/><circle cx="17" cy="17" r="3" fill="#0a0e1a"/></svg>
        <span>PACE<small>BOOKS &amp; FILMS</small></span>
      </a>
      <nav class="mainnav" aria-label="Sections">
        <button data-view="home" class="${state.view === 'home' ? 'active' : ''}">Home</button>
        <div class="nav-drop ${(state.view === 'library' && state.tab === 'book') || historyActive || readingStandalone || state.view === 'greenworld' ? 'is-active' : ''}">
          <button class="nav-drop-btn" type="button" data-view="library" data-tab="book" aria-haspopup="true" aria-expanded="false">Books <span class="caret" aria-hidden="true">▾</span></button>
          <div class="nav-menu" role="menu">
            <span class="nav-menu-head">Novels</span>
            ${THREE_BOOKS.map(b => `<a href="#/reader/${b.id}/1" role="menuitem" class="nav-feature">
              <span class="nav-thumb"><img src="${esc(b.cover)}" alt="" loading="lazy"></span>
              <span class="nav-feature-tx"><b>${esc(b.title)}</b><span>${esc(b.subtitle)} · ${b.chapters.length} chapters</span></span>
            </a>`).join('')}
            <span class="nav-menu-head">History Of World</span>
            ${HISTORY_BOOKS.map(b => `<a href="#/reader/${b.id}/1" role="menuitem" class="nav-feature">
              <span class="nav-thumb"><img src="${esc(b.cover)}" alt="" loading="lazy"></span>
              <span class="nav-feature-tx"><b>${esc(b.title)}</b><span>${esc(b.volume)} · ${esc(b.subtitle)}</span></span>
            </a>`).join('')}
            <a href="#/history" role="menuitem"><b>History Of World</b><span>All ${HISTORY_BOOKS.length} volume${HISTORY_BOOKS.length === 1 ? '' : 's'} · ${fmtNum(HISTORY_BOOKS.reduce((s, b) => s + b.words, 0))} words</span></a>
            <span class="nav-menu-head">Philosophy</span>
            <a href="#/greenworld" role="menuitem" class="nav-feature">
              <span class="nav-thumb"><img src="${esc(GREEN.cover)}" alt="" loading="lazy"></span>
              <span class="nav-feature-tx"><b>${esc(GREEN.title)}</b><span>${esc(GREEN.subtitle)} · ${comma(GREEN.count)} green words</span></span>
            </a>
            ${GREEN_BOOKS.map(b => `<a href="#/reader/${b.id}/1" role="menuitem" class="nav-feature">
              <span class="nav-thumb"><img src="${esc(b.cover)}" alt="" loading="lazy"></span>
              <span class="nav-feature-tx"><b>${esc(b.title)}: Cutting Nothing, Creating Everything</b><span>The book · ${b.chapters.length} chapters · ${fmtNum(b.words)} words</span></span>
            </a>`).join('')}
            <span class="nav-menu-head">Memoir</span>
            ${MEYE_BOOKS.map(b => `<a href="#/reader/${b.id}/1" role="menuitem" class="nav-feature">
              <span class="nav-thumb"><img src="${esc(b.cover)}" alt="" loading="lazy"></span>
              <span class="nav-feature-tx"><b>${esc(b.title)}</b><span>${esc(b.subtitle)} · By ${esc(b.author)} · ${b.chapters.length} chapters</span></span>
            </a>`).join('')}
            <span class="nav-menu-head">Mass-Q-Rade</span>
            ${EVERGREEN_BOOKS.map(b => `<a href="#/reader/${b.id}/1" role="menuitem" class="nav-feature">
              <span class="nav-thumb"><img src="${esc(b.cover)}" alt="" loading="lazy"></span>
              <span class="nav-feature-tx"><b>${esc(b.title)}</b><span>${esc(b.subtitle)} · By ${esc(b.author)} · ${b.chapters.length} chapters</span></span>
            </a>`).join('')}
            <span class="nav-menu-head">The library</span>
            <a href="#/library" role="menuitem"><b>All titles</b><span>Books and films from the archive</span></a>
              <button class="nav-sub-btn" type="button" aria-haspopup="true" aria-expanded="false">
                <span>উপন্যাস <em>Novel</em></span><span class="chev" aria-hidden="true">›</span>
              </button>
              <div class="nav-submenu" role="menu">
                <a href="#/novels" role="menuitem"><b>সব উপন্যাস</b><span>All ${NOVELS.novels.length} novels · By Amim Ahsan</span></a>
                ${NOVELS.novels.map(n => `<a href="#/novels/${n.slug}/1" role="menuitem"><b>${esc(n.title)}</b><span>${esc(n.latin)} · ${n.pages.length} pages</span></a>`).join('')}
              </div>
            </div>
            <div class="nav-sub">
              <button class="nav-sub-btn" type="button" aria-haspopup="true" aria-expanded="false">
                <span>2 AM সিরিজ <em>Series</em></span><span class="chev" aria-hidden="true">›</span>
              </button>
              <div class="nav-submenu" role="menu">
                <a href="#/series" role="menuitem"><b>সব বই</b><span>All ${AM.books.length} books · By Amim Ahsan</span></a>
                ${AM.books.map(b => `<a href="#/series/${b.slug}/1" role="menuitem"><b>${esc(b.title)}</b><span>${esc(b.subtitle || '')} · ${b.pages.length} pages</span></a>`).join('')}
              </div>
            </div>
            <span class="nav-menu-head">জবর দে · Bengali books</span>
            <a href="#/bn" role="menuitem"><b>সব বই</b><span>All ${BN.books.length} books</span></a>
            ${BN.books.map(b => `<a href="#/bn-reader/${b.slug}/1" role="menuitem"><b>${esc(b.title)}</b><span>${esc(b.latin)} · ${b.pages.length} pages</span></a>`).join('')}
            <span class="nav-menu-head">ছোটগল্প · Stories</span>
            <a href="#/stories" role="menuitem"><b>গল্প</b><span>All ${STORIES.stories.length} stories · By Amim Ahsan</span></a>
            ${STORIES.stories.map(s => `<a href="#/stories/${s.slug}/1" role="menuitem"><b>${esc(s.title)}</b><span>By Amim Ahsan · ${s.pages.length} pages</span></a>`).join('')}
          </div>
        </div>
        <button data-view="films" data-tab="film" class="${state.view === 'films' ? 'active' : ''}">Films</button>
        <button data-view="greenworld" class="${state.view === 'greenworld' ? 'active' : ''}">Philosophy</button>
        <button data-view="biography" class="${state.view === 'biography' ? 'active' : ''}">Biography</button>
        <button data-view="evergreen" class="${state.view === 'evergreen' ? 'active' : ''}">Evergreen</button>
        <a class="nav-ext" href="${SCRIPT_SITE}" target="_blank" rel="noopener">Script Writer <span aria-hidden="true">↗</span></a>
      </nav>
      <span class="badge-free">Free · no login</span>
      <form class="search" role="search">
        <input id="q" type="search" placeholder="Search titles, genres, scenes…" value="${esc(state.q)}" aria-label="Search the library">
        <button type="submit">Search</button>
      </form>`;

    header.querySelector('.nav-btn').addEventListener('click', () => setNav(!state.navOpen));

    header.querySelectorAll('.mainnav [data-view]:not(.nav-drop-btn)').forEach(b => {
      b.addEventListener('click', () => {
        go(b.dataset.view, b.dataset.tab ? { tab: b.dataset.tab } : {});
      });
    });

    header.querySelectorAll('.nav-drop').forEach(drop => {
      const btn = drop.querySelector('.nav-drop-btn');
      const setOpen = on => {
        drop.classList.toggle('open', on);
        btn.setAttribute('aria-expanded', String(on));
      };
      btn.addEventListener('click', e => {
        e.preventDefault();
        if (window.matchMedia('(hover: none)').matches) { setOpen(!drop.classList.contains('open')); }
        else { go(btn.dataset.view, btn.dataset.tab ? { tab: btn.dataset.tab } : {}); }
      });
      drop.addEventListener('mouseenter', () => setOpen(true));
      drop.addEventListener('mouseleave', () => setOpen(false));
      drop.addEventListener('focusin', () => setOpen(true));
      drop.addEventListener('focusout', e => { if (!drop.contains(e.relatedTarget)) setOpen(false); });
      drop.querySelectorAll('.nav-menu a').forEach(a => a.addEventListener('click', () => setOpen(false)));
      drop.querySelectorAll('.nav-sub').forEach(sub => {
        const subBtn = sub.querySelector('.nav-sub-btn');
        subBtn.addEventListener('click', e => {
          e.preventDefault();
          const on = !sub.classList.contains('open');
          sub.classList.toggle('open', on);
          subBtn.setAttribute('aria-expanded', String(on));
        });
      });
    });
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
      <img class="hero-cover" src="covers/home-cover.jpg" alt="Amim Ahsan — The Truth They Never Told" width="1376" height="768">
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
  const storyBook = slug => STORIES.stories.find(s => s.slug === slug);
  const novelBook = slug => NOVELS.novels.find(n => n.slug === slug);
  const amBook = slug => AM.books.find(b => b.slug === slug);
  const isHistoryWork = w => !!(w && w.history);
  const isStandaloneWork = w => !!(w && w.standalone);
  const bookFor = (slug, list) => list === 'stories' ? storyBook(slug) : list === 'novels' ? novelBook(slug) : list === 'series' ? amBook(slug) : bnBook(slug);
  const bnList = list => list === 'stories' ? STORIES.stories : list === 'novels' ? NOVELS.novels : list === 'series' ? AM.books : BN.books;
  const thumbFor = b => b.cover || (b.pages[0] && b.pages[0].src);
  const storyHeading = t => t.length <= 40 && !/[।?!]$/.test(t);
  const bnNum = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[+d]);

  function bnCard(b) {
    const img = thumbFor(b);
    return `<article class="card bn-card" data-bn="${b.slug}" tabindex="0" role="button" aria-label="${esc(b.title)}">
      <div class="cover bn-cover">
        ${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : ''}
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

  function textCard(s, tag, attr) {
    return `<article class="card bn-card" ${attr}="${s.slug}" tabindex="0" role="button" aria-label="${esc(s.title)}">
      <div class="cover bn-cover">
        ${s.cover ? `<img src="${esc(s.cover)}" alt="" loading="lazy">` : ''}
        <span class="bn-tag">${tag}</span>
      </div>
      <h3>${esc(s.title)}</h3>
      <p class="sub">${esc(s.latin)}</p>
      <p class="byline">By ${esc(s.authorEn || 'Amim Ahsan')}</p>
      <div class="meta"><span>${s.pages.length} pages</span><span>${fmtNum(s.words || 0)} words</span></div>
    </article>`;
  }

  function renderStories() {
    setImmersive(false);
    const totalWords = STORIES.stories.reduce((a, s) => a + (s.words || 0), 0);
    app.innerHTML = `
      <div class="section-head">
        <h2>গল্প <span class="ournal">ছোটগল্প</span></h2>
        <p>Short stories by Amim Ahsan, read page by page</p>
        <span class="spacer"></span>
        <span class="count">${STORIES.stories.length} stories · ${fmtNum(totalWords)} words</span>
      </div>
      <div class="grid bn-grid">${STORIES.stories.map(s => textCard(s, 'গল্প', 'data-story')).join('')}</div>`;
    app.querySelectorAll('[data-story]').forEach(el => {
      const open = () => openStory(el.dataset.story, 0);
      el.addEventListener('click', open);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }

  function renderNovels() {
    setImmersive(false);
    const totalWords = NOVELS.novels.reduce((a, n) => a + (n.words || 0), 0);
    app.innerHTML = `
      <div class="section-head">
        <h2>উপন্যাস <span class="ournal">Novel</span></h2>
        <p>Bengali novels by Amim Ahsan, read page by page</p>
        <span class="spacer"></span>
        <span class="count">${NOVELS.novels.length} novels · ${fmtNum(totalWords)} words</span>
      </div>
      <div class="grid bn-grid">${NOVELS.novels.map(n => textCard(n, 'উপন্যাস', 'data-novel')).join('')}</div>`;
    app.querySelectorAll('[data-novel]').forEach(el => {
      const open = () => openNovel(el.dataset.novel, 0);
      el.addEventListener('click', open);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }

  function renderSeries() {
    setImmersive(false);
    const totalWords = AM.books.reduce((a, b) => a + (b.words || 0), 0);
    app.innerHTML = `
      <div class="section-head">
        <h2>2 AM <span class="ournal">সিরিজ</span></h2>
        <p>A two-book Bengali thriller series by Amim Ahsan, read page by page</p>
        <span class="spacer"></span>
        <span class="count">${AM.books.length} books · ${fmtNum(totalWords)} words</span>
      </div>
      <div class="grid bn-grid">${AM.books.map(b => textCard(b, '2 AM', 'data-am')).join('')}</div>`;
    app.querySelectorAll('[data-am]').forEach(el => {
      const open = () => openSeries(el.dataset.am, 0);
      el.addEventListener('click', open);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }

  function historyCard(b) {
    return `<article class="card bn-card" data-history="${b.slug}" tabindex="0" role="button" aria-label="${esc(b.title)}">
      <div class="cover bn-cover">
        ${b.cover ? `<img src="${esc(b.cover)}" alt="" loading="lazy">` : ''}
        <span class="bn-tag">${esc(b.volume)}</span>
      </div>
      <h3>${esc(b.title)}</h3>
      <p class="sub">${esc(b.subtitle)}</p>
      <p class="byline">By ${esc(b.author)}</p>
      <div class="meta"><span>${b.chapters.length} chapters</span><span>${fmtNum(b.words)} words</span></div>
    </article>`;
  }

  function renderHistory() {
    setImmersive(false);
    const totalWords = HISTORY_BOOKS.reduce((a, b) => a + b.words, 0);
    app.innerHTML = `
      <div class="section-head">
        <h2>History Of World</h2>
        <p>The long history of the human mind, told volume by volume</p>
        <span class="spacer"></span>
        <span class="count">${HISTORY_BOOKS.length} volume${HISTORY_BOOKS.length === 1 ? '' : 's'} · ${fmtNum(totalWords)} words</span>
      </div>
      <div class="grid bn-grid">${HISTORY_BOOKS.map(historyCard).join('')}</div>`;
    app.querySelectorAll('[data-history]').forEach(el => {
      const open = () => {
        const b = HISTORY_BOOKS.find(x => x.slug === el.dataset.history);
        if (b) openReader(b.id, 0);
      };
      el.addEventListener('click', open);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }

  function openStory(slug, pageIndex) {
    const s = storyBook(slug);
    if (!s) return;
    setImmersive(true);
    state.view = 'stories';
    state.bn = { slug, index: clamp(pageIndex || 0, 0, s.pages.length - 1), list: 'stories' };
    renderBnReader();
    syncHash();
  }

  function openNovel(slug, pageIndex) {
    const n = novelBook(slug);
    if (!n) return;
    setImmersive(true);
    state.view = 'novels';
    state.bn = { slug, index: clamp(pageIndex || 0, 0, n.pages.length - 1), list: 'novels' };
    renderBnReader();
    syncHash();
  }

  function openSeries(slug, pageIndex) {
    const b = amBook(slug);
    if (!b) return;
    setImmersive(true);
    state.view = 'series';
    state.bn = { slug, index: clamp(pageIndex || 0, 0, b.pages.length - 1), list: 'series' };
    renderBnReader();
    syncHash();
  }

  function openBn(slug, pageIndex) {
    const b = bnBook(slug);
    if (!b) return;
    setImmersive(true);
    state.view = 'bn-reader';
    state.bn = { slug, index: clamp(pageIndex || 0, 0, b.pages.length - 1), list: 'bn' };
    prefs.lastBn = { slug, index: state.bn.index };
    savePrefs();
    renderBnReader();
    syncHash();
  }

  function goBnPage(n) {
    const b = state.bn && bookFor(state.bn.slug, state.bn.list);
    if (!b) return;
    state.bn.index = clamp(n, 0, b.pages.length - 1);
    prefs.lastBn = { slug: b.slug, index: state.bn.index };
    savePrefs();
    renderBnReader(true);
    syncHash();
  }

  function renderBnReader(keepScroll) {
    const b = bookFor(state.bn.slug, state.bn.list);
    if (!b) return;
    const listId = state.bn.list || 'bn';
    const isStory = listId === 'stories';
    const isNovel = listId === 'novels';
    const isSeries = listId === 'series';
    const kindLabel = isNovel ? 'novel' : isStory ? 'story' : 'book';
    const i = state.bn.index;
    const page = b.pages[i];
    const others = bnList(state.bn.list).filter(o => o.slug !== b.slug);
    const meta = b.authorEn ? `By ${b.authorEn}${b.subtitle ? ' · ' + b.subtitle : ''}` : `${b.latin} · ${b.subtitle || ''}`;
    const likeCount = bnCount('likes', b.slug);
    const loveCount = bnCount('loves', b.slug);
    const liked = bnFlag('liked', b.slug);
    const loved = bnFlag('loved', b.slug);

    app.innerHTML = `
      <div class="bn-player">
        <div class="bn-topbar">
          <button class="icon-btn bn-back" type="button" aria-label="${isSeries ? 'Back to the 2 AM series' : isNovel ? 'Back to novels' : isStory ? 'Back to stories' : 'Back to Bengali books'}">←</button>
          <div class="bn-title">
            <b>${esc(b.title)}</b>
            <span>${esc(meta)}</span>
          </div>
          <span class="bn-count">পৃষ্ঠা ${bnNum(i + 1)} / ${bnNum(b.pages.length)}</span>
        </div>

        <div class="bn-stage">
          <button class="bn-nav prev" type="button" aria-label="Previous page" ${i === 0 ? 'disabled' : ''}>‹</button>
          ${page.src
            ? `<figure class="bn-sheet"><img src="${esc(page.src)}" alt="${esc(b.title)} — page ${i + 1}"></figure>`
            : `<article class="bn-sheet bn-text-sheet" aria-label="${esc(b.title)} — page ${i + 1}">${(page.paras || []).map(p => storyHeading(p)
                ? `<h3>${esc(p)}</h3>`
                : `<p>${esc(p)}</p>`).join('')}</article>`}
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
          <div class="bn-actions">
            <button class="bn-like" type="button" aria-label="Like this ${kindLabel}" aria-pressed="${liked}">${liked ? '♥' : '♡'}</button>
            <span class="bn-like-count" id="bn-like-count-${b.slug}">${likeCount}</span>
            <button class="bn-love" type="button" aria-label="Love this ${kindLabel}" aria-pressed="${loved}">♥</button>
            <span class="bn-love-count" id="bn-love-count-${b.slug}">${loveCount}</span>
          </div>
          <div class="bn-comments">
            <h3>Comments</h3>
            <div class="comments-list" id="bn-comments-list">
              <!-- Comments will be rendered here -->
            </div>
            <form class="comment-form">
              <input type="text" placeholder="Write a comment..." id="bn-comment-input" required/>
              <button type="submit">Post</button>
            </form>
          </div>
          <h2>${isSeries ? '2 AM সিরিজের অন্য বই' : isNovel ? 'আরও উপন্যাস' : isStory ? 'আরও গল্প' : 'এই সিরিজের অন্য বই'}</h2>
          <p class="bn-side-sub">${isSeries ? 'More from the 2 AM series' : isNovel ? 'More novels by Amim Ahsan' : isStory ? 'More stories by Amim Ahsan' : 'More books from জবর দে'}</p>
          ${others.map(o => `
            <button class="bn-sugg" type="button" data-sugg="${o.slug}">
              <span class="bn-sugg-img">${thumbFor(o) ? `<img src="${esc(thumbFor(o))}" alt="" loading="lazy">` : ''}</span>
              <span class="bn-sugg-tx"><b>${esc(o.title)}</b><span>${esc(o.latin)}</span><span>${o.pages.length} pages</span></span>
            </button>`).join('')}
        </aside>
      </div>`;

    const $ = s => app.querySelector(s);
    $('.bn-back').addEventListener('click', () => { go(listId); });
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
      el.addEventListener('click', () => {
        stopBnPlay();
        if (isStory) openStory(el.dataset.sugg, 0);
        else if (isNovel) openNovel(el.dataset.sugg, 0);
        else if (isSeries) openSeries(el.dataset.sugg, 0);
        else openBn(el.dataset.sugg, 0);
      });
    });
    $('.bn-like').addEventListener('click', () => toggleLike(b.slug));
    $('.bn-love').addEventListener('click', () => toggleLove(b.slug));
    $('.comment-form').addEventListener('submit', addComment);
    paintBnReaction('like', b.slug, likeCount, liked);
    paintBnReaction('love', b.slug, loveCount, loved);
    renderComments(b.slug);
    if (bnTimer) {
      const play = $('.bn-play');
      play.classList.add('playing');
      play.innerHTML = '<span aria-hidden="true">❚❚</span>';
      play.setAttribute('aria-label', 'Pause pages');
    }
    if (!keepScroll) window.scrollTo({ top: 0 });
  }

  let bnTimer = null;

  function bnGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }
  function bnSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function bnCount(kind, slug) {
    const n = bnGet('bn-' + kind + '-' + slug, 0);
    return typeof n === 'number' && n > 0 ? Math.floor(n) : 0;
  }
  function bnFlag(kind, slug) {
    return bnGet('bn-' + kind + '-' + slug, false) === true;
  }
  function stopBnPlay() {
    if (bnTimer) { clearInterval(bnTimer); bnTimer = null; }
    const btn = app.querySelector('.bn-play');
    if (btn) {
      btn.classList.remove('playing');
      btn.innerHTML = '<span aria-hidden="true">▶</span>';
      btn.setAttribute('aria-label', 'Play pages');
    }
  }
  function toggleBnPlay() {
    const btn = app.querySelector('.bn-play');
    if (bnTimer) { stopBnPlay(); return; }
    if (btn) {
      btn.classList.add('playing');
      btn.innerHTML = '<span aria-hidden="true">❚❚</span>';
      btn.setAttribute('aria-label', 'Pause pages');
    }
    bnTimer = setInterval(() => {
      const b = bookFor(state.bn.slug, state.bn.list);
      if (!b) { stopBnPlay(); return; }
      if (state.bn.index >= b.pages.length - 1) { stopBnPlay(); return; }
      goBnPage(state.bn.index + 1);
    }, 4500);
  }

  function paintBnReaction(kind, slug, count, on) {
    const countEl = document.getElementById('bn-' + kind + '-count-' + slug);
    if (countEl) countEl.textContent = String(count);
    const btn = app.querySelector(kind === 'like' ? '.bn-like' : '.bn-love');
    if (!btn) return;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', String(on));
    if (kind === 'like') btn.textContent = on ? '♥' : '♡';
  }

  function toggleLike(slug) {
    const liked = bnFlag('liked', slug);
    const count = Math.max(0, bnCount('likes', slug) + (liked ? -1 : 1));
    bnSet('bn-likes-' + slug, count);
    bnSet('bn-liked-' + slug, !liked);
    paintBnReaction('like', slug, count, !liked);
  }

  function toggleLove(slug) {
    const loved = bnFlag('loved', slug);
    const count = Math.max(0, bnCount('loves', slug) + (loved ? -1 : 1));
    bnSet('bn-loves-' + slug, count);
    bnSet('bn-loved-' + slug, !loved);
    paintBnReaction('love', slug, count, !loved);
  }

  function bnCommentsFor(slug) {
    const list = bnGet('bn-comments-' + slug, []);
    return Array.isArray(list) ? list.filter(c => typeof c === 'string') : [];
  }

  function addComment(event) {
    if (event) event.preventDefault();
    const input = document.getElementById('bn-comment-input');
    if (!input || !state.bn) return false;
    const commentText = input.value.trim();
    if (!commentText) return false;
    const slug = state.bn.slug;
    bnSet('bn-comments-' + slug, bnCommentsFor(slug).concat(commentText));
    input.value = '';
    renderComments(slug);
    return false;
  }

  function renderComments(slug) {
    const list = document.getElementById('bn-comments-list');
    if (!list) return;
    const comments = bnCommentsFor(slug);
    list.innerHTML = '';
    comments.forEach(c => {
      const div = document.createElement('div');
      div.className = 'bn-comment-item';
      div.textContent = c;
      list.appendChild(div);
    });
  }

  /* ---------------- reader ---------------- */
  function openReader(id, chapterIndex) {
    const w = findWork('book', id);
    if (!w) return;
    stopReaderPlay();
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
    const isHistory = isHistoryWork(w);
    const others = LIB.books.filter(b => b.id !== w.id);
    const related = others.filter(b => b.genre === w.genre || (b.series && b.series === w.series));
    const pinned = MEYE_BOOKS.filter(b => b.id !== w.id);
    const base = pinned.concat(related.filter(b => pinned.indexOf(b) === -1));
    const suggestions = base.concat(others.filter(b => base.indexOf(b) === -1)).slice(0, 12);
    const backLabel = isHistory ? 'Back to History Of World' : 'Back to library';
    const byline = isHistory ? `${w.author} · ${w.series} · ${w.volume}` : `${w.author} · ${w.series || w.genre}`;

    app.innerHTML = `
      <div class="reader" data-theme="${prefs.theme}">
        <div class="reader-bar">
          <button class="icon-btn toc-toggle" onclick="toggleToc()" aria-label="Contents">☰</button>
          <button class="icon-btn" onclick="closeReader()" aria-label="${backLabel}">←</button>
          <div class="rb-title">
            <b>${esc(w.title)}</b>
            <span>${esc(byline)}</span>
          </div>
          <div class="rb-actions">
            <button class="icon-btn theme" onclick="cycleTheme()" aria-label="Reading theme: ${themeLabel(prefs.theme)}" title="Reading theme · ${themeLabel(prefs.theme)}">◐</button>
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
          <aside class="reader-side" aria-label="More books">
            <h2>More books</h2>
            <p class="reader-side-sub">Keep reading from the archive</p>
            ${suggestions.map(o => `<button class="reader-sugg" type="button" data-sugg-book="${o.id}" aria-label="Read ${esc(o.title)}">
              <span class="reader-sugg-img">${o.cover ? `<img src="${esc(o.cover)}" alt="" loading="lazy">` : ''}</span>
              <span class="reader-sugg-tx"><b>${esc(o.title)}</b><span>${esc(o.series || o.genre)}</span><span>${o.chapters.length} chapters · ${fmtNum(o.words)} words</span></span>
            </button>`).join('')}
          </aside>
        </div>
        <div class="reader-slider">
          <button class="play-btn reader-play" type="button" onclick="toggleReaderPlay()" aria-label="${readerTimer ? 'Pause chapters' : 'Play chapters'}">${readerTimer ? '❚❚' : '▶'}</button>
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
    app.querySelectorAll('[data-sugg-book]').forEach(el => {
      el.addEventListener('click', () => openReader(+el.dataset.suggBook, 0));
    });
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

  /* Reader autoplay — advances chapter by chapter, like a player. */
  let readerTimer = null;
  const READER_PLAY_MS = 90000;

  function paintReaderPlay() {
    const btn = app.querySelector('.reader-play');
    if (!btn) return;
    btn.classList.toggle('playing', !!readerTimer);
    btn.innerHTML = `<span aria-hidden="true">${readerTimer ? '❚❚' : '▶'}</span>`;
    btn.setAttribute('aria-label', readerTimer ? 'Pause chapters' : 'Play chapters');
  }

  function stopReaderPlay() {
    if (readerTimer) { clearInterval(readerTimer); readerTimer = null; }
    paintReaderPlay();
  }

  window.toggleReaderPlay = function () {
    if (readerTimer) { stopReaderPlay(); return; }
    const w = state.reading ? findWork('book', state.reading.id) : null;
    if (!w || state.view !== 'reader') return;
    if (state.reading.index >= w.chapters.length - 1) gotoChapter(0);
    readerTimer = setInterval(() => {
      const cur = state.reading ? findWork('book', state.reading.id) : null;
      if (!cur || state.view !== 'reader') { stopReaderPlay(); return; }
      if (state.reading.index >= cur.chapters.length - 1) { stopReaderPlay(); return; }
      gotoChapter(state.reading.index + 1);
    }, READER_PLAY_MS);
    paintReaderPlay();
  };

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
    const order = THEMES.map(t => t.id);
    const at = order.indexOf(prefs.theme);
    prefs.theme = order[(at + 1) % order.length];
    savePrefs();
    const r = document.querySelector('.reader');
    if (r) r.dataset.theme = prefs.theme;
    const btn = document.querySelector('.reader .theme');
    if (btn) {
      btn.title = 'Reading theme · ' + themeLabel(prefs.theme);
      btn.setAttribute('aria-label', 'Reading theme: ' + themeLabel(prefs.theme));
    }
    return prefs.theme;
  };

  window.stepFont = function (d) {
    prefs.size = clamp(+(prefs.size + d * 0.1).toFixed(2), 0.8, 1.6);
    savePrefs();
    document.querySelectorAll('.reader-text, .reader-page').forEach(el => el.style.fontSize = (18 * prefs.size).toFixed(1) + 'px');
  };

  window.closeReader = function () {
    const w = state.reading ? findWork('book', state.reading.id) : null;
    setImmersive(false);
    state.reading = null;
    go(isHistoryWork(w) ? 'history' : 'library');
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

  function actFor(w, i) {
    if (!Array.isArray(w.acts)) return null;
    return w.acts.find(a => i >= a.from && i <= a.to) || null;
  }
  function setImageFor(w, i) {
    const act = actFor(w, i);
    return (act && act.image) || w.set || '';
  }
  function castForAct(w, act) {
    if (!act || !Array.isArray(act.cast) || !Array.isArray(w.cast)) return [];
    return act.cast.map(k => w.cast.find(p => p.key === k)).filter(Boolean);
  }
  function actCastHtml(w, act) {
    const people = castForAct(w, act);
    if (!people.length) return '';
    return '<div class="cast-label">In this act</div>' +
      people.slice(0, 4).map(p => `<span class="cast-mini">${p.image ? `<img src="${esc(p.image)}" alt="">` : ''}<b>${esc(p.name)}</b></span>`).join('') +
      (people.length > 4 ? `<span class="cast-more">+${people.length - 4} more</span>` : '');
  }

  function renderCinema() {
    const w = findWork('film', state.watching.id);
    if (!w) return go('home');
    const i = state.watching.index;
    const sc = w.chapters[i];
    const total = w.chapters.length;
    const pct = total > 1 ? (i / (total - 1)) * 100 : 100;
    const act = actFor(w, i);
    const actIndex = act ? w.acts.indexOf(act) : -1;
    const actPeople = castForAct(w, act);
    const setSrc = setImageFor(w, i);
    const bg = setSrc || w.cover;
    const bgStyle = bg ? `background-image:url('${esc(bg)}')` : '';
    const poster = (w.protagonist && w.protagonist.image) || w.cover;
    const dur = Math.max(90, words(sc.text) * 3);
    const youtube = w.youtube
      ? `<div class="film-trailer"><iframe src="https://www.youtube-nocookie.com/embed/${esc(w.youtube)}?rel=0&modestbranding=1" title="${esc(w.title)} — trailer" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`
      : '';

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

        <div class="screen ${setSrc ? 'has-set' : ''}" id="screen">
          <div class="bg" id="screenBg" style="${bgStyle}"></div>
          ${setSrc ? `<div class="set-frame" aria-hidden="true"><img id="setImage" src="${esc(setSrc)}" alt=""></div>` : ''}
          <div class="stage">
            ${poster ? `<div class="poster">
              <img src="${esc(poster)}" alt="">
              ${w.protagonist ? `<span class="poster-tag"><b>${esc(w.protagonist.name)}</b><em>${esc(w.protagonist.role || '')}</em></span>` : ''}
            </div>` : ''}
          </div>
          <div class="frame ${actPeople.length ? 'has-cast' : ''}">
            <div class="scene-copy">
              <span class="scene-tag" id="sceneTag">${act ? esc(act.short) + ' · ' : ''}Scene ${i + 1} of ${total} · ${esc((sc.title || '').split('—')[0].slice(0, 40))}</span>
              <h1 class="scene-title" id="sceneTitle">${esc(sc.title)}</h1>
              <div class="scene-text" id="sceneText">${esc(sc.text)}</div>
            </div>
            ${actPeople.length ? `<aside class="scene-cast" id="sceneCast" data-act="${actIndex}" aria-label="Cast in this act">${actCastHtml(w, act)}</aside>` : ''}
          </div>
          <div class="big-play ${state.watching.playing ? 'hidden' : ''}" id="bigPlay">
            <button onclick="togglePlay()" aria-label="Play">▶</button>
          </div>
        </div>

        <div class="cinema-controls">
          <button class="play-btn" onclick="togglePlay()" aria-label="Play or pause" id="playBtn">${state.watching.playing ? '❚❚' : '▶'}</button>
          <div class="timeline">
            <input class="slider" id="sceneSlider" type="range" min="0" max="${total - 1}" step="1" value="${i}" style="--fill:${pct}%"
              oninput="previewScene(this.value)" onchange="seekScene(this.value)" aria-label="Scene slider">
          </div>
          <span class="time-code" id="timeCode">${fmtTime(state.watching.t)} / ${fmtTime(dur)}</span>
        </div>

        ${Array.isArray(w.acts) ? `<div class="act-strip" id="actStrip" role="tablist" aria-label="Acts">
          ${w.acts.map((a, n) => {
            const on = i >= a.from && i <= a.to;
            const name = a.title.split('·').slice(1).join('·').trim();
            return `<button class="act-chip ${on ? 'active' : ''}" role="tab" aria-selected="${on}" aria-controls="screen" data-act-index="${n}" onclick="seekScene(${a.from})" title="${esc(a.title)}">
              <b>${esc(a.short)}</b><span>${esc(name)}</span>
            </button>`;
          }).join('')}
        </div>` : ''}

        <div class="cinema-body">
          <div class="film-hero">
            <div class="film-cover">${w.cover ? `<img src="${esc(w.cover)}" alt="">` : ''}</div>
            <div class="film-intro">
              <div class="film-headline">
                <h1>${esc(w.title)}</h1>
                <span class="free">Free · full screenplay</span>
              </div>
              <div class="film-sub">${esc(w.series || w.meta || '')} · ${total} scenes · ${fmtNum(w.words)} words</div>
              <p class="film-blurb">${esc(w.blurb)}</p>
              ${youtube}
            </div>
          </div>

          <div class="script-panel">
            <h2 id="nowShowing">Now showing · scene ${i + 1}</h2>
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

          ${Array.isArray(w.cast) && w.cast.length ? `<div class="script-panel cast-panel">
            <h2>Main cast</h2>
            <p class="hint">The people who built the Kursi, inherited it, and paid for it.</p>
            <div class="cast-grid">
              ${w.cast.map(p => `<figure class="cast-card">
                <div class="cast-photo">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">` : ''}</div>
                <figcaption>
                  <b>${esc(p.name)}</b>
                  <span>${esc(p.role)}</span>
                  ${p.note ? `<p>${esc(p.note)}</p>` : ''}
                </figcaption>
              </figure>`).join('')}
            </div>
          </div>` : ''}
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

  /* repaint the current scene in place, so the set image, the player
     chrome and the animation stay stable while sliding between scenes */
  function paintScene(index) {
    const w = findWork('film', state.watching.id);
    if (!w) return;
    const i = clamp(parseInt(index, 10) || 0, 0, w.chapters.length - 1);
    const c = w.chapters[i];
    const total = w.chapters.length;
    const dur = Math.max(90, words(c.text) * 3);
    state.watching.index = i;
    state.watching.t = 0;

    const act = actFor(w, i);
    const setSrc = setImageFor(w, i);
    const tag = document.getElementById('sceneTag');
    if (tag) tag.textContent = `${act ? act.short + ' · ' : ''}Scene ${i + 1} of ${total} · ${(c.title || '').split('—')[0].slice(0, 40)}`;
    const setEl = document.getElementById('setImage');
    if (setEl && setSrc && setEl.getAttribute('src') !== setSrc) {
      setEl.setAttribute('src', setSrc);
      setEl.style.animation = 'none';
      void setEl.offsetWidth;
      setEl.style.animation = '';
    }
    const bgEl = document.getElementById('screenBg');
    if (bgEl && setSrc) bgEl.style.backgroundImage = `url('${setSrc}')`;
    const actIndex = act ? w.acts.indexOf(act) : -1;
    const rail = document.getElementById('sceneCast');
    if (rail && act && rail.dataset.act !== String(actIndex)) {
      rail.dataset.act = String(actIndex);
      rail.innerHTML = actCastHtml(w, act);
    }
    const strip = document.getElementById('actStrip');
    if (strip) {
      const chips = strip.querySelectorAll('.act-chip');
      chips.forEach(ch => {
        const on = +ch.dataset.actIndex === actIndex;
        ch.classList.toggle('active', on);
        ch.setAttribute('aria-selected', String(on));
      });
      const chip = chips[actIndex];
      if (actIndex >= 0 && chip && strip.dataset.act !== String(actIndex)) {
        strip.dataset.act = String(actIndex);
        strip.scrollLeft = Math.max(0, chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2);
      }
    }
    const title = document.getElementById('sceneTitle');
    if (title) title.textContent = c.title;
    const text = document.getElementById('sceneText');
    if (text) {
      text.textContent = c.text;
      text.style.animation = 'none';
      void text.offsetWidth;
      text.style.animation = '';
    }
    const full = document.getElementById('sceneFull');
    if (full) full.innerHTML = paragraphise(c.text);
    const now = document.getElementById('nowShowing');
    if (now) now.textContent = 'Now showing · scene ' + (i + 1);
    const code = document.getElementById('timeCode');
    if (code) code.textContent = '0:00 / ' + fmtTime(dur);
    const slider = document.getElementById('sceneSlider');
    if (slider) {
      slider.value = String(i);
      slider.style.setProperty('--fill', (total > 1 ? (i / (total - 1)) * 100 : 100).toFixed(2) + '%');
    }
    document.querySelectorAll('.scene-row').forEach((row, n) => row.classList.toggle('active', n === i));
  }

  /* change scene in place, preserving playback state */
  function seekScene(index, opts) {
    opts = opts || {};
    if (!state.watching) return;
    const wasPlaying = state.watching.playing;
    stopPlayback();
    paintScene(index);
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
    if (!state.watching) return;
    paintScene(n);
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

  /* ---------------- Green World / Philosophy ---------------- */
  const comma = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  function greenMatches(q) {
    q = (q || '').toLowerCase();
    if (!q) return GREEN_ENTRIES;
    return GREEN_ENTRIES.filter(e => (e.place + ' ' + e.harm + ' ' + e.swap).toLowerCase().includes(q));
  }

  function greenArt(e) {
    const id = e.id;
    const h1 = (id * 137.508 + 95) % 360;
    const h2 = (id * 73.31 + 205) % 360;
    const h3 = (id * 211.7 + 40) % 360;
    const angle = (id * 47.9) % 360;
    const petals = 4 + (id % 7);
    const px = 58 + (id % 45);
    const py = 30 + (id % 18);
    const radius = 9 + (id % 11);
    const gid = 'gwa' + id;
    let leaves = '';
    for (let i = 0; i < petals; i++) {
      const rot = angle + (360 / petals) * i;
      const rx = 8 + ((id * (i + 3)) % 9);
      const hue = (h3 + i * 41) % 360;
      leaves += `<ellipse cx="${px}" cy="${py - radius}" rx="${rx}" ry="${(rx * 0.38).toFixed(2)}" transform="rotate(${rot.toFixed(1)} ${px} ${py})" fill="hsl(${hue.toFixed(1)} 68% ${42 + (i % 3) * 7}%)" opacity="0.82"/>`;
    }
    let stars = '';
    for (let i = 0; i < 3; i++) {
      const sx = 12 + ((id * (i + 7)) % 136);
      const sy = 8 + ((id * (i + 11)) % 26);
      stars += `<circle cx="${sx}" cy="${sy}" r="${0.9 + (i % 3) * 0.5}" fill="hsl(${(h1 + i * 30).toFixed(1)} 80% 82%)" opacity="0.7"/>`;
    }
    return `<svg class="gw-art-svg" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" data-seed="${id}" aria-hidden="true">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="hsl(${h1.toFixed(1)} 52% 16%)"/>
          <stop offset="0.55" stop-color="hsl(${h2.toFixed(1)} 58% 26%)"/>
          <stop offset="1" stop-color="hsl(${h3.toFixed(1)} 64% 38%)"/>
        </linearGradient>
      </defs>
      <rect width="160" height="90" fill="url(#${gid})"/>
      ${stars}
      <circle cx="${px}" cy="${py}" r="${radius}" fill="hsl(${h3.toFixed(1)} 70% 58%)" opacity="0.95"/>
      ${leaves}
      <path d="M0 ${72 + (id % 10)} Q40 ${62 + (id % 8)} 80 ${74 - (id % 6)} T160 ${70 + (id % 9)} L160 90 L0 90 Z" fill="hsl(${h2.toFixed(1)} 48% 12%)" opacity="0.8"/>
    </svg>`;
  }

  function greenEntryHtml(e) {
    return `<article class="gw-entry">
      <span class="gw-art">${greenArt(e)}</span>
      <span class="gw-place">${esc(e.place)}</span>
      <p class="gw-line"><s>${esc(e.harm)}</s> <span class="gw-arrow" aria-hidden="true">→</span> <b>${esc(e.swap)}</b></p>
      <p class="gw-note">${esc(e.note)}</p>
    </article>`;
  }

  function paintGreenEntries() {
    const listEl = document.getElementById('gwList');
    if (!listEl) return;
    const matches = greenMatches(state.greenQ);
    const show = Math.min(matches.length, (state.greenPage + 1) * 48);
    listEl.innerHTML = matches.slice(0, show).map(greenEntryHtml).join('') ||
      '<p class="gw-empty">No green word matches that search. Try “plastic”, “paint”, “bedroom” or “garden”.</p>';
    const countEl = document.getElementById('gwCount');
    if (countEl) countEl.textContent = comma(matches.length) + (state.greenQ ? ' of ' + comma(GREEN_ENTRIES.length) : '') + ' green words';
    const more = document.getElementById('gwMore');
    if (more) {
      const left = matches.length - show;
      more.hidden = left <= 0;
      more.textContent = 'Load 48 more · ' + comma(Math.max(0, left)) + ' left';
    }
  }

  function renderGreenWorld() {
    setImmersive(false);
    const total = GREEN_ENTRIES.length;
    app.innerHTML = `
      <section class="gw-hero">
        <div class="gw-cover">
          ${GREEN.cover ? `<img src="${esc(GREEN.cover)}" alt="Green World — book cover">` : ''}
        </div>
        <div class="gw-hero-tx">
          <span class="eyebrow">Philosophy · GreenWorld</span>
          <h1>${esc(GREEN.title)}</h1>
          <p class="gw-sub">${esc(GREEN.subtitle)}</p>
          <p class="gw-blurb">${esc(GREEN.blurb)}</p>
          <div class="hero-stats">
            <span class="stat"><b>${comma(total)}</b> green words</span>
            <span class="stat"><b>${GREEN.harms}</b> harms</span>
            <span class="stat"><b>${GREEN.swaps}</b> swaps</span>
            <span class="stat"><b>${GREEN.places}</b> places</span>
          </div>
          <div class="gw-links">
            ${(GREEN.sites || []).map((s, n) => `<a class="btn ${n === 0 ? 'primary' : 'ghost'}" href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.label)} <span aria-hidden="true">↗</span></a>`).join('')}
            ${GREEN_BOOKS.length ? `<button class="btn ghost" type="button" data-gw-read>Read the book →</button>` : ''}
            <button class="btn ghost" type="button" data-gw-jump>Browse the 50,000 →</button>
          </div>
        </div>
      </section>

      <div class="section-head">
        <h2>Green is not a colour.</h2>
        <p>It is a responsibility.</p>
      </div>
      <div class="gw-philosophy">
        ${(GREEN.philosophy || []).map(p => `<p>${esc(p)}</p>`).join('')}
      </div>
      <div class="gw-grid3">
        ${(GREEN.principles || []).map(p => `<article class="gw-card"><span class="gw-mark" aria-hidden="true">${p.mark}</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></article>`).join('')}
      </div>
      <div class="gw-grid4">
        ${(GREEN.promises || []).map(p => `<article class="gw-promise"><b>${esc(p.title)}</b><span>${esc(p.text)}</span></article>`).join('')}
      </div>

      <div class="section-head" id="gwLibrary">
        <h2>50,000 green words. <span class="gw-italic">One greener world.</span></h2>
        <p>Every entry is different — no copies, no repeats.</p>
        <span class="spacer"></span>
        <span class="count" id="gwCount"></span>
      </div>
      <div class="gw-tools">
        <label class="gw-search">
          <span class="sr">Search the green words</span>
          <input id="gwQ" type="search" placeholder="Search a harm, a swap or a place — try “plastic”, “bedroom”, “paint”…" value="${esc(state.greenQ)}">
        </label>
        <p class="gw-formula">${GREEN.harms} harmful things × ${GREEN.swaps} greener swaps × ${GREEN.places} everyday places = <b>${comma(total)}</b> unique entries. Every entry carries its own generated image — <b>${comma(total)}</b> distinct artworks, none repeated.</p>
      </div>
      <div class="gw-list" id="gwList"></div>
      <div class="gw-more-wrap"><button class="btn" type="button" id="gwMore">Load 48 more</button></div>
      <p class="gw-health">Starting points to investigate, not universal prescriptions. Check local standards, safety and lifecycle impact. GreenWorld does not recommend stopping prescribed medicine or replacing a clinician's advice.</p>`;

    paintGreenEntries();

    const q = document.getElementById('gwQ');
    if (q) q.addEventListener('input', () => {
      clearTimeout(q._t);
      q._t = setTimeout(() => {
        state.greenQ = q.value.trim();
        state.greenPage = 0;
        paintGreenEntries();
      }, 150);
    });
    const more = document.getElementById('gwMore');
    if (more) more.addEventListener('click', () => { state.greenPage += 1; paintGreenEntries(); });
    const read = app.querySelector('[data-gw-read]');
    if (read) read.addEventListener('click', () => openReader(GREEN_BOOKS[0].id, 0));
    const jump = app.querySelector('[data-gw-jump]');
    if (jump) jump.addEventListener('click', () => {
      const lib = document.getElementById('gwLibrary');
      if (lib) lib.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    window.scrollTo({ top: 0 });
  }

  function renderEvergreen() {
    setImmersive(false);
    app.innerHTML = `
      <div class="section-head">
        <h2>Evergreen</h2>
        <p>Mass-Q-Rade collection by Amim Ahsan</p>
        <span class="spacer"></span>
        <span class="count">${EVERGREEN_BOOKS.length} books</span>
      </div>
      <div class="grid">${EVERGREEN_BOOKS.map(b => cardHtml(b)).join('')}</div>
    `;
  }

  /* ---------------- boot ---------------- */
  function renderMain() {
    if (state.view === 'home') renderHome();
    else if (state.view === 'library') renderList('library');
    else if (state.view === 'films') renderList('films');
    else if (state.view === 'bn') renderBnList();
    else if (state.view === 'stories') { if (state.bn) renderBnReader(); else renderStories(); }
    else if (state.view === 'novels') { if (state.bn) renderBnReader(); else renderNovels(); }
    else if (state.view === 'series') { if (state.bn) renderBnReader(); else renderSeries(); }
    else if (state.view === 'history') renderHistory();
    else if (state.view === 'greenworld') renderGreenWorld();
    else if (state.view === 'evergreen') renderEvergreen();
    else if (state.view === 'bn-reader') renderBnReader();
    else if (state.view === 'reader') renderReader();
    else if (state.view === 'cinema') renderCinema();
    else if (state.view === 'biography') renderBiography();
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

  function renderBiography() {
    setImmersive(false);
    const bioBooks = LIB.books.filter(w => w.genre === 'Biography');
    app.innerHTML = `
      <div class="section-head">
        <h2>Biography</h2>
        <p>Biography books from the archive</p>
        <span class="spacer"></span>
        <span class="count">${bioBooks.length} titles</span>
      </div>
      <div class="grid">${bioBooks.map(w => cardHtml(w)).join('')}</div>
    `;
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
      if (b) { setImmersive(true); state.view = 'bn-reader'; state.bn = { slug: h.slug, index: clamp(h.index, 0, b.pages.length - 1), list: 'bn' }; renderBnReader(); return; }
    }
    if (h.view === 'stories' && h.slug) {
      const s = storyBook(h.slug);
      if (s) { setImmersive(true); state.view = 'stories'; state.bn = { slug: h.slug, index: clamp(h.index, 0, s.pages.length - 1), list: 'stories' }; renderBnReader(); return; }
    }
    if (h.view === 'novels' && h.slug) {
      const n = novelBook(h.slug);
      if (n) { setImmersive(true); state.view = 'novels'; state.bn = { slug: h.slug, index: clamp(h.index, 0, n.pages.length - 1), list: 'novels' }; renderBnReader(); return; }
    }
    if (h.view === 'series' && h.slug) {
      const b = amBook(h.slug);
      if (b) { setImmersive(true); state.view = 'series'; state.bn = { slug: h.slug, index: clamp(h.index, 0, b.pages.length - 1), list: 'series' }; renderBnReader(); return; }
    }
    if (h.view === 'novels') {
      setImmersive(false);
      state.view = 'novels';
      state.bn = null;
      render();
      return;
    }
    if (h.view === 'series') {
      setImmersive(false);
      state.view = 'series';
      state.bn = null;
      render();
      return;
    }
    if (h.view === 'history') {
      setImmersive(false);
      state.view = 'history';
      state.bn = null;
      render();
      return;
    }
    if (h.view === 'greenworld') {
      setImmersive(false);
      state.view = 'greenworld';
      state.bn = null;
      render();
      return;
    }
    if (h.view === 'stories') {
      setImmersive(false);
      state.view = 'stories';
      state.bn = null;
      render();
      return;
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
    if (h.view === 'biography') {
      setImmersive(false);
      state.view = 'biography';
      renderBiography();
      return;
    }
    if (h.view === 'evergreen') {
      setImmersive(false);
      state.view = 'evergreen';
      state.bn = null;
      render();
      return;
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
    if ((state.view === 'bn-reader' || state.view === 'stories' || state.view === 'novels' || state.view === 'series') && state.bn) {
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
  } else if (boot && boot.view === 'stories' && boot.slug && storyBook(boot.slug)) {
    openStory(boot.slug, boot.index);
  } else if (boot && boot.view === 'novels' && boot.slug && novelBook(boot.slug)) {
    openNovel(boot.slug, boot.index);
  } else if (boot && boot.view === 'series' && boot.slug && amBook(boot.slug)) {
    openSeries(boot.slug, boot.index);
  } else {
    if (boot && ['library', 'films', 'home', 'bn', 'stories', 'novels', 'series', 'history', 'greenworld'].includes(boot.view)) state.view = boot.view;
    renderSidebar();
    render();
  }
})();
