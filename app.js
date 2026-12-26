'use strict';
const VERSION = 6; // keep in step with version.json, index.html and sw.js
const $ = s => document.querySelector(s);
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('sm.' + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('sm.' + k, JSON.stringify(v)); } catch { /* private mode: keep going without saving */ } }
};
const byId = Object.fromEntries(VERSES.map(v => [v.id, v]));

const BOOKS = {
  PSA: ['Psalm', 'مزمور'], MAT: ['Matthew', 'متى'], MRK: ['Mark', 'مرقس'], LUK: ['Luke', 'لوقا'], JHN: ['John', 'يوحنا'],
  ACT: ['Acts', 'أعمال الرسل'], ROM: ['Romans', 'رومية'], '1CO': ['1 Corinthians', 'كورنثوس الأولى'], '2CO': ['2 Corinthians', 'كورنثوس الثانية'],
  GAL: ['Galatians', 'غلاطية'], EPH: ['Ephesians', 'أفسس'], PHP: ['Philippians', 'فيلبي'], COL: ['Colossians', 'كولوسي'],
  '1TH': ['1 Thessalonians', 'تسالونيكي الأولى'], '2TI': ['2 Timothy', 'تيموثاوس الثانية'], HEB: ['Hebrews', 'العبرانيين'],
  JAS: ['James', 'يعقوب'], '1PE': ['1 Peter', 'بطرس الأولى'], '1JN': ['1 John', 'يوحنا الأولى'], REV: ['Revelation', 'الرؤيا']
};

