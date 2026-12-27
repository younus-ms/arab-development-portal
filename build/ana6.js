/* ============================================================
   Analyses — section I: concentration and standing in the region
   Every figure is computed at render time from the snapshot.
   ============================================================ */
var SI = { en: 'I. Concentration and standing', ar: 'ط. التركّز والترتيب' };

function sharesAt(k, y) {
  var out = [], t = 0;
  D.countryOrder.forEach(function (iso) {
    if (iso === 'ARAB') return;
    var v = valAt(k, iso, y);
    if (v !== null && v > 0) { out.push({ iso: iso, v: v }); t += v; }
  });
  if (!t) return { list: [], total: 0 };
  out.forEach(function (o) { o.s = o.v / t * 100; });
  out.sort(function (a, b) { return b.s - a.s; });
  return { list: out, total: t };
}
function concStats(k, y) {
  var s = sharesAt(k, y), list = s.list, hhi = 0, cum = 0, need = null;
  list.forEach(function (o) { hhi += o.s * o.s; });
  for (var i = 0; i < list.length; i++) { cum += list[i].s; if (need === null && cum >= 80) need = i + 1; }
  return { list: list, n: list.length, top3: list.slice(0, 3).reduce(function (a, o) { return a + o.s; }, 0), hhi: hhi, eff: hhi ? 10000 / hhi : null, need80: need, total: s.total };
}

/* ---------- I1: GDP concentration ---------- */
push(SI, 'conc-gdp', function () {
  var c = concStats('TotalGDP', 2024), t = c.list[0];
  return {
    title: L('Three economies hold ' + inum(c.top3, 0) + '% of Arab GDP', 'تلات اقتصادات بتملك ' + inum(c.top3, 0) + '% من ناتج المنطقة'),
    figs: [
      [L('Countries', 'الدول'), String(c.n)],
      [L('Top three', 'التلاتة الأوائل'), pct(c.top3, 1)],
      [L('Largest: ' + shortC(t.iso), 'الأكبر: ' + shortC(t.iso)), pct(t.s, 1)],
      [L('Effective number of economies', 'العدد الفعّال للاقتصادات'), inum(c.eff, 1)],
      [L('Countries for 80%', 'دول للـ80%'), String(c.need80)]
    ],
    rows: c.list.slice(0, 5).map(function (o) { return [shortC(o.iso), inum(o.v, 1) + L(' bn USD — ', ' مليار دولار — ') + pct(o.s, 1)]; }),
    formula: 'HHI = Σ s² = ' + inum(c.hhi, 0) + '; ' + L('effective number', 'العدد الفعّال') + ' = 10000 / ' + inum(c.hhi, 0) + ' = ' + inum(c.eff, 1),
    assumption: L('All countries at one year (2024) in current dollars, so exchange-rate moves shift the shares; the effective number treats the shares as if they were a market with ' + c.eff.toFixed(1) + ' equal players.', 'كل الدول في سنة واحدة (2024) بالدولار الجاري، فحركة سعر الصرف بتغيّر الحصص؛ والعدد الفعّال بيتعامل مع الحصص كأنها سوق فيه ' + inum(c.eff, 1) + ' لاعبين متساويين.'),
    concl: L('' + c.need80 + ' of ' + c.n + ' countries account for four fifths of the region\'s output, and the effective number of economies is ' + inum(c.eff, 1) + ' — so a "regional average" here is mostly ' + shortC(c.list[0].iso) + ' plus a few others. Egypt at ' + pct((function () { var e = c.list.filter(function (o) { return o.iso === 'EGY'; })[0]; return e ? e.s : 0; })(), 1) + ' is the third largest and the only one of the top three that is also a large population.', '' + c.need80 + ' من ' + c.n + ' دولة بيمثلوا أربعة أخماس ناتج المنطقة، والعدد الفعّال للاقتصادات ' + inum(c.eff, 1) + ' — فـ«متوسط المنطقة» هنا هو أساساً ' + shortC(c.list[0].iso) + ' وكام دولة معاها. مصر بـ' + pct((function () { var e = c.list.filter(function (o) { return o.iso === 'EGY'; })[0]; return e ? e.s : 0; })(), 1) + ' تالت أكبر اقتصاد وهي الوحيدة في التلاتة الكبار اللي عندها سكان كبار كمان.'),
    exp: {
      what: L('How unevenly the region\'s output is spread, and how many countries make up most of it.', 'قد إيه ناتج المنطقة موزّع بشكل غير متساوٍ، وكام دولة بتعمل معظمه.'),
      analogy: L('Like a football league where three clubs hold four fifths of the points.', 'زي دوري فيه تلات أندية بيملكوا أربعة أخماس النقط.'),
      where: L('IMF GDP in current dollars at one common year (2024).', 'الناتج من صندوق النقد بالدولار الجاري في سنة واحدة (2024).'),
      why: L('It tells you how much a regional total is worth as a description.', 'بيقولك الإجمالي الإقليمي بيساوي إيه كوصف.')
    }
  };
});

