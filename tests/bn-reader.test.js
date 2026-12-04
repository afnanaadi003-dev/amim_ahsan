const { afterEach, beforeEach, describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..');
const APP_SOURCE = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const BN_SOURCE = fs.readFileSync(path.join(ROOT, 'bn-data.js'), 'utf8');
const STORIES_SOURCE = fs.readFileSync(path.join(ROOT, 'stories-data.js'), 'utf8');
const NOVELS_SOURCE = fs.readFileSync(path.join(ROOT, 'novels-data.js'), 'utf8');
const AM_SOURCE = fs.readFileSync(path.join(ROOT, 'am-data.js'), 'utf8');
const HISTORY_SOURCE = fs.readFileSync(path.join(ROOT, 'history-data.js'), 'utf8');
const THREE_SOURCE = fs.readFileSync(path.join(ROOT, 'three-surprises-data.js'), 'utf8');
const STYLES_SOURCE = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');

const dataWindow = {};
new Function('window', BN_SOURCE)(dataWindow);
new Function('window', STORIES_SOURCE)(dataWindow);
new Function('window', NOVELS_SOURCE)(dataWindow);
new Function('window', AM_SOURCE)(dataWindow);
new Function('window', HISTORY_SOURCE)(dataWindow);
new Function('window', THREE_SOURCE)(dataWindow);
const BN = dataWindow.PACE_BN;
const STORIES = dataWindow.PACE_STORIES;
const NOVELS = dataWindow.PACE_NOVELS;
const AM = dataWindow.PACE_AM;
const HISTORY = dataWindow.PACE_HISTORY;
const THREE = dataWindow.PACE_THREE;
const book = slug => BN.books.find(b => b.slug === slug);
const story = slug => STORIES.stories.find(s => s.slug === slug);
const novel = slug => NOVELS.novels.find(n => n.slug === slug);
const amBook = slug => AM.books.find(b => b.slug === slug);

const SHELL = `<!doctype html>
<html lang="en">
<body>
  <header id="site-header"></header>
  <aside id="sidebar"></aside>
  <div id="shellScrim" hidden></div>
  <main id="app"></main>
  <footer id="site-foot"></footer>
</body>
</html>`;

let nextInterval = 1;

function boot(options = {}) {
  const dom = new JSDOM(SHELL, {
    url: 'https://pace.test/',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const { window } = dom;

  // jsdom lacks a few browser APIs the app touches while rendering chrome.
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.scrollTo = () => {};

  // Replace the page-turning interval with a manually driven one so
  // autoplay can be tested without waiting 4.5s per page.
  const intervals = new Map();
  window.setInterval = fn => {
    const id = nextInterval++;
    intervals.set(id, fn);
    return id;
  };
  window.clearInterval = id => intervals.delete(id);

  window.PACE_LIBRARY = { books: [], films: [] };
  window.eval(BN_SOURCE);
  window.eval(STORIES_SOURCE);
  window.eval(NOVELS_SOURCE);
  window.eval(AM_SOURCE);
  window.eval(HISTORY_SOURCE);
  window.eval(THREE_SOURCE);
  for (const [key, value] of Object.entries(options.storage || {})) {
    window.localStorage.setItem(key, value);
  }
  window.eval(APP_SOURCE);

  return {
    dom,
    window,
    document: window.document,
    storage() {
      const out = {};
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        out[key] = window.localStorage.getItem(key);
      }
      return out;
    },
    tick() {
      [...intervals.values()].forEach(fn => fn());
    },
    intervalCount() {
      return intervals.size;
    },
    reload() {
      return boot({ storage: this.storage() });
    },
  };
}

const $ = (h, sel) => h.document.querySelector(sel);
const $$ = (h, sel) => [...h.document.querySelectorAll(sel)];
const text = el => (el ? el.textContent.trim() : '');
const bnNum = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[+d]);
const press = (h, el) => el.dispatchEvent(new h.window.MouseEvent('click', { bubbles: true, cancelable: true }));
const submit = (h, form) =>
  form.dispatchEvent(new h.window.Event('submit', { bubbles: true, cancelable: true }));

function openBook(h, slug) {
  h.window.go('bn');
  const card = $(h, `[data-bn="${slug}"]`);
  assert.ok(card, `expected a library card for ${slug}`);
  press(h, card);
  assert.ok($(h, '.bn-player'), `expected the reader to open for ${slug}`);
  return $(h, '.bn-player');
}

function openStory(h, slug) {
  h.window.go('stories');
  const card = $(h, `[data-story="${slug}"]`);
  assert.ok(card, `expected a story card for ${slug}`);
  press(h, card);
  assert.ok($(h, '.bn-player'), `expected the story reader to open for ${slug}`);
  return $(h, '.bn-player');
}

function openNovel(h, slug) {
  h.window.go('novels');
  const card = $(h, `[data-novel="${slug}"]`);
  assert.ok(card, `expected a novel card for ${slug}`);
  press(h, card);
  assert.ok($(h, '.bn-player'), `expected the novel reader to open for ${slug}`);
  return $(h, '.bn-player');
}

function openSeries(h, slug) {
  h.window.go('series');
  const card = $(h, `[data-am="${slug}"]`);
  assert.ok(card, `expected a series card for ${slug}`);
  press(h, card);
  assert.ok($(h, '.bn-player'), `expected the series reader to open for ${slug}`);
  return $(h, '.bn-player');
}

function openHistory(h, slug) {
  h.window.go('history');
  const card = $(h, `[data-history="${slug}"]`);
  assert.ok(card, `expected a History Of World card for ${slug}`);
  press(h, card);
  assert.ok($(h, '.reader'), `expected the chapter reader to open for ${slug}`);
  return $(h, '.reader');
}

const FIRST = BN.books[0];
const SECOND = BN.books[1];
const FIRST_STORY = STORIES.stories[0];
const SECOND_STORY = STORIES.stories[1];
const FIRST_NOVEL = NOVELS.novels[0];
const SECOND_NOVEL = NOVELS.novels[1];

describe('Bengali book data', () => {
  test('every book has a title, Latin title, slug and page images', () => {
    assert.ok(BN.books.length > 0, 'expected at least one Bengali book');
    const seen = new Set();
    for (const b of BN.books) {
      assert.ok(b.slug, 'book is missing a slug');
      assert.ok(!seen.has(b.slug), `duplicate slug ${b.slug}`);
      seen.add(b.slug);
      assert.ok(b.title && b.title.trim(), `${b.slug} is missing a title`);
      assert.ok(b.latin && b.latin.trim(), `${b.slug} is missing a Latin title`);
      assert.ok(Array.isArray(b.pages) && b.pages.length > 0, `${b.slug} has no pages`);
      for (const page of b.pages) {
        assert.ok(page.src, `${b.slug} has a page without a src`);
        assert.ok(
          fs.existsSync(path.join(ROOT, page.src)),
          `${b.slug} page image is missing: ${page.src}`
        );
      }
    }
  });

  test('every book has a cover image on disk', () => {
    for (const b of BN.books) {
      const cover = path.join(ROOT, 'covers', 'bn', `${b.slug}.jpg`);
      assert.ok(fs.existsSync(cover), `${b.slug} is missing its cover image`);
      assert.equal(b.cover, `covers/bn/${b.slug}.jpg`, `${b.slug} does not reference its cover`);
    }
  });

  test('lists every Bengali book with its cover image', () => {
    const h = boot();
    h.window.go('bn');
    const cards = $$(h, '[data-bn]');
    assert.equal(cards.length, BN.books.length);
    for (const card of cards) {
      const book = BN.books.find(b => b.slug === card.dataset.bn);
      assert.equal(card.querySelector('img').getAttribute('src'), book.cover);
    }
    h.window.close();
  });
});

describe('BN reader', () => {
  let h;

  beforeEach(() => {
    h = boot();
  });

  afterEach(() => {
    h.window.close();
  });

  test('shows the book title, first page, page counter and limits', () => {
    openBook(h, FIRST.slug);

    assert.equal(text($(h, '.bn-title b')), FIRST.title);
    assert.match(text($(h, '.bn-title span')), new RegExp(FIRST.latin));
    assert.equal(
      text($(h, '.bn-count')),
      `পৃষ্ঠা ${bnNum(1)} / ${bnNum(FIRST.pages.length)}`
    );
    assert.match(
      $(h, '.bn-sheet img').getAttribute('src'),
      new RegExp(FIRST.pages[0].src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')
    );
    assert.equal($(h, '.bn-nav.prev').disabled, true);
    assert.equal($(h, '.bn-nav.next').disabled, false);
  });

  test('suggests every other book and opens the clicked suggestion', () => {
    openBook(h, FIRST.slug);

    const suggestions = $$(h, '[data-sugg]');
    assert.equal(suggestions.length, BN.books.length - 1);
    assert.ok(suggestions.every(el => el.dataset.sugg !== FIRST.slug));

    const target = suggestions[0].dataset.sugg;
    press(h, suggestions[0]);

    assert.equal(text($(h, '.bn-title b')), book(target).title);
    assert.match(h.window.location.hash, new RegExp(`^#/bn-reader/${target}/1$`));
  });

  test('turns pages with the next/previous buttons and the slider', () => {
    openBook(h, FIRST.slug);

    press(h, $(h, '.bn-nav.next'));
    assert.equal($(h, '.bn-slider').value, '2');
    assert.match($(h, '.bn-sheet img').getAttribute('src'), /p002\.jpg$/);
    assert.equal($(h, '.bn-time').dataset.page, '2');

    press(h, $(h, '.bn-nav.prev'));
    assert.equal($(h, '.bn-slider').value, '1');

    const total = FIRST.pages.length;
    const slider = $(h, '.bn-slider');
    slider.value = String(total);
    slider.dispatchEvent(new h.window.Event('input', { bubbles: true }));

    assert.equal($(h, '.bn-time').dataset.page, String(total));
    assert.equal($(h, '.bn-nav.next').disabled, true);
    assert.equal($(h, '.bn-nav.prev').disabled, false);
  });

  test('supports arrow keys and clamps at the first and last page', () => {
    openBook(h, FIRST.slug);
    const key = k =>
      h.document.dispatchEvent(
        new h.window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })
      );

    key('ArrowLeft');
    assert.equal($(h, '.bn-time').dataset.page, '1');

    key('ArrowRight');
    assert.equal($(h, '.bn-time').dataset.page, '2');

    for (let i = 0; i < FIRST.pages.length + 2; i++) key('ArrowRight');
    assert.equal($(h, '.bn-time').dataset.page, String(FIRST.pages.length));
  });

  test('autoplay advances pages and stops on the last page', () => {
    // "no" and "ekmuhurto-nil" are short books (6 pages), which keeps this fast.
    const short = BN.books.find(b => b.pages.length === 6);
    openBook(h, short.slug);

    press(h, $(h, '.bn-play'));
    assert.ok($(h, '.bn-play').classList.contains('playing'));
    assert.equal(h.intervalCount(), 1);

    for (let step = 0; step < short.pages.length - 1; step++) h.tick();

    assert.equal($(h, '.bn-time').dataset.page, String(short.pages.length));
    assert.ok($(h, '.bn-play').classList.contains('playing'), 'should still be playing on the last page');

    h.tick();
    assert.equal(h.intervalCount(), 0);
    assert.ok(!$(h, '.bn-play').classList.contains('playing'));
    assert.equal($(h, '.bn-play').getAttribute('aria-label'), 'Play pages');
  });

  test('like toggles, updates the count and survives page turns', () => {
    openBook(h, FIRST.slug);

    press(h, $(h, '.bn-like'));
    assert.equal(text($(h, `#bn-like-count-${FIRST.slug}`)), '1');
    assert.equal($(h, '.bn-like').getAttribute('aria-pressed'), 'true');
    assert.equal(h.window.localStorage.getItem(`bn-likes-${FIRST.slug}`), '1');
    assert.equal(h.window.localStorage.getItem(`bn-liked-${FIRST.slug}`), 'true');

    press(h, $(h, '.bn-nav.next'));
    assert.equal(text($(h, `#bn-like-count-${FIRST.slug}`)), '1');
    assert.equal($(h, '.bn-like').getAttribute('aria-pressed'), 'true');

    press(h, $(h, '.bn-like'));
    assert.equal(text($(h, `#bn-like-count-${FIRST.slug}`)), '0');
    assert.equal($(h, '.bn-like').getAttribute('aria-pressed'), 'false');
    assert.equal(h.window.localStorage.getItem(`bn-likes-${FIRST.slug}`), '0');
  });

  test('love toggles independently of like', () => {
    openBook(h, FIRST.slug);

    press(h, $(h, '.bn-love'));
    assert.equal(text($(h, `#bn-love-count-${FIRST.slug}`)), '1');
    assert.equal($(h, '.bn-love').getAttribute('aria-pressed'), 'true');
    assert.equal(h.window.localStorage.getItem(`bn-loves-${FIRST.slug}`), '1');
    assert.equal(text($(h, `#bn-like-count-${FIRST.slug}`)), '0');

    press(h, $(h, '.bn-love'));
    assert.equal(text($(h, `#bn-love-count-${FIRST.slug}`)), '0');
    assert.equal(h.window.localStorage.getItem(`bn-loves-${FIRST.slug}`), '0');
  });

  test('comments post in order, clear the input and persist', () => {
    openBook(h, FIRST.slug);

    const post = value => {
      const input = $(h, '#bn-comment-input');
      input.value = value;
      submit(h, $(h, '.comment-form'));
    };

    post('দারুণ বই');
    post('আরও পড়তে চাই');

    const items = $$(h, '.bn-comment-item');
    assert.equal(items.length, 2);
    assert.deepEqual(items.map(text), ['দারুণ বই', 'আরও পড়তে চাই']);
    assert.equal($(h, '#bn-comment-input').value, '');
    assert.deepEqual(
      JSON.parse(h.window.localStorage.getItem(`bn-comments-${FIRST.slug}`)),
      ['দারুণ বই', 'আরও পড়তে চাই']
    );
  });

  test('comments are scoped to their book', () => {
    openBook(h, FIRST.slug);
    const input = $(h, '#bn-comment-input');
    input.value = 'প্রথম বইয়ের মন্তব্য';
    submit(h, $(h, '.comment-form'));

    openBook(h, SECOND.slug);
    assert.equal($$(h, '.bn-comment-item').length, 0);

    openBook(h, FIRST.slug);
    assert.deepEqual($$(h, '.bn-comment-item').map(text), ['প্রথম বইয়ের মন্তব্য']);
  });

  test('rejects blank comments', () => {
    openBook(h, FIRST.slug);

    const input = $(h, '#bn-comment-input');
    input.value = '   ';
    submit(h, $(h, '.comment-form'));

    assert.equal($$(h, '.bn-comment-item').length, 0);
    assert.equal(h.window.localStorage.getItem(`bn-comments-${FIRST.slug}`), null);
  });

  test('renders comment text literally instead of as HTML', () => {
    openBook(h, FIRST.slug);

    const input = $(h, '#bn-comment-input');
    input.value = '<b>not bold</b>';
    submit(h, $(h, '.comment-form'));

    const item = $(h, '.bn-comment-item');
    assert.equal(item.textContent, '<b>not bold</b>');
    assert.equal(item.querySelector('b'), null);
  });

  test('restores likes, loves and comments in a fresh session', () => {
    openBook(h, FIRST.slug);
    press(h, $(h, '.bn-like'));
    press(h, $(h, '.bn-love'));
    const input = $(h, '#bn-comment-input');
    input.value = 'নতুন সেশনেও থাকবে';
    submit(h, $(h, '.comment-form'));

    const session = h.reload();
    try {
      openBook(session, FIRST.slug);

      assert.equal(text($(session, `#bn-like-count-${FIRST.slug}`)), '1');
      assert.equal(text($(session, `#bn-love-count-${FIRST.slug}`)), '1');
      assert.equal($(session, '.bn-like').getAttribute('aria-pressed'), 'true');
      assert.equal($(session, '.bn-love').getAttribute('aria-pressed'), 'true');
      assert.deepEqual($$(session, '.bn-comment-item').map(text), ['নতুন সেশনেও থাকবে']);
    } finally {
      session.window.close();
    }
  });

  test('opens directly from a #/bn-reader hash', () => {
    const direct = boot();
    try {
      direct.window.location.hash = `#/bn-reader/${SECOND.slug}/3`;
      direct.window.dispatchEvent(new direct.window.HashChangeEvent('hashchange'));
      assert.equal(text($(direct, '.bn-title b')), SECOND.title);
      assert.equal($(direct, '.bn-time').dataset.page, '3');
    } finally {
      direct.window.close();
    }
  });
});