const T = {
  en: {
    read: 'Read', window: 'My window', saved: 'Saved', setup: 'Set up', all: 'All 3', lang: 'Verse language',
    why: 'What it means', act: 'Try it today', save: 'Save', isSaved: 'Saved', share: 'Share', copied: 'Verse copied', agpeya: n => `Agpeya and Coptic number: ${n}`,
    winTitle: n => n === 0 ? 'Light your window' : n === 1 ? '1 pane lit today' : `${n} panes lit today`,
    winText: 'Each verse you read lights one pane, in the colour of its theme. A new window starts every day.',
    winFull: 'The whole window is shining. Well done.', winGo: 'Read a verse',
    total: n => `${n} ${n === 1 ? 'verse' : 'verses'} read since you started`, todayWord: 'Today', theAll: 'All', remove: 'Remove from saved', wait: 'Making your picture',
    themes: { love: 'Love', peace: 'Peace', courage: 'Courage', hope: 'Hope', faith: 'Faith', kindness: 'Kindness' },
    savedTitle: 'Saved verses', savedEmpty: 'Tap the heart, or double tap anywhere on a verse, and it will wait for you here.',
    setupTitle: 'Swap the scroll', setupIntro: 'Make your iPhone open this app when you open Instagram or TikTok.',
    steps: ['Copy the link below.', 'Open the Shortcuts app and tap Automation, then the + button.', 'Choose App, pick Instagram and TikTok, and select Is Opened.',
      'Choose Run Immediately, then tap Next.', 'Create a new blank automation, add the Open URLs action, and paste the link.', 'Tap Done. Open Instagram to test it.'],
    copy: 'Copy link', linkCopied: 'Link copied', local: 'This copy is only running on a computer. These steps work once the app is online.',
    setupNote: 'It runs each time you open those apps. To get back in, turn the automation off in Shortcuts. Button names can differ a little between iOS versions.',
    about: 'About the texts', version: 'Version',
    credits: 'English: World English Bible. Arabic: Van Dyck. Coptic New Testament: Bohairic, Horner edition, prepared by J. Warren Wells. All three come from eBible.org and are listed there as public domain.',
    credits2: 'Coptic Psalms: Bohairic text from <a href="https://copticscriptorium.org">Coptic Scriptorium</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. We matched verse numbers, shortened some passages to the verse shown, and restored the letter ⲯ in two words.',
    credits3: 'Explanations and examples were written for this app. They are not official Church teaching. For real questions, ask your priest.'
  },
  ar: {
    read: 'اقرا', window: 'شباكي', saved: 'المحفوظ', setup: 'الإعداد', all: 'التلاتة', lang: 'لغة الآية',
    why: 'يعني إيه؟', act: 'جرّبها النهارده', save: 'احفظ', isSaved: 'محفوظة', share: 'شارك', copied: 'الآية اتنسخت', agpeya: n => `رقمه في الأجبية والقبطي: ${n}`,
    winTitle: n => n === 0 ? 'نوّر شباكك' : `نوّرت النهارده: ${num(n, 'ar')}`,
    winText: 'كل آية بتقراها بتنوّر حتة إزاز بلون موضوعها. وكل يوم بيبدأ شباك جديد.',
    winFull: 'الشباك كله منوّر. برافو عليك!', winGo: 'اقرا آية',
    total: n => `كل الآيات اللي قريتها من الأول: ${num(n, 'ar')}`, todayWord: 'النهارده', theAll: 'الكل', remove: 'شيل من المحفوظ', wait: 'بنجهّز الصورة',
    themes: { love: 'محبة', peace: 'سلام', courage: 'شجاعة', hope: 'رجاء', faith: 'إيمان', kindness: 'لطف' },
    savedTitle: 'الآيات المحفوظة', savedEmpty: 'دوس على القلب، أو دوس مرتين على أي آية، وهتلاقيها مستنياك هنا.',
    setupTitle: 'بدّل السكرول', setupIntro: 'خلّي الآيفون يفتح الأبلكيشن ده لما تفتح إنستجرام أو تيك توك.',
    steps: ['انسخ اللينك اللي تحت.', 'افتح أبلكيشن Shortcuts ودوس Automation وبعدين علامة +.', 'اختار App، وحدد Instagram و TikTok، واختار Is Opened.',
      'اختار Run Immediately ودوس Next.', 'اعمل New Blank Automation، ضيف Open URLs، والزق اللينك.', 'دوس Done. وافتح إنستجرام عشان تجرّب.'],
    copy: 'انسخ اللينك', linkCopied: 'اللينك اتنسخ', local: 'النسخة دي شغالة على الكمبيوتر بس. الخطوات هتشتغل لما الأبلكيشن يبقى أونلاين.',
    setupNote: 'هيشتغل كل مرة تفتح الأبلكيشنز دي. عشان ترجع تدخل، اقفل الـ automation من Shortcuts. أسماء الزراير ممكن تختلف شوية حسب إصدار iOS.',
    about: 'عن النصوص', version: 'الإصدار',
    credits: 'الإنجليزي: World English Bible. العربي: ترجمة فان دايك. العهد الجديد القبطي: بحيري، طبعة هورنر، إعداد J. Warren Wells. التلاتة من eBible.org ومكتوب هناك إنهم ملكية عامة.',
    credits2: 'المزامير القبطي: نص بحيري من <a href="https://copticscriptorium.org">Coptic Scriptorium</a> برخصة <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. ظبطنا أرقام الآيات، وقصّرنا بعض المقاطع على قد الآية، ورجّعنا حرف ⲯ في كلمتين.',
    credits3: 'الشرح والأمثلة مكتوبين مخصوص للأبلكيشن ده، ومش تعليم رسمي من الكنيسة. لو عندك سؤال بجد، اسأل أبونا.'
  }
};

/* State */
const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
let verseLang = store.get('verse', 'en');      // en | ar | cop | all
let uiLang = store.get('ui', 'en');            // en | ar: explanations and buttons
let saved = store.get('saved', []).filter(id => byId[id]);
let rows = store.get('rows', []);              // { id, day }
let tab = 'feed', current = null, fresh = 0, filter = 'all';

function num(n, l) { return l === 'ar' ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n); }
const ref = (v, l = uiLang) => `${BOOKS[v.book][l === 'ar' ? 1 : 0]} ${num(v.c, l)}${l === 'ar' ? '\u200f:\u200f' : ':'}${num(v.n, l)}`; // marks keep the chapter on the right in Arabic