/* ---------- I2: population concentration ---------- */
push(SI, 'conc-pop', function () {
  var c = concStats('Population', 2025), t = c.list[0];
  var eg = c.list.filter(function (o) { return o.iso === 'EGY'; })[0];
  return {
    title: L('One in four people in the region lives in Egypt', 'واحد من كل أربعة في المنطقة عايش في مصر'),
    figs: [
      [L('Countries', 'الدول'), String(c.n)],
      [L('Top three', 'التلاتة الأوائل'), pct(c.top3, 1)],
      [L('Egypt', 'مصر'), pct(eg.s, 1)],
      [L('Effective number of countries', 'العدد الفعّال للدول'), inum(c.eff, 1)],
      [L('Countries for 80%', 'دول للـ80%'), String(c.need80)]
    ],
    rows: c.list.slice(0, 5).map(function (o) { return [shortC(o.iso), inum(o.v / 1e6, 1) + L(' million — ', ' مليون — ') + pct(o.s, 1)]; }),
    formula: 's = ' + inum(eg.v, 0) + ' / ' + inum(c.total, 0) + ' = ' + inum(eg.s / 100, 4),
    assumption: L('Population is a mid-year count for 2025, the last year every country reports; the region here is the sum of the 22 states, not the portal\'s own aggregate.', 'السكان عدد منتصف 2025، آخر سنة بتُبلّغ فيها كل الدول؛ والمنطقة هنا مجموع الدول الـ22 وليس تجميع البوابة.'),
    concl: L('Population is far less concentrated than output: the effective number of countries is ' + inum(c.eff, 1) + ' against ' + inum(concStats('TotalGDP', 2024).eff, 1) + ' for GDP. Egypt\'s ' + pct(eg.s, 1) + ' makes it the largest single market in the region, which is the one ranking where it leads without qualification.', 'السكان أقل تركّزاً بكثير من الناتج: العدد الفعّال للدول ' + inum(c.eff, 1) + ' مقابل ' + inum(concStats('TotalGDP', 2024).eff, 1) + ' للناتج. حصة مصر ' + pct(eg.s, 1) + ' بتخليها أكبر سوق مفرد في المنطقة، وهو الترتيب الوحيد اللي بتتصدره من غير تحفّظ.'),
    exp: {
      what: L('How the region\'s 503 million people are spread across its 22 states.', 'إزاي سكان المنطقة الـ503 مليون متوزعين على 22 دولة.'),
      analogy: L('Like a building where one flat has a quarter of the residents.', 'زي عمارة شقة واحدة فيها ربع السكان.'),
      where: L('World Bank population, 2025.', 'سكان البنك الدولي، 2025.'),
      why: L('Market size, labour supply and water demand all start from this number.', 'حجم السوق وعرض العمل والطلب على المياه كلهم بيبدأوا من الرقم ده.')
    }
  };
});

