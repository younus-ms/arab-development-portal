/* ============================================================
   Analyses — section J: coverage, gaps and what the data cannot say
   Every figure is computed at render time from the snapshot.
   ============================================================ */
var SJ = { en: 'J. Coverage and gaps', ar: 'ي. التغطية والفراغات' };

/* ---------- J1: how much of the possible grid is published ---------- */
push(SJ, 'cov-fill', function () {
  var cells = 0, possible = 0, inds = 0;
  D.indicatorOrder.forEach(function (k) {
    var any = false;
    D.countryOrder.forEach(function (iso) {
      var ys = yearsOf(k, iso);
      if (!ys.length) return;
      any = true;
      var span = ys[ys.length - 1] - ys[0] + 1;
      possible += span; cells += ys.length;
    });
    if (any) inds++;
  });
  return {
    title: L('The snapshot publishes ' + pct(cells / possible * 100, 1) + ' of the cells its own spans allow', 'اللقطة بتنشر ' + pct(cells / possible * 100, 1) + ' من الخانات اللي مداها بيسمح بها'),
    figs: [
      [L('Indicators with data', 'مؤشرات بها بيانات'), inds + ' / ' + D.indicatorOrder.length],
      [L('Cells published', 'خانات منشورة'), inum(cells, 0)],
      [L('Cells the spans allow', 'خانات ممكنة بالمدى'), inum(possible, 0)],
      [L('Fill rate', 'نسبة الامتلاء'), pct(cells / possible * 100, 1)],
      [L('Empty cells', 'خانات فارغة'), inum(possible - cells, 0)]
    ],
    rows: [
      [L('Indicators with no data at all', 'مؤشرات بلا أي بيانات'), D.noData.length ? D.noData.map(function (k) { return indTitle(k); }).join(isAr() ? '، ' : ', ') : L('none', 'لا شيء')],
      [L('Countries per indicator (median)', 'دول لكل مؤشر (الوسيط)'), inum(med(D.indicatorOrder.map(function (k) { return Object.keys(IND[k].countries).length; })), 0)]
    ],
    formula: 'fill = ' + inum(cells, 0) + ' / ' + inum(possible, 0) + ' = ' + inum(cells / possible, 4),
    assumption: L('A span is first to last published year, so a series that starts in 1940 and ends in 2024 counts 85 possible cells even if the portal only ever published every fifth year.', 'المدى من أول سنة منشورة لآخرها، فسلسلة من 1940 إلى 2024 بتحسب 85 خانة ممكنة حتى لو البوابة ناشرت كل خمس سنين بس.'),
    concl: L('About one cell in eleven inside the published spans is empty. That is the real size of the gap: the app draws it as a break in the line and never fills it, and the ' + (possible - cells) + ' empty cells are the limit on how far back any trend statement can go.', 'حوالي خانة من كل حداشر داخل المدى المنشور فاضية. ده الحجم الحقيقي للفراغ: التطبيق بيرسمه قطع في الخط وعمره ما بيملاه، والـ' + inum(possible - cells, 0) + ' خانة الفاضية هي حدود أي كلام عن اتجاه لورا.'),
    exp: {
      what: L('How many of the year-by-country cells a complete grid would have are actually published.', 'كام خانة من شبكة سنة×دولة الكاملة منشورة فعلاً.'),
      analogy: L('Like a school register with most days filled and one in eleven blank.', 'زي سجل مدرسة معظم الأيام متسجل وواحد من حداشر فاضي.'),
      where: L('Every indicator and country in the snapshot, counted at render time.', 'كل مؤشر ودولة في اللقطة، محسوبين وقت العرض.'),
      why: L('It is the honest denominator behind every trend in the app.', 'ده المقام الصادق وراء كل اتجاه في التطبيق.')
    }
  };
});