/* A fresh order each day, the same all day */
function daily() {
  let seed = [...today()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  const a = [...VERSES];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const order = daily();

const icon = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  heart: icon('<path d="M12 20.300C5.500 16 3 12.500 3 8.900A4.800 4.800 0 0 1 12 6.600a4.800 4.800 0 0 1 9 2.300c0 3.600-2.500 7.100-9 11.400z"/>'),
  share: icon('<path d="M12 15V3.500M7.800 7.500 12 3.500l4.200 4M5.500 12v6.500a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V12"/>'),
  feed: icon('<path d="M12 6.500C10 4.800 7 4.300 3.500 4.500v13.500c3.500-.2 6.500.3 8.500 2 2-1.700 5-2.200 8.500-2V4.500C17 4.300 14 4.800 12 6.500zM12 6.500V20"/>'),
  window: icon('<path d="M5 21V10.500a7 7 0 0 1 14 0V21zM12 3.500V21M5 13h14"/>'),
  setup: icon('<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.600"/><circle cx="8" cy="16" r="2.600"/>')
};

/* ---------- Reading ---------- */
function verseHTML(v, l, many) {
  const text = v.text[l], len = text.length;
  const fs = many ? (len > 130 ? 17 : 20) : len > 190 ? 21 : len > 130 ? 25 : len > 70 ? 30 : 38;
  return `<p class="verse ${l}" lang="${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}" style="--fs:${fs}px">${text}</p>`;
}
function cardHTML(v) {
  const t = T[uiLang], many = verseLang === 'all', on = saved.includes(v.id);
  return `<canvas class="pic" aria-hidden="true"></canvas><div class="body">
    ${(many ? ['cop', 'ar', 'en'] : [verseLang]).map(l => verseHTML(v, l, many)).join('')}
    <div class="meta"><div><p class="ref">${ref(v)}</p>${v.lxx ? `<p class="agp">${t.agpeya(num(v.lxx, uiLang))}</p>` : ''}</div>
      <button class="round" data-act="share" aria-label="${t.share}">${I.share}</button>
      <button class="round" data-act="save" aria-label="${t.save}" aria-pressed="${on}">${I.heart}</button></div>
    <div class="panel" data-pane="why"><div class="seg" role="tablist">
      <button role="tab" data-pane="why" aria-selected="true">${t.why}</button><button role="tab" data-pane="do" aria-selected="false">${t.act}</button></div>
      <div class="stack"><p data-p="why">${v.why[uiLang]}</p><p data-p="do">${v.do[uiLang]}</p></div></div>
  </div>`;
}

/* Reading a verse for three seconds lights one pane, once a day per verse */
let timer;
const seen = new IntersectionObserver(es => {
  for (const e of es) if (e.isIntersecting) { current = e.target.dataset.id; armPane(); settle(); }
}, { root: $('#feed'), rootMargin: '-50% 0px -50% 0px' });
function armPane() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (tab !== 'feed' || document.hidden || !current) return;
    if (rows.some(r => r.id === current && r.day === today())) return;
    rows.push({ id: current, day: today() }); fresh++; store.set('rows', rows);
  }, 3000);
}
/* ---------- The feed ----------
   Swiping must stay smooth, so nothing is drawn or changed while the feed moves.
   Once it rests, the nearby cards are filled in and their windows painted, one at a time. */
let cards = [], idle, touching = false;
const AHEAD = [0, 1, 2, -1, 3, 4, -2];
function fill(i) {
  const el = cards[i];
  if (el && !el.firstChild) el.innerHTML = cardHTML(order[i]);
  return el;
}
function paintCard(i) {
  const pic = fill(i)?.querySelector('.pic'); if (!pic || pic.dataset.done) return false;
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d), g = pressGlass();
  g.size(w, h);
  if (!g.draw({ a: order[i], c: [w / 2, h * .25, Math.min(w * .6, h * .34)] })) return false;
  pic.width = w; pic.height = h; pic.getContext('2d').drawImage(g.canvas, 0, 0);
  pic.dataset.done = 1; return true;
}
/* Opened from the Home Screen, an iPhone gives the app less height than the screen and leaves a strip at the bottom
   that only the page's background colour can reach (WebKit bug 313800). So the floor fades into that same colour. */