/* ---------- I3: emissions concentration ---------- */
push(SI, 'conc-emissions', function () {
  var c = concStats('CarbonEmissions', 2020), eg = c.list.filter(function (o) { return o.iso === 'EGY'; })[0];
  return {
    title: L('Egypt emits ' + pct(eg.s, 1) + ' of the region\'s greenhouse gases, second after ' + shortC(c.list[0].iso), 'مصر بتنبعث ' + pct(eg.s, 1) + ' من غازات المنطقة، التانية بعد ' + shortC(c.list[0].iso)),
    figs: [
      [L('Countries', 'الدول'), String(c.n)],
      [L('Top three', 'التلاتة الأوائل'), pct(c.top3, 1)],
      [L('Egypt', 'مصر'), pct(eg.s, 1)],
      [L('Egypt emissions', 'انبعاثات مصر'), fv('CarbonEmissions', eg.v)],
      [L('Effective number', 'العدد الفعّال'), inum(c.eff, 1)]
    ],
    rows: c.list.slice(0, 4).map(function (o) { return [shortC(o.iso), inum(o.v, 0) + L(' Mt CO2e — ', ' مليون طن — ') + pct(o.s, 1)]; }),
    formula: 's = ' + inum(eg.v, 1) + ' / ' + inum(c.total, 1) + ' = ' + inum(eg.s / 100, 4),
    assumption: L('The 2020 year is the last one published; the unit is million tonnes of CO2 equivalent, as the catalogue describes it, not the "kt CO2" label on the API (see the data-quality register).', 'سنة 2020 هي آخر سنة منشورة؛ والوحدة مليون طن مكافئ CO2 كما يصفها الدليل، وليست "kt CO2" المكتوبة على الواجهة (راجع سجل جودة البيانات).'),
    concl: L('Emissions are concentrated like output, not like population: ' + inum(c.need80, 0) + ' countries produce 80% of them and Egypt\'s ' + pct(eg.s, 1) + ' is the second largest share. Since Egypt\'s population share is ' + pct(concStats('Population', 2025).list.filter(function (o) { return o.iso === 'EGY'; })[0].s, 1) + ', its emissions share is roughly proportional to its people, unlike the Gulf states whose shares are far above theirs.', 'الانبعاثات مركّزة زي الناتج مش زي السكان: ' + inum(c.need80, 0) + ' دولة بتنتج 80% منها، وحصة مصر ' + pct(eg.s, 1) + ' هي التانية. وبما أن حصة مصر من السكان ' + pct(concStats('Population', 2025).list.filter(function (o) { return o.iso === 'EGY'; })[0].s, 1) + '، فحصة انبعاثاتها قريبة من نسبة سكانها، على عكس دول الخليج اللي حصصها أعلى بكتير من سكانها.'),
    exp: {
      what: L('Which countries produce the region\'s greenhouse gases and in what share.', 'أنهي دول بتنتج غازات الدفيئة في المنطقة وبأي حصة.'),
      analogy: L('Like a building\'s electricity bill, where two flats pay half of it.', 'زي فاتورة كهرباء عمارة، شقتين بيدفعوا نصها.'),
      where: L('UNEP emissions as republished by the portal, 2020, million tonnes CO2 equivalent.', 'انبعاثات برنامج البيئة كما تعيد البوابة نشرها، 2020، مليون طن مكافئ.'),
      why: L('A per-country share is the number any climate commitment has to start from.', 'حصة كل دولة هي الرقم اللي أي التزام مناخي بيبدأ منه.')
    }
  };
});

