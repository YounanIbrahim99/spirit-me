'use strict';
/* The church's day: today's readings, the Synaxarium and the calendar. Dates come from church.js. */
const DAYS = (() => {
  const S = {
    en: {
      today: 'Today’s reading', synax: 'Synaxarium', calendar: 'Calendar', prev: 'Day before', next: 'Next day', back: 'Go to today', dayOf: (a, b) => `day ${a} of ${b}`,
      gospel: 'Gospel of the Liturgy', gospelOf: 'Gospel', rest: 'The other readings', means: 'What it means', about: 'About this chapter', act: 'Try it today', open: 'Open the chapter', gone: 'This verse has another number in this translation. Open the chapter to read it.',
      kinds: { y: 'Prophecy', a: 'Letter of St. Paul', c: 'General letter', x: 'Acts', p: 'Psalm', g: 'Gospel' },
      parts: { v: 'Vespers', m: 'Matins', l: 'Liturgy', 1: 'First hour', 3: 'Third hour', 6: 'Sixth hour', 9: 'Ninth hour', 11: 'Eleventh hour', 12: 'Twelfth hour' }, eve: x => `${x} of the night`,
      full: 'Read the full Synaxarium text', note: 'We tell each story in simple words. It isn’t the official text, so the link opens the full one on CopticChurch.net.',
      prevM: 'Month before', nextM: 'Next month', feast: 'Feast', fast: 'Fast', wed: 'Wednesday fast', fri: 'Friday fast', none: 'No fast on this day', coming: 'Coming up', days: n => n === 1 ? '1 day' : `${n} days`,
      in: n => n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`, until: (a, b) => `${a} to ${b}`, rule: 'Wednesdays and Fridays are fasts too, except in the Holy Fifty Days and when Christmas or Epiphany falls on one.'
    },
    ar: {
      today: 'قراءات النهارده', synax: 'السنكسار', calendar: 'النتيجة القبطية', prev: 'اليوم اللي قبله', next: 'اليوم اللي بعده', back: 'ارجع للنهارده', dayOf: (a, b) => `اليوم ${a} من ${b}`,
      gospel: 'إنجيل القداس', gospelOf: 'الإنجيل', rest: 'باقي القراءات', means: 'يعني إيه؟', about: 'عن الأصحاح ده', act: 'جرّبها النهارده', open: 'افتح الأصحاح', gone: 'الآية دي رقمها مختلف في الترجمة دي. افتح الأصحاح عشان تقراها.',
      kinds: { y: 'نبوة', a: 'البولس', c: 'الكاثوليكون', x: 'الإبركسيس', p: 'المزمور', g: 'الإنجيل' },
      parts: { v: 'العشية', m: 'باكر', l: 'القداس', 1: 'الساعة الأولى', 3: 'الساعة التالتة', 6: 'الساعة السادسة', 9: 'الساعة التاسعة', 11: 'الساعة الحداشر', 12: 'الساعة الاتناشر' }, eve: x => `${x} بالليل`,
      full: 'اقرا نص السنكسار الكامل', note: 'بنحكي كل حكاية بكلام بسيط. ده مش النص الرسمي، واللينك بيفتح النص الكامل على CopticChurch.net.',
      prevM: 'الشهر اللي قبله', nextM: 'الشهر اللي بعده', feast: 'عيد', fast: 'صيام', wed: 'صيام الأربع', fri: 'صيام الجمعة', none: 'مفيش صيام في اليوم ده', coming: 'اللي جاي', days: n => count(n),
      in: n => n === 0 ? 'النهارده' : n === 1 ? 'بكرة' : `بعد ${count(n)}`, until: (a, b) => `من ${a} لـ ${b}`, rule: 'الأربع والجمعة صيام كمان، ما عدا الخماسين ولو عيد الميلاد أو الغطاس جه فيهم.'
    }
  };
  const count = n => n === 1 ? 'يوم' : n === 2 ? 'يومين' : `${num(n, 'ar')} ${n < 11 ? 'أيام' : 'يوم'}`;
  /* One simple line for each feast and fast */
  const WHAT = {
    nativity: ['Jesus is born in Bethlehem.', 'يسوع اتولد في بيت لحم.'], circumcision: ['On the eighth day He was given the name Jesus.', 'في اليوم التامن اتسمّى يسوع.'], epiphany: ['Jesus is baptized in the Jordan by St. John.', 'يسوع اتعمد في الأردن على إيد يوحنا المعمدان.'],
    cana: ['His first miracle: water becomes wine at a wedding.', 'أول معجزة: الميه بقت خمر في فرح.'], temple: ['Mary and Joseph bring baby Jesus to God’s house.', 'مريم ويوسف قدّموا يسوع الطفل في بيت ربنا.'], egypt: ['The Holy Family comes to Egypt.', 'العيلة المقدسة جت مصر.'],
    annunciation: ['Gabriel tells St. Mary she will have Jesus.', 'غبريال بشّر العدرا إنها هتولد يسوع.'], cross: ['We honour the cross of Jesus, which St. Helena found.', 'بنكرّم صليب يسوع اللي لقته القديسة هيلانة.'], lazarus: ['Jesus calls Lazarus out of the grave.', 'يسوع نده لعازر من القبر.'],
    palm: ['Jesus enters Jerusalem and children wave palm branches.', 'يسوع دخل أورشليم والأطفال شايلين سعف.'], thu: ['Jesus washes His friends’ feet and gives them His Body and Blood.', 'يسوع غسل رجلين تلاميذه وإداهم جسده ودمه.'], fri: ['Jesus dies on the cross because He loves us.', 'يسوع مات على الصليب لأنه بيحبنا.'],
    sat: ['Jesus is in the tomb, and the church stays awake singing.', 'يسوع في القبر، والكنيسة سهرانة بتسبّح.'], easter: ['Christ is risen! The biggest feast of the year.', 'المسيح قام! أكبر عيد في السنة.'], thomas: ['Thomas sees Jesus and says, “My Lord and my God!”', 'توما شاف يسوع وقال: «ربي وإلهي!»'],
    ascension: ['Jesus goes up to heaven, forty days after He rose.', 'يسوع صعد للسما، بعد قيامته بأربعين يوم.'], pentecost: ['The Holy Spirit comes down on the disciples.', 'الروح القدس حل على التلاميذ.'], apostles: ['We remember St. Peter and St. Paul.', 'بنفتكر القديسين بطرس وبولس.'],
    transfiguration: ['Jesus shines like the sun on the mountain.', 'يسوع نوّر زي الشمس على الجبل.'], mary: ['St. Mary is taken up to heaven.', 'العدرا صعدت للسما.'], nayrouz: ['The Coptic year begins, and we remember the martyrs.', 'السنة القبطية بتبدأ، وبنفتكر الشهداء.']
  };
  const FAST = {
    nativity: ['We get our hearts ready for the birth of Jesus.', 'بنجهّز قلوبنا لميلاد يسوع.'], nineveh: ['Three days, like Jonah in the fish.', 'تلات أيام، زي يونان في بطن الحوت.'], lent: ['We fast with Jesus, who fasted forty days.', 'بنصوم مع يسوع اللي صام أربعين يوم.'],
    pascha: ['We walk with Jesus day by day to the cross.', 'بنمشي مع يسوع يوم بيوم لحد الصليب.'], apostles: ['The disciples fasted before they went out to teach.', 'التلاميذ صاموا قبل ما يخرجوا يبشّروا.'], mary: ['Fifteen days with St. Mary.', 'خمستاشر يوم مع العدرا.']
  };
  const L = () => uiLang === 'ar' ? 1 : 0, s = () => S[uiLang], N = n => num(n, uiLang);
  let at = null, shown = null, turn = 0; // the day on the page; the month on the calendar

  /* ---------- Dates in words ---------- */
  const say = (n, o) => new Intl.DateTimeFormat(uiLang === 'ar' ? 'ar-EG' : 'en-US', { timeZone: 'UTC', ...o }).format(n * 864e5);
  const month = m => CHURCH.MONTHS[m - 1][L()];
  const coptic = c => `${N(c.d)} ${month(c.m)} ${N(c.y)}`;
  const civil = n => say(n, { weekday: 'long', day: 'numeric', month: 'long', ...(CHURCH.greg(n).y !== CHURCH.greg(CHURCH.now()).y ? { year: 'numeric' } : {}) });
  const short = n => say(n, { day: 'numeric', month: 'short' });
  /* First and last day of the fast or season a day belongs to */
  function span(n) {
    const k = CHURCH.day(n).season; if (!k) return null;
    let a = n, b = n; while (CHURCH.day(a - 1).season === k) a--; while (CHURCH.day(b + 1).season === k) b++;
    return { k, a, b, day: n - a + 1, of: b - a + 1 };
  }
  const isFast = d => FAST[d.season] ? true : d.feast === 'epiphanyEve' || ((d.g.w === 3 || d.g.w === 5) && d.season !== 'fifty' && d.feast !== 'nativity' && d.feast !== 'epiphany');
  /* "Nativity Fast, day 32 of 43", with the feast first when there is one */
  function status(n) {
    const d = CHURCH.day(n), sp = span(n), out = [];
    if (d.feast && CHURCH.FEASTS[d.feast][L()] !== (sp && CHURCH.SEASONS[sp.k][L()])) out.push(CHURCH.FEASTS[d.feast][L()]);
    if (sp) out.push(`${CHURCH.SEASONS[sp.k][L()]}${uiLang === 'ar' ? '، ' : ', '}${s().dayOf(N(sp.day), N(sp.of))}`);
    else if (isFast(d) && !d.feast) out.push(d.g.w === 3 ? s().wed : s().fri);
    return out;
  }

  /* The month as a ring of glass, one pane a day: gold for feasts, deep colour for fasts, lit up to today */
  function wheel(n, big) {
    const c = CHURCH.coptic(n), first = n - c.d + 1, of = c.m < 13 ? 30 : CHURCH.coptic(first + 5).m === 13 ? 6 : 5, glass = GLASS[item(current)?.theme ?? 'courage'].panes, step = 360 / of;
    const pt = (r, a) => { const t = (a - 90) * Math.PI / 180; return `${(r * Math.cos(t)).toFixed(2)} ${(r * Math.sin(t)).toFixed(2)}`; };
    const panes = [...Array(of)].map((_, i) => {
      const d = CHURCH.day(first + i), gap = big ? .9 : 1.4, a = i * step + gap, b = (i + 1) * step - gap, now = i + 1 === c.d, R = now ? 95 : 90, r = 66;
      const lit = i < c.d, fill = d.feast && WHAT[d.feast] ? glass[1] : isFast(d) ? glass[0] : glass[3];
      return `<path d="M${pt(r, a)}A${r} ${r} 0 0 1 ${pt(r, b)}L${pt(R, b)}A${R} ${R} 0 0 0 ${pt(R, a)}z" fill="${now ? '#fff' : fill}" ${lit ? '' : 'opacity=".34"'}/>`;
    }).join('');
    return `<span class="wheel${big ? ' big' : ''}"><svg viewBox="-96 -96 192 192" aria-hidden="true">${panes}</svg><b>${N(c.d)}</b></span>`;
  }

  /* The top of the menu */
  function head() {
    const n = CHURCH.now(), c = CHURCH.coptic(n);
    return `<button class="daily" data-tab="calendar">${wheel(n)}<span><b>${month(c.m)} ${N(c.y)}</b><i>${civil(n)}</i>${status(n).map(x => `<em>${x}</em>`).join('')}</span></button>`;
  }
  /* The date line with arrows, shared by the readings and the Synaxarium */
  function dayBar(title) {
    const t = s(), c = CHURCH.coptic(at);
    return `<h1>${title}</h1><div class="daybar"><button class="round" data-day="${at - 1}" aria-label="${t.prev}">${I.back}</button><div><b>${coptic(c)}</b><span>${civil(at)}</span></div><button class="round" data-day="${at + 1}" aria-label="${t.next}">${I.go}</button></div>
      ${status(at).length ? `<p class="status">${status(at).join('<br>')}</p>` : ''}${at === CHURCH.now() ? '' : `<button class="link" data-day="${CHURCH.now()}">${t.back}</button>`}`;
  }

  /* ---------- Files ---------- */
  const got = {};
  const load = k => got[k] ??= fetch(`data/${k}.json?v=${VERSION}`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).catch(e => { delete got[k]; throw e; });

  /* ---------- Readings ---------- */
  /* "ROM.1:26-32;ROM.2:1-7" or "PSA.65:11,12" */
  const parse = ref => ref.split(';').map(x => { const [, b, c, v] = x.match(/^(\w+)\.(\d+):(.+)$/); return { b, c: +c, v: v.split(',').map(y => { const [p, q] = y.split('-').map(Number); return [p, q ?? p]; }) }; });
  function name(ref) {
    let last = ''; const dash = uiLang === 'ar' ? '\u200f-\u200f' : '–', comma = uiLang === 'ar' ? '، ' : ', ';
    return parse(ref).map(({ b, c, v }) => { const start = b === last ? '' : bookName(b) + ' '; last = b; return `${start}${N(chNo(b, c))}${colon(uiLang)}${v.map(([p, q]) => N(p) + (q > p ? dash + N(q) : '')).join(comma)}`; }).join(uiLang === 'ar' ? '؛ ' : '; ');
  }
  async function text(ref) {
    const t = s(), bits = parse(ref), data = await Promise.all(bits.map(x => file(x.b))), want = verseLang === 'all' ? ['cop', 'ar', 'en'] : [verseLang];
    const has = l => data.every((d, i) => bits[i].v.some(([p, q]) => d.t[l]?.[bits[i].c - 1]?.slice(p - 1, q).some(Boolean))), langs = want.filter(has);
    if (!langs.length) langs.push([uiLang, 'ar', 'en'].find(has) ?? 'en');
    const out = langs.map(l => { const html = bits.flatMap(({ c, v }, i) => v.flatMap(([p, q]) => (data[i].t[l]?.[c - 1] ?? []).slice(p - 1, q).map((x, k) => x && `<sup>${num(p + k, l)}</sup>${x}`))).filter(Boolean).join(' ');
      return html ? `<p class="lesson ${l}" lang="${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}">${html}</p>` : `<p>${t.gone}</p>`; }).join('');
    /* Our own words for this very passage, when we have them; if not, the words about its chapter */
    const own = await passage(bits), notes = own ? [own] : [];
    if (!own) bits.forEach(({ c, v }, i) => { const k = data[i].k[c - 1].filter(x => x.length > 5); for (const [p, q] of v) k.forEach((x, j) => { const end = k[j + 1]?.[0] ?? 999; if ((x[0] <= p && end > p) || (x[0] > p && x[0] <= q)) { if (!notes.includes(x)) notes.push(x); } }); });
    return { html: out, notes, own: !!own, go: `${bits[0].b}.${bits[0].c}.${bits[0].v[0][0]}`, psalm: bits[0].b === 'PSA' && bits[0].c < 151 ? agpeya(bits[0].c, bits[0].v[0][0]) : 0 };
  }
  async function passage(bits) {
    if (!/MAT|MRK|LUK|JHN/.test(bits[0].b)) return null;
    const all = await load('gospels'), sum = new Map; let of = 0;
    for (const { b, c, v } of bits) for (const [p, q] of v) { of += q - p + 1; for (const u of all[b] ?? []) { const same = u[0] === c ? Math.min(q, u[2]) - Math.max(p, u[1]) + 1 : 0; if (same > 0) sum.set(u, (sum.get(u) ?? 0) + same); } }
    const [u, n] = [...sum].sort((x, y) => y[1] - x[1])[0] ?? [];
    return u && n / of >= .5 ? [u[1], '', '', '', ...u.slice(3)] : null;
  }
  const meaning = notes => notes.map(x => `<p>${x[2 + L()] ? `<strong>${x[2 + L()]}</strong> ` : ''}${x[4 + L()]}</p>`).join('');
  const openIt = go => `<button class="link" data-open="${go}">${s().open}${I.go}</button>`;

  async function today(el) {
    const t = s(), mine = ++turn, day = CHURCH.day(at); let sections;
    try { sections = (await load('readings'))[day.key[0]][day.key[1]]; } catch { if (mine === turn) el.innerHTML = `${dayBar(t.today)}<p>${T[uiLang].offline}</p>`; return; }
    if (mine !== turn) return;
    const gospelIn = k => sections.find(x => x[0] === k)?.slice(1).find(x => x[0] === 'g'), main = ['l', '6', 'm', '1', '3', '9', '11'].map(gospelIn).find(Boolean) ?? sections.flatMap(x => x.slice(1)).find(x => x[0] === 'g');
    const part = k => k[0] === 'e' ? t.eve(t.parts[k.slice(1)]) : t.parts[k];
    let top; try { top = main && await text(main[1]); } catch { top = { html: `<p>${T[uiLang].offline}</p>`, notes: [] }; }
    if (mine !== turn) return;
    el.innerHTML = `${dayBar(t.today)}${main ? `<article class="gospel"><h2>${gospelIn('l') === main ? t.gospel : t.gospelOf}</h2><b class="cite">${name(main[1])}</b>${top.html}
        ${top.notes.length ? `<h3>${top.own ? t.means : t.about}</h3>${meaning(top.notes)}<h3>${t.act}</h3><p>${top.notes[0][6 + L()]}</p>` : ''}${top.go ? openIt(top.go) : ''}</article>` : ''}
      <h2>${t.rest}</h2>${sections.map(([k, ...all]) => { const rows = all.filter(x => x !== main); return rows.length ? `<h3>${part(k)}</h3>${rows.map(([kind, ref]) => `<details class="lec" data-ref="${ref}"><summary><span>${t.kinds[kind]}</span><b>${name(ref)}</b>${I.go}</summary><div></div></details>`).join('')}` : ''; }).join('')}`;
    el.querySelectorAll('.lec').forEach(x => x.addEventListener('toggle', () => fillIn(x)));
  }
  async function fillIn(x) {
    const box = x.lastElementChild; if (!x.open || box.firstChild) return;
    try {
      const r = await text(x.dataset.ref);
      box.innerHTML = `${r.html}${r.psalm ? `<p class="small">${T[uiLang].agpeya(N(r.psalm))}</p>` : ''}${r.notes.length ? `<h4>${r.own ? s().means : s().about}</h4>${meaning(r.notes)}` : ''}${openIt(r.go)}`;
    } catch { x.open = false; toast(T[uiLang].offline); }
  }

  /* ---------- Synaxarium ---------- */
  async function synax(el) {
    const t = s(), mine = ++turn, c = CHURCH.coptic(at); let all;
    try { all = (await load('synax'))[`${c.m}.${c.d}`]; } catch { if (mine === turn) el.innerHTML = `${dayBar(t.synax)}<p>${T[uiLang].offline}</p>`; return; }
    if (mine !== turn) return;
    el.innerHTML = `${dayBar(t.synax)}${all.map(x => `<article class="saint"><h2>${x[2 * L()]}</h2><p>${x[2 * L() + 1]}</p></article>`).join('')}
      <p class="small">${t.note}</p><a class="go full" href="https://www.copticchurch.net/synaxarium/${c.m}_${c.d}.html?lang=${uiLang}" target="_blank" rel="noopener">${t.full}</a>`;
  }

  /* ---------- Calendar ---------- */
  /* Everything important from today on, for a full year */
  function coming(now) {
    const out = []; let d0 = CHURCH.day(now - 1);
    for (let n = now; n < now + 366; n++) {
      const d = CHURCH.day(n);
      if (d.season !== d0.season && FAST[d.season]) { const sp = span(n); out.push({ n, end: sp.b, of: sp.of, name: CHURCH.SEASONS[d.season], what: FAST[d.season], fast: true }); }
      if (d.feast !== d0.feast && WHAT[d.feast]) out.push({ n, name: CHURCH.FEASTS[d.feast], what: WHAT[d.feast] });
      d0 = d;
    }
    return out;
  }
  function calendar(el) {
    const t = s(), now = CHURCH.now(), c = CHURCH.coptic(now); shown ??= { y: c.y, m: c.m };
    const first = CHURCH.fromCoptic(shown.y, shown.m, 1), after = shown.m === 13 ? CHURCH.fromCoptic(shown.y + 1, 1, 1) : first + (shown.m === 12 ? 30 : 30), len = after - first;
    const days = [...Array(len)].map((_, i) => CHURCH.day(first + i)), soon = coming(now), next = soon.find(x => !x.fast && x.n > now), pick = CHURCH.day(at), sun = CHURCH.dayNo(2026, 1, 4);
    const row = x => `<li><button data-pick="${x.n}"><time>${short(x.n)}</time><span><b>${x.name[L()]}</b><i>${x.what[L()]}</i><small>${x.fast ? `${t.until(short(x.n), short(x.end))}${uiLang === 'ar' ? '، ' : ', '}${t.days(x.of)}` : coptic(CHURCH.coptic(x.n))}</small></span><em>${t.in(x.n - now).replace(/\d+/g, N)}</em></button></li>`;
    el.innerHTML = `<h1>${t.calendar}</h1><div class="hero">${wheel(now, true)}<div><b>${coptic(c)}</b><span>${civil(now)}</span>${status(now).map(x => `<p class="status">${x}</p>`).join('')}${next ? `<p>${next.name[L()]}: ${t.in(next.n - now)[uiLang === 'en' ? 'toLowerCase' : 'toString']()}</p>` : ''}</div></div>
      <div class="daybar"><button class="round" data-month="-1" aria-label="${t.prevM}">${I.back}</button><div><b>${month(shown.m)} ${N(shown.y)}</b><span>${t.until(short(first), short(after - 1))}</span></div><button class="round" data-month="1" aria-label="${t.nextM}">${I.go}</button></div>
      <div class="cal">${[...Array(7)].map((_, i) => `<span>${say(sun + i, { weekday: uiLang === 'ar' ? 'narrow' : 'short' })}</span>`).join('')}${days.map((d, i) => { const st = status(d.n);
        return `<button data-pick="${d.n}" ${i ? '' : `style="grid-column-start:${d.g.w + 1}"`} class="${d.feast && WHAT[d.feast] ? 'feast' : isFast(d) ? 'fast' : ''}${d.n === now ? ' now' : ''}" aria-pressed="${d.n === at}" aria-label="${coptic(d.c)}, ${civil(d.n)}${st.length ? ', ' + st.join(', ') : ''}"><b>${N(d.c.d)}</b><i>${d.g.d === 1 ? short(d.n) : N(d.g.d)}</i></button>`; }).join('')}</div>
      <p class="key"><span class="feast"></span>${t.feast}<span class="fast"></span>${t.fast}</p>
      <div class="picked" id="picked"><b>${coptic(pick.c)}</b><span>${civil(at)}</span><p>${status(at).join('<br>') || t.none}</p>${WHAT[pick.feast] ? `<p>${WHAT[pick.feast][L()]}</p>` : ''}
        <div class="two"><button class="go" data-tab="today" data-day="${at}">${t.today === S.en.today ? 'Readings' : 'القراءات'}</button><button class="go quiet" data-tab="synax" data-day="${at}">${t.synax}</button></div></div>
      <h2>${t.coming}</h2><ol class="soon">${soon.map(row).join('')}</ol><p class="small">${t.rule}</p>`;
  }

  /* ---------- Moving around ---------- */
  function open(n) { at = n ? +n : CHURCH.now(); shown = null; }
  function pick(n) { at = +n; const c = CHURCH.coptic(at); shown = { y: c.y, m: c.m }; }
  function turnMonth(by) { let { y, m } = shown; m += by; if (m > 13) { m = 1; y++; } if (m < 1) { m = 13; y--; } shown = { y, m }; }
  const pages = { today, synax, calendar };
  return { S, open, pick, turnMonth, head, pages, render: (k, el) => { at ??= CHURCH.now(); return pages[k](el); } };
})();