function paintFloor() {
  const { ground } = GLASS[current ? byId[current].theme : 'courage'];
  document.documentElement.style.backgroundColor = $('#floor').style.color = ground;
  $('meta[name=theme-color]').content = ground;
}
function checkStrip() {
  const strip = navigator.standalone && innerHeight > innerWidth && screen.height - innerHeight > 40;
  document.documentElement.classList.toggle('strip', !!strip);
}
function settle(wait = 160) { clearTimeout(idle); idle = setTimeout(prepare, wait); }
function prepare() {
  if (tab !== 'feed' || touching || document.hidden) return;
  paintFloor();
  const i = order.indexOf(byId[current]);
  for (const k of AHEAD) if (cards[i + k] && paintCard(i + k)) return settle(40);
  /* free pictures that are far away */
  cards.forEach((c, n) => { if (Math.abs(n - i) > 6) { const p = c.querySelector('.pic[data-done]'); if (p) { p.width = p.height = 0; delete p.dataset.done; } } });
}
$('#feed').addEventListener('scroll', () => settle(), { passive: true });
$('#feed').addEventListener('touchstart', () => { touching = true; }, { passive: true });
for (const ev of ['touchend', 'touchcancel']) $('#feed').addEventListener(ev, () => { touching = false; settle(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { armPane(); settle(); } });
let lastSize = '';
addEventListener('resize', () => {
  const size = innerWidth + 'x' + innerHeight; if (size === lastSize) return; lastSize = size;
  checkStrip();
  document.querySelectorAll('.pic').forEach(p => delete p.dataset.done);
  if (tab === 'feed' && current) goTo(current);
});

function goTo(id) {
  const i = order.indexOf(byId[id]); if (i < 0) return;
  current = id;
  for (const k of [-1, 0, 1]) fill(i + k);
  paintCard(i);
  $('#feed').scrollTop = cards[i].offsetTop;
  settle();
}
function renderFeed() {
  seen.disconnect();
  $('#feed').innerHTML = order.map(v => `<article class="card" data-id="${v.id}" data-theme="${v.theme}" dir="${uiLang === 'ar' ? 'rtl' : 'ltr'}"></article>`).join('');
  cards = [...$('#feed').children];
  if (tab === 'feed') goTo(current ?? order[0].id);
  cards.forEach(c => seen.observe(c));
}
function renderChrome() {
  const t = T[uiLang];
  document.documentElement.lang = uiLang; document.body.dataset.tab = tab;
  $('#langs').setAttribute('aria-label', t.lang);
  $('#langs').innerHTML = [['en', 'English'], ['ar', 'عربي'], ['cop', 'ⲣⲉⲙⲛⲭⲏⲙⲓ'], ['all', t.all]]
    .map(([k, n]) => `<button data-lang="${k}" class="${k}" ${k === 'cop' ? 'aria-label="Coptic"' : ''} aria-pressed="${verseLang === k}">${n}</button>`).join('');
  $('#tabs').dir = uiLang === 'ar' ? 'rtl' : 'ltr';
  $('#tabs').innerHTML = [['feed', t.read, I.feed], ['window', t.window, I.window], ['saved', t.saved, I.heart], ['setup', t.setup, I.setup]]
    .map(([k, n, i]) => `<button data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}>${i}<span>${n}</span></button>`).join('');
}

/* ---------- My window: 12 petals, then 12 rounds, then 12 rim panes ---------- */
const CROSS = '<path d="M-2.600-13h5.200v10.400h10.400v5.200h-10.400v10.400h-5.200v-10.400h-10.400v-5.200h10.400z"/>' +
  [0, 90, 180, 270].map(a => `<g transform="rotate(${a})"><circle cy="-15" r="2.700"/><circle cx="-3.300" cy="-12" r="2.700"/><circle cx="3.300" cy="-12" r="2.700"/></g>`).join('');
const PETAL = 'M0-24C14-37 13-54 0-68C-13-54-14-37 0-24z', ROUND = 'M0-78a11.500 11.500 0 1 1 0 23a11.500 11.500 0 1 1 0-23z';
const RIM = 'M-23.600-88.100A91.200 91.200 0 0 1 23.600-88.100L20.700-77.300A80 80 0 0 0-20.700-77.300z';
const PANES = [...Array(36)].map((_, i) => {
  const ring = Math.floor(i / 12);
  return { d: [PETAL, ROUND, RIM][ring], a: i % 12 * 30 + (ring === 1 ? 15 : 0), heart: ['M0-33C6-41 6-51 0-59C-6-51-6-41 0-33z', 'M0-72a5.500 5.500 0 1 1 0 11a5.500 5.500 0 1 1 0-11z', ''][ring] };
});
function roseSVG(list, { small = false, freshCount = 0 } = {}) {
  const n = Math.min(list.length, 36), glassOf = i => GLASS[byId[list[i].id].theme].panes;
  const set = small ? PANES.slice(0, Math.max(12, Math.ceil(n / 12) * 12)) : PANES;
  const pane = (p, i) => {
    if (i >= n) return `<path class="off" d="${p.d}" transform="rotate(${p.a})"/>`;
    const isNew = !small && i >= n - freshCount, [main, gold] = glassOf(i);
    return `<g class="${isNew ? 'fresh' : ''}" style="animation-delay:${isNew ? Math.min(i - (n - freshCount), 12) * 110 + 250 : 0}ms"><g transform="rotate(${p.a})">
      <path class="lit" d="${p.d}" fill="${main}"/>${p.heart && !small ? `<path class="lit" d="${p.heart}" fill="${gold}"/>` : ''}</g></g>`;
  };
  const shine = small || !n ? '' : `<radialGradient id="sun" gradientUnits="userSpaceOnUse" cx="-26" cy="-34" r="98"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></radialGradient>`;
  return `<svg class="${small ? 'mini' : 'rose'}" viewBox="-95 -95 190 190" aria-hidden="true"><circle class="off" r="21.500"/>
    <g fill="${n ? '#ffd873' : 'rgb(255 255 255 / .34)'}">${CROSS}</g>${set.map(pane).join('')}${shine ? `<defs><clipPath id="lit">${set.slice(0, n).map(p => `<path d="${p.d}" transform="rotate(${p.a})"/>`).join('')}</clipPath>${shine}</defs><circle r="95" fill="url(#sun)" clip-path="url(#lit)" pointer-events="none"/>` : ''}</svg>`;
}

/* ---------- Pictures of a verse's window ---------- */
let press;
const pressGlass = () => press ??= new Glass(document.createElement('canvas'));
function thumb(canvas, v) {
  const g = pressGlass(), w = 360, h = 320; g.size(w, h);
  canvas.width = w; canvas.height = h;
  if (g.draw({ a: v, c: [w / 2, h * .43, w * .42] })) canvas.getContext('2d').drawImage(g.canvas, 0, 0);
}
/* One at a time, so a long list opens instantly */
function paintThumbs(list) {
  const c = list.shift(); if (!c?.isConnected) return;
  thumb(c, byId[c.dataset.thumb]); setTimeout(paintThumbs, 16, list);
}
function wrap(c, text, max) {
  const out = []; let line = '';
  for (const w of text.split(' ')) { const next = line ? line + ' ' + w : w; if (line && c.measureText(next).width > max) { out.push(line); line = w; } else line = next; }
  return [...out, line];
}
async function picture(v) {
  const W = 1080, H = 1920, cv = document.createElement('canvas'), c = cv.getContext('2d'), g = pressGlass();
  cv.width = W; cv.height = H; g.size(W, H);
  c.fillStyle = GLASS[v.theme].ground; c.fillRect(0, 0, W, H);
  if (g.draw({ a: v, c: [W / 2, 560, 500] })) c.drawImage(g.canvas, 0, 0);
  const langs = verseLang === 'all' ? ['cop', 'ar', 'en'] : [verseLang], one = langs.length === 1;
  const font = { en: '350 Xpx Alexandria', ar: 'Xpx Amiri', cop: 'Xpx "Noto Sans Coptic"' }, lead = { en: 1.3, ar: 1.7, cop: 1.5 };
  let size = one ? 76 : 50, blocks, tall;
  do {
    size -= 2;
    blocks = langs.map(l => { c.font = font[l].replace('X', Math.round(size * (l === 'ar' ? 1.15 : 1))); return { l, font: c.font, lines: wrap(c, v.text[l], W - 180), step: size * lead[l] }; });
    tall = blocks.reduce((a, b) => a + b.lines.length * b.step + 26, 0);
  } while (tall > 640 && size > 24);
  c.textAlign = 'center'; c.fillStyle = '#fff';
  let y = 1130;
  for (const b of blocks) { c.font = b.font; c.direction = b.l === 'ar' ? 'rtl' : 'ltr'; for (const line of b.lines) { y += b.step; c.fillText(line, W / 2, y); } y += 26; }
  c.direction = uiLang === 'ar' ? 'rtl' : 'ltr';
  c.font = '600 38px Alexandria'; c.fillStyle = GLASS[v.theme].panes[1]; c.fillText(ref(v), W / 2, y + 48);
  c.direction = 'ltr'; c.font = '500 28px Alexandria'; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText('Spirit Me', W / 2, H - 70);
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
async function share(v) {
  toast(T[uiLang].wait);
  const text = (verseLang === 'all' ? ['cop', 'ar', 'en'] : [verseLang]).map(l => v.text[l]).join('\n\n') + `\n\n${ref(v)}`;
  const blob = await picture(v), file = blob && new File([blob], `spirit-me-${v.id}.png`, { type: 'image/png' });
  try {
    if (file && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] });
    if (navigator.share) return await navigator.share({ text });
  } catch (err) { if (err.name === 'AbortError') return; }
  copy(text, T[uiLang].copied);
}