/* ---------- I4: investment is the most concentrated flow ---------- */
push(SI, 'conc-fdi', function () {
  var c = concStats('FDI', 2024), least = null;
  D.indicatorOrder.forEach(function (k) {
    if (k === 'CPI' || k === 'FDI') return;
    var y = lastMeasured(k, 'EGY');
    var cc = concStats(k, y === null ? 2024 : y);
    if (cc.n >= 15 && (!least || cc.eff > least.eff)) least = { k: k, eff: cc.eff, top3: cc.top3, n: cc.n };
  });
  return {
    title: L('Foreign investment is the most concentrated flow in the snapshot', 'الاستثمار الأجنبي أكثر تدفق مركّز في اللقطة'),
    figs: [
      [L('Countries reporting 2024', 'دول أبلغت 2024'), String(c.n)],
      [L('Top three share', 'حصة التلاتة الأوائل'), pct(c.top3, 1)],
      [L('Effective number', 'العدد الفعّال'), inum(c.eff, 2)],
      [L('Least concentrated indicator', 'أقل مؤشر تركّزاً'), indTitle(least.k)],
      [L('Its effective number', 'عدده الفعّال'), inum(least.eff, 1)]
    ],
    rows: c.list.slice(0, 4).map(function (o) { return [shortC(o.iso), inum(o.v, 0) + L(' mn USD — ', ' مليون دولار — ') + pct(o.s, 1)]; }),
    formula: 'HHI = ' + inum(c.hhi, 0) + '; ' + L('effective number', 'العدد الفعّال') + ' = 10000 / ' + inum(c.hhi, 0) + ' = ' + inum(c.eff, 2),
    assumption: L('Flows are compared at one year; a single large deal moves the shares more than any structural difference between the countries.', 'التدفقات مقارنة في سنة واحدة؛ صفقة كبيرة واحدة بتحرّك الحصص أكتر من أي فرق هيكلي بين الدول.'),
    concl: L('At an effective number of ' + inum(c.eff, 1) + ' the region\'s investment behaves like ' + inum(c.eff, 1) + ' equal recipients, against ' + inum(least.eff, 1) + ' for ' + indTitle(least.k) + '. That is why one country\'s deal can move the regional total by a third in a single year, and why investment figures should never be read as a regional average.', 'بعدد فعّال ' + inum(c.eff, 1) + ' استثمار المنطقة بيتصرف كأن فيه ' + inum(c.eff, 1) + ' مستقبلين متساويين، مقابل ' + inum(least.eff, 1) + ' في ' + indTitle(least.k) + '. وده سبب إن صفقة دولة واحدة تقدر تحرّك إجمالي المنطقة بالتلت في سنة، وإن أرقام الاستثمار مينفعش تتقرأ كمتوسط إقليمي.'),
    exp: {
      what: L('Whether investment money is spread across the region or lands in a few countries.', 'هل فلوس الاستثمار متوزعة على المنطقة ولا بتنزل في كام دولة.'),
      analogy: L('Like donations to a charity that arrive almost entirely in three envelopes.', 'زي تبرعات لجمعية بتوصل تقريباً كلها في تلات ظروف.'),
      where: L('UNCTAD investment flows for 2024, the last year with broad coverage.', 'تدفقات الاستثمار من الأونكتاد لسنة 2024، آخر سنة بتغطية واسعة.'),
      why: L('It decides whether an average means anything at all.', 'بيحدد إذا كان المتوسط معناه حاجة أصلاً.')
    }
  };
});

/* ---------- I5: which indicators are most concentrated ---------- */
push(SI, 'conc-ranking', function () {
  var rows = [];
  D.indicatorOrder.forEach(function (k) {
    if (k === 'CPI') return;
    var y = 2024, cc = concStats(k, y);
    if (cc.n < 12) { y = 2020; cc = concStats(k, y); }
    if (cc.n >= 12) rows.push({ k: k, y: y, eff: cc.eff, top3: cc.top3, n: cc.n });
  });
  rows.sort(function (a, b) { return a.eff - b.eff; });
  var top = rows.slice(0, 3), bottom = rows.slice(-3).reverse();
  return {
    title: L('Money concentrates, health does not', 'الفلوس بتتركّز، والصحة لأ'),
    figs: top.map(function (r) { return [indTitle(r.k), inum(r.eff, 1) + ' ' + L('effective', 'فعّال')]; }),
    rows: bottom.map(function (r) { return [indTitle(r.k), inum(r.eff, 1) + ' ' + L('effective; top three hold ', 'فعّال؛ التلاتة الأوائل بيملكوا ') + pct(r.top3, 0)]; }),
    formula: L('effective number = 10000 / Σ s² for each indicator, at the last year with at least 12 countries; the index (CPI) is excluded because its values are not shares of anything',
      'العدد الفعّال = 10000 / Σ s² لكل مؤشر، في آخر سنة فيها 12 دولة على الأقل؛ والرقم القياسي مستبعد لأن قيمه ليست حصصاً من شيء'),
    assumption: L('Shares of a percentage indicator (vaccination coverage, mortality) are shares of a sum that has no economic meaning; they measure how evenly a burden is spread, not who is rich.', 'حصص مؤشر نسبي (تغطية تطعيم، وفيات) هي حصص من مجموع ماله معنى اقتصادي؛ بتقيس توزّع العبء مش مين غني.'),
    concl: L('Investment, exports and imports behave like markets with ' + inum(top[0].eff, 1) + ' to ' + inum(top[2].eff, 1) + ' equal players, while vaccination coverage and overweight behave like ' + inum(bottom[0].eff, 1) + ' to ' + inum(bottom[2].eff, 1) + '. A concentration figure is therefore a statement about the indicator, not about the region: reading it as inequality would be a mistake this app does not make.', 'الاستثمار والصادرات والواردات بيتصرفوا كأسواق فيها ' + inum(top[0].eff, 1) + ' إلى ' + inum(top[2].eff, 1) + ' لاعب متساوي، بينما تغطية التطعيم وزيادة الوزن بيتصرفوا كأن فيهم ' + inum(bottom[0].eff, 1) + ' إلى ' + inum(bottom[2].eff, 1) + '. فمؤشر التركّز كده بيوصف المؤشر نفسه مش المنطقة: قراءته كتفاوت غلط والتطبيق مش بيعمله.'),
    exp: {
      what: L('A single measure of evenness, applied to every indicator in the snapshot.', 'مقياس واحد للتوزيع المتساوي، مطبّق على كل مؤشر في اللقطة.'),
      analogy: L('Like a microphone sensitivity dial: it tells you how peaked the sound is, not what the sound means.', 'زي مؤشر حساسية ميكروفون: بيقولك الصوت مدبب قد إيه، مش معناه إيه.'),
      where: L('All indicators at their last year with at least 12 reporting countries.', 'كل المؤشرات في آخر سنة فيها 12 دولة على الأقل.'),
      why: L('It stops a technical number being read as a social judgement.', 'بيمنع قراءة رقم تقني كحكم اجتماعي.')
    }
  };
});

