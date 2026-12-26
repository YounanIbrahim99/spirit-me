'use strict';
const VERSION = 13; // keep in step with version.json, index.html and sw.js
const $ = s => document.querySelector(s);
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('sm.' + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('sm.' + k, JSON.stringify(v)); } catch { /* private mode: keep going without saving */ } }
};
const byId = Object.fromEntries(VERSES.map(v => [v.id, v]));

const ONE = { PSA: ['Psalm', 'مزمور'] }; // a single psalm, not the whole book
const bookName = (b, l = uiLang) => (ONE[b] ?? BOOKS[b])[l === 'ar' ? 1 : 0];

const T = {
  en: {
    menu: 'Menu', close: 'Close menu', read: 'Read', bible: 'Bible', stories: 'Stories', window: 'Window', saved: 'Saved',
    bibleTitle: 'The Bible', cont: r => `Continue ${r}`, parts: ['Old Testament', 'New Testament'], books: 'All books', keep: 'Keep reading this chapter',
    sections: { law: 'The Law', history: 'History', wisdom: 'Songs and wisdom', prophets: 'The prophets', second: 'Deuterocanonical books', gospels: 'Gospels and Acts', letters: 'Letters and Revelation' },
    readOf: (n, of) => n ? `${n} of ${of} read` : `${of} ${of === 1 ? 'chapter' : 'chapters'}`, chapter: 'In this chapter', noCop: 'This part isn’t available in Coptic yet.',
    storiesTitle: 'Stories', storiesIntro: 'Short retellings you can swipe through. Each one links to the real passage.', from: r => `Retold from ${r}`,
    groups: { jesus: 'Jesus', parables: 'Stories Jesus told', church: 'The first Christians', old: 'Long before Jesus' },
    offline: 'No internet, and this part isn’t saved on your phone yet.', opening: 'Opening', getAll: 'Save the whole Bible for offline', getting: n => `Saving ${n} of ${FILES.length}`, gotAll: 'The whole Bible is saved on this phone', getFail: 'It stopped. Check your internet and tap again.',
    windows: n => `You finished ${n} ${n === 1 ? 'window' : 'windows'} today.`, setup: 'Set up', all: 'All 3', lang: 'Verse language',
    findIn: 'Search a verse, words or a topic', findTry: 'Try', ideas: ['John 3:16', 'fear', 'forgiveness', 'be still', 'I am sad'], clear: 'Clear search', finding: 'Getting the Bible ready to search', found: { verses: 'Verses', notes: 'Meanings', stories: 'Stories' }, more: 'Show more', openCh: 'Open the chapter',
    noFind: 'Nothing found. Try fewer words, another spelling, or a reference like John 3:16.', near: 'No verse has all of these words. These are the closest.', noNet: 'Search needs the internet the first time. After that it works offline.',
    why: 'What it means', act: 'Try it today', save: 'Save', isSaved: 'Saved', share: 'Share', copied: 'Verse copied', agpeya: n => `Agpeya and Coptic number: ${n}`,
    winTitle: n => n === 0 ? 'Light your window' : n === 1 ? '1 pane lit today' : `${n} panes lit today`,
    winText: 'Everything you read lights a pane, in the colour of its theme. A new window starts every day.',
    winFull: 'The whole window is shining. Well done.', winGo: 'Read a verse',
    total: n => `${n} ${n === 1 ? 'card' : 'cards'} read since you started`, todayWord: 'Today', theAll: 'All', remove: 'Remove from saved', wait: 'Making your picture',
    themes: { love: 'Love', peace: 'Peace', courage: 'Courage', hope: 'Hope', faith: 'Faith', kindness: 'Kindness' },
    savedTitle: 'Saved', savedEmpty: 'Tap the heart, or double tap anywhere on a verse, and it will wait for you here.',
    setupTitle: 'Swap the scroll', setupIntro: 'Make your iPhone open this app when you open Instagram or TikTok.',
    steps: ['Copy the link below.', 'Open the Shortcuts app and tap Automation, then the + button.', 'Choose App, pick Instagram and TikTok, and select Is Opened.',
      'Choose Run Immediately, then tap Next.', 'Create a new blank automation, add the Open URLs action, and paste the link.', 'Tap Done. Open Instagram to test it.'],
    copy: 'Copy link', linkCopied: 'Link copied', local: 'This copy is only running on a computer. These steps work once the app is online.',
    setupNote: 'It runs each time you open those apps. To get back in, turn the automation off in Shortcuts. Button names can differ a little between iOS versions.',
    about: 'About the texts', version: 'Version',
    credits: 'English: World English Bible. Arabic: Van Dyck. Coptic New Testament: Bohairic, Horner edition, prepared by J. Warren Wells. All three come from eBible.org and are listed there as public domain.',
    credits2: 'Coptic isn’t available for the rest of the Old Testament yet. Coptic Psalms: Bohairic text from <a href="https://copticscriptorium.org">Coptic Scriptorium</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. We matched verse numbers, shortened some passages to the verse shown, and restored the letter ⲯ in two words.',
    credits3: 'Explanations, chapter titles and stories were written for this app. They are not official Church teaching. For real questions, ask your priest.',
    credits5: 'Daily readings: the order of the Coptic lectionary comes from the <a href="https://github.com/pierresaid/katameros-api">Katameros</a> project, MIT licence. The Synaxarium stories were retold for this app in simple words. They are not the official text, so each day links to the full one.',
    credits4: 'Deuterocanonical books. Arabic: an old public translation from <a href="https://ar.wikisource.org">Arabic Wikisource</a>. Its translator isn’t named there. We filled Baruch 5:6–9 from the copy of St. Bishoy Coptic Orthodox Church, matched verse numbers and restored some hamzas. English: Douay-Rheims (older English) for Tobit, Judith, Sirach and the rest of Esther and Daniel, World English Bible for the others.'
  },
  ar: {
    menu: 'القايمة', close: 'اقفل القايمة', read: 'اقرا', bible: 'الكتاب', stories: 'حكايات', window: 'شباكي', saved: 'المحفوظ',
    bibleTitle: 'الكتاب المقدس', cont: r => `كمّل ${r}`, parts: ['العهد القديم', 'العهد الجديد'], books: 'كل الأسفار', keep: 'كمّل قراية الأصحاح',
    sections: { law: 'الشريعة', history: 'التاريخ', wisdom: 'الأناشيد والحكمة', prophets: 'الأنبياء', second: 'الأسفار القانونية الثانية', gospels: 'الأناجيل وأعمال الرسل', letters: 'الرسايل والرؤيا' },
    readOf: (n, of) => n ? `قريت ${num(n, 'ar')} من ${num(of, 'ar')}` : `عدد الأصحاحات: ${num(of, 'ar')}`, chapter: 'في الأصحاح ده', noCop: 'الجزء ده لسه مش متاح بالقبطي.',
    storiesTitle: 'حكايات', storiesIntro: 'حكايات قصيرة بالمصري تقلّب فيها، وكل حكاية معاها لينك للنص الأصلي.', from: r => `محكية من ${r}`,
    groups: { jesus: 'يسوع', parables: 'حكايات حكاها يسوع', church: 'المسيحيين الأوائل', old: 'قبل يسوع بزمان' },
    offline: 'مفيش نت، والجزء ده لسه مش محفوظ على موبايلك.', opening: 'بنفتح', getAll: 'احفظ الكتاب كله من غير نت', getting: n => `بنحفظ ${num(n, 'ar')} من ${num(FILES.length, 'ar')}`, gotAll: 'الكتاب المقدس كله محفوظ على الموبايل', getFail: 'وقف في النص. اتأكد من النت ودوس تاني.',
    windows: n => `خلّصت شبابيك النهارده: ${num(n, 'ar')}`, setup: 'الإعداد', all: 'التلاتة', lang: 'لغة الآية',
    findIn: 'دوّر على آية أو كلمة أو موضوع', findTry: 'جرّب', ideas: ['يوحنا ٣: ١٦', 'الخوف', 'الغفران', 'الرب راعي', 'زعلان'], clear: 'امسح البحث', finding: 'بنجهّز الكتاب للبحث', found: { verses: 'آيات', notes: 'معاني', stories: 'حكايات' }, more: 'وريني كمان', openCh: 'افتح الأصحاح',
    noFind: 'ملقيناش حاجة. جرّب كلمات أقل، أو كتابة تانية، أو شاهد زي يوحنا ٣: ١٦.', near: 'مفيش آية فيها كل الكلمات دي. دي أقرب آيات.', noNet: 'البحث محتاج نت أول مرة بس. بعد كده بيشتغل من غير نت.',
    why: 'يعني إيه؟', act: 'جرّبها النهارده', save: 'احفظ', isSaved: 'محفوظة', share: 'شارك', copied: 'الآية اتنسخت', agpeya: n => `رقمه في الأجبية والقبطي: ${n}`,
    winTitle: n => n === 0 ? 'نوّر شباكك' : `نوّرت النهارده: ${num(n, 'ar')}`,
    winText: 'كل حاجة بتقراها بتنوّر حتة إزاز بلون موضوعها. وكل يوم بيبدأ شباك جديد.',
    winFull: 'الشباك كله منوّر. برافو عليك!', winGo: 'اقرا آية',
    total: n => `كل اللي قريته من الأول: ${num(n, 'ar')}`, todayWord: 'النهارده', theAll: 'الكل', remove: 'شيل من المحفوظ', wait: 'بنجهّز الصورة',
    themes: { love: 'محبة', peace: 'سلام', courage: 'شجاعة', hope: 'رجاء', faith: 'إيمان', kindness: 'لطف' },
    savedTitle: 'المحفوظ', savedEmpty: 'دوس على القلب، أو دوس مرتين على أي آية، وهتلاقيها مستنياك هنا.',
    setupTitle: 'بدّل السكرول', setupIntro: 'خلّي الآيفون يفتح الأبلكيشن ده لما تفتح إنستجرام أو تيك توك.',
    steps: ['انسخ اللينك اللي تحت.', 'افتح أبلكيشن Shortcuts ودوس Automation وبعدين علامة +.', 'اختار App، وحدد Instagram و TikTok، واختار Is Opened.',
      'اختار Run Immediately ودوس Next.', 'اعمل New Blank Automation، ضيف Open URLs، والزق اللينك.', 'دوس Done. وافتح إنستجرام عشان تجرّب.'],
    copy: 'انسخ اللينك', linkCopied: 'اللينك اتنسخ', local: 'النسخة دي شغالة على الكمبيوتر بس. الخطوات هتشتغل لما الأبلكيشن يبقى أونلاين.',
    setupNote: 'هيشتغل كل مرة تفتح الأبلكيشنز دي. عشان ترجع تدخل، اقفل الـ automation من Shortcuts. أسماء الزراير ممكن تختلف شوية حسب إصدار iOS.',
    about: 'عن النصوص', version: 'الإصدار',
    credits: 'الإنجليزي: World English Bible. العربي: ترجمة فان دايك. العهد الجديد القبطي: بحيري، طبعة هورنر، إعداد J. Warren Wells. التلاتة من eBible.org ومكتوب هناك إنهم ملكية عامة.',
    credits2: 'باقي العهد القديم لسه مش متاح بالقبطي. المزامير القبطي: نص بحيري من <a href="https://copticscriptorium.org">Coptic Scriptorium</a> برخصة <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. ظبطنا أرقام الآيات، وقصّرنا بعض المقاطع على قد الآية، ورجّعنا حرف ⲯ في كلمتين.',
    credits3: 'الشرح والعناوين والحكايات مكتوبين مخصوص للأبلكيشن ده، ومش تعليم رسمي من الكنيسة. لو عندك سؤال بجد، اسأل أبونا.',
    credits5: 'قراءات كل يوم: ترتيب القطمارس من مشروع <a href="https://github.com/pierresaid/katameros-api">Katameros</a> برخصة MIT. وحكايات السنكسار محكية بكلام بسيط للأبلكيشن ده، ومش النص الرسمي، وعشان كده كل يوم معاه لينك للنص الكامل.',
    credits4: 'الأسفار القانونية الثانية: العربي ترجمة قديمة من <a href="https://ar.wikisource.org">ويكي مصدر</a>، واسم المترجم مش مكتوب هناك. كمّلنا باروخ ٥: ٦-٩ من نسخة كنيسة الأنبا بيشوي القبطية، وظبطنا أرقام الآيات ورجّعنا بعض الهمزات. الإنجليزي: Douay-Rheims لطوبيا ويهوديت وابن سيراخ وتتمة أستير ودانيال، والباقي World English Bible.'
  }
};