/* ---------- Pages ---------- */
function renderPage() {
  const t = T[uiLang], el = $('#' + tab);
  el.dir = uiLang === 'ar' ? 'rtl' : 'ltr'; el.dataset.theme = current ? byId[current].theme : 'courage';
  if (tab === 'window') {
    const good = rows.filter(r => byId[r.id]), of = d => good.filter(r => r.day === d), mine = of(today());
    const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
    const name = new Intl.DateTimeFormat(uiLang === 'ar' ? 'ar-EG' : 'en', { weekday: 'short' });
    el.innerHTML = `<h1>${t.winTitle(mine.length)}</h1><p>${mine.length >= 36 ? t.winFull : t.winText}</p>${roseSVG(mine, { freshCount: fresh })}
      ${mine.length ? '' : `<div style="text-align:center"><button class="go" data-tab="feed">${t.winGo}</button></div>`}
      <div class="week">${days.map((d, i) => `<div class="${i === 6 ? 'now' : ''}">${roseSVG(of(today(d)), { small: true })}${i === 6 ? t.todayWord : name.format(d)}</div>`).join('')}</div>
      ${good.length ? `<p class="small">${t.total(good.length)}</p>` : ''}`;
    fresh = 0;
  }
  if (tab === 'saved') {
    const l = verseLang === 'all' ? uiLang : verseLang, all = [...saved].reverse().map(id => byId[id]);
    const kinds = [...new Set(all.map(v => v.theme))]; if (!kinds.includes(filter)) filter = 'all';
    el.innerHTML = all.length ? `<h1>${t.savedTitle}</h1>
      ${kinds.length > 1 ? `<div class="chips">${['all', ...kinds].map(k => `<button data-filter="${k}" aria-pressed="${k === filter}">${k === 'all' ? t.theAll : t.themes[k]}</button>`).join('')}</div>` : ''}
      <div class="grid">${all.filter(v => filter === 'all' || v.theme === filter).map(v => `<div class="tile" data-theme="${v.theme}">
        <button class="open" data-open="${v.id}"><canvas data-thumb="${v.id}"></canvas><span class="txt"><span class="q ${l}" lang="${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}">${v.text[l]}</span><b>${ref(v)}</b></span></button>
        <button class="round" data-act="unsave" data-id="${v.id}" aria-label="${t.remove}" aria-pressed="true">${I.heart}</button></div>`).join('')}</div>`
      : `<div class="empty">${I.heart}<h1>${t.savedTitle}</h1><p>${t.savedEmpty}</p><button class="go" data-tab="feed">${t.winGo}</button></div>`;
    paintThumbs([...el.querySelectorAll('[data-thumb]')]);
  }
  if (tab === 'setup') {
    const local = /^(localhost|127\.|\[::1\]|$)/.test(location.hostname);
    el.innerHTML = `<h1>${t.setupTitle}</h1><p>${t.setupIntro}</p>${local ? `<p class="warn">${t.local}</p>` : ''}
      <ol class="steps">${t.steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol>
      <button class="go" style="margin-top:4px" data-act="copylink">${t.copy}</button><p class="small">${t.setupNote}</p>
      <details><summary>${t.about}</summary><p class="small">${t.credits}</p><p class="small">${t.credits2}</p><p class="small">${t.credits3}</p></details><p class="small">${t.version} ${num(VERSION, uiLang)}</p>`;
  }
}
function show(next) {
  tab = next; paintFloor();
  for (const id of ['feed', 'window', 'saved', 'setup']) $('#' + id).hidden = id !== tab;
  renderChrome();
  if (tab === 'feed') { goTo(current ?? order[0].id); armPane(); } else { renderPage(); $('#' + tab).scrollTop = 0; }
}