/* ---------- I6: output weight against population weight ---------- */
push(SI, 'conc-weight', function () {
  var g = sharesAt('TotalGDP', 2024), p = sharesAt('Population', 2025);
  var map = {}, rows = [];
  g.list.forEach(function (o) { map[o.iso] = { g: o.s }; });
  p.list.forEach(function (o) { if (map[o.iso]) map[o.iso].p = o.s; });
  Object.keys(map).forEach(function (iso) {
    if (map[iso].p) rows.push({ iso: iso, g: map[iso].g, p: map[iso].p, r: map[iso].g / map[iso].p });
  });
  rows.sort(function (a, b) { return b.r - a.r; });
  var eg = rows.filter(function (r) { return r.iso === 'EGY'; })[0];
  return {
    title: L('Egypt produces ' + inum(eg.r, 2) + ' units of output per unit of population share', 'مصر بتنتج ' + inum(eg.r, 2) + ' وحدة ناتج لكل وحدة من حصتها السكانية'),
    figs: [
      [L('Egypt output share', 'حصة مصر من الناتج'), pct(eg.g, 1)],
      [L('Egypt population share', 'حصة مصر من السكان'), pct(eg.p, 1)],
      [L('Ratio', 'النسبة'), inum(eg.r, 2) + '×'],
      [L('Highest ratio: ' + shortC(rows[0].iso), 'أعلى نسبة: ' + shortC(rows[0].iso)), inum(rows[0].r, 1) + '×'],
      [L('Lowest: ' + shortC(rows[rows.length - 1].iso), 'أقل نسبة: ' + shortC(rows[rows.length - 1].iso)), inum(rows[rows.length - 1].r, 2) + '×']
    ],
    rows: rows.slice(0, 3).concat([eg]).map(function (r) { return [shortC(r.iso), pct(r.g, 1) + L(' of output on ', ' من الناتج مقابل ') + pct(r.p, 1) + L(' of people', ' من السكان')]; }),
    formula: 'ratio = ' + inum(eg.g, 2) + ' / ' + inum(eg.p, 2) + ' = ' + inum(eg.r, 3),
    assumption: L('Output in current dollars and population in the same year; a ratio below 1 means the country\'s people are a larger share of the region than its production.', 'الناتج بالدولار الجاري والسكان في نفس السنة؛ نسبة أقل من 1 معناها إن سكان الدولة حصة أكبر من إنتاجها في المنطقة.'),
    concl: L('A ratio of ' + inum(eg.r, 2) + ' puts Egypt in the bottom group: its people are ' + pct(eg.p, 1) + ' of the region and its output ' + pct(eg.g, 1) + '. The top of this table (' + shortC(rows[0].iso) + ' at ' + inum(rows[0].r, 1) + '×) is the mirror image, which is the single clearest fact about the region\'s economy in this snapshot.', 'نسبة ' + inum(eg.r, 2) + ' بتحط مصر في المجموعة الأخيرة: سكانها ' + pct(eg.p, 1) + ' من المنطقة وناتجها ' + pct(eg.g, 1) + '. أعلى الجدول (' + shortC(rows[0].iso) + ' بـ' + inum(rows[0].r, 1) + '×) هو الصورة المعاكسة، وهي أوضح حقيقة واحدة عن اقتصاد المنطقة في اللقطة دي.'),
    exp: {
      what: L('Each country\'s share of regional output divided by its share of regional people.', 'حصة كل دولة من ناتج المنطقة مقسومة على حصتها من سكانها.'),
      analogy: L('Like comparing how much each flat in a building pays towards the building fund with how many people live in it.', 'زي مقارنة مساهمة كل شقة في صندوق العمارة بعدد سكانها.'),
      where: L('GDP 2024 and population 2025 from the portal\'s IMF and World Bank series.', 'الناتج 2024 والسكان 2025 من سلسلتي صندوق النقد والبنك الدولي عبر البوابة.'),
      why: L('It is the fastest way to see which economies carry the region and which carry its people.', 'أسرع طريقة تشوف مين بيشيل اقتصاد المنطقة ومين بيشيل سكانها.')
    }
  };
});