/* State */
const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
let verseLang = store.get('verse', 'en');      // en | ar | cop | all
let uiLang = store.get('ui', 'en');            // en | ar: explanations and buttons
let saved = store.get('saved', []);
let rows = store.get('rows', []);              // { id, day, th: theme }
let place = store.get('place', null);          // where they are in the Bible: { b, c, n }
let done = store.get('done', {});              // chapters read to the end: { GEN: [1, 2] }
let tab = 'feed', mode = 'you', current = null, fresh = 0, filter = 'all', part = null, shelf = null;
let query = '', kindOf = null, showing = 20, findTop = 0; // the search on the Bible page

function num(n, l) { return l === 'ar' ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n); }
const colon = l => l === 'ar' ? '\u200f:\u200f' : ':'; // marks keep the chapter on the right in Arabic
const chNo = (b, c) => BOOKS[b][4]?.[c - 1] ?? c; // the printed chapter: Rest of Daniel has 3, 13 and 14
const refOf = (b, c, n, to = n, l = uiLang) => `${bookName(b, l)} ${num(chNo(b, c), l)}${colon(l)}${num(n, l)}${to > n ? (l === 'ar' ? '\u200f-\u200f' : '–') + num(to, l) : ''}`;
const ref = (v, l = uiLang) => refOf(v.book, v.c, v.n, v.to, l);

/* A new order at every launch, different on every phone. No verse opens the app twice until all of them have. */
function shuffled() {
  const a = [...VERSES];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  const again = sessionStorage.getItem('sm.first'); sessionStorage.removeItem('sm.first'); // the app just updated itself: keep their verse
  if (byId[again]) return [byId[again], ...a.filter(v => v.id !== again)];
  let opened = store.get('opened', []);
  if (a.every(v => opened.includes(v.id))) opened = opened.slice(-20);
  const first = a.find(v => !opened.includes(v.id));
  store.set('opened', [...opened, first.id]);
  return [first, ...a.filter(v => v !== first)];
}