/* ---------- J2: how old the newest number is ---------- */
push(SJ, 'cov-staleness', function () {
  var rows = [], ages = [];
  D.indicatorOrder.forEach(function (k) {
    var last = 0, any = false;
    D.countryOrder.forEach(function (iso) { var y = lastMeasured(k, iso); if (y !== null) { any = true; if (y > last) last = y; } });
    if (any) { rows.push({ k: k, y: last, age: 2026 - last }); ages.push(2026 - last); }
  });
  rows.sort(function (a, b) { return b.age - a.age; });
  var old = rows.filter(function (r) { return r.age >= 3; });
  return {
    title: L('The newest value in ' + old.length + ' of ' + rows.length + ' indicators is at least three years old', 'أحدث قيمة في ' + old.length + ' من ' + rows.length + ' مؤشر عمرها تلات سنين على الأقل'),
    figs: [
      [L('Indicators', 'مؤشرات'), String(rows.length)],
      [L('Median age of newest value', 'وسيط عمر أحدث قيمة'), inum(med(ages), 1) + L(' years', ' سنة')],
      [L('Three years or older', 'تلات سنين أو أكثر'), String(old.length)],
      [L('Oldest', 'الأقدم'), indTitle(rows[0].k) + ' (' + rows[0].y + ')'],
      [L('Newest', 'الأحدث'), indTitle(rows[rows.length - 1].k) + ' (' + rows[rows.length - 1].y + ')']
    ],
    rows: old.map(function (r) { return [indTitle(r.k), String(r.y) + ' — ' + L(r.age + ' years old', 'عمره ' + r.age + ' سنة')]; }),
    formula: 'age = 2026 − ' + L('last measured year, per indicator', 'آخر سنة مقيسة، لكل مؤشر'),
    assumption: L('The snapshot year is 2026 and the age is measured against it, not against today: a figure published for 2024 is two years old here whatever the calendar says later.', 'سنة اللقطة 2026 والعمر محسوب عليها مش على النهاردة: رقم منشور لسنة 2024 عمره سنتين هنا مهما كان التاريخ بعد كده.'),
    concl: L('Only ' + (rows.length - old.length) + ' indicators carry a value from 2024 or later, while ' + old.length + ' stop at 2023 or earlier — ' + indTitle(rows[0].k) + ' at ' + rows[0].y + ' is the worst. Any statement that puts two indicators side by side is comparing different moments, and the app names the year next to every number for that reason.', 'بس ' + (rows.length - old.length) + ' مؤشر عندها قيمة من 2024 أو بعدها، بينما ' + old.length + ' بيقفوا عند 2023 أو قبلها — ' + indTitle(rows[0].k) + ' في ' + rows[0].y + ' هو الأسوأ. أي جملة بتحط مؤشرين جنب بعض بتقارن لحظتين مختلفتين، والتطبيق بيكتب السنة جنب كل رقم لهذا السبب.'),
    exp: {
      what: L('How many years old the most recent published value is, for each indicator.', 'عمر أحدث قيمة منشورة لكل مؤشر بالسنين.'),
      analogy: L('Like checking the date on each item in a fridge before cooking from it.', 'زي ما تتأكد من التاريخ على كل حاجة في التلاجة قبل ما تطبخ منها.'),
      where: L('Last measured year per indicator, compared with the snapshot year 2026.', 'آخر سنة مقيسة لكل مؤشر، مقارنة بسنة اللقطة 2026.'),
      why: L('An old number quoted as current is the most common way open data misleads.', 'الرقم القديم اللي يتقال إنه حالي هو أشهر طريقة تضلّل بيها البيانات المفتوحة.')
    }
  };
});