/* ---------- I7: the median country against the regional aggregate ---------- */
push(SI, 'conc-median-aggregate', function () {
  var rows = [];
  D.indicatorOrder.forEach(function (k) {
    var y = lastMeasured(k, 'EGY');
    var agg = valAt(k, 'ARAB', y === null ? 2024 : y);
    var L2 = latestList(k).map(function (o) { return o.v; });
    if (agg === null || L2.length < 10) return;
    var m = med(L2);
    rows.push({ k: k, agg: agg, med: m, d: (m / agg - 1) * 100 });
  });
  var sorted = rows.slice().sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); });
  var over = rows.filter(function (r) { return r.d > 0; }).length;
  return {
    title: L('The median country and the regional total disagree on ' + rows.length + ' indicators', 'الدولة الوسيطة وإجمالي المنطقة بيختلفوا في ' + rows.length + ' مؤشر'),
    figs: [
      [L('Indicators compared', 'مؤشرات مقارنة'), String(rows.length)],
      [L('Median above the aggregate', 'الوسيط أعلى من الإجمالي'), String(over)],
      [L('Median below', 'الوسيط أقل'), String(rows.length - over)],
      [L('Largest disagreement', 'أكبر اختلاف'), indTitle(sorted[0].k)],
      [L('Gap', 'الفرق'), sgn(sorted[0].d, 0) + '%']
    ],
    rows: sorted.slice(0, 5).map(function (r) { return [indTitle(r.k), L('aggregate ', 'الإجمالي ') + fmtK(r.k, r.agg) + L(' vs median ', ' مقابل الوسيط ') + fmtK(r.k, r.med)]; }),
    formula: L('gap = median(latest value per country) / portal aggregate − 1, for every indicator where both exist',
      'الفرق = وسيط(آخر قيمة لكل دولة) / تجميع البوابة − 1، لكل مؤشر موجود فيه الاتنين'),
    assumption: L('The median weights every country equally and the aggregate weights by size, so the two answer different questions; where the indicator is a ratio (a percentage, a per-capita value) the aggregate is a weighted average, not a sum.', 'الوسيط بيعطي كل دولة نفس الوزن والإجمالي بيوزن بالحجم، فالاتنين بيجاوبوا على سؤالين مختلفين؛ ولما المؤشر يكون نسبة (مئوية أو للفرد) فالإجمالي متوسط موزون مش مجموع.'),
    concl: L('On ' + over + ' of ' + rows.length + ' indicators the typical country is above the regional figure and on ' + (rows.length - over) + ' below, because the aggregate is dominated by the largest members. A sentence that begins "the Arab region has…" describes a weighted average, not the country most readers picture — and the largest disagreement, on ' + indTitle(sorted[0].k) + ', is ' + inum(Math.abs(sorted[0].d), 0) + '% between the two.', 'في ' + over + ' من ' + rows.length + ' مؤشر الدولة النموذجية فوق رقم المنطقة وفي ' + (rows.length - over) + ' تحته، لأن الإجمالي مسيطر عليه من الأعضاء الكبار. أي جملة بتبدأ «المنطقة العربية فيها…» بتوصف متوسطاً موزوناً مش الدولة اللي القارئ بيتخيلها.'),
    exp: {
      what: L('Whether the typical country looks like the regional total.', 'هل الدولة النموذجية شكلها زي إجمالي المنطقة.'),
      analogy: L('Like a class average pulled up by three high scorers: the average is not the typical pupil.', 'زي متوسط فصل بيسحبه تلات طلبة شاطرين: المتوسط مش الطالب النموذجي.'),
      where: L('Every indicator where the portal publishes both a regional aggregate and country values.', 'كل مؤشر تنشر فيه البوابة تجميعاً إقليمياً وقيم دول.'),
      why: L('It prevents a regional number being quoted as if it described most countries.', 'بيمنع الاستشهاد برقم إقليمي كأنه بيوصف معظم الدول.')
    }
  };
});