/* ---------- Actions ---------- */
let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 1800);
}
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); } catch { prompt('', text); }
}
function setSaved(id, on) {
  saved = saved.filter(x => x !== id); if (on) saved.push(id); store.set('saved', saved);
  const b = document.querySelector(`.card[data-id="${id}"] [data-act=save]`); if (!b) return;
  b.setAttribute('aria-pressed', on); b.classList.remove('pop'); if (on) { void b.offsetWidth; b.classList.add('pop'); navigator.vibrate?.(12); }
}
let lastTap = { t: 0 };
function doubleTap(e) {
  const card = e.target.closest('.card'); if (!card) return;
  const now = e.timeStamp, near = Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40;
  if (now - lastTap.t < 320 && near) {
    setSaved(card.dataset.id, true);
    const h = document.createElement('div'); h.className = 'burst'; h.innerHTML = I.heart; h.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`;
    document.body.append(h); setTimeout(() => h.remove(), 900); lastTap = { t: 0 };
  } else lastTap = { t: now, x: e.clientX, y: e.clientY };
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return doubleTap(e);
  const { lang, tab: next, act, open, pane, filter: kind } = b.dataset;
  if (lang) {
    verseLang = lang; store.set('verse', lang);
    if (lang === 'en' || lang === 'ar') { uiLang = lang; store.set('ui', lang); }
    renderFeed(); renderChrome(); if (tab !== 'feed') renderPage();
  } else if (next) show(next);
  else if (open) { current = open; show('feed'); }
  else if (kind) { filter = kind; renderPage(); }
  else if (pane) {
    const p = b.closest('.panel'); p.dataset.pane = pane;
    p.querySelectorAll('[role=tab]').forEach(x => x.setAttribute('aria-selected', x === b));
  } else if (act === 'save') setSaved(b.closest('.card').dataset.id, b.getAttribute('aria-pressed') !== 'true');
  else if (act === 'unsave') { setSaved(b.dataset.id, false); renderPage(); }
  else if (act === 'share') share(byId[b.closest('.card').dataset.id]);
  else if (act === 'copylink') copy(location.origin + location.pathname, T[uiLang].linkCopied);
});

/* Browsers can hold an old copy for minutes. When the app opens or comes back, look for a newer one and load it once. */
async function update() {
  if (document.hidden) return;
  try {
    const { version } = await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json();
    if (version <= VERSION || sessionStorage.getItem('sm.tried') === String(version)) return;
    sessionStorage.setItem('sm.tried', version);
    await fetch(location.href, { cache: 'reload' });
    location.reload();
  } catch { /* offline: keep using this copy */ }
}
document.addEventListener('visibilitychange', update);

checkStrip(); renderFeed(); show('feed'); update();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { /* works online without it */ });