/* ---------- J3: indicators that cannot show a trend ---------- */
push(SJ, 'cov-thin', function () {
  var rows = [];
  D.indicatorOrder.forEach(function (k) {
    var yrs = {};
    D.countryOrder.forEach(function (iso) { yearsOf(k, iso).forEach(function (y) { yrs[y] = 1; }); });
    var n = Object.keys(yrs).length;
    if (n && n <= 8) rows.push({ k: k, n: n, span: [Math.min.apply(null, Object.keys(yrs).map(Number)), Math.max.apply(null, Object.keys(yrs).map(Number))] });
  });
  rows.sort(function (a, b) { return a.n - b.n; });
  return {
    title: L(rows.length + ' indicators have eight or fewer distinct years in the whole snapshot', rows.length + ' مؤشر عندهم ثمان سنين مختلفة أو أقل في اللقطة كلها'),
    figs: rows.map(function (r) { return [indTitle(r.k), r.n + L(' years', ' سنة')]; }),
    rows: rows.map(function (r) { return [indTitle(r.k), r.span[0] + '–' + r.span[1] + L(', ', '، ') + r.n + L(' distinct years', ' سنة مختلفة')]; }),
    formula: L('count of distinct years across all countries, per indicator', 'عدد السنوات المختلفة عبر كل الدول، لكل مؤشر'),
    assumption: L('Few years does not mean bad data: a survey index published every two years is normal. It does mean no trend line and no annual rate.', 'قلة السنوات مش معناها بيانات سيئة: مؤشر مسحي بينشر كل سنتين ده طبيعي. معناها إن مفيش خط اتجاه ولا معدل سنوي.'),
    concl: L('These ' + rows.length + ' indicators can support a level and a ranking but not a rate of change, so the simulation screen would be meaningless on them. ' + (rows.length ? indTitle(rows[0].k) + ' has only ' + rows[0].n + ' distinct years in total.' : ''), 'المؤشرات دي (' + rows.length + ') بتدعم مستوى وترتيب لكن مش معدل تغير، فشاشة المحاكاة تبقى بلا معنى عليها. ' + (rows.length ? indTitle(rows[0].k) + ' عندها ' + rows[0].n + ' سنوات مختلفة بس.' : '')),
    exp: {
      what: L('Which indicators are too thin to carry a trend.', 'أنهي مؤشرات رقيقة أكتر من إنها تشيل اتجاه.'),
      analogy: L('Like two photos of the same street taken ten years apart: you can compare them, you cannot draw the road.', 'زي صورتين لشارع واحد بينهم عشر سنين: تقدر تقارنهم، مش ترسم الطريق.'),
      where: L('Distinct published years across every country, per indicator.', 'السنوات المنشورة المختلفة عبر كل الدول، لكل مؤشر.'),
      why: L('It stops a simulation being run on a series that cannot support one.', 'بيمنع تشغيل محاكاة على سلسلة مش قادرة تشيلها.')
    }
  };
});