/* ---------- The Bible, one file per book ---------- */
const files = {}, known = {}, THEMES = Object.keys(GLASS), SHELF = Object.keys(BOOKS), NEW = SHELF.indexOf('MAT'), FILES = [...SHELF, 'find-en', 'find-ar'];
const byRef = Object.fromEntries(VERSES.map(v => [`${v.book}.${v.c}.${v.n}`, v]));
const item = id => byId[id] ?? known[id];
const file = b => files[b] ??= fetch(`data/bible/${b}.json?v=${VERSION}`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).catch(e => { delete files[b]; throw e; });
const agpeya = (c, n) => c <= 8 || c > 147 ? c : c <= 10 ? 9 : c <= 113 ? c - 1 : c <= 115 ? 113 : c === 116 ? (n <= 9 ? 114 : 115) : c === 147 ? (n <= 11 ? 146 : 147) : c - 1;
/* A passage is a few verses that fit one screen. Its id says exactly which: GEN.1.1-3 */
function passage(b, data, c, from, to) {
  const id = `${b}.${c}.${from}-${to}`; if (known[id]) return known[id];
  const note = data.k[c - 1].filter(k => k[0] <= from).at(-1), own = [...Array(to - from + 1)].map((_, i) => byRef[`${b}.${c}.${from + i}`]).find(v => v?.why);
  const segs = Object.fromEntries(Object.entries(data.t).map(([l, t]) => [l, t[c - 1].slice(from - 1, to).map((x, i) => [from + i, x]).filter(x => x[1])]).filter(x => x[1].length));
  return known[id] = { id, kind: 'passage', book: b, c, n: from, to, segs, theme: own?.theme ?? note?.[1] ?? THEMES[hash(b + c) % 6], ...(b === 'PSA' && c < 151 ? { lxx: agpeya(c, from) } : {}),
    text: Object.fromEntries(Object.entries(segs).map(([l, x]) => [l, x.map(y => y[1]).join(' ')])), last: to >= data.t.en[c - 1].length,
    title: note && { en: note[2], ar: note[3] }, own: !!own, why: own?.why ?? (note && { en: note[4], ar: note[5] }), do: own?.do ?? (note && { en: note[6], ar: note[7] }) };
}
async function chapter(b, c) {
  const data = await file(b), g = data.g[c - 1];
  return g.map((from, i) => passage(b, data, c, from, (g[i + 1] ?? data.t.en[c - 1].length + 1) - 1));
}
/* Makes sure saved passages can be shown */
async function need(ids) {
  await Promise.all(ids.filter(id => !item(id) && BOOKS[id.split('.')[0]]).map(async id => {
    const [b, c, n] = id.split('.'), [from, to] = n.split('-').map(Number);
    try { passage(b, await file(b), +c, from, to); } catch { /* offline: it shows again once online */ }
  }));
}
const step = (b, c, by) => {
  if (c + by >= 1 && c + by <= BOOKS[b][2]) return { b, c: c + by };
  const nb = SHELF[(SHELF.indexOf(b) + by + SHELF.length) % SHELF.length];
  return { b: nb, c: by > 0 ? 1 : BOOKS[nb][2] };
};

/* ---------- Stories: each page is one card ---------- */
for (const st of STORIES) st.items = st.pages.map((p, i) => known[`s.${st.id}.${i + 1}`] = { id: `s.${st.id}.${i + 1}`, kind: 'story', story: st, page: i + 1, theme: st.theme, book: st.at[0], c: st.at[1], n: st.at[2], to: st.at[3], text: p,
  ...(i === st.pages.length - 1 ? { do: st.do } : {}) });
const keepId = v => v.kind === 'story' ? `s.${v.story.id}.1` : v.id;

/* The Read feed: freshly shuffled verses with a whole story every dozen, then on into the Bible */
function mixed() {
  const verses = shuffled(), turn = Math.floor(Math.random() * STORIES.length), out = [];
  verses.forEach((v, i) => { out.push(v); if (i % 12 === 5) { const st = STORIES[(turn + (i - 5) / 12) % STORIES.length]; if (!out.includes(st.items[0])) out.push(...st.items); } });
  return out;
}
const onward = () => place ? { b: place.b, c: place.c } : { b: 'GEN', c: 1 };
let list = mixed(), nextAt = onward(), prevAt = null;
const shelved = {};  // the feeds they left, so each tab returns to the same card
function openFeed(m, l, at, next, prev = null) {
  if (mode !== m) shelved[mode] = { list, current, nextAt, prevAt };
  mode = m; list = l; current = at; nextAt = next; prevAt = prev; pending = null; run++;
  renderFeed(); show('feed');
}
async function openBible(b, c, n = 1) {
  const slow = setTimeout(() => toast(T[uiLang].opening), 350);
  try {
    const l = await chapter(b, c);
    openFeed('bible', l, (l.find(v => v.to >= n) ?? l[0]).id, step(b, c, 1), b === 'GEN' && c === 1 ? null : step(b, c, -1));
  } catch { toast(T[uiLang].offline); } finally { clearTimeout(slow); }
}
function openStory(id) {
  const i = STORIES.findIndex(x => x.id === id);
  openFeed('story', [...STORIES.slice(i), ...STORIES.slice(0, i)].flatMap(x => x.items), STORIES[i].items[0].id, place ? { b: place.b, c: place.c } : { b: 'MAT', c: 1 });
}

const icon = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  heart: icon('<path d="M12 20.300C5.500 16 3 12.500 3 8.900A4.800 4.800 0 0 1 12 6.600a4.800 4.800 0 0 1 9 2.300c0 3.600-2.500 7.100-9 11.400z"/>'),
  share: icon('<path d="M12 15V3.500M7.800 7.500 12 3.500l4.200 4M5.500 12v6.500a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V12"/>'),
  feed: icon('<path d="M12 6.500C10 4.800 7 4.300 3.500 4.500v13.500c3.500-.2 6.500.3 8.500 2 2-1.700 5-2.200 8.500-2V4.500C17 4.300 14 4.800 12 6.500zM12 6.500V20"/>'),
  window: icon('<path d="M5 21V10.500a7 7 0 0 1 14 0V21zM12 3.500V21M5 13h14"/>'),
  bible: icon('<path d="M6 3.500h12.500v17H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM4 18.500a2 2 0 0 1 2-2h12.500M11.500 6.500v6.500M9 9h5"/>'),
  stories: icon('<path d="M12 3.500l1.900 5.100 5.100 1.900-5.100 1.900L12 17.500l-1.900-5.100L5 10.500l5.100-1.900zM18.500 16v4.500M16.250 18.250h4.500"/>'),
  go: icon('<path d="M9 5.500 15.500 12 9 18.500"/>'),
  find: icon('<circle cx="10.800" cy="10.800" r="6.300"/><path d="M15.500 15.500 20.500 20.500"/>'),
  x: icon('<path d="M6.500 6.500 17.500 17.500M17.500 6.500 6.500 17.500"/>'),
  back: icon('<path d="M15 5.500 8.500 12 15 18.500"/>'),
  menu: icon('<path d="M4 7h16M4 12h16M4 17h10"/>'),
  today: icon('<path d="M12 3.500v17M7.500 8.500h9"/><path d="M4 20.500h16"/>'),
  synax: icon('<circle cx="12" cy="8.500" r="3.600"/><path d="M5 20.500c.6-4.400 3.300-6.500 7-6.500s6.400 2.100 7 6.500M6.300 10.800a6.200 6.200 0 1 1 11.400 0"/>'),
  calendar: icon('<path d="M5 5.500h14a1.500 1.500 0 0 1 1.500 1.500v12a1.500 1.500 0 0 1-1.500 1.500H5A1.500 1.500 0 0 1 3.500 19V7A1.500 1.500 0 0 1 5 5.500zM3.500 10h17M8 3.500v4M16 3.500v4"/>'),
  setup: icon('<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.600"/><circle cx="8" cy="16" r="2.600"/>')
};

