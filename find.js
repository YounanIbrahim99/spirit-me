/* Search: a reference (John 3:16), words from a verse, or a topic, in English or Arabic.
   The data is one file per language, loaded the first time someone searches in it. */
'use strict';
const FIND = (() => {
  // Same length as the original, so a match can be highlighted in the real text
  const norm = s => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[’‘]/g, "'");
  const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const clean = s => norm(digits(s).replace(/[\u0610-\u061a\u064b-\u065f\u0670\u0640\u200e\u200f]/g, '').replace(/ٱ/g, 'ا')).trim();
  const langOf = q => /[\u0621-\u064a]/.test(q) ? 'ar' : 'en';

  /* ---------- References ---------- */
  const ALSO = {
    PSA: 'psalm|ps|مزمور', SNG: 'song of solomon|songs|نشيد', JHN: 'jn', MRK: 'mk', LUK: 'lk', MAT: 'mt', PHP: 'phil', PHM: 'philem', REV: 'revelations|apocalypse|سفر الرؤيا', GEN: 'gn', EXO: 'ex',
    DEU: 'dt', EZK: 'eze', PRO: 'prov', ECC: 'eccl', SIR: 'ecclesiasticus|ben sira|ابن سيراخ|سيراخ', ACT: 'الاعمال|ابركسيس', '1CH': '1 اخبار', '2CH': '2 اخبار', LAM: 'المراثي'
  };
  const ORD = [[/^(first|i) |^1(st)? ?/, '1 '], [/^(second|ii) |^2(nd)? ?/, '2 '], [/^(third|iii) |^3(rd)? ?/, '3 ']];
  const AR_ORD = [[/ (الاولي?|اولي?)$/, '1 '], [/ (الثانيه?|ثانيه?)$/, '2 '], [/ (الثالثه?|ثالثه?)$/, '3 ']];
  function plain(s) { // "First John" and "رسالة يوحنا الأولى" both become "1 john", "1 يوحنا"
    s = clean(s).replace(/ء/g, '').replace(/[^\p{L}\d ]/gu, ' ').replace(/\s+/g, ' ').trim()
      .replace(/^(the )?(book|gospel|letter|epistle)( according)? (of|to) (the )?/, '').replace(/^(سفر|انجيل|رساله|بشاره)( معلمنا| القديس)? /, '').replace(/ (chapter|ch|الاصحاح|اصحاح)$/, '');
    for (const [r, n] of ORD) if (r.test(s)) { s = n + s.replace(r, ''); break; }
    for (const [r, n] of AR_ORD) if (r.test(s)) { s = n + s.replace(r, ''); break; }
    return s.split(' ').map(w => w.length > 4 ? w.replace(/^ال/, '') : w).join(' ');
  }
  const names = new Map();
  for (const b in BOOKS) for (const n of [BOOKS[b][0], BOOKS[b][1], b.replace(/^(\d)/, '$1 ')]) if (!names.has(plain(n))) names.set(plain(n), b);
  for (const b in ALSO) for (const part of ALSO[b].split('|')) for (const n of /^[a-z ]+$/.test(part) && !/ (of|sira)/.test(part) ? part.split(' ') : [part]) names.set(plain(n), b);
  names.set('song of solomon', 'SNG'); names.set(plain('مزمور'), 'PSA'); names.set('ps', 'PSA'); names.set('psalm', 'PSA'); names.set('psalms', 'PSA');
  function reference(q) {
    const m = clean(q).replace(/\b(verse|v)\b|(^| )(ايه|الايه|عدد)(?= )/g, ' ').match(/^(\d?.*?[^\d\s:.,،\-–])(?:\s*(\d+))?(?:\s*[:.,،\s]\s*(\d+))?(?:\s*[-–]\s*\d+)?$/);
    if (!m) return null;
    const name = plain(m[1]); let c = +m[2] || 0, v = +m[3] || 0;
    let b = names.get(name);
    if (!b && c && name.length > 2) b = [...names].find(([n]) => n.startsWith(name))?.[1];
    if (!b) return null;
    if (!c) return { b, c: 0, v: 0 };
    // Some editions print these chapters inside Daniel and Esther
    if (b === 'DAN' && (c > 12 || (c === 3 && v > 30))) b = 'DAA';
    if (b === 'EST' && (c > 10 || (c === 10 && v > 3))) b = 'ESA';
    if (BOOKS[b][4]) c = BOOKS[b][4].indexOf(c) + 1;
    else if (BOOKS[b][2] === 1 && !v && c > 1) { v = c; c = 1; } // Jude 5
    return c >= 1 && c <= BOOKS[b][2] ? { b, c, v } : null;
  }

  /* ---------- Words ---------- */
  const SKIP = new Set('a an the of and to in is it for on with about verse verses bible what does mean says say am im feel feeling عن في من علي الي ايه ايات الايه هو هي ما يعني معني انا حاسس'.split(' '));
  /* A topic finds its whole family. Written the way norm() writes them. */
  const FAMILY = [
    'fear afraid scared frightened terror', 'anxiety anxious worry worries worried worrying stress stressed', 'sad sadness sorrow sorrowful mourn mourning weep weeping tears grief crying broken-hearted brokenhearted depressed',
    'forgive forgiveness forgiven forgiving forgave pardon', 'lonely alone loneliness forsaken forsake', 'angry anger wrath mad', 'tired weary burdened exhausted rest', 'sick sickness ill illness disease heal healed healing',
    'money riches rich wealth mammon', 'patience patient patiently endurance', 'thanks thank thankful thanksgiving gratitude', 'strength strong strengthen strengthens', 'pray prayer prayers praying', 'joy joyful rejoice happy happiness glad gladness',
    'temptation tempted tempt', 'pride proud arrogant', 'prodigal lost', 'marriage marry married husband wife', 'kindness kind', 'guilt guilty ashamed shame', 'protect protection guard refuge shield',
    'خوف خاف تخف تخافوا اخاف خايف يخاف خايفه خفت مرعوب', 'قلق قلقان قلقانه تهتموا مهموم همكم اضطراب تضطرب', 'زعل زعلان زعلانه حزن حزين حزينه حزاني دموع بكاء منكسري المنكسر مكتئب اكتياب',
    'غفران اغفر اغفروا يغفر غفر مغفره مسامحه سامح مسامح تسامح', 'وحيد وحيده وحدي لوحدي وحده وحدك', 'غضب غضبان عصبي عصبيه اغضبوا', 'تعب تعبان تعبانه متعب متعبين المتعبين مرهق اريحكم راحه', 'مرض مريض عيان عيانه شفاء اشف يشفي شفي',
    'فلوس مال غني غنا الاغنياء', 'صبر صابر اصبر اناه تتاني', 'شكر اشكر شاكرين اشكروا احمدوا', 'فرح فرحان افرحوا افرح ابتهاج سعيد سعاده', 'تجربه تجارب تجربني', 'محبه حب احب يحب احبوا احبب بحب', 'قوه قوي يقويني قوتي تشدد تشددوا', 'صلاه صلي صلوا صلاتي بصلي', 'كبرياء متكبر متكبرين مغرور', 'جواز زواج زوج زوجه يتزوج'
  ].map(x => x.split(' '));
  const OLD = { thou: 'you', thee: 'you', ye: 'you', thy: 'your', thine: 'your', hath: 'has', doth: 'does', shalt: 'shall', unto: 'to', art: 'are', dost: 'do', hast: 'have', maketh: 'makes', leadeth: 'leads', loveth: 'loves', begotten: 'born' };
  const L = { en: 'a-z', ar: '\\u0621-\\u064a' };
  function matcher(w, l) {
    const pre = l === 'ar' ? '(?:[وف]?[بلك]?(?:ال|ل)?)' : '';
    return { w, re: new RegExp(`(^|[^${L[l]}])(${pre}${w})([${L[l]}']*)`, 'g'), kin: [] };
  }
  /* 0: not there, 1: starts with it or a word of the same family, 2: the whole word */
  function has(m, text) {
    if (!text.includes(m.w)) return m.kin.some(k => has(k, text)) ? 1 : 0;
    m.re.lastIndex = 0; let best = 0, x;
    while ((x = m.re.exec(text))) { if (!x[3] || x[3] === "'s") return 2; best = 1; }
    return best || (m.kin.some(k => has(k, text)) ? 1 : 0);
  }
  const packs = {};
  function load(l) {
    return packs[l] ??= fetch(`data/bible/find-${l}.json?v=${VERSION}`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(d => {
      const verses = [], notes = [];
      for (const b in d.v) d.v[b].forEach((c, i) => c.forEach((t, j) => { if (t) verses.push({ b, c: i + 1, v: j + 1, text: t, n: norm(t), top: byRef[`${b}.${i + 1}.${j + 1}`] }); }));
      for (const b in d.n) d.n[b].forEach((c, i) => c.forEach(k => notes.push({ b, c: i + 1, v: k[0], title: k[1], why: k[2], act: k[3] })));
      for (const v of VERSES) if (v.why) notes.push({ b: v.book, c: v.c, v: v.n, title: '', why: v.why[l], act: v.do?.[l] ?? '', own: true });
      for (const k of notes) k.n = clean(`${k.title} . ${k.why} . ${k.act}`);
      return { l, verses, notes, data: d };
    }).catch(e => { delete packs[l]; throw e; });
  }
  /* The explanation that goes with a verse */
  function meaning(pack, b, c, v) {
    const own = byRef[`${b}.${c}.${v}`], k = pack.data.n[b][c - 1].filter(x => x[0] <= v).at(-1);
    return { title: k?.[1] ?? '', why: own?.why?.[pack.l] ?? k?.[2] ?? '' };
  }
  function run(pack, q) {
    const r = search(pack, q), old = clean(q).replace(/[a-z]+/g, w => OLD[w] ?? w);
    if ((r.near || !r.verses.length) && pack.l === 'en' && old !== clean(q)) { const n = search(pack, old); if (n.verses.length) return n; } // words of older English Bibles
    return r;
  }
  function search(pack, q) {
    const l = pack.l, all = clean(q).replace(/\bfear not\b/, "don't be afraid").match(l === 'ar' ? /[\u0621-\u064a]+/g : /[a-z]+(?:'[a-z]+)?/g) ?? [];
    let words = all.filter(w => !SKIP.has(w) && w.length > 1); if (!words.length) words = all;
    if (l === 'ar') words = words.map(w => w.length > 4 && !/^(اله(نا|كم|ها|هم)|الي(كم|نا|ها|هم)|الذين|اللذان)$/.test(w) ? w.replace(/^ال/, '') : w);
    words = [...new Set(words)].slice(0, 12);
    if (!words.length || words.join('').length < 2) return { verses: [], notes: [], stories: [], near: false, ms: [] };
    const phrase = all.length > 1 ? new RegExp(`(^|[^${L[l]}])${all.join(`[^${L[l]}]+`)}`) : null;
    let ms = words.map(w => matcher(w, l));
    // A word nobody uses in this Bible still finds its family: anxiety, anxious
    ms = ms.map(m => m.w.length < 6 || FAMILY.some(f => f.includes(m.w)) || pack.verses.some(x => has(m, x.n)) || pack.notes.some(x => has(m, x.n)) ? m : matcher(m.w.slice(0, Math.max(4, m.w.length - 3)), l));
    if (ms.length < 3) for (const m of ms) m.kin = (FAMILY.find(f => f.includes(m.w)) ?? []).filter(w => w !== m.w).map(w => matcher(w, l));
    const pick = (list, extra) => {
      const full = [], some = [];
      for (const x of list) {
        let s = 0, n = 0; for (const m of ms) { const h = has(m, x.n); if (h) { n++; s += h; } else if (ms.length < 3) break; }
        if (n === ms.length) full.push([s + (phrase?.test(x.n) ? 9 : 0) + extra(x), x]);
        else if (ms.length > 2 && n >= Math.ceil(ms.length * .6)) some.push([n * 3 + s + extra(x), x]);
      }
      const best = (full.length ? full : some).sort((a, b) => b[0] - a[0]).map(x => x[1]);
      return { best, near: !full.length && !!some.length };
    };
    const v = pick(pack.verses, x => x.top ? 3 : 0);
    const k = pick(pack.notes, x => (x.own ? 1 : 0) + (x.title && ms.some(m => has(m, clean(x.title))) ? 2 : 0));
    const st = STORIES.map(s => ({ st: s, n: clean(`${s.id} ${s.title[l]} . ${s.pages.map(p => p[l]).join(' ')}`) })).filter(x => ms.every(m => has(m, x.n)))
      .sort((a, b) => ms.filter(m => has(m, clean(b.st.title[l]))).length - ms.filter(m => has(m, clean(a.st.title[l]))).length);
    return { verses: v.best, near: v.near, notes: k.near ? [] : k.best, stories: st.map(x => x.st), ms };
  }
  const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  /* The text with the found words lit; a long one starts near the first of them */
  function lit(text, ms, max = 230) {
    const n = norm(text), at = [];
    for (const m of ms.flatMap(m => [m, ...m.kin])) { m.re.lastIndex = 0; let x; while ((x = m.re.exec(n))) at.push([x.index + x[1].length, x.index + x[0].length]); }
    at.sort((a, b) => a[0] - b[0]);
    let from = 0, to = text.length;
    if (to > max) {
      if (at.length && at[0][0] > max * .6) from = text.lastIndexOf(' ', at[0][0] - 50) + 1;
      if (from + max < to) to = text.lastIndexOf(' ', from + max);
    }
    let out = from ? '…' : '', i = from;
    for (const [a, z] of at) if (a >= i && z <= to) { out += esc(text.slice(i, a)) + '<mark>' + esc(text.slice(a, z)) + '</mark>'; i = z; }
    return out + esc(text.slice(i, to)) + (to < text.length ? '…' : '');
  }
  return { load, run, reference, meaning, lit, langOf, esc };
})();