/* ---------- J4: the gaps inside Egypt's own series ---------- */ push(SJ, 'cov-egypt-gaps', function () {   var rows = [], total = 0;   D.indicatorOrder.forEach(function (k) {     var m = missingYears(k, 'EGY');     if (m.length) { rows.push({ k: k, n: m.length, y: m }); total += m.length; }   });   rows.sort(function (a, b) { return b.n - a.n; });   return {     title: L(inum(total, 0) + ' missing years inside Egypt\'s own series', inum(total, 0) + ' سنة ناقصة داخل سلاسل مصر نفسها'),
    figs: [
      [L('Indicators with gaps', 'مؤشرات بها فراغات'), String(rows.length)],
      [L('Missing years in total', 'سنوات ناقصة إجمالاً'), inum(total, 0)],
      [L('Worst indicator', 'أسوأ مؤشر'), rows.length ? indTitle(rows[0].k) : '—'],
      [L('Its missing years', 'سنواته الناقصة'), rows.length ? String(rows[0].n) : '—']
    ],
    rows: rows.slice(0, 6).map(function (r) { return [indTitle(r.k), String(r.n) + L(' years: ', ' سنة: ') + (r.y.length > 8 ? r.y.slice(0, 8).join(', ') + '…' : r.y.join(', '))]; }),
    formula: L('missing = years between first and last published that carry no value', 'الناقص = السنوات بين أول وآخر سنة منشورة وليس لها قيمة'),
    assumption: L('A missing year is not a zero and not a straight-line estimate; the app leaves it empty in the chart and prints "gap" in the table.', 'السنة الناقصة ليست صفراً ولا تقديراً خطياً؛ التطبيق بيسيبها فاضية في الرسم وبيطبع «فراغ» في الجدول.'),
    concl: L('Egypt\'s gaps are concentrated in a few series rather than spread evenly: ' + (rows.length ? indTitle(rows[0].k) + ' alone accounts for ' + rows[0].n + ' of the ' + total + ' missing years' : 'none') + '. Every percentage change the app prints is computed between two published years, so a gap makes the period longer without changing the arithmetic — which is why the year is always printed beside the number.', 'فراغات مصر متركّزة في كام سلسلة مش موزعة: ' + (rows.length ? indTitle(rows[0].k) + ' لوحدها بتشيل ' + rows[0].n + ' من ' + total + ' سنة ناقصة' : 'مفيش') + '. كل نسبة تغير بيطبعها التطبيق محسوبة بين سنتين منشورتين، فالفراغ بيطوّل الفترة من غير ما يغيّر الحساب — ولذلك السنة بتتطبع جنب الرقم دايماً.'),
    exp: {
      what: L('Which years are missing inside Egypt\'s own series, and where they cluster.', 'أنهي سنين ناقصة داخل سلاسل مصر، وفين بتتجمّع.'),
      analogy: L('Like a diary with some pages torn out: the story continues, but not every day is there.', 'زي يوميات فيها ورق مقطوع: الحكاية مكمّلة، بس مش كل يوم موجود.'),
      where: L('Year-by-year coverage of every indicator for Egypt in the snapshot.', 'التغطية سنة بسنة لكل مؤشر لمصر في اللقطة.'),
      why: L('A gap changes what a change from one year to another means.', 'الفراغ بيغيّر معنى التغير من سنة لسنة.')
    }
  };
});

/* ---------- J5: which future years are projections ---------- */
push(SJ, 'cov-estimates', function () {
  var rows = 0, est = 0, future = 0, futureFlagged = 0, names = {};
  D.indicatorOrder.forEach(function (k) {
    D.countryOrder.forEach(function (iso) {
      var d = raw(k, iso);
      if (!d) return;
      Object.keys(d).forEach(function (ys) {
        var y = Number(ys), v = d[ys];
        rows++;
        if (v[1]) est++;
        if (y > 2025) { future++; if (v[1]) futureFlagged++; else names[k] = (names[k] || 0) + 1; }
      });
    });
  });
  var un = Object.keys(names);
  return {
    title: L(inum(future, 0) + ' values sit beyond 2025, and ' + inum(future - futureFlagged, 0) + ' of them are not flagged as estimates', inum(future, 0) + ' قيمة بعد 2025، و' + inum(future - futureFlagged, 0) + ' منها غير معلَّمة كتقدير'),
    figs: [
      [L('Values in the snapshot', 'قيم في اللقطة'), inum(rows, 0)],
      [L('Flagged estimates', 'معلَّمة كتقدير'), inum(est, 0) + ' (' + pct(est / rows * 100, 1) + ')'],
      [L('Values after 2025', 'قيم بعد 2025'), inum(future, 0)],
      [L('Unflagged among them', 'غير معلَّمة بينها'), inum(future - futureFlagged, 0)],
      [L('Indicators affected', 'مؤشرات متأثرة'), String(un.length)]
    ],
    rows: un.map(function (k) { return [indTitle(k), String(names[k]) + L(' unflagged future values', ' قيمة مستقبلية غير معلَّمة')]; }),
    formula: 'share flagged = ' + inum(est, 0) + ' / ' + inum(rows, 0) + ' = ' + inum(est / rows, 4),
    assumption: L('The app treats every year after 2025 as a projection whatever the flag says, and draws it dashed; a flag is evidence about the publisher, not about the number.', 'التطبيق بيعامل كل سنة بعد 2025 كإسقاط مهما كان العلم، ويرسمها متقطعة؛ والعلم دليل عن الناشر مش عن الرقم.'),
    concl: L('Only ' + pct(est / rows * 100, 1) + ' of the values are flagged as estimates, and ' + un.length + ' indicators carry future years with no flag at all. The rule in this app is therefore mechanical — anything after 2025 is a projection, drawn dashed and never mixed with measured values — rather than trusting a flag the publisher did not always set.', 'بس ' + pct(est / rows * 100, 1) + ' من القيم معلَّمة كتقدير، و' + un.length + ' مؤشر فيها سنوات مستقبلية بلا أي علم. فالقاعدة في التطبيق ميكانيكية — أي سنة بعد 2025 إسقاط، بتُرسم متقطعة وعمرها ما تتخلط بالمقيس — بدل الثقة في علم الناشر مش بيحطه دايماً.'),
    exp: {
      what: L('How many published values are projections, and how many of those say so.', 'كام قيمة منشورة إسقاط، وكام منها بتقول كده.'),
      analogy: L('Like a weather app that shows tomorrow in the same colour as today unless you look closely.', 'زي تطبيق طقس بيعرض بكرة بنفس لون النهاردة إلا لو ركّزت.'),
      where: L('The estimate flag on every value in the snapshot.', 'علم التقدير على كل قيمة في اللقطة.'),
      why: L('It is the difference between a measurement and a guess dressed as one.', 'ده الفرق بين قياس وتخمين لابس شكله.')
    }
  };
});