/* ---------- Story emblems: small stained glass pictures ---------- */
const ring = (n, f) => [...Array(n)].map((_, i) => f(360 / n * i)).join('');
const EMBLEM = {
  star: '<path class="g" d="M0-38 7-12 27-27 12-7 38 0 12 7 27 27 7 12 0 38-7 12-27 27-12 7-38 0-12-7-27-27-7-12z"/><circle class="w" r="7"/>',
  boat: '<path class="g" d="M4-34 32 6H4z"/><path class="w" d="M-4-24-26 6h22z"/><path class="b" d="M-36 11h72L24 28h-48z"/><path class="l" d="M-40 36q10-8 20 0t20 0 20 0 20 0"/>',
  fish: '<path class="b" d="M18 0 38-16v32z"/><path class="g" d="M-36 0C-20-24 12-24 26 0 12 24-20 24-36 0z"/><path class="l" d="M-10-14q9 14 0 28M4-14q8 14 0 28"/><circle class="k" cx="-22" cy="-4" r="3"/>',
  bread: '<path class="g" d="M-36 8c-2-20 14-30 36-30S38-12 36 8c-1 10-8 14-16 14h-40c-8 0-15-4-16-14z"/><path class="l" d="M-18-14l8 14M-2-18l8 14M14-15l8 14"/>',
  jar: '<path class="b" d="M-13-24C-34-14-30 14-17 34h34C30 14 34-14 13-24z"/><path class="g" d="M-15-36h30v12h-30z"/><path class="w" d="M-27 0q13 9 27 0t27 0l-3 12q-12 8-24 0t-24 0z"/>',
  dove: '<path class="w" d="M-38 2c12 2 18-4 24-12C-10-28 6-38 28-38 26-24 22-12 14-4h24C28 16 6 26-16 20z"/><path class="g" d="M-38 2l-6 7 12 1z"/><path class="l" d="M-10-6Q4-12 14-4"/><circle class="k" cx="-24" cy="4" r="2.200"/>',
  sheep: '<path class="k" d="M-16 14h6v20h-6zM10 14h6v20h-6z"/><path class="w" d="M-22 16c-14 0-16-18-4-20-2-14 14-20 22-10 8-8 22-2 20 8 14 2 14 20 0 22z"/><path class="g" d="M18-16c10-4 20 2 20 10S28 8 20 4c-6-4-8-16-2-20z"/><circle class="k" cx="29" cy="-7" r="2.200"/>',
  heart: '<path class="r" d="M0 34C-26 16-38 2-38-13c0-22 28-28 38-9 10-19 38-13 38 9C38 2 26 16 0 34z"/><path class="g" d="M0 16C-12 8-18 0-18-7c0-10 13-13 18-4 5-9 18-6 18 4C18 0 12 8 0 16z"/>',
  sun: `<g class="g">${ring(12, a => `<path d="M-5-23 0-40 5-23z" transform="rotate(${a})"/>`)}</g><circle class="w" r="19"/>`,
  tree: '<path class="b" d="M-6 36 -4 4h8l2 32z"/><circle class="n" cx="-17" cy="-6" r="16"/><circle class="n" cx="17" cy="-6" r="16"/><circle class="n" cy="-20" r="17"/><g class="g"><circle cx="-14" cy="-8" r="4"/><circle cx="12" cy="-4" r="4"/><circle cx="2" cy="-22" r="4"/></g>',
  house: '<path class="b" d="M-40 24h80l-8 14h-64z"/><path class="w" d="M-24-6h48v30h-48z"/><path class="r" d="M-34-4 0-36 34-4z"/><path class="g" d="M-7 24V8a7 7 0 0 1 14 0v16z"/>',
  door: '<path class="b" d="M-28 36V-8a28 28 0 0 1 56 0v44z"/><path class="g" d="M-16 36V-6a16 16 0 0 1 32 0v42z"/><path class="w" d="M-5 36V-4a5 5 0 0 1 10 0v40z"/>',
  lamp: '<path class="b" d="M-38 4h58c8 0 14-5 18-10 2 24-16 36-36 36S-34 22-38 4z"/><path class="g" d="M28-36c10 12 12 18 8 25-3 5-13 5-16 0-4-7 0-13 8-25z"/><path class="w" d="M-14 30h20v7h-20z"/>',
  flame: '<path class="r" d="M2-40C6-22 28-12 26 12 24 30 12 37 0 37S-25 30-26 10C-26-4-16-8-14-20-6-16-4-10-4-6 4-14 6-26 2-40z"/><path class="g" d="M2-6C6 4 14 8 13 19 12 29 6 32 0 32s-13-4-13-14C-13 10-2 8 2-6z"/>',
  crown: '<path class="g" d="M-36 20-38-18-18-2 0-32 18-2 38-18 36 20z"/><path class="r" d="M-36 20h72v12h-72z"/><g class="w"><circle cy="-32" r="5"/><circle cx="-38" cy="-18" r="4.500"/><circle cx="38" cy="-18" r="4.500"/></g>',
  sea: '<path class="b" d="M-42 32C-42-14-34-34-14-34c-12 10-4 18-8 30-3 12 4 22 8 36z"/><path class="b" d="M42 32C42-14 34-34 14-34c12 10 4 18 8 30 3 12-4 22-8 36z"/><path class="g" d="M-10 34-4-6h8l6 40z"/>',
  sling: '<path class="l" d="M-30-34C-34 6-20 22 0 24 20 22 34 6 30-34"/><path class="b" d="M-18 14h36l-6 16h-24z"/><circle class="g" cy="8" r="13"/>',
  lion: `<g class="r">${ring(12, a => `<path d="M-11-22 0-40 11-22z" transform="rotate(${a})"/>`)}</g><circle class="g" r="24"/><circle class="k" cx="-9" cy="-5" r="3"/><circle class="k" cx="9" cy="-5" r="3"/><path class="k" d="M-5 4H5L0 10z"/><path class="l" d="M0 10q-6 8-11 3M0 10q6 8 11 3"/>`,
  whale: '<path class="b" d="M-38 6c2-26 40-32 56-10 6 0 8-8 6-18 8 2 12 8 10 14 4-4 8-4 10-2C42 4 34 8 28 10 14 34-34 34-38 6z"/><path class="w" d="M-37 12c14 6 34 6 48 2C0 32-32 30-37 12z"/><circle class="k" cx="-20" cy="2" r="2.800"/><path class="l" d="M-12-24q-2-12-10-12M-12-24q2-12 10-12"/>',
  egypt: '<path class="g" d="M-40 28-12-16 16 28z"/><path class="b" d="M4 28 22 0l18 28z"/><path class="w" d="M20-40l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>',
  coins: '<circle class="b" cx="12" cy="8" r="23"/><circle class="g" cx="-12" cy="-8" r="23"/><path class="l" d="M-12-20v24M-20-12h16"/>',
  sprout: '<path class="b" d="M-34 20q34-14 68 0l-8 16h-52z"/><path class="n" d="M0 14C-4-10-20-20-36-18-34-2-20 8 0 14z"/><path class="g" d="M0 14C2-14 14-32 34-34 36-12 22 6 0 14z"/>',
  wheat: `<path class="l" d="M0 38V-20"/><g class="g"><path d="M0-40q9 11 0 22-9-11 0-22z"/>${[-14, 0, 14].map(y => `<path d="M3 ${y + 6}q2-16 18-18 0 16-18 18z"/><path d="M-3 ${y + 6}q-2-16-18-18 0 16 18 18z"/>`).join('')}</g>`,
  basket: '<path class="n" d="M-38 34q-2-34 6-62 6 30 2 62zM38 34q2-34-6-62-6 30-2 62z"/><path class="b" d="M-28 6h56l-8 24h-40z"/><path class="g" d="M-22 6a22 18 0 0 1 44 0z"/><circle class="w" cx="-4" cy="0" r="8"/>',
  cross: `<g class="g" transform="scale(2.100)"><path d="M-2.600-13h5.200v10.400h10.400v5.200h-10.400v10.400h-5.200v-10.400h-10.400v-5.200h10.400z" style="stroke-width:1.200"/></g>`,
  hand: '<path class="g" d="M-20 36V8L-34-6c-4-6 4-11 8-7l8 8v-24c0-7 9-7 9 0v-6c0-7 10-7 10 0v5c0-7 9-7 9 0v7c0-6 9-6 9 0v34c0 11-5 16-7 25z"/><path class="l" d="M-9-26V-4M1-32V-4M10-26V-4"/>',
  eye: '<path class="w" d="M-42 0Q0-42 42 0 0 42-42 0z"/><circle class="b" r="15"/><circle class="k" r="6"/><circle class="w" cx="-4" cy="-5" r="3"/>',
  cloud: '<path class="w" d="M-24 14c-20 0-20-24-2-26C-22-32 6-34 12-16c18-6 32 10 22 24-4 5-8 6-14 6z"/><path class="g" d="M-4 14h12L2 24h10L-8 42l5-14h-9z"/>',
  book: '<path class="b" d="M-40-20v46h80v-46z"/><path class="w" d="M0-20C-10-30-26-30-36-26v44c10-4 26-4 36 6zM0-20c10-10 26-10 36-6v44C26 14 10 14 0 24z"/><path class="l" d="M-28-14q12-2 20 3M-28-4q12-2 20 3M28-14q-12-2-20 3M28-4q-12-2-20 3"/>'
};
function emblem(name, theme) {
  const [a, gold, b, c] = GLASS[theme].panes;
  return `<svg class="emblem" viewBox="-60 -60 120 120" aria-hidden="true" style="--a:${a};--g:${gold};--b:${b};--c:${c};--d:${GLASS[theme].ground}"><circle class="d" r="57"/><g class="rim">${ring(16, x => `<path d="M-9.300-46.500A47.400 47.400 0 0 1 9.300-46.500L11-55.500A56.600 56.600 0 0 0-11-55.500z" transform="rotate(${x})"/>`)}</g><g transform="scale(.94)">${EMBLEM[name]}</g></svg>`;
}

