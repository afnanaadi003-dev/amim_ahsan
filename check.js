const { JSDOM } = require('./node_modules/jsdom');
const fs = require('fs');
const ROOT = process.cwd();
const APP_SOURCE = fs.readFileSync(ROOT + '/app.js', 'utf8');
const HISTORY_SOURCE = fs.readFileSync(ROOT + '/history-data.js', 'utf8');
const SHELL = '<!doctype html><html><body><header id="site-header"></header><aside id="sidebar"></aside><div id="shellScrim" hidden></div><main id="app"></main><footer id="site-foot"></footer></body></html>';
const dom = new JSDOM(SHELL, { url: 'https://pace.test/', runScripts: 'outside-only', pretendToBeVisual: true });
const { window } = dom;
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
window.scrollTo = () => {};
window.setInterval = () => 1;
window.clearInterval = () => {};
window.PACE_LIBRARY = { books: [], films: [] };
window.eval(HISTORY_SOURCE);
window.eval(APP_SOURCE);

const $ = (s) => window.document.querySelector(s);
const $$ = (s) => [...window.document.querySelectorAll(s)];
const text = (el) => (el ? el.textContent.trim() : '');

// sidebar has 9001
console.log('sidebar has 9001:', !!window.document.querySelector('[data-history-book="9001"]'));

// open history shelf
window.go('history');
console.log('history cards:', $$('[data-history]').length);
const card = $('[data-history="lost-memory-first-life-the-mercury-memoir"]');
console.log('shelf card:', !!card, card ? text(card.querySelector('h3')) : '');

// open reader
const b = window.PACE_LIBRARY.books.find(x => x.slug === 'lost-memory-first-life-the-mercury-memoir');
console.log('work id:', b && b.id);
window.openReader(b.id, 0);
console.log('reader title:', text($('.rb-title b')));
console.log('chapter h1:', text($('.reader-page h1')));
console.log('eyebrow:', text($('.reader-page .eyebrow')));
console.log('text starts:', text($('.reader-text p')).slice(0, 40));

// direct hash
const d = new JSDOM(SHELL, { url: 'https://pace.test/', runScripts: 'outside-only', pretendToBeVisual: true });
const { window: w2 } = d;
w2.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
w2.scrollTo = () => {};
w2.setInterval = () => 1;
w2.clearInterval = () => {};
w2.PACE_LIBRARY = { books: [], films: [] };
w2.eval(HISTORY_SOURCE);
w2.eval(APP_SOURCE);
w2.location.hash = '#/reader/9001/2';
w2.dispatchEvent(new w2.HashChangeEvent('hashchange'));
console.log('direct hash chapter:', text(w2.document.querySelector('.reader-page h1')));
window.close();
d.window.close();