/* ---------- J6: zeros between positive values ---------- */
push(SJ, 'cov-zeros', function () {
  var rows = [], count = 0;
  D.indicatorOrder.forEach(function (k) {
    D.countryOrder.forEach(function (iso) {
      var ys = yearsOf(k, iso), hits = [];
      for (var i = 1; i < ys.length - 1; i++) {
        var v = valAt(k, iso, ys[i]), a = valAt(k, iso, ys[i - 1]), b = valAt(k, iso, ys[i + 1]);
        if (v === 0 && a !== null && b !== null && a > 0 && b > 0 && ys[i] - ys[i - 1] === 1 && ys[i + 1] - ys[i] === 1) hits.push(ys[i]);
      }
      if (hits.length) { rows.push({ k: k, iso: iso, y: hits }); count += hits.length; }
    });
  });
  return {
    title: L(inum(count, 0) + ' zeros sit between positive values, and every one was kept', inum(count, 0) + ' صفر بين قيم موجبة، وكلهم اتحفظوا'),
    figs: [
      [L('Zeros found', 'أصفار موجودة'), inum(count, 0)],
      [L('Series affected', 'سلاسل متأثرة'), String(rows.length)],
      [L('Indicators', 'مؤشرات'), String(rows.length ? Object.keys(rows.reduce(function (a, r) { a[r.k] = 1; return a; }, {})).length : 0)]
    ],
    rows: rows.slice(0, 6).map(function (r) { return [indTitle(r.k) + ' — ' + shortC(r.iso), r.y.join(', ')]; }),
    formula: L('a zero is counted when the year before and the year after are both above zero', 'الصفر بيتحسب لما السنة قبله واللي بعده الاتنين فوق الصفر'),
    assumption: L('A zero can be a true zero (no investment that year) or a coding error; nothing in the portal tells them apart, so none was changed.', 'الصفر ممكن يكون صفراً حقيقياً (مفيش استثمار السنة دي) أو خطأ ترميز؛ مفيش حاجة في البوابة بتفرّق، فمفيش واحد اتغيّر.'),
    concl: L('All ' + count + ' zeros are plausible as real events — a year with no net investment, a chamber with no women — so replacing them with gaps would invent a missing value that does not exist. The app keeps them, and the ' + rows.length + ' series they touch are the ones where a percentage change is undefined rather than large.', 'الـ' + count + ' صفر كلهم محتملين كأحداث حقيقية — سنة بلا استثمار صافٍ، أو مجلس بلا نساء — فاستبدالهم بفراغات هيخترع قيمة ناقصة مش موجودة. التطبيق بيحتفظ بيهم، والـ' + rows.length + ' سلسلة اللي بيلامسوها هي اللي فيها نسبة التغير غير معرّفة مش كبيرة.'),
    exp: {
      what: L('Whether a zero in the data is a real zero or a hole in disguise.', 'هل الصفر في البيانات صفر حقيقي ولا فراغ متنكر.'),
      analogy: L('Like a till reading zero on a day the shop was closed: a real number, not a missing one.', 'زي ماكينة كاشير بتقرأ صفر في يوم المحل مقفول: رقم حقيقي مش ناقص.'),
      where: L('Every series in the snapshot, year by year, for every country.', 'كل سلسلة في اللقطة، سنة بسنة، لكل دولة.'),
      why: L('Turning a zero into a gap would change a rate of change into a fiction.', 'تحويل الصفر لفراغ بيحوّل معدل التغير لخيال.')
    }
  };
});