/* ---------- Reading ---------- */
/* The languages this card can really show */
function langsOf(v) {
  if (v.kind === 'story') return [uiLang];
  const want = verseLang === 'all' ? ['cop', 'ar', 'en'] : [verseLang], has = want.filter(l => v.text[l]);
  return has.length ? has : [[uiLang, 'en', 'ar'].find(l => v.text[l])];
}
function verseHTML(v, l, many) {
  const text = v.text[l], len = text.length;
  const fs = many ? (len > 230 ? 14.5 : len > 130 ? 17 : 20) : len > 420 ? 16 : len > 300 ? 18 : len > 190 ? 21 : len > 130 ? 25 : len > 70 ? 30 : 38;
  const html = v.segs?.[l].length > 1 || v.segs?.[l][0][0] > v.n ? v.segs[l].map(([n, x]) => `<sup>${num(n, l)}</sup>${x}`).join(' ') : text;
  return `<p class="verse ${l}" lang="${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}" style="--fs:${fs}px">${html}</p>`;
}
function cardHTML(v) {
  const t = T[uiLang], ls = langsOf(v), st = v.story, on = saved.includes(keepId(v));
  const small = st ? [t.from(ref(v))] : [v.title ? v.title[uiLang] : v.kind ? '' : t.keep, v.lxx ? t.agpeya(num(v.lxx, uiLang)) : '', v.kind && verseLang === 'cop' && !v.text.cop ? t.noCop : ''];
  return `<canvas class="pic" aria-hidden="true"></canvas>${st ? `<div class="medal">${emblem(st.emblem, st.theme)}</div>` : ''}<div class="body">
    ${ls.map(l => verseHTML(v, l, ls.length > 1)).join('')}
    ${st ? `<div class="beads" aria-hidden="true">${st.pages.map((_, i) => `<i class="${i < v.page ? 'on' : ''}"></i>`).join('')}</div>` : ''}
    <div class="meta"><button class="where" data-act="where"><span class="ref">${st ? st.title[uiLang] : ref(v)}${I.go}</span>${small.filter(Boolean).map(x => `<span class="agp">${x}</span>`).join('')}</button>
      <button class="round" data-act="share" aria-label="${t.share}">${I.share}</button>
      <button class="round" data-act="save" data-save="${keepId(v)}" aria-label="${t.save}" aria-pressed="${on}">${I.heart}</button></div>
    ${st && v.do ? `<div class="panel one"><b>${t.act}</b><p>${v.do[uiLang]}</p></div>` : ''}
    ${v.why ? `<div class="panel" data-pane="why"><div class="seg" role="tablist">
      <button role="tab" data-pane="why" aria-selected="true">${v.kind && !v.own ? t.chapter : t.why}</button><button role="tab" data-pane="do" aria-selected="false">${t.act}</button></div>
      <div class="stack"><p data-p="why">${v.why[uiLang]}</p><p data-p="do">${v.do[uiLang]}</p></div></div>` : ''}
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
    rows.push({ id: current, day: today(), th: item(current).theme }); fresh++;
    if (rows.length > 4000) { store.set('older', store.get('older', 0) + 1000); rows = rows.slice(1000); }
    store.set('rows', rows);
  }, 3000);
}
/* ---------- The feed ----------
   Swiping must stay smooth, so nothing is drawn or changed while the feed moves.
   Once it rests, the nearby cards are filled in and their windows painted, one at a time. */
let cards = [], idle, touching = false, pending = null, busy = false, run = 0;
const index = () => list.findIndex(v => v.id === current);
const AHEAD = [0, 1, 2, -1, 3, 4, -2];
function fill(i) {
  const el = cards[i];
  if (el && !el.firstChild) el.innerHTML = cardHTML(list[i]);
  return el;
}
function paintCard(i) {
  const pic = fill(i)?.querySelector('.pic'); if (!pic || pic.dataset.done) return false;
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d), g = pressGlass();
  g.size(w, h);
  if (!g.draw({ a: list[i], c: [w / 2, h * .25, Math.min(w * .6, h * .34)] })) return false;
  pic.width = w; pic.height = h; pic.getContext('2d').drawImage(g.canvas, 0, 0);
  pic.dataset.done = 1; return true;
}
/* Opened from the Home Screen, an iPhone gives the app less height than the screen and leaves a strip at the bottom
   that only the page's background colour can reach (WebKit bug 313800). So the floor fades into that same colour. */
function paintFloor() {
  const { ground } = GLASS[item(current)?.theme ?? 'courage'];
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
  if (pending) join();
  const i = index(); remember(list[i]);
  for (const k of AHEAD) if (cards[i + k] && paintCard(i + k)) return settle(40);
  /* free pictures that are far away */
  cards.forEach((c, n) => { if (Math.abs(n - i) > 6) { const p = c.querySelector('.pic[data-done]'); if (p) { p.width = p.height = 0; delete p.dataset.done; } } });
  if (busy) return;
  if (list.length - i < 14) grow(nextAt, 1); else if (i < 4 && prevAt) grow(prevAt, -1);
}
/* Fetches the next or previous chapter. It joins the feed later, once the feed is at rest. */
async function grow({ b, c }, by) {
  busy = true; const mine = run;
  try {
    const l = (await chapter(b, c)).filter(v => !list.includes(v));
    if (mine !== run) return;
    if (by > 0) nextAt = step(b, c, 1); else prevAt = b === 'GEN' && c === 1 ? null : step(b, c, -1);
    pending = { l, by };
  } catch { return setTimeout(() => { if (mine === run) settle(); }, 8000); /* offline: try again soon */ } finally { busy = false; }
  settle(40);
}
function join() {
  const { l, by } = pending, html = l.map(shell).join(''), box = $('#feed'); pending = null; if (!l.length) return;
  if (by > 0) { box.insertAdjacentHTML('beforeend', html); list = [...list, ...l]; cards = [...box.children]; cards.slice(-l.length).forEach(c => seen.observe(c)); }
  else {
    const keep = cards[index()], gap = box.scrollTop - keep.offsetTop;
    box.insertAdjacentHTML('afterbegin', html); list = [...l, ...list]; cards = [...box.children]; box.scrollTop = keep.offsetTop + gap;
    cards.slice(0, l.length).forEach(c => seen.observe(c));
  }
}
function remember(v) {
  if (v?.kind !== 'passage') return;
  if (place?.b !== v.book || place.c !== v.c || place.n !== v.n) store.set('place', place = { b: v.book, c: v.c, n: v.n });
  if (v.last && !done[v.book]?.includes(v.c)) { (done[v.book] ??= []).push(v.c); store.set('done', done); }
}
$('#feed').addEventListener('scroll', () => settle(), { passive: true });
$('#feed').addEventListener('touchstart', () => { touching = true; }, { passive: true });
for (const ev of ['touchend', 'touchcancel']) $('#feed').addEventListener(ev, () => { touching = false; settle(); }, { passive: true });
/* Phones often wake the app instead of starting it, so coming back later is a launch too.
   A chapter, a story or a list they had open stays for an hour. */
let leftAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { leftAt = Date.now(); return; }
  const away = leftAt ? (Date.now() - leftAt) / 60000 : 0; leftAt = 0; touching = false;
  if (away >= (tab === 'feed' && mode === 'you' ? 5 : 60)) { const l = mixed(); openFeed('you', l, l[0].id, onward()); }
  else { armPane(); settle(); }
});
let lastSize = '';
addEventListener('resize', () => {
  const size = innerWidth + 'x' + innerHeight; if (size === lastSize) return; lastSize = size;
  checkStrip();
  document.querySelectorAll('.pic').forEach(p => delete p.dataset.done);
  if (tab === 'feed' && current) goTo(current);
});

function goTo(id) {
  current = id; const i = index(); if (i < 0) return;
  for (const k of [-1, 0, 1]) fill(i + k);
  paintCard(i);
  $('#feed').scrollTop = cards[i].offsetTop;
  settle();
}
const shell = v => `<article class="card" data-id="${v.id}" data-theme="${v.theme}" dir="${uiLang === 'ar' ? 'rtl' : 'ltr'}"></article>`;
function renderFeed() {
  seen.disconnect();
  $('#feed').innerHTML = list.map(shell).join('');
  cards = [...$('#feed').children];
  if (tab === 'feed') goTo(current ?? list[0].id);
  cards.forEach(c => seen.observe(c));
}
function renderChrome() {
  const t = T[uiLang], lit = tab === 'feed' ? { you: 'feed', bible: 'bible', story: 'stories' }[mode] : tab;
  document.documentElement.lang = uiLang; document.body.dataset.tab = tab;
  $('#langs').setAttribute('aria-label', t.lang);
  $('#langs').innerHTML = [['en', 'English'], ['ar', 'عربي'], ['cop', 'ⲣⲉⲙⲛⲭⲏⲙⲓ'], ['all', t.all]]
    .map(([k, n]) => `<button data-lang="${k}" class="${k}" ${k === 'cop' ? 'aria-label="Coptic"' : ''} aria-pressed="${verseLang === k}">${n}</button>`).join('');
  $('#bar').dir = $('#menu').dir = uiLang === 'ar' ? 'rtl' : 'ltr';
  $('#open').setAttribute('aria-label', t.menu); $('#open').innerHTML ||= I.menu; $('#menu').setAttribute('aria-label', t.menu); $('#menu').dataset.on = lit;
}
/* The side menu. It is drawn when it opens, so the date is always right. */
function openMenu() {
  const t = T[uiLang], d = DAYS.S[uiLang], el = $('#menu'), on = el.dataset.on;
  const row = ([k, n, i]) => `<button data-tab="${k}" ${on === k ? 'aria-current="page"' : ''}>${i}<span>${n}</span></button>`;
  el.innerHTML = `<button class="round shut" data-act="shut" aria-label="${t.close}">${I.x}</button>${DAYS.head()}<nav>${[['feed', t.read, I.feed], ['today', d.today, I.today], ['synax', d.synax, I.synax], ['calendar', d.calendar, I.calendar]].map(row).join('')}<hr>${[['bible', t.bibleTitle, I.bible], ['stories', t.storiesTitle, I.stories], ['saved', t.saved, I.heart], ['window', t.window, I.window], ['setup', t.setup, I.setup]].map(row).join('')}</nav>`;
  el.classList.remove('out'); el.showModal(); el.scrollTop = 0;
}
function shutMenu(now) {
  const el = $('#menu'); if (!el.open || el.classList.contains('out')) return;
  if (now) return el.close();
  el.classList.add('out'); setTimeout(() => { el.classList.remove('out'); el.close(); }, 190);
}
{ const el = $('#menu'); let x = 0;
  el.addEventListener('click', e => { if (e.target === el && !el.classList.contains('out')) { const r = el.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right) shutMenu(); } });
  el.addEventListener('cancel', e => { e.preventDefault(); shutMenu(); });
  el.addEventListener('touchstart', e => { x = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', e => { const by = e.changedTouches[0].clientX - x; if (uiLang === 'ar' ? by > 60 : by < -60) shutMenu(); }, { passive: true }); }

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
  const n = Math.min(list.length, 36), glassOf = i => GLASS[list[i].th ?? byId[list[i].id].theme].panes;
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
  thumb(c, item(c.dataset.thumb)); setTimeout(paintThumbs, 16, list);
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
  const langs = langsOf(v), one = langs.length === 1;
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
  const text = langsOf(v).map(l => v.text[l]).join('\n\n') + `\n\n${ref(v)}`;
  const blob = await picture(v), file = blob && new File([blob], `spirit-me-${v.id}.png`, { type: 'image/png' });
  try {
    if (file && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] });
    if (navigator.share) return await navigator.share({ text });
  } catch (err) { if (err.name === 'AbortError') return; }
  copy(text, T[uiLang].copied);
}

/* ---------- Pages ---------- */
async function renderPage() {
  const t = T[uiLang], el = $('#' + tab);
  el.dir = uiLang === 'ar' ? 'rtl' : 'ltr'; el.dataset.theme = item(current)?.theme ?? 'courage';
  if (tab === 'window') {
    const good = rows.filter(r => r.th || byId[r.id]), of = d => good.filter(r => r.day === d), mine = of(today());
    const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
    const name = new Intl.DateTimeFormat(uiLang === 'ar' ? 'ar-EG' : 'en', { weekday: 'short' });
    const full = Math.floor(mine.length / 36), now = full && mine.length % 36 === 0 ? mine.slice(-36) : mine.slice(full * 36);
    el.innerHTML = `<div class="top"><h1>${t.winTitle(mine.length)}</h1><button class="round" data-tab="setup" aria-label="${t.setup}">${I.setup}</button></div><p>${full ? `${now.length === 36 ? t.winFull + ' ' : ''}${t.windows(full)}` : t.winText}</p>${roseSVG(now, { freshCount: Math.min(fresh, now.length) })}
      ${mine.length ? '' : `<div style="text-align:center"><button class="go" data-tab="feed">${t.winGo}</button></div>`}
      <div class="week">${days.map((d, i) => `<div class="${i === 6 ? 'now' : ''}">${roseSVG(of(today(d)), { small: true })}${i === 6 ? t.todayWord : name.format(d)}</div>`).join('')}</div>
      ${good.length ? `<p class="small">${t.total(good.length + store.get('older', 0))}</p>` : ''}`;
    fresh = 0;
  }
  if (tab === 'saved') {
    await need(saved); if (tab !== 'saved') return;
    const all = [...saved].reverse().map(item).filter(Boolean);
    const kinds = [...new Set(all.map(v => v.theme))]; if (!kinds.includes(filter)) filter = 'all';
    el.innerHTML = all.length ? `<h1>${t.savedTitle}</h1>
      ${kinds.length > 1 ? `<div class="chips">${['all', ...kinds].map(k => `<button data-filter="${k}" aria-pressed="${k === filter}">${k === 'all' ? t.theAll : t.themes[k]}</button>`).join('')}</div>` : ''}
      <div class="grid">${all.filter(v => filter === 'all' || v.theme === filter).map(v => { const l = verseLang === 'all' && v.text[uiLang] ? uiLang : langsOf(v)[0]; return `<div class="tile" data-theme="${v.theme}">
        <button class="open" data-open="${v.id}"><canvas data-thumb="${v.id}"></canvas><span class="txt"><span class="q ${l}" lang="${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}">${v.text[l]}</span><b>${v.story ? v.story.title[uiLang] : ref(v)}</b></span></button>
        <button class="round" data-act="unsave" data-id="${v.id}" aria-label="${t.remove}" aria-pressed="true">${I.heart}</button></div>`; }).join('')}</div>`
      : `<div class="empty">${I.heart}<h1>${t.savedTitle}</h1><p>${t.savedEmpty}</p><button class="go" data-tab="feed">${t.winGo}</button></div>`;
    paintThumbs([...el.querySelectorAll('[data-thumb]')]);
  }
  if (tab === 'bible' && shelf) {
    const b = shelf; let data; try { data = await file(b); } catch { shelf = null; toast(t.offline); return renderPage(); }
    if (tab !== 'bible' || shelf !== b) return;
    el.innerHTML = `<button class="back" data-act="books">${I.back}${t.books}</button><h1>${BOOKS[b][uiLang === 'ar' ? 1 : 0]}</h1>
      <div class="chaps">${data.k.map((k, i) => `<button data-open="${b}.${i + 1}" class="${done[b]?.includes(i + 1) ? 'lit' : ''}"><i>${num(chNo(b, i + 1), uiLang)}</i>${k[0] ? `<span>${k[0][uiLang === 'ar' ? 3 : 2]}</span>` : ''}</button>`).join('')}</div>`;
  } else if (tab === 'bible') {
    part ??= place && SHELF.indexOf(place.b) >= NEW ? 1 : place ? 0 : 1;
    const mine = part ? SHELF.slice(NEW) : SHELF.slice(0, NEW), kinds = [...new Set(mine.map(b => BOOKS[b][3]))];
    el.innerHTML = `<h1>${t.bibleTitle}</h1><form class="find" role="search">${I.find}<input type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" dir="auto" placeholder="${t.findIn}" aria-label="${t.findIn}"><button type="button" data-act="nofind" aria-label="${t.clear}" hidden>${I.x}</button></form><div id="hits" aria-live="polite"></div><div id="shelves">${place ? `<button class="go" data-act="continue">${t.cont(`${bookName(place.b)} ${num(chNo(place.b, place.c), uiLang)}`)}</button>` : ''}
      <div class="chips">${t.parts.map((n, i) => `<button data-part="${i}" aria-pressed="${i === part}">${n}</button>`).join('')}</div>
      ${kinds.map(k => `<h2>${t.sections[k]}</h2><div class="books">${mine.filter(b => BOOKS[b][3] === k).map(b => { const n = done[b]?.length ?? 0, of = BOOKS[b][2];
        return `<button data-shelf="${b}" style="--done:${n / of * 100}%"><b>${BOOKS[b][uiLang === 'ar' ? 1 : 0]}</b><span>${t.readOf(n, of)}</span></button>`; }).join('')}</div>`).join('')}</div>`;
    el.querySelector('input').value = query; await find();
  }
  if (DAYS.pages[tab]) await DAYS.render(tab, el);
  if (tab === 'stories') el.innerHTML = `<h1>${t.storiesTitle}</h1><p>${t.storiesIntro}</p>${Object.keys(t.groups).map(g => `<h2>${t.groups[g]}</h2><div class="grid">${STORIES.filter(x => x.group === g).map(x =>
    `<div class="tile story" data-theme="${x.theme}"><button class="open" data-open="${x.items[0].id}">${emblem(x.emblem, x.theme)}<span class="txt"><b>${x.title[uiLang]}</b></span></button></div>`).join('')}</div>`).join('')}`;
  if (tab === 'setup') {
    const local = /^(localhost|127\.|\[::1\]|$)/.test(location.hostname);
    el.innerHTML = `<h1>${t.setupTitle}</h1><p>${t.setupIntro}</p>${local ? `<p class="warn">${t.local}</p>` : ''}
      <ol class="steps">${t.steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol>
      <button class="go" style="margin-top:4px" data-act="copylink">${t.copy}</button><p class="small">${t.setupNote}</p>
      <button class="go quiet" data-act="getall">${store.get('offline', 0) === FILES.length ? t.gotAll : t.getAll}</button>
      <details><summary>${t.about}</summary><p class="small">${t.credits}</p><p class="small">${t.credits2}</p><p class="small">${t.credits4}</p><p class="small">${t.credits5}</p><p class="small">${t.credits3}</p></details><p class="small">${t.version} ${num(VERSION, uiLang)}</p>`;
  }
}
/* ---------- Search ---------- */
let findTimer, findRun = 0;
const hit = (b, c, v, l, html, small, more = '', own = '') => `<button class="hit" data-open="${b}.${c}.${v}" dir="${l === 'ar' ? 'rtl' : 'ltr'}"><b>${refOf(b, c, v, v, l)}</b><span${own}>${html}</span>${small ? `<small>${FIND.esc(small)}</small>` : ''}${more}</button>`;
async function find() {
  const el = $('#hits'), shelves = $('#shelves'), q = query.trim(), my = ++findRun, t = T[uiLang]; if (!el) return;
  shelves.hidden = !!q; $('.find button').hidden = !query;
  if (!q) { el.innerHTML = `<div class="ideas"><span>${t.findTry}</span>${t.ideas.map(x => `<button data-idea="${x}">${x}</button>`).join('')}</div>`; return; }
  const l = FIND.langOf(q), ref = FIND.reference(q); let pack;
  const slow = setTimeout(() => { if (my === findRun) el.innerHTML = `<p>${t.finding}…</p>`; }, 250);
  try { pack = await FIND.load(l); } catch { if (my === findRun) el.innerHTML = `<p>${t.noNet}</p>`; return; } finally { clearTimeout(slow); }
  if (my !== findRun || !$('#hits')) return;
  let out = '';
  if (ref?.c) {
    const { b, c } = ref, bare = ref.v && pack.data.v[b][c - 1][ref.v - 1], text = bare && (await file(b).then(d => d.t[l][c - 1][ref.v - 1], () => bare)), v = text ? ref.v : 0, m = FIND.meaning(pack, b, c, v || 200), first = pack.data.n[b][c - 1][0];
    const why = v ? m : { title: first[1], why: first[2] };
    if (my !== findRun || !$('#hits')) return;
    out += v ? hit(b, c, v, l, FIND.esc(text), '', `<em>${T[l].why}</em><span class="why">${FIND.esc(why.why)}</span><u>${T[l].openCh}${I.go}</u>`).replace('"hit"', '"hit big"')
      : `<button class="hit big" data-open="${b}.${c}" dir="${l === 'ar' ? 'rtl' : 'ltr'}"><b>${bookName(b, l)} ${num(chNo(b, c), l)}</b><span>${FIND.esc(why.title)}</span><em>${T[l].chapter}</em><span class="why">${FIND.esc(why.why)}</span><u>${T[l].openCh}${I.go}</u></button>`;
  } else {
    if (ref) out += `<button class="hit book" data-shelf="${ref.b}"><b>${BOOKS[ref.b][l === 'ar' ? 1 : 0]}</b><small>${T[uiLang].readOf(0, BOOKS[ref.b][2])}</small></button>`;
    const r = FIND.run(pack, q), kinds = ['verses', 'notes', 'stories'].filter(k => r[k].length), k = kinds.includes(kindOf) ? kindOf : kinds[0];
    if (!k) out += `<p>${t.noFind}</p>`;
    else {
      out += `<div class="chips">${kinds.map(x => `<button data-found="${x}" aria-pressed="${x === k}">${t.found[x]} ${num(r[x].length, uiLang)}</button>`).join('')}</div>`;
      if (k === 'verses' && r.near) out += `<p>${t.near}</p>`;
      out += r[k].slice(0, showing).map(x => k === 'verses' ? hit(x.b, x.c, x.v, l, FIND.lit(x.text, r.ms), FIND.meaning(pack, x.b, x.c, x.v).title)
        : k === 'notes' ? hit(x.b, x.c, x.v, l, (x.title ? `<strong>${FIND.lit(x.title, r.ms)}</strong> ` : '') + FIND.lit(x.why, r.ms), x.act, '', ' class="why"')
        : `<button class="hit" data-open="${x.items[0].id}"><b>${x.title[uiLang]}</b><small>${t.from(refOf(...x.at))}</small></button>`).join('');
      if (r[k].length > showing) out += `<button class="go quiet" data-act="more">${t.more}</button>`;
    }
  }
  el.innerHTML = out;
}
function ask(q, now) {
  query = q; kindOf = null; showing = 20; clearTimeout(findTimer);
  findTimer = setTimeout(() => { if (tab === 'bible' && !shelf) find(); }, now ? 0 : 180);
}
document.addEventListener('input', e => { if (e.target.matches('.find input')) ask(e.target.value); });
document.addEventListener('submit', e => { if (e.target.matches('.find')) { e.preventDefault(); ask(e.target.elements[0].value, true); e.target.elements[0].blur(); } });

function show(next) {
  tab = next; paintFloor();
  for (const id of ['feed', 'today', 'synax', 'calendar', 'bible', 'stories', 'window', 'saved', 'setup']) $('#' + id).hidden = id !== tab;
  renderChrome();
  if (tab === 'feed') { goTo(current ?? list[0].id); armPane(); } else { const el = $('#' + tab), back = tab === 'bible' && !shelf && query ? findTop : 0; findTop = 0; renderPage().then(() => { if (back && !el.hidden) el.scrollTop = back; }); el.scrollTop = 0; }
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
  for (const b of document.querySelectorAll(`.card [data-save="${id}"]`)) { b.setAttribute('aria-pressed', on); b.classList.remove('pop'); if (on) { void b.offsetWidth; b.classList.add('pop'); } }
  if (on) navigator.vibrate?.(12);
}
let lastTap = { t: 0 };
function doubleTap(e) {
  const card = e.target.closest('.card'); if (!card) return;
  const now = e.timeStamp, near = Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40;
  if (now - lastTap.t < 320 && near) {
    setSaved(keepId(item(card.dataset.id)), true);
    const h = document.createElement('div'); h.className = 'burst'; h.innerHTML = I.heart; h.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`;
    document.body.append(h); setTimeout(() => h.remove(), 900); lastTap = { t: 0 };
  } else lastTap = { t: now, x: e.clientX, y: e.clientY };
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return doubleTap(e);
  const { lang, tab: next, act, open, pane, filter: kind, part: half, shelf: book, idea, found, day, month, pick } = b.dataset, card = () => item(b.closest('.card').dataset.id);
  if (lang) {
    verseLang = lang; store.set('verse', lang);
    if (lang === 'en' || lang === 'ar') { uiLang = lang; store.set('ui', lang); }
    renderFeed(); renderChrome(); if (tab !== 'feed') renderPage();
  } else if (act === 'menu') openMenu();
  else if (act === 'shut') shutMenu();
  else if (next === 'feed') {
    shutMenu();
    if (mode !== 'you') { const y = shelved.you; openFeed('you', y.list, y.current, y.nextAt); } else show('feed');
  } else if (next) { shutMenu(); if (DAYS.pages[next]) DAYS.open(day); if (next === 'bible') { if (tab === 'bible' && !shelf) query = ''; shelf = null; } show(next); }
  else if (day) { DAYS.open(day); renderPage(); $('#' + tab).scrollTop = 0; }
  else if (month) { DAYS.turnMonth(+month); renderPage(); }
  else if (pick) { DAYS.pick(pick); renderPage().then(() => $('#picked').scrollIntoView({ block: 'nearest', behavior: 'smooth' })); }
  else if (idea) { $('.find input').value = idea; ask(idea, true); }
  else if (found) { kindOf = found; showing = 20; find(); }
  else if (open) { if (tab === 'bible' && !shelf && query) findTop = $('#bible').scrollTop; openItem(open); }
  else if (half) { part = +half; renderPage(); }
  else if (book) { shelf = book; show('bible'); }
  else if (kind) { filter = kind; renderPage(); }
  else if (pane) {
    const p = b.closest('.panel'); p.dataset.pane = pane;
    p.querySelectorAll('[role=tab]').forEach(x => x.setAttribute('aria-selected', x === b));
  } else if (act === 'save') setSaved(b.dataset.save, b.getAttribute('aria-pressed') !== 'true');
  else if (act === 'unsave') { setSaved(b.dataset.id, false); renderPage(); }
  else if (act === 'share') share(card());
  else if (act === 'where') { const v = card(); if (v.kind === 'passage') { shelf = v.book; show('bible'); } else openBible(v.book, v.c, v.n); }
  else if (act === 'continue') openBible(place.b, place.c, place.n);
  else if (act === 'books') { shelf = null; show('bible'); }
  else if (act === 'more') { showing += 40; find(); }
  else if (act === 'nofind') { ask('', true); const i = $('.find input'); i.value = ''; i.focus(); }
  else if (act === 'getall') getAll(b);
  else if (act === 'copylink') copy(location.origin + location.pathname, T[uiLang].linkCopied);
});