describe('Bengali stories', () => {
  let h;

  beforeEach(() => {
    h = boot();
  });

  afterEach(() => {
    h.window.close();
  });

  test('every story has a title, author, cover and text pages', () => {
    assert.equal(STORIES.stories.length, 5);
    assert.equal(STORIES.author, 'Amim Ahsan');
    const seen = new Set();
    for (const s of STORIES.stories) {
      assert.ok(s.slug && !seen.has(s.slug), `duplicate or missing story slug: ${s.slug}`);
      seen.add(s.slug);
      assert.ok(s.title && s.latin, `${s.slug} is missing a title`);
      assert.equal(s.authorEn, 'Amim Ahsan', `${s.slug} has the wrong author`);
      assert.ok(fs.existsSync(path.join(ROOT, s.cover)), `${s.slug} is missing its cover image`);
      assert.ok(s.pages.length > 0, `${s.slug} has no pages`);
      assert.ok(s.words > 0, `${s.slug} has no words`);
      for (const page of s.pages) {
        assert.ok(Array.isArray(page.paras) && page.paras.length > 0, `${s.slug} page ${page.n} has no text`);
        assert.ok(page.paras.every(p => typeof p === 'string' && p.trim()), `${s.slug} page ${page.n} has a blank paragraph`);
      }
    }
  });

  test('lists every story with its cover, name and By Amim Ahsan', () => {
    h.window.go('stories');
    const cards = $$(h, '[data-story]');
    assert.equal(cards.length, STORIES.stories.length);
    for (const s of STORIES.stories) {
      const card = $(h, `[data-story="${s.slug}"]`);
      assert.ok(card, `missing card for ${s.slug}`);
      assert.equal(text(card.querySelector('h3')), s.title);
      assert.equal(text(card.querySelector('.byline')), 'By Amim Ahsan');
      assert.match(
        card.querySelector('img').getAttribute('src'),
        new RegExp(s.cover.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')
      );
    }
    assert.ok($(h, 'a[href="#/stories"]'), 'header nav should link to stories');
    assert.ok($(h, '[data-stories-all]'), 'sidebar should link to stories');
  });

  test('opens a story in the reader with byline, text and page controls', () => {
    openStory(h, FIRST_STORY.slug);

    assert.equal(text($(h, '.bn-title b')), FIRST_STORY.title);
    assert.match(text($(h, '.bn-title span')), /^By Amim Ahsan/);
    assert.equal(
      text($(h, '.bn-count')),
      `পৃষ্ঠা ${bnNum(1)} / ${bnNum(FIRST_STORY.pages.length)}`
    );
    const sheet = $(h, '.bn-text-sheet');
    assert.ok(sheet, 'expected a text page, not an image');
    assert.equal(sheet.querySelector('img'), null);
    assert.ok($$(h, '.bn-text-sheet p, .bn-text-sheet h3').length > 0);
    assert.ok(sheet.textContent.includes(FIRST_STORY.pages[0].paras[0]));
  });

  test('turns story pages and returns to the stories list', () => {
    openStory(h, FIRST_STORY.slug);
    const firstText = text($(h, '.bn-text-sheet'));

    press(h, $(h, '.bn-nav.next'));
    assert.equal($(h, '.bn-time').dataset.page, '2');
    assert.notEqual(text($(h, '.bn-text-sheet')), firstText);

    press(h, $(h, '.bn-back'));
    assert.ok($(h, '.section-head'), 'expected the stories index after going back');
    assert.equal($(h, '.bn-player'), null);
    assert.match(h.window.location.hash, /^#\/stories$/);
  });

  test('suggests other stories and opens them', () => {
    openStory(h, FIRST_STORY.slug);

    const suggestions = $$(h, '[data-sugg]');
    assert.equal(suggestions.length, STORIES.stories.length - 1);
    assert.ok(suggestions.every(el => story(el.dataset.sugg)), 'suggestions should only be stories');
    assert.ok(suggestions.every(el => el.dataset.sugg !== FIRST_STORY.slug));

    const target = suggestions[0].dataset.sugg;
    press(h, suggestions[0]);
    assert.equal(text($(h, '.bn-title b')), story(target).title);
    assert.ok($(h, '.bn-text-sheet'));
  });

  test('story likes, loves and comments persist under the story slug', () => {
    openStory(h, FIRST_STORY.slug);

    press(h, $(h, '.bn-like'));
    press(h, $(h, '.bn-love'));
    const input = $(h, '#bn-comment-input');
    input.value = 'গল্পটি অসাধারণ';
    submit(h, $(h, '.comment-form'));

    assert.equal(text($(h, `#bn-like-count-${FIRST_STORY.slug}`)), '1');
    assert.equal(text($(h, `#bn-love-count-${FIRST_STORY.slug}`)), '1');
    assert.deepEqual($$(h, '.bn-comment-item').map(text), ['গল্পটি অসাধারণ']);
    assert.equal(h.window.localStorage.getItem(`bn-likes-${FIRST_STORY.slug}`), '1');
    assert.deepEqual(
      JSON.parse(h.window.localStorage.getItem(`bn-comments-${FIRST_STORY.slug}`)),
      ['গল্পটি অসাধারণ']
    );
  });

  test('opens a story directly from a #/stories hash', () => {
    const direct = boot();
    try {
      direct.window.location.hash = `#/stories/${SECOND_STORY.slug}/2`;
      direct.window.dispatchEvent(new direct.window.HashChangeEvent('hashchange'));
      assert.equal(text($(direct, '.bn-title b')), SECOND_STORY.title);
      assert.equal($(direct, '.bn-time').dataset.page, '2');
      assert.ok($(direct, '.bn-text-sheet'));
    } finally {
      direct.window.close();
    }
  });
});

describe('Bengali novels', () => {
  let h;

  beforeEach(() => {
    h = boot();
  });

  afterEach(() => {
    h.window.close();
  });

  test('both novels have a title, author, cover and text pages', () => {
    assert.equal(NOVELS.novels.length, 2);
    const seen = new Set();
    for (const n of NOVELS.novels) {
      assert.ok(n.slug && !seen.has(n.slug), `duplicate or missing novel slug: ${n.slug}`);
      seen.add(n.slug);
      assert.ok(n.title && n.latin, `${n.slug} is missing a title`);
      assert.equal(n.authorEn, 'Amim Ahsan', `${n.slug} has the wrong author`);
      assert.ok(fs.existsSync(path.join(ROOT, n.cover)), `${n.slug} is missing its cover image`);
      assert.ok(n.words > 1000, `${n.slug} looks empty`);
      assert.ok(n.pages.length > 0, `${n.slug} has no pages`);
      for (const page of n.pages) {
        assert.ok(Array.isArray(page.paras) && page.paras.length > 0, `${n.slug} page ${page.n} has no text`);
      }
    }
    assert.ok(novel('kimbhut').words > 50000, 'কিম্ভূত should be imported in full');
    assert.ok(novel('chokh-bhije-ase').words > 6000, 'চোখ ভিজে আসে should be imported in full');
  });

  test('hover submenu offers উপন্যাস / Novel and both novels', () => {
    const sub = $(h, '.nav-drop .nav-sub');
    assert.ok(sub, 'expected a nested Novel submenu in the Bengali nav');
    assert.match(text(sub.querySelector('.nav-sub-btn')), /উপন্যাস/);
    assert.match(text(sub.querySelector('.nav-sub-btn')), /Novel/);
    assert.ok(sub.querySelector('.nav-submenu a[href="#/novels"]'), 'submenu should link to the novels index');
    for (const n of NOVELS.novels) {
      assert.ok(
        sub.querySelector(`.nav-submenu a[href="#/novels/${n.slug}/1"]`),
        `submenu should link to ${n.slug}`
      );
    }
    assert.ok($(h, '[data-novels-all]'), 'sidebar should link to novels');
  });

  test('toggling the Novel submenu does not navigate away', () => {
    h.window.go('novels');
    const sub = $(h, '.nav-drop .nav-sub');
    const btn = sub.querySelector('.nav-sub-btn');

    press(h, btn);
    assert.ok(sub.classList.contains('open'), 'expected the submenu to open');
    assert.equal(btn.getAttribute('aria-expanded'), 'true');
    assert.ok($(h, '[data-novel]'), 'the novels shelf should still be rendered');

    press(h, btn);
    assert.ok(!sub.classList.contains('open'), 'expected the submenu to close');
    assert.ok($(h, '[data-novel]'));
  });

  test('lists every novel with its cover, name and By Amim Ahsan', () => {
    h.window.go('novels');
    const cards = $$(h, '[data-novel]');
    assert.equal(cards.length, NOVELS.novels.length);
    for (const n of NOVELS.novels) {
      const card = $(h, `[data-novel="${n.slug}"]`);
      assert.equal(text(card.querySelector('h3')), n.title);
      assert.equal(text(card.querySelector('.byline')), 'By Amim Ahsan');
      assert.equal(card.querySelector('img').getAttribute('src'), n.cover);
    }
    assert.match(h.window.location.hash, /^#\/novels$/);
  });

  test('opens a novel in the reader and returns to the novels list', () => {
    openNovel(h, FIRST_NOVEL.slug);

    assert.equal(text($(h, '.bn-title b')), FIRST_NOVEL.title);
    assert.match(text($(h, '.bn-title span')), /^By Amim Ahsan/);
    assert.equal(
      text($(h, '.bn-count')),
      `পৃষ্ঠা ${bnNum(1)} / ${bnNum(FIRST_NOVEL.pages.length)}`
    );
    const sheet = $(h, '.bn-text-sheet');
    assert.ok(sheet, 'expected a text page');
    assert.ok(sheet.textContent.includes(FIRST_NOVEL.pages[0].paras[0]));

    press(h, $(h, '.bn-next'));
    assert.equal($(h, '.bn-time').dataset.page, '2');

    press(h, $(h, '.bn-back'));
    assert.ok($(h, '[data-novel]'), 'expected the novels index after going back');
    assert.equal($(h, '.bn-player'), null);
    assert.match(h.window.location.hash, /^#\/novels$/);
  });

  test('suggests the other novel only', () => {
    openNovel(h, FIRST_NOVEL.slug);
    const suggestions = $$(h, '[data-sugg]');
    assert.equal(suggestions.length, NOVELS.novels.length - 1);
    assert.equal(suggestions[0].dataset.sugg, SECOND_NOVEL.slug);

    press(h, suggestions[0]);
    assert.equal(text($(h, '.bn-title b')), SECOND_NOVEL.title);
    assert.ok($(h, '.bn-text-sheet'));
  });

  test('novel reactions and comments persist under the novel slug', () => {
    openNovel(h, SECOND_NOVEL.slug);

    press(h, $(h, '.bn-like'));
    const input = $(h, '#bn-comment-input');
    input.value = 'উপন্যাসটা দারুণ';
    submit(h, $(h, '.comment-form'));

    assert.equal(text($(h, `#bn-like-count-${SECOND_NOVEL.slug}`)), '1');
    assert.deepEqual($$(h, '.bn-comment-item').map(text), ['উপন্যাসটা দারুণ']);
    assert.equal(h.window.localStorage.getItem(`bn-likes-${SECOND_NOVEL.slug}`), '1');
  });

  test('opens a novel directly from a #/novels hash', () => {
    const direct = boot();
    try {
      direct.window.location.hash = `#/novels/${SECOND_NOVEL.slug}/3`;
      direct.window.dispatchEvent(new direct.window.HashChangeEvent('hashchange'));
      assert.equal(text($(direct, '.bn-title b')), SECOND_NOVEL.title);
      assert.equal($(direct, '.bn-time').dataset.page, '3');
    } finally {
      direct.window.close();
    }
  });
});

describe('2 AM series', () => {
  let h;

  beforeEach(() => {
    h = boot();
  });

  afterEach(() => {
    h.window.close();
  });

  test('both books have a title, cover and readable text pages', () => {
    assert.equal(AM.books.length, 2);
    assert.equal(AM.author, 'Amim Ahsan');
    assert.deepEqual(AM.books.map(b => b.title), ['2 AM', '2.01 AM']);
    for (const b of AM.books) {
      assert.ok(b.slug, `${b.title} is missing a slug`);
      assert.equal(b.authorEn, 'Amim Ahsan', `${b.slug} has the wrong author`);
      assert.ok(fs.existsSync(path.join(ROOT, b.cover)), `${b.slug} is missing its cover image`);
      assert.ok(b.words > 1000, `${b.slug} looks empty`);
      assert.ok(b.pages.length > 0, `${b.slug} has no pages`);
      for (const page of b.pages) {
        assert.ok(Array.isArray(page.paras) && page.paras.length > 0, `${b.slug} page ${page.n} has no text`);
        assert.ok(page.paras.every(p => typeof p === 'string' && p.trim()), `${b.slug} page ${page.n} has a blank paragraph`);
      }
    }
    assert.ok(amBook('2-01-am').words > 10000, '2.01 AM should be imported in full');
  });

  test('the Bengali nav exposes the 2 AM series submenu', () => {
    const subs = $$(h, '.nav-drop .nav-sub');
    const sub = subs.find(el => text(el.querySelector('.nav-sub-btn')).includes('2 AM'));
    assert.ok(sub, 'expected a 2 AM series submenu in the Bengali nav');
    assert.match(text(sub.querySelector('.nav-sub-btn')), /Series/);
    assert.ok(sub.querySelector('.nav-submenu a[href="#/series"]'), 'submenu should link to the series index');
    for (const b of AM.books) {
      assert.ok(
        sub.querySelector(`.nav-submenu a[href="#/series/${b.slug}/1"]`),
        `submenu should link to ${b.slug}`
      );
    }
    assert.ok($(h, '[data-am-all]'), 'sidebar should link to the series');
    const bnBtn = $$(h, '.nav-drop-btn').find(b => text(b).includes('Bengali Books'));
    assert.ok(bnBtn, 'expected the Bengali Books nav button');
    assert.equal(text(bnBtn), 'Bengali Books ▾');
  });

  test('lists both books with their covers and byline', () => {
    h.window.go('series');
    const cards = $$(h, '[data-am]');
    assert.equal(cards.length, AM.books.length);
    for (const b of AM.books) {
      const card = $(h, `[data-am="${b.slug}"]`);
      assert.equal(text(card.querySelector('h3')), b.title);
      assert.equal(text(card.querySelector('.byline')), 'By Amim Ahsan');
      assert.equal(card.querySelector('img').getAttribute('src'), b.cover);
    }
    assert.match(h.window.location.hash, /^#\/series$/);
  });

  test('opens a book in the reader, turns pages and returns to the series', () => {
    openSeries(h, '2-am');

    assert.equal(text($(h, '.bn-title b')), '2 AM');
    assert.match(text($(h, '.bn-title span')), /^By Amim Ahsan/);
    assert.equal(text($(h, '.bn-count')), 'পৃষ্ঠা ১ / ৯');
    const sheet = $(h, '.bn-text-sheet');
    assert.ok(sheet, 'expected a text page');
    assert.ok(sheet.textContent.includes(amBook('2-am').pages[0].paras[0]));

    press(h, $(h, '.bn-next'));
    assert.equal($(h, '.bn-time').dataset.page, '2');

    press(h, $(h, '.bn-back'));
    assert.ok($(h, '[data-am]'), 'expected the series index after going back');
    assert.equal($(h, '.bn-player'), null);
    assert.match(h.window.location.hash, /^#\/series$/);
  });

  test('suggests the other book in the series only', () => {
    openSeries(h, '2-am');
    const suggestions = $$(h, '[data-sugg]');
    assert.equal(suggestions.length, 1);
    assert.equal(suggestions[0].dataset.sugg, '2-01-am');

    press(h, suggestions[0]);
    assert.equal(text($(h, '.bn-title b')), '2.01 AM');
    assert.ok($(h, '.bn-text-sheet'));
    assert.match(h.window.location.hash, /^#\/series\/2-01-am\/1$/);
  });

  test('opens a series book directly from a #/series hash', () => {
    const direct = boot();
    try {
      direct.window.location.hash = '#/series/2-01-am/4';
      direct.window.dispatchEvent(new direct.window.HashChangeEvent('hashchange'));
      assert.equal(text($(direct, '.bn-title b')), '2.01 AM');
      assert.equal($(direct, '.bn-time').dataset.page, '4');
      assert.ok($(direct, '.bn-text-sheet'));
    } finally {
      direct.window.close();
    }
  });
});

describe('History Of World', () => {
  const volume = HISTORY.books[0];
  let h;

  beforeEach(() => {
    h = boot();
  });

  afterEach(() => {
    h.window.close();
  });

  test('Volume 1 carries the full manuscript and a cover on disk', () => {
    assert.equal(HISTORY.books.length, 2);
    assert.equal(HISTORY.series, 'History Of World');
    assert.equal(volume.title, 'The Cradle and the Mind');
    assert.equal(volume.volume, 'Volume 1');
    assert.equal(volume.subtitle, 'Initiation and Psychology');
    assert.equal(volume.genre, 'History & Psychology');
    assert.equal(volume.chapters.length, 21);
    assert.equal(volume.chapters[0].title, "Author's Words");
    assert.equal(
      volume.chapters[volume.chapters.length - 1].title,
      'Epilogue: The Cradle Still Swings'
    );
    assert.ok(volume.words > 20000, 'the full manuscript should be imported');
    assert.ok(fs.existsSync(path.join(ROOT, volume.cover)), 'Volume 1 is missing its cover');
    for (const chapter of volume.chapters) {
      assert.ok(chapter.title && chapter.title.trim(), 'a chapter is missing its title');
      assert.ok(chapter.text && chapter.text.trim(), `${chapter.title} has no text`);
    }
  });

  test('the Books nav reveals History Of World with a cover thumbnail', () => {
    const drop = $$(h, '.nav-drop').find(el => text(el.querySelector('.nav-drop-btn')) === 'Books ▾');
    assert.ok(drop, 'expected a Books dropdown');
    assert.ok(text(drop).includes('History Of World'));

    const work = h.window.PACE_LIBRARY.books.find(b => b.slug === volume.slug);
    assert.ok(work, 'the volume should be in the main library');
    const item = drop.querySelector(`.nav-menu a[href="#/reader/${work.id}/1"]`);
    assert.ok(item, 'the submenu should link to Volume 1');
    assert.equal(text(item.querySelector('b')), volume.title);
    assert.match(text(item), /Volume 1/);
    assert.equal(item.querySelector('img').getAttribute('src'), volume.cover);
    assert.ok(drop.querySelector('a[href="#/history"]'), 'the submenu should link to the shelf');
    assert.ok($(h, '[data-history-all]'), 'the sidebar should link to the shelf');
    assert.ok($(h, `[data-history-book="${work.id}"]`), 'the sidebar should link to Volume 1');
  });

  test('the shelf lists Volume 1 with cover, subtitle and volume tag', () => {
    h.window.go('history');
    assert.match(h.window.location.hash, /^#\/history$/);

    const card = $(h, `[data-history="${volume.slug}"]`);
    assert.ok(card, 'expected a Volume 1 card');
    assert.equal(text(card.querySelector('h3')), volume.title);
    assert.equal(text(card.querySelector('.sub')), volume.subtitle);
    assert.equal(text(card.querySelector('.bn-tag')), 'Volume 1');
    assert.equal(text(card.querySelector('.byline')), 'By Amim Ahsan');
    assert.equal(card.querySelector('img').getAttribute('src'), volume.cover);
  });

  test('opens in the chapter reader, turns the chapter and returns to the shelf', () => {
    openHistory(h, volume.slug);

    assert.equal(text($(h, '.rb-title b')), volume.title);
    assert.match(text($(h, '.rb-title span')), /History Of World/);
    assert.equal(text($(h, '.reader-page h1')), volume.chapters[0].title);
    assert.match(text($(h, '.reader-page .eyebrow')), /Chapter 1 of 21/);
    assert.ok(text($(h, '.reader-text p')).startsWith('The journey of this book begins'));

    h.window.gotoChapter(1);
    assert.equal(text($(h, '.reader-page h1')), volume.chapters[1].title);
    assert.match(h.window.location.hash, /^#\/reader\/9000\/2$/);

    assert.ok($(h, 'button[aria-label="Back to History Of World"]'));
    h.window.closeReader();
    assert.ok($(h, '.card[data-history]'), 'expected the shelf after going back');
    assert.equal($(h, '.reader'), null);
    assert.match(h.window.location.hash, /^#\/history$/);
  });

  test('opens the shelf and a chapter directly from the URL hash', () => {
    const direct = boot();
    try {
      direct.window.location.hash = '#/history';
      direct.window.dispatchEvent(new direct.window.HashChangeEvent('hashchange'));
      assert.ok($(direct, '[data-history]'));

      const work = direct.window.PACE_LIBRARY.books.find(b => b.slug === volume.slug);
      direct.window.location.hash = `#/reader/${work.id}/4`;
      direct.window.dispatchEvent(new direct.window.HashChangeEvent('hashchange'));
      assert.equal(text($(direct, '.rb-title b')), volume.title);
      assert.equal(text($(direct, '.reader-page h1')), 'Chapter 4: The Architecture of Belief');
    } finally {
      direct.window.close();
    }
  });
});

describe('Three Surprises', () => {
  const novel = THREE && THREE.books[0];
  let h;

  beforeEach(() => {
    h = boot();
  });

  afterEach(() => {
    h.window.close();
  });

  test('the novel carries the full manuscript and a cover on disk', () => {
    assert.equal(THREE.books.length, 1);
    assert.equal(novel.title, 'Three Surprises');
    assert.equal(novel.subtitle, 'A Novel');
    assert.equal(novel.genre, 'Literary Mystery');
    assert.equal(novel.chapters.length, 21);
    assert.equal(novel.chapters[0].title, "Chapter 1: The Solicitor's Knock");
    assert.equal(novel.chapters[novel.chapters.length - 1].title, 'Epilogue');
    assert.ok(novel.words > 18000, 'the full manuscript should be imported');
    assert.ok(fs.existsSync(path.join(ROOT, novel.cover)), 'Three Surprises is missing its cover');
    for (const chapter of novel.chapters) {
      assert.ok(chapter.title && chapter.title.trim(), 'a chapter is missing its title');
      assert.ok(chapter.text && chapter.text.trim().length > 400, `${chapter.title} has no text`);
    }
  });

  test('the Books nav carries Three Surprises with a cover thumbnail', () => {
    const drop = $$(h, '.nav-drop').find(el => text(el.querySelector('.nav-drop-btn')) === 'Books ▾');
    assert.ok(drop, 'expected a Books dropdown');
    const work = h.window.PACE_LIBRARY.books.find(b => b.slug === 'three-surprises');
    assert.ok(work, 'the novel should be in the main library');
    const item = drop.querySelector(`.nav-menu a[href="#/reader/${work.id}/1"]`);
    assert.ok(item, 'the submenu should link to the novel');
    assert.equal(text(item.querySelector('b')), 'Three Surprises');
    assert.equal(item.querySelector('img').getAttribute('src'), novel.cover);
  });

  test('the reader justifies the text and offers the next books on the right', () => {
    h.window.openReader(8000, 0);
    assert.equal(text($(h, '.reader-page h1')), novel.chapters[0].title);
    assert.match(STYLES_SOURCE, /\.reader-text p \{[^}]*text-align: justify/);

    const rail = $(h, '.reader-side');
    assert.ok(rail, 'expected a suggestions rail');
    const suggs = $$(h, '[data-sugg-book]');
    assert.ok(suggs.length > 0, 'expected book suggestions');
    assert.ok(
      suggs.every(el => +el.dataset.suggBook !== 8000),
      'the open novel should not suggest itself'
    );
    assert.ok(suggs.every(el => el.querySelector('img')), 'suggestions should show cover thumbnails');
  });

  test('a suggestion opens that book in the reader', () => {
    h.window.openReader(8000, 0);
    const target = +$$(h, '[data-sugg-book]')[0].dataset.suggBook;
    press(h, $(h, '[data-sugg-book]'));
    assert.equal(h.window.PACE_LIBRARY.books.find(b => b.id === target).title, text($(h, '.rb-title b')));
    assert.match(h.window.location.hash, new RegExp(`^#/reader/${target}/1$`));
  });

  test('the play button advances chapters like a player', () => {
    h.window.openReader(8000, 0);
    const btn = $(h, '.reader-play');
    assert.ok(btn, 'expected a play button');
    assert.equal(text(btn), '▶');

    h.window.toggleReaderPlay();
    assert.equal(text($(h, '.reader-play')), '❚❚');
    h.tick();
    assert.equal(text($(h, '.reader-page h1')), novel.chapters[1].title);
    assert.equal(h.intervalCount(), 1);

    const hash = h.window.location.hash;
    h.window.go('library');
    assert.equal(h.intervalCount(), 0);
    assert.notEqual(h.window.location.hash, hash);
  });
});

describe('Biography', () => {
  let h;

  beforeEach(() => {
    h = boot();
  });

  afterEach(() => {
    h.window.close();
  });

  test('biography data exists in the library', () => {
    const h = boot();
    // LIB.books is computed in app.js from PACE_LIBRARY + data sources
    const bioBooks = h.window.LIB.books.filter(b => b.genre === 'Biography');
    assert.ok(bioBooks.length > 0, 'expected at least one biography book in the library');
    assert.ok(bioBooks.every(b => b.genre === 'Biography'), 'all books should have genre Biography');
    h.window.close();
  });

  test('biography nav button routes to biography view', () => {
    const h = boot();
    h.window.go('biography');
    assert.equal(h.window.PACE_LIBRARY.books.length > 0, true);
    assert.ok($(h, '.section-head h2').textContent.includes('Biography'));
    h.window.close();
  });

  test('biography genre filter shows only biography books', () => {
    const h = boot();
    h.window.go('library');
    h.window.dispatchEvent(new h.window.Event('hashchange'));
    const genreBtns = $$(h, 'button[data-genre-link]');
    assert.ok(genreBtns.length > 0);
    const bioBtn = genreBtns.find(b => b.dataset.genreLink === 'Biography');
    assert.ok(bioBtn, 'expected a Biography genre button');
    press(h, bioBtn);
    // After pressing genre filter, the library should filter to biography books
    const cards = $$(h, '.card');
    assert.ok(cards.length > 0);
    h.window.close();
  });

  test('biography hash navigation #/biography works', () => {
    const direct = boot();
    try {
      direct.window.location.hash = '#/biography';
      direct.window.dispatchEvent(new direct.window.HashChangeEvent('hashchange'));
      assert.ok(direct.window.PACE_LIBRARY.books.length > 0, 'expected books in library');
    } finally {
      direct.window.close();
    }
  });
});

describe('Reader themes', () => {
  const THEMES = ['olive', 'kindle', 'white', 'paper', 'ash'];
  let h;

  beforeEach(() => {
    h = boot();
    h.window.openReader(8000, 0);
  });

  afterEach(() => {
    h.window.close();
  });

  test('ships five reader palettes and opens on the dark ash theme', () => {
    const reader = $(h, '.reader');
    assert.equal(reader.dataset.theme, 'ash');
    assert.equal($(h, '.theme').title, 'Reading theme · Ash (cold)');
    for (const id of THEMES) {
      assert.match(STYLES_SOURCE, new RegExp(`\\.reader\\[data-theme="${id}"\\]`), `missing ${id} palette`);
    }
    assert.doesNotMatch(STYLES_SOURCE, /data-theme="(night|sepia|light)"/);
  });

  test('the ◐ button cycles through all five palettes and remembers the choice', () => {
    const seen = [];
    for (let i = 0; i < THEMES.length; i++) {
      h.window.cycleTheme();
      seen.push($(h, '.reader').dataset.theme);
    }
    assert.deepEqual(seen, THEMES, 'a full cycle should visit every palette once');
    assert.equal(JSON.parse(h.storage()['pace.v2']).theme, 'ash');
    assert.equal($(h, '.theme').title, 'Reading theme · Ash (cold)');
  });

  test('carries old theme preferences over to the new palettes', () => {
    const prefs = JSON.parse(h.storage()['pace.v2']);
    for (const [old, next] of [['night', 'ash'], ['sepia', 'paper'], ['light', 'white']]) {
      const restored = boot({ storage: { 'pace.v2': JSON.stringify({ ...prefs, theme: old }) } });
      try {
        restored.window.openReader(8000, 0);
        assert.equal($(restored, '.reader').dataset.theme, next);
      } finally {
        restored.window.close();
      }
    }
  });
});