/* ---------- I8: how wide the size range is ---------- */
push(SI, 'conc-size-range', function () {
  var c = concStats('TotalGDP', 2024), big = c.list[0], small = c.list[c.list.length - 1];
  var one = 0;
  c.list.forEach(function (o) { if (o.s >= 1) one++; });
  var p = concStats('Population', 2025);
  var pbig = p.list[0], psmall = p.list[p.list.length - 1];
  return {
    title: L('The largest economy is ' + inum(big.v / small.v, 0) + ' times the smallest', 'أكبر اقتصاد ' + inum(big.v / small.v, 0) + ' ضعف أصغر واحد'),
    figs: [
      [L('Largest', 'الأكبر'), shortC(big.iso) + ' — ' + inum(big.v, 1) + L(' bn USD', ' مليار دولار')],
      [L('Smallest', 'الأصغر'), shortC(small.iso) + ' — ' + inum(small.v, 1) + L(' bn USD', ' مليار دولار')],
      [L('Ratio', 'النسبة'), inum(big.v / small.v, 0) + '×'],
      [L('Countries at 1% or more', 'دول عند 1% أو أكثر'), one + ' / ' + c.n],
      [L('Population ratio', 'نسبة السكان'), inum(pbig.v / psmall.v, 0) + '×']
    ],
    rows: [
      [L('Output of the smallest five', 'ناتج أصغر خمس دول'), inum(c.list.slice(-5).reduce(function (a, o) { return a + o.v; }, 0), 1) + L(' bn USD', ' مليار دولار')],
      [L('Output of the largest', 'ناتج الأكبر'), inum(big.v, 1) + L(' bn USD', ' مليار دولار')],
      [L('Countries below 1% of output', 'دول تحت 1% من الناتج'), String(c.n - one)]
    ],
    formula: 'range = ' + inum(big.v, 1) + ' / ' + inum(small.v, 1) + ' = ' + inum(big.v / small.v, 1),
    assumption: L('Current dollars at 2024; the smallest economy\'s figure is a model estimate with wider error than the largest, so the ratio is a magnitude, not a precise multiple.', 'دولار جاري في 2024؛ رقم أصغر اقتصاد تقدير نموذجي بخطأ أوسع من الأكبر، فالنسبة مقدار مش مضاعف دقيق.'),
    concl: L('Output spans a factor of ' + inum(big.v / small.v, 0) + ' while population spans ' + inum(pbig.v / psmall.v, 0) + ': ' + (c.n - one) + ' of the ' + c.n + ' economies are under 1% of the regional total. A regional average is therefore a weighted statistic over a distribution with no typical member, and any per-country policy comparison has to say which end it is talking about.', 'الناتج بيمتد على معامل ' + inum(big.v / small.v, 0) + ' بينما السكان على ' + inum(pbig.v / psmall.v, 0) + ': ' + (c.n - one) + ' من ' + c.n + ' اقتصاد تحت 1% من إجمالي المنطقة. فمتوسط المنطقة إحصاء موزون على توزيع بلا عضو نموذجي، وأي مقارنة سياسات بين الدول لازم تقول بتتكلم عن أنهي طرف.'),
    exp: {
      what: L('The distance between the biggest and smallest economies, and how many sit below one percent.', 'المسافة بين أكبر وأصغر اقتصاد، وكام واحد تحت الواحد في المية.'),
      analogy: L('Like a street where one building is a tower and the rest are shops.', 'زي شارع فيه برج واحد والباقي محلات.'),
      where: L('GDP and population for 2024 and 2025.', 'الناتج والسكان لـ2024 و2025.'),
      why: L('It sets the scale for every regional comparison in the app.', 'بيحدد المقياس لأي مقارنة إقليمية في التطبيق.')
    }
  };
});