/* From a list: a saved verse, a passage, a story or a chapter */
function openItem(id) {
  const [a, b, n] = id.split('.');
  if (a === 's') openStory(b);
  else if (BOOKS[a]) openBible(a, +b, n ? parseInt(n) : 1);
  else { if (mode !== 'you') { const y = shelved.you; openFeed('you', y.list, id, y.nextAt); } else { current = id; show('feed'); } }
}
async function getAll(b) {
  if (b.disabled) return; b.disabled = true; let n = 0; const t = T[uiLang];
  try {
    const box = await caches.open('spirit-me-bible'); // the same store sw.js reads when there is no internet
    navigator.storage?.persist?.().catch(() => {});
    for (const k of FILES) { b.textContent = t.getting(++n); const r = await fetch(`data/bible/${k}.json?v=${VERSION}`); if (!r.ok) throw 0; await box.put(new URL(r.url).pathname, r); }
    store.set('offline', FILES.length); b.textContent = t.gotAll;
  } catch { b.textContent = t.getFail; }
  b.disabled = false;
}

/* Browsers can hold an old copy for minutes. When the app opens or comes back, look for a newer one and load it once. */
async function update() {
  if (document.hidden) return;
  try {
    const { version } = await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json();
    if (version <= VERSION || sessionStorage.getItem('sm.tried') === String(version)) return;
    sessionStorage.setItem('sm.tried', version);
    await fetch(location.href, { cache: 'reload' });
    if (tab === 'feed' && mode === 'you' && byId[current]) sessionStorage.setItem('sm.first', current);
    location.reload();
  } catch { /* offline: keep using this copy */ }
}
document.addEventListener('visibilitychange', update);

checkStrip(); renderFeed(); show('feed'); update();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { /* works online without it */ });