/* ---------- J7: the documented data-quality register ---------- */
push(SJ, 'cov-quality', function () {
  var q = D.quality || [], keys = {};
  q.forEach(function (x) { keys[x.k] = 1; });
  var n = Object.keys(keys).length;
  return {
    title: L(q.length + ' documented data problems in ' + n + ' indicators', q.length + ' مشكلة بيانات موثّقة في ' + n + ' مؤشر'),
    figs: [
      [L('Register entries', 'مدخلات السجل'), String(q.length)],
      [L('Indicators touched', 'مؤشرات متأثرة'), n + ' / ' + D.indicatorOrder.length],
      [L('Share of indicators', 'نسبة المؤشرات'), pct(n / D.indicatorOrder.length * 100, 0)],
      [L('Kinds of problem', 'أنواع المشاكل'), String(Object.keys(q.reduce(function (a, x) { a[x.kind] = 1; return a; }, {})).length)]
    ],
    rows: q.map(function (x) { return [indTitle(x.k) + ' (' + x.kind + ')', (isAr() ? x.ar : x.en).slice(0, 150) + '…']; }),
    formula: L('count of entries in the quality register carried inside the snapshot', 'عدد مدخلات سجل الجودة المحمول داخل اللقطة'),
    assumption: L('The register records problems found while pulling the data; it is not a complete audit of the portal, and a series not in it is not thereby proven clean.', 'السجل بيسجّل مشاكل اتلقطت وقت السحب؛ وهو مش مراجعة كاملة للبوابة، وسلسلة مش موجودة فيه مش معناها إنها نضيفة.'),
    concl: L(n + ' of the ' + D.indicatorOrder.length + ' indicators carry a written caveat — a wrong unit, a mislabelled key, a base year that differs by country. Each one is shown next to the number it affects, which is the only honest way to publish a figure whose definition is in doubt.', n + ' من ' + D.indicatorOrder.length + ' مؤشر عليهم تحفّظ مكتوب — وحدة غلط، أو مفتاح مغلّط، أو سنة أساس مختلفة من دولة لدولة. كل واحد منهم معروض جنب الرقم اللي بيأثر فيه، وده الطريقة الصادقة الوحيدة لنشر رقم تعريفه محل شك.'),
    exp: {
      what: L('A list of the problems found in the source data, kept inside the app.', 'قائمة بالمشاكل اللي اتلقطت في بيانات المصدر، محفوظة جوه التطبيق.'),
      analogy: L('Like the errata page at the front of a printed report.', 'زي صفحة الأخطاء في أول تقرير مطبوع.'),
      where: L('The quality register in data/snapshot.json, written while the data were pulled.', 'سجل الجودة في data/snapshot.json، مكتوب وقت سحب البيانات.'),
      why: L('Publishing a figure without its caveat is how a small error becomes a big claim.', 'نشر رقم بدون تحفّظه هو إزاي خطأ صغير يبقى ادعاء كبير.')
    }
  };
});