/* ---------- I9: is the region's output concentrating over time? ---------- */ push(SI, 'conc-over-time', function () {   var a = concStats('TotalGDP', 1990), b = concStats('TotalGDP', 2024);   var a10 = concStats('TotalGDP', 2000);   return {     title: L('Regional output concentrated between 1990 and 2024', 'ناتج المنطقة زاد تركّزه بين 1990 و2024'),     figs: [       [L('Top three 1990', 'التلاتة الأوائل 1990'), pct(a.top3, 1)],       [L('Top three 2000', 'التلاتة الأوائل 2000'), pct(a10.top3, 1)],       [L('Top three 2024', 'التلاتة الأوائل 2024'), pct(b.top3, 1)],       [L('Change 1990–2024', 'التغير 1990–2024'), sgn(b.top3 - a.top3, 1) + L(' points', ' نقطة')],       [L('Effective number 1990 → 2024', 'العدد الفعّال 1990 → 2024'), inum(a.eff, 1) + ' → ' + inum(b.eff, 1)]     ],     rows: [       [L('Largest 1990', 'الأكبر 1990'), shortC(a.list[0].iso) + ' — ' + pct(a.list[0].s, 1)],       [L('Largest 2024', 'الأكبر 2024'), shortC(b.list[0].iso) + ' — ' + pct(b.list[0].s, 1)],       [L('Countries for 80% then and now', 'دول الـ80% وقتها والآن'), a.need80 + ' → ' + b.need80]     ],     formula: 'Δ = ' + inum(b.top3, 2) + '% − ' + inum(a.top3, 2) + '% = ' + inum(b.top3 - a.top3, 2) + ' ' + L('points', 'نقطة'),     assumption: L('Current dollars at three dates: part of the movement is exchange rates and oil prices, not real output, and the 1990 set has fewer reporting countries.', 'دولار جاري في تلات تواريخ: جزء من الحركة أسعار صرف وأسعار بترول وليس إنتاجاً حقيقياً، ومجموعة 1990 فيها دول أقل.'),     concl: L('The top three went from ' + pct(a.top3, 1) + ' of regional output in 1990 to ' + pct(b.top3, 1) + ' in 2024, and the number of countries needed for 80% went from ' + a.need80 + ' to ' + b.need80 + '. Concentration moved by ' + inum(Math.abs(b.top3 - a.top3), 1) + ' points in ' + (b.top3 > a.top3 ? 'favour of the largest' : 'favour of the rest') + ', which is small next to the level itself: the region was concentrated before and still is.', 'التلاتة الأوائل راحوا من ' + pct(a.top3, 1) + ' من ناتج المنطقة في 1990 إلى ' + pct(b.top3, 1) + ' في 2024، وعدد الدول اللازمة للـ80% راح من ' + a.need80 + ' إلى ' + b.need80 + '. التركّز اتحرك ' + inum(Math.abs(b.top3 - a.top3), 1) + ' نقطة ' + (b.top3 > a.top3 ? 'لصالح الأكبر' : 'لصالح الباقي') + '، وده صغير جنب المستوى نفسه: المنطقة كانت مركّزة ولسه.'),     exp: {       what: L('Whether the region\'s output has become more or less evenly spread since 1990.', 'هل ناتج المنطقة بقى أكثر أو أقل توزيعاً منذ 1990.'),
      analogy: L('Like watching one shop in a mall grow faster than the mall: the mall total rises and so does its share.', 'زي محل في مول بيكبر أسرع من المول: إجمالي المول يزيد وحصته تزيد.'),
      where: L('IMF GDP in current dollars at 1990, 2000 and 2024.', 'الناتج من صندوق النقد بالدولار الجاري في 1990 و2000 و2024.'),
      why: L('A level and a change in concentration are different findings and are often confused.', 'مستوى التركّز وتغيّره نتيجتان مختلفتان وبيتلخبطوا كتير.')
    }
  };
});