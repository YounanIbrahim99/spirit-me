/* The Coptic calendar: today's Coptic date, the feast or fast, and which readings belong to the day.
   Rules follow the Katameros project (MIT), checked against its own answers. */
'use strict';
const CHURCH = (() => {
  const MONTHS = [['Thout', 'توت'], ['Paopi', 'بابه'], ['Hathor', 'هاتور'], ['Koiahk', 'كيهك'], ['Tobi', 'طوبة'], ['Meshir', 'أمشير'], ['Paremhat', 'برمهات'], ['Paremoude', 'برمودة'], ['Pashons', 'بشنس'], ['Paoni', 'بؤونة'], ['Epip', 'أبيب'], ['Mesori', 'مسرى'], ['Little month', 'نسيء']];
  const FEASTS = {
    nativity: ['The Nativity (Christmas)', 'عيد الميلاد المجيد'], nativityEve: ['Eve of the Nativity', 'برامون الميلاد'], ascension: ['The Ascension', 'عيد الصعود'], pentecost: ['Pentecost', 'عيد العنصرة'], thomas: ['Thomas Sunday', 'أحد توما'],
    lazarus: ['Lazarus Saturday', 'سبت لعازر'], temple: ['Jesus enters the Temple', 'عيد دخول المسيح الهيكل'], egypt: ['Jesus enters Egypt', 'عيد دخول المسيح أرض مصر'], annunciation: ['The Annunciation', 'عيد البشارة'], cross: ['Feast of the Cross', 'عيد الصليب'],
    nineveh: ['Jonah’s Fast', 'صوم يونان'], jonah: ['Jonah’s Passover', 'فصح يونان'], palm: ['Palm Sunday', 'أحد الشعانين'], mon: ['Holy Monday', 'اثنين البصخة'], tue: ['Holy Tuesday', 'ثلاثاء البصخة'], wed: ['Holy Wednesday', 'أربعاء البصخة'], thu: ['Covenant Thursday', 'خميس العهد'], fri: ['Good Friday', 'الجمعة العظيمة'], sat: ['Bright Saturday', 'سبت النور'], easter: ['The Resurrection', 'عيد القيامة المجيد'],
    epiphanyEve: ['Eve of the Epiphany', 'برامون الغطاس'], epiphany: ['The Epiphany', 'عيد الغطاس'], cana: ['The wedding at Cana', 'عيد عرس قانا الجليل'], preSat: ['Saturday before the Great Lent', 'سبت الرفاع'], preSun: ['Sunday before the Great Lent', 'أحد الرفاع'],
    nayrouz: ['Nayrouz, the Coptic New Year', 'عيد النيروز'], circumcision: ['The Circumcision', 'عيد الختان'], apostles: ['Feast of the Apostles', 'عيد الرسل'], transfiguration: ['The Transfiguration', 'عيد التجلي'], mary: ['The Assumption of St. Mary', 'عيد صعود جسد العذراء']
  };
  const SEASONS = { nativity: ['Nativity Fast', 'صوم الميلاد'], lent: ['Great Lent', 'الصوم الكبير'], pascha: ['Holy Week', 'أسبوع الآلام'], fifty: ['The Holy Fifty Days', 'الخماسين المقدسة'], apostles: ['Apostles’ Fast', 'صوم الرسل'], mary: ['St. Mary’s Fast', 'صوم العذراء'], nineveh: ['Jonah’s Fast', 'صوم يونان'] };

  // Days are plain whole numbers, so summer time and time zones can't move a date
  const dayNo = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5);
  const greg = n => { const x = new Date(n * 864e5); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), w: x.getUTCDay() }; };
  const now = (d = new Date()) => dayNo(d.getFullYear(), d.getMonth() + 1, d.getDate());
  function coptic(n) {
    const r = n + 2440588 - 1825030, y = Math.floor((4 * r + 1463) / 1461), day = r - 365 * (y - 1) - Math.floor(y / 4);
    return { y, m: Math.floor(day / 30) + 1, d: day % 30 + 1 };
  }
  const fromCoptic = (y, m, d) => 1825030 - 2440588 + 365 * (y - 1) + Math.floor(y / 4) + 30 * (m - 1) + d - 1;
  function easter(y) {
    const x = (19 * (y % 19) + 16) % 30;
    return dayNo(y, 3, 31) + x + (2 * (y % 4) + 4 * (y % 7) + 6 * x) % 7 + 3;
  }
  const MOVING = { 39: 'ascension', 49: 'pentecost', 7: 'thomas', '-8': 'lazarus', '-69': 'nineveh', '-68': 'nineveh', '-67': 'nineveh', '-66': 'jonah', '-7': 'palm', '-6': 'mon', '-5': 'tue', '-4': 'wed', '-3': 'thu', '-2': 'fri', '-1': 'sat', 0: 'easter', '-57': 'preSat', '-56': 'preSun' };
  const FIXED = { '6.8': 'temple', '9.24': 'egypt', '7.29': 'annunciation', '7.10': 'cross', '1.17': 'cross', '1.18': 'cross', '1.19': 'cross', '5.10': 'epiphanyEve', '5.11': 'epiphany', '5.13': 'cana', '1.1': 'nayrouz', '5.6': 'circumcision', '11.5': 'apostles', '12.13': 'transfiguration', '12.16': 'mary' };
  const OWN = { nativity: 'Christmas', lazarus: 'LazarusSaturday', temple: 'TempleEntrance', egypt: 'EgyptEntrance', annunciation: 'Annunciation', jonah: 'FeastOfJonas', palm: 'PalmSunday', mon: 'PaschaMonday', tue: 'PaschaTuesday', wed: 'PaschaWednesday', thu: 'PaschaThursday', fri: 'PaschaFriday', sat: 'PaschaSaturday', easter: 'Easter', epiphanyEve: 'ParamounTheophany', preSat: 'GreatLentPreparationSaturday', preSun: 'GreatLentPreparationSunday' };

  function feastOf(n, g, c, e) {
    const jan6 = dayNo(g.y, 1, 6), w = greg(jan6).w;
    if (g.m === 1 && g.d === 7) return 'nativity';
    if (c.m === 4 && (n === jan6 || (n < jan6 && ((w === 0 && n >= jan6 - 2) || (w === 6 && n >= jan6 - 1))))) return 'nativityEve';
    if (c.m === 5) { const t = greg(n - c.d + 11).w; if ((t === 1 && (c.d === 8 || c.d === 9)) || (t === 0 && c.d === 9)) return 'epiphanyEve'; }
    const moving = MOVING[e], fixed = e >= -8 && e <= 0 ? null : FIXED[`${c.m}.${c.d}`];
    if (moving === 'ascension' || moving === 'pentecost' || moving === 'thomas' || moving === 'lazarus') return moving;
    return fixed && (!moving || ['temple', 'egypt', 'annunciation', 'cross'].includes(fixed)) ? fixed : moving ?? fixed ?? null;
  }
  /* Where the day's readings are kept in data/readings.json */
  function keyOf(n, g, c, e, feast) {
    const sunday = g.w === 0, nth = Math.ceil(c.d / 7), annual = ['a', `${c.m}.${c.d}`];
    if (c.m === 4 && sunday && c.d === 30) return annual;
    if (c.m === 4 && c.d === 29 && coptic(dayNo(g.y, 1, 7)).d === 28) return annual;
    // When the Nativity falls on a Monday, Koiahk borrows a Sunday from Hathor
    if (g.m !== 1 && sunday && greg(dayNo(g.y + 1, 1, 6)).w === 0) {
      if (c.m === 3 && c.d + 7 > 30) return ['s', '4.1'];
      if (c.m === 4) return ['s', `4.${nth + 1}`];
    }
    if (feast === 'nativityEve') return ['a', '4.28'];
    if (feast === 'cross') return ['f', c.m === 1 && c.d > 17 ? `FeastOfTheCross${c.d - 16}` : 'FeastOfTheCross'];
    if (feast === 'nineveh') return ['f', `FastOfNinevah${e + 70}`];
    if (feast === 'nayrouz' || feast === 'epiphany' || feast === 'cana') return annual;
    if (OWN[feast]) return ['f', OWN[feast]];
    if (e >= -55 && e <= -9) return ['l', `${Math.floor((e + 55) / 7) + 1}.${g.w}`];
    if (e > 0 && e <= 49) return ['p', `${Math.floor(e / 7) + (sunday ? 0 : 1)}.${g.w}`];
    if (c.d === 29 && sunday && c.m !== 5 && c.m !== 6) return ['f', '29OfMonth'];
    return sunday ? ['s', `${c.m}.${nth}`] : annual;
  }
  function seasonOf(n, g, c, e) {
    if (e >= -69 && e <= -67) return 'nineveh';
    if (e >= -55 && e <= -8) return 'lent';
    if (e >= -7 && e < 0) return 'pascha';
    if (e >= 0 && e <= 49) return 'fifty';
    if (e > 49 && (c.m < 11 || (c.m === 11 && c.d < 5)) && c.m > 8) return 'apostles';
    if (c.m === 12 && c.d < 16) return 'mary';
    if ((c.m === 3 && c.d >= 16) || (c.m === 4 && (g.m > 10 || g.d < 7))) return 'nativity';
    return null;
  }
  function day(n) {
    const g = greg(n), c = coptic(n), e = n - easter(g.y), feast = feastOf(n, g, c, e);
    return { n, g, c, e, feast, season: seasonOf(n, g, c, e), key: keyOf(n, g, c, e, feast) };
  }
  return { day, now, dayNo, greg, coptic, fromCoptic, easter, MONTHS, FEASTS, SEASONS };
})();