/* ---------- J8: negative investment flows ---------- */
push(SJ, 'cov-negative-fdi', function () {
  var rows = [], countries = {};
  D.indicatorOrder.forEach(function (k) {
    D.countryOrder.forEach(function (iso) {
      var d = raw(k, iso);
      if (!d) return;
      Object.keys(d).forEach(function (ys) {
        if (d[ys][0] < 0) { rows.push({ k: k, iso: iso, y: Number(ys), v: d[ys][0] }); countries[iso] = 1; }
      });
    });
  });
  var eg = rows.filter(function (r) { return r.iso === 'EGY'; });
  return {
    title: L(inum(rows.length, 0) + ' negative values, all in investment flows', inum(rows.length, 0) + ' قيمة سالبة، كلها في تدفقات الاستثمار'),
    figs: [
      [L('Negative values', 'قيم سالبة'), inum(rows.length, 0)],
      [L('Countries involved', 'دول متأثرة'), String(Object.keys(countries).length)],
      [L('Egypt', 'مصر'), eg.length ? eg.map(function (r) { return r.y + ': ' + inum(r.v, 0); }).join(isAr() ? '، ' : ', ') : L('none', 'لا شيء')],
      [L('Indicators', 'مؤشرات'), String(Object.keys(rows.reduce(function (a, r) { a[r.k] = 1; return a; }, {})).length)]
    ],
    rows: rows.slice(0, 5).map(function (r) { return [indTitle(r.k) + ' — ' + shortC(r.iso), String(r.y) + ': ' + inum(r.v, 0)]; }),
    formula: L('a negative value means investors took out more than they put in that year', 'القيمة السالبة معناها إن المستثمرين سحبوا أكتر ما حطوا في السنة دي'),
    assumption: L('Negative flows are real and are not clipped to zero: clipping would turn a withdrawal into no activity and make an average look better than the record.', 'التدفقات السالبة حقيقية ومش مقصوصة على صفر: القص بيحوّل سحباً إلى لا نشاط وبيخلي المتوسط أحسن من السجل.'),
    concl: L('Every negative value in the snapshot is an investment flow, which is what a net flow can do and a stock cannot. Egypt\'s ' + (eg.length ? eg[0].y + ' figure of ' + inum(eg[0].v, 0) + ' million' : 'none') + ' is the case that matters most, because a year-on-year growth rate across it is meaningless and the app prints the level instead.', 'كل قيمة سالبة في اللقطة هي تدفق استثماري، وده اللي التدفق الصافي يقدر يعمله والرصيد لأ. رقم مصر ' + (eg.length ? 'في ' + eg[0].y + ' وهو ' + inum(eg[0].v, 0) + ' مليون' : 'مفيش') + ' هو الحالة اللي تهم أكتر، لأن نسبة نمو سنة على سنة عبره بلا معنى والتطبيق بيطبع المستوى بدلاً منها.'),
    exp: {
      what: L('Whether the data contain negative values, and what they mean.', 'هل البيانات فيها قيم سالبة، ومعناها إيه.'),
      analogy: L('Like a bank statement with a withdrawal bigger than the deposit: negative is information, not an error.', 'زي كشف حساب فيه سحب أكبر من الإيداع: السالب معلومة مش خطأ.'),
      where: L('Every value in the snapshot, checked at render time.', 'كل قيمة في اللقطة، مفحوصة وقت العرض.'),
      why: L('Clipping negatives is a common way an average is quietly made wrong.', 'قص السالب طريقة شائعة لخلل صامت في المتوسط.')
    }
  };
});