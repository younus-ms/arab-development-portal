/* ============================================================
   Analyses — section L: the catalogue, deeper
   Every figure is computed at render time from the snapshot.
   ============================================================ */
var SL = { en: 'L. The catalogue, deeper', ar: 'ل. الدليل بعمق أكتر' };

/* ---------- L1: the theme-by-country facet does not add up ---------- */
push(SL, 'cat-facet-inflation', function () {
  var td = CAT.themeDetail, names = Object.keys(td);
  var rows = names.map(function (t) {
    var sum = 0, n = 0;
    Object.keys(td[t].countries).forEach(function (iso) { sum += td[t].countries[iso]; n++; });
    return { t: t, total: td[t].total, sum: sum, n: n, ratio: sum / td[t].total };
  });
  rows.sort(function (a, b) { return b.ratio - a.ratio; });
  var min = rows[rows.length - 1], max = rows[0];
  var banking = td['Banking and Finance'], egB = banking.countries['EGY'];
  var bankRank = Object.keys(banking.countries).sort(function (a, b) { return banking.countries[b] - banking.countries[a]; }).indexOf('EGY') + 1;
  return {
    title: L('The theme-by-country counts sum to ' + inum(max.ratio, 0) + ' times the theme total', 'عدّادات الموضوع × الدولة بتجمع ' + inum(max.ratio, 0) + ' ضعف إجمالي الموضوع'),
    figs: [
      [L('Themes', 'مواضيع'), String(names.length)],
      [L('Largest inflation', 'أكبر تضخم'), max.t + ' ×' + inum(max.ratio, 1)],
      [L('Smallest', 'أصغر'), min.t + ' ×' + inum(min.ratio, 1)],
      [L('Egypt in Banking and Finance', 'مصر في المصارف والتمويل'), inum(egB, 0) + L(' datasets, rank ', ' مجموعة، الترتيب ') + bankRank + '/' + Object.keys(banking.countries).length],
      [L('That theme\'s own total', 'إجمالي الموضوع نفسه'), inum(banking.total, 0)]
    ],
    rows: rows.slice(0, 4).map(function (r) { return [r.t, inum(r.sum, 0) + L(' across ', ' عبر ') + r.n + L(' countries vs a total of ', ' دولة مقابل إجمالي ') + inum(r.total, 0)]; }),
    formula: 'ratio = Σ country counts / theme total = ' + inum(max.sum, 0) + ' / ' + inum(max.total, 0) + ' = ' + inum(max.ratio, 2),
    assumption: L('Each dataset is counted once per country it covers, so the country facet is not a partition of the theme total. The levels in it are therefore unusable as shares, and only its ordering is used.', 'كل مجموعة بتتحسب مرة لكل دولة بتغطيها، فبُعد الدولة مش تقسيم لإجمالي الموضوع. فمستوياته مش صالحة كحصص، وترتيبه فقط هو المستخدم.'),
    concl: L('Egypt shows ' + inum(egB, 0) + ' datasets in Banking and Finance — ' + pct(egB / banking.total * 100, 1) + ' of that theme\'s own total — yet ranks ' + bankRank + ' of ' + Object.keys(banking.countries).length + ', because the facet counts each dataset once per country. Two numbers from the same page contradict each other, so the app uses the rank and refuses the share. This is a data problem the deeper pass exposed, and it is now written into the app.', 'مصر بتظهر بـ' + inum(egB, 0) + ' مجموعة في المصارف والتمويل — ' + pct(egB / banking.total * 100, 1) + ' من إجمالي الموضوع نفسه — لكن ترتيبها ' + bankRank + ' من ' + Object.keys(banking.countries).length + '، لأن البُعد بيحسب كل مجموعة مرة لكل دولة. رقمان من نفس الصفحة بيتناقضوا، فالتطبيق بيستخدم الترتيب ويرفض الحصة. دي مشكلة بيانات كشفها المرور الأعمق، ومكتوبة الآن في التطبيق.'),
    exp: {
      what: L('Whether the per-country counts inside a theme add up to that theme\'s total.', 'هل عدّادات الدول داخل الموضوع بتجمع لإجمالي الموضوع.'),
      analogy: L('Like a shop that says it sold 40 items and then lists 1,800 across its customers.', 'زي محل بيقول باع 40 حاجة وبعدين يسرد 1,800 على الزباين.'),
      where: L('The theme-by-country matrix pulled from the catalogue\'s own facets.', 'مصفوفة الموضوع × الدولة المسحوبة من تصنيفات الدليل نفسها.'),
      why: L('If a share is built on these counts, every percentage drawn from it is wrong.', 'لو بنيت حصة على العدّادات دي، كل نسبة منها غلط.')
    }
  };
});

/* ---------- L2: Egypt's standing inside each catalogue theme ---------- */ push(SL, 'cat-egypt-themes', function () {   var td = CAT.themeDetail, rows = [];   Object.keys(td).forEach(function (t) {     var c = td[t].countries, list = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });     var i = list.indexOf('EGY');     if (i >= 0) rows.push({ t: t, r: i + 1, n: list.length, v: c['EGY'] });   });   rows.sort(function (a, b) { return a.r - b.r; });   var firsts = rows.filter(function (r) { return r.r === 1; });   var worst = rows.slice().sort(function (a, b) { return b.r - a.r; })[0];   return {     title: L('Egypt is first in ' + firsts.length + ' of the catalogue\'s ' + rows.length + ' themes', 'مصر الأولى في ' + firsts.length + ' من ' + rows.length + ' موضوع في الدليل'),
    figs: [
      [L('Themes ranked', 'مواضيع مرتّبة'), String(rows.length)],
      [L('First places', 'مراكز أولى'), String(firsts.length)],
      [L('Worst placing', 'أسوأ مركز'), worst.t + ' ' + worst.r + '/' + worst.n],
      [L('Best non-first', 'أفضل مركز غير الأول'), (function () { var b = rows.filter(function (r) { return r.r > 1; })[0]; return b ? b.t + ' ' + b.r + '/' + b.n : '—'; })()]
    ],
    rows: rows.slice(0, 4).concat(rows.slice(-2)).map(function (r) { return [r.t, r.r + ' / ' + r.n + L(' — ', ' — ') + inum(r.v, 0) + L(' datasets', ' مجموعة')]; }),
    formula: L('rank of Egypt among the countries listed inside each theme\'s facet', 'ترتيب مصر بين الدول المدرجة داخل تصنيف كل موضوع'),
    assumption: L('Because the facet counts per country, the rank is usable and the level is not (see the previous analysis); a theme where Egypt is first may still be a theme where every country has thousands.', 'لأن التصنيف بيعدّ لكل دولة، فالترتيب صالح والمستوى لا (راجع التحليل السابق)؛ وموضوع مصر فيه أول ممكن يكون موضوع كل الدول فيه آلاف.'),
    concl: L('Egypt leads in ' + firsts.length + ' themes — mostly the ones the key indicators also cover, from poverty to labour — and sits ' + worst.r + ' of ' + worst.n + ' in ' + worst.t + '. The catalogue\'s coverage of Egypt is therefore deep where the portal already publishes indicators and thin in exactly the financial sector the country\'s statistics are known for, which is a pattern worth knowing before quoting a count.', 'مصر الأولى في ' + firsts.length + ' موضوع — معظمها المواضيع اللي المؤشرات الرئيسية بتغطيها، من الفقر للعمل — وبتقعد ' + worst.r + ' من ' + worst.n + ' في ' + worst.t + '. فتغطية الدليل لمصر عميقة حيث البوابة بتنشر مؤشرات بالفعل ورقيقة في القطاع المالي بالظبط اللي إحصاءات البلد معروفة بيه، وده نمط يستحق المعرفة قبل الاستشهاد بعدد.'),
    exp: {
      what: L('How Egypt ranks inside each of the catalogue\'s sixteen themes.', 'ترتيب مصر داخل كل موضوع من مواضيع الدليل الستاشر.'),
      analogy: L('Like a library where your shelf is fullest in the subjects you already write about.', 'زي مكتبة رفك فيها أكتف في المواضيع اللي بتكتب فيها أصلاً.'),
      where: L('The per-theme country facet for all sixteen themes.', 'تصنيف الدول لكل موضوع من الستاشر.'),
      why: L('A big count can hide a thin area, and this is where to look for it.', 'العدد الكبير ممكن يخفي منطقة رقيقة، وده مكان البحث عنها.')
    }
  };
});

/* ---------- L3: datasets per person ---------- */
push(SL, 'cat-per-capita', function () {
  var rows = [];
  D.countryOrder.forEach(function (iso) {
    if (iso === 'ARAB') return;
    var c = CAT.countries[iso], y = lastMeasured('Population', iso);
    if (!c || y === null) return;
    var p = valAt('Population', iso, y);
    if (!p) return;
    rows.push({ iso: iso, n: c.count, per: c.count / p * 1e6, pop: p });
  });
  rows.sort(function (a, b) { return a.per - b.per; });
  var eg = rows.filter(function (r) { return r.iso === 'EGY'; })[0];
  var m = med(rows.map(function (r) { return r.per; }));
  return {
    title: L('Egypt has the most datasets of any Arab state and the fewest per person', 'مصر عندها أكبر عدد مجموعات في المنطقة وأقل عدد للفرد'),
    figs: [
      [L('Egypt datasets', 'مجموعات مصر'), inum(eg.n, 0)],
      [L('Per million people', 'لكل مليون نسمة'), inum(eg.per, 0)],
      [L('Median of the 22', 'وسيط الـ22'), inum(m, 0)],
      [L('Egypt against the median', 'مصر مقابل الوسيط'), inum(eg.per / m, 2) + '×'],
      [L('Highest per person', 'الأعلى للفرد'), shortC(rows[rows.length - 1].iso) + ' — ' + inum(rows[rows.length - 1].per, 0)]
    ],
    rows: rows.slice(0, 3).map(function (r) { return [shortC(r.iso), inum(r.n, 0) + L(' datasets, ', ' مجموعة، ') + inum(r.per, 0) + L(' per million', ' لكل مليون')]; }),
    formula: 'per million = ' + inum(eg.n, 0) + ' / (' + inum(eg.pop, 0) + ' / 1,000,000) = ' + inum(eg.per, 0),
    assumption: L('Population is the latest measured year and the dataset count is the catalogue\'s own per-country count, which includes multi-country datasets, so the ratio is an indicator of attention rather than of unique Egyptian data.', 'السكان آخر سنة مقيسة وعدد المجموعات هو عدّاد الدليل لكل دولة، وبيشمل مجموعات متعددة الدول، فالنسبة مؤشر اهتمام مش بيانات مصرية فريدة.'),
    concl: L('Egypt\'s ' + inum(eg.n, 0) + ' datasets are the most in absolute terms and ' + inum(eg.per, 0) + ' per million people is the lowest of the 22 — ' + inum(m / eg.per, 1) + ' times below the median, because 118 million people divide any count. A ranking of catalogue depth that ignores population ranks Egypt first; one that respects it ranks it last, and both are computed from the same table.', 'مجموعات مصر (' + inum(eg.n, 0) + ') هي الأكبر مطلقاً و' + inum(eg.per, 0) + ' لكل مليون هي الأقل في الـ22 — أقل من الوسيط ' + inum(m / eg.per, 1) + ' مرة، لأن 118 مليون بيقسموا أي عدد. ترتيب عمق الدليل اللي بيتجاهل السكان بيحط مصر الأولى؛ واللي بيحترمهم بيحطها الأخيرة، والاتنين محسوبين من نفس الجدول.'),
    exp: {
      what: L('How many catalogue datasets each country has for each million residents.', 'كام مجموعة في الدليل لكل مليون ساكن في كل دولة.'),
      analogy: L('Like counting books per pupil rather than per school.', 'زي عدّ الكتب لكل تلميذ مش لكل مدرسة.'),
      where: L('Catalogue country counts and World Bank population, both in the snapshot.', 'عدّادات الدول في الدليل وسكان البنك الدولي، الاتنين في اللقطة.'),
      why: L('It shows how a ranking flips when you divide by the number of people it serves.', 'بيوضح إزاي الترتيب بيتقلب لما تقسم على عدد الناس.')
    }
  };
});

/* ---------- L4: the SDG tags ---------- */
push(SL, 'cat-sdg-spread', function () {
  var s = CAT.sdgs.slice().sort(function (a, b) { return b[1] - a[1]; });
  var tot = s.reduce(function (a, x) { return a + x[1]; }, 0);
  var top = s[0], bottom = s[s.length - 1];
  return {
    title: L('Goal 8 carries ' + pct(top[1] / tot * 100, 1) + ' of the SDG tags and Goal 14 carries ' + pct(bottom[1] / tot * 100, 1), 'الهدف 8 بيشيل ' + pct(top[1] / tot * 100, 1) + ' من وسوم التنمية و14 بيشيل ' + pct(bottom[1] / tot * 100, 1)),
    figs: [
      [L('Goals tagged', 'أهداف موسومة'), String(s.length)],
      [L('Tag assignments', 'إسنادات وسوم'), inum(tot, 0)],
      [L('Largest', 'الأكبر'), 'SDG ' + top[0] + ' — ' + inum(top[1], 0)],
      [L('Smallest', 'الأصغر'), 'SDG ' + bottom[0] + ' — ' + inum(bottom[1], 0)],
      [L('Ratio', 'النسبة'), inum(top[1] / bottom[1], 1) + '×']
    ],
    rows: s.slice(0, 5).map(function (x) { return ['SDG ' + x[0], inum(x[1], 0) + ' (' + pct(x[1] / tot * 100, 1) + ')']; }),
    formula: 'share = ' + inum(top[1], 0) + ' / ' + inum(tot, 0) + ' = ' + inum(top[1] / tot, 4),
    assumption: L('A dataset can carry several goals, so the tags sum to more than the number of datasets; the shares describe tagging behaviour, not the amount of data behind each goal.', 'المجموعة ممكن تحمل أكثر من هدف، فالوسوم بتجمع أكتر من عدد المجموعات؛ والحصص بتوصف سلوك الوسم مش كمية البيانات وراء كل هدف.'),
    concl: L('Work and growth (Goal 8) is tagged ' + inum(top[1] / bottom[1], 0) + ' times as often as life below water (Goal 14), and the four largest goals hold ' + pct(s.slice(0, 4).reduce(function (a, x) { return a + x[1]; }, 0) / tot * 100, 0) + ' of all tags. The catalogue is not a neutral mirror of the goals: it reflects what statistical systems measure, and what they measure least is the sea.', 'العمل والنمو (الهدف 8) موسوم ' + inum(top[1] / bottom[1], 0) + ' ضعف الحياة تحت الماء (14)، وأكبر أربعة أهداف بتحمل ' + pct(s.slice(0, 4).reduce(function (a, x) { return a + x[1]; }, 0) / tot * 100, 0) + ' من كل الوسوم. الدليل مش مرآة محايدة للأهداف: بيعكس اللي الأنظمة الإحصائية بتقيسه، واللي بتقيسه أقل حاجة هو البحر.'),
    exp: {
      what: L('How often each Sustainable Development Goal appears as a tag on a dataset.', 'كل هدف تنمية بيظهر كوسم على مجموعة بيانات قد إيه.'),
      analogy: L('Like a bookshelf where "business" fills three shelves and "oceans" has a folder.', 'زي رف كتب «أعمال» فيه تلات رفوف و«محيطات» فيه فايل.'),
      where: L('The SDG facet of the catalogue, all goals at once.', 'تصنيف أهداف التنمية في الدليل، كل الأهداف مرة واحدة.'),
      why: L('It tells you which goals a data-driven argument can actually be built on.', 'بيقولك أي أهداف ممكن تبني عليها حجة مبنية على بيانات.')
    }
  };
});

/* ---------- L5: who feeds the catalogue ---------- */
push(SL, 'cat-source-spread', function () {
  var src = CAT.sources.slice(), tot = src.reduce(function (a, x) { return a + x[1]; }, 0);
  var top10 = src.slice(0, 10), hhi = 0;
  src.forEach(function (x) { var s = x[1] / tot * 100; hhi += s * s; });
  return {
    title: L(inum(src.length, 0) + ' sources, and ten of them supply ' + pct(top10.reduce(function (a, x) { return a + x[1]; }, 0) / tot * 100, 0) + ' of the catalogue', inum(src.length, 0) + ' مصدر، وعشرة منهم بيوفروا ' + pct(top10.reduce(function (a, x) { return a + x[1]; }, 0) / tot * 100, 0) + ' من الدليل'),
    figs: [
      [L('Sources', 'مصادر'), inum(src.length, 0)],
      [L('Top ten share', 'حصة العشرة'), pct(top10.reduce(function (a, x) { return a + x[1]; }, 0) / tot * 100, 1)],
      [L('Largest', 'الأكبر'), srcName(src[0][0]) + ' — ' + inum(src[0][1], 0)],
      [L('Effective number of sources', 'العدد الفعّال للمصادر'), inum(10000 / hhi, 1)],
      [L('Sources with one dataset', 'مصادر بمجموعة واحدة'), String(src.filter(function (x) { return x[1] <= 1; }).length)]
    ],
    rows: top10.slice(0, 5).map(function (x) { return [srcName(x[0]), inum(x[1], 0) + ' (' + pct(x[1] / tot * 100, 1) + ')']; }),
    formula: 'HHI = Σ s² = ' + inum(hhi, 0) + '; ' + L('effective', 'الفعّال') + ' = 10000 / ' + inum(hhi, 0) + ' = ' + inum(10000 / hhi, 1),
    assumption: L('A dataset credited to several sources is counted under each, so the total here exceeds the catalogue total; the shares describe attribution, not unique datasets.', 'المجموعة المنسوبة لعدة مصادر بتتحسب تحت كل واحد، فالإجمالي هنا أكبر من إجمالي الدليل؛ والحصص بتوصف الإسناد مش المجموعات الفريدة.'),
    concl: L('The catalogue behaves like ' + inum(10000 / hhi, 1) + ' equally sized sources, not ' + inum(src.length, 0) + ': the World Bank alone supplies ' + pct(src[0][1] / tot * 100, 1) + ' of the attributions and the long tail of small producers fills the rest. A claim about "the region\'s data" is therefore mostly a claim about a handful of international agencies.', 'الدليل بيتصرف كأن فيه ' + inum(10000 / hhi, 1) + ' مصدر متساوي، مش ' + inum(src.length, 0) + ': البنك الدولي لوحده بيوفر ' + pct(src[0][1] / tot * 100, 1) + ' من الإسنادات والذيل الطويل من المنتجين الصغار بيكمل الباقي. فأي كلام عن «بيانات المنطقة» هو في الأغلب كلام عن كام وكالة دولية.'),
    exp: {
      what: L('How many organisations produce the data and how concentrated that is.', 'كام جهة بتنتج البيانات وقد إيه ده مركّز.'),
      analogy: L('Like a newsstand where one distributor brings half the magazines.', 'زي كشك صحف موزع واحد بيجيب نص المجلات.'),
      where: L('The source facet of the catalogue, 537 entries.', 'تصنيف المصادر في الدليل، 537 مدخلاً.'),
      why: L('It says how independent the sources behind a regional number really are.', 'بيقولك مصادر الرقم الإقليمي مستقلة قد إيه فعلاً.')
    }
  };
});

/* ---------- L6: the three collections and the unassigned remainder ---------- */
push(SL, 'cat-scope-split', function () {
  var all = CAT.scopes.all.total, un = CAT.scopes.un.total, nat = CAT.scopes.nat.total, tp = CAT.scopes.tp.total;
  var gap = all - (un + nat + tp);
  return {
    title: L(pct(gap / all * 100, 1) + ' of the catalogue belongs to no displayed collection', pct(gap / all * 100, 1) + ' من الدليل مش تابع لأي مجموعة معروضة'),
    figs: [
      [L('All', 'الكل'), inum(all, 0)],
      [L('UN agencies', 'وكالات الأمم المتحدة'), inum(un, 0) + ' (' + pct(un / all * 100, 1) + ')'],
      [L('National sources', 'مصادر وطنية'), inum(nat, 0) + ' (' + pct(nat / all * 100, 1) + ')'],
      [L('Other institutions', 'مؤسسات أخرى'), inum(tp, 0) + ' (' + pct(tp / all * 100, 1) + ')'],
      [L('Unassigned', 'غير منسوب'), inum(gap, 0) + ' (' + pct(gap / all * 100, 1) + ')']
    ],
    rows: [
      [L('Sum of the three', 'مجموع التلاتة'), inum(un + nat + tp, 0)],
      [L('Difference', 'الفرق'), inum(gap, 0)]
    ],
    formula: 'gap = ' + inum(all, 0) + ' − (' + inum(un, 0) + ' + ' + inum(nat, 0) + ' + ' + inum(tp, 0) + ') = ' + inum(gap, 0),
    assumption: L('The three collections are presented as a partition by the portal, so a difference is a gap in the portal\'s own accounting rather than a category we invented.', 'المجموعات التلاتة معروضة كتقسيم في البوابة، فالفرق ثغرة في حساب البوابة نفسها مش تصنيف اخترعناه.'),
    concl: L('The three collections add to ' + inum(un + nat + tp, 0) + ' and the catalogue reports ' + inum(all, 0) + ': ' + inum(gap, 0) + ' datasets belong to none of them. The app shows both figures and does not spread the remainder across the collections, because distributing it would be an estimate presented as a count.', 'المجموعات التلاتة بتجمع ' + inum(un + nat + tp, 0) + ' والدليل بيقول ' + inum(all, 0) + ': ' + inum(gap, 0) + ' مجموعة مش تابعة لأي واحدة. التطبيق بيعرض الرقمين ومش بيوزّع الباقي على المجموعات، لأن توزيعه هيبقى تقديراً معروضاً كعدد.'),
    exp: {
      what: L('Whether the catalogue\'s three collections add up to its stated total.', 'هل المجموعات التلاتة في الدليل بتجمع للإجمالي المعلن.'),
      analogy: L('Like a warehouse saying it holds 390 pallets while its three sections account for 311.', 'زي مخزن بيقول فيه 390 طبلية وأقسامه التلاتة بتحسب 311.'),
      where: L('The scope facet of the catalogue, all four counts.', 'تصنيف النطاقات في الدليل، الأربع عدّادات.'),
      why: L('A remainder of this size changes what a share of "the catalogue" means.', 'باقي بالحجم ده بيغيّر معنى أي حصة من «الدليل».')
    }
  };
});

/* ---------- L7: datasets with no project attribution ---------- */
push(SL, 'cat-projects', function () {
  var all = CAT.scopes.all.total, empty = 0, named = [];
  CAT.projects.forEach(function (p) { if (p[0] === '') empty = p[1]; else named.push(p); });
  named.sort(function (a, b) { return b[1] - a[1]; });
  var totNamed = named.reduce(function (a, x) { return a + x[1]; }, 0);
  return {
    title: L(pct(empty / all * 100, 1) + ' of the catalogue is not attributed to any project', pct(empty / all * 100, 1) + ' من الدليل غير منسوب لأي مشروع'),
    figs: [
      [L('Datasets', 'مجموعات'), inum(all, 0)],
      [L('With no project', 'بلا مشروع'), inum(empty, 0)],
      [L('Named projects', 'مشاريع مسماة'), String(named.length)],
      [L('Largest project', 'أكبر مشروع'), named.length ? named[0][0] + ' — ' + inum(named[0][1], 0) : '—']
    ],
    rows: named.slice(0, 4).map(function (x) { return [x[0], inum(x[1], 0) + ' (' + pct(x[1] / all * 100, 1) + ')']; }),
    formula: 'share = ' + inum(empty, 0) + ' / ' + inum(all, 0) + ' = ' + inum(empty / all, 4),
    assumption: L('An empty project label is treated as "not attributed", not as a project called "": the portal returns it as a blank key and we do not guess what it means.', 'التسمية الفارغة بتُعامل كـ«غير منسوب» مش كمشروع اسمه "": البوابة بترجعها مفتاحاً فارغاً وإحنا مش بنخمّن معناها.'),
    concl: L('Only ' + pct(totNamed / all * 100, 1) + ' of the catalogue carries a project label at all, and the largest single project accounts for ' + pct(named[0][1] / all * 100, 1) + '. Project attribution is therefore not a usable filter for "data from programme X": most of the catalogue would be excluded before the filter did any work.', 'بس ' + pct(totNamed / all * 100, 1) + ' من الدليل عليه تسمية مشروع، وأكبر مشروع لوحده بيمثل ' + pct(named[0][1] / all * 100, 1) + '. فإسناد المشروع مش فلتر صالح لـ«بيانات برنامج كذا»: معظم الدليل هيستبعد قبل ما الفلتر يعمل أي حاجة.'),
    exp: {
      what: L('How much of the catalogue says which project produced the data.', 'قد إيه من الدليل بيقول أنهي مشروع أنتج البيانات.'),
      analogy: L('Like a library where two thirds of the books have no acquisition record.', 'زي مكتبة تلتي الكتب فيها بلا سجل شراء.'),
      where: L('The project facet of the catalogue.', 'تصنيف المشاريع في الدليل.'),
      why: L('It tells you whether provenance can be used to judge a dataset.', 'بيقولك هل تنسب البيانات لمصدرها الأصلي وتحكم عليه.')
    }
  };
});

/* ---------- L8: the spread across 199 countries ---------- */
push(SL, 'cat-country-spread', function () {
  var list = Object.keys(CAT.countries).map(function (iso) { return { iso: iso, n: CAT.countries[iso].count }; }).sort(function (a, b) { return b.n - a.n; });
  var tot = list.reduce(function (a, x) { return a + x.n; }, 0);
  var hi = list[0], lo = list[list.length - 1];
  var xs = [], ys = [];
  list.forEach(function (o) {
    var y = lastMeasured('Population', o.iso);
    if (y === null) return;
    var p = valAt('Population', o.iso, y);
    if (p && p > 0 && o.n > 0) { xs.push(Math.log(o.n)); ys.push(Math.log(p)); }
  });
  var r = pearson(xs, ys);
  return {
    title: L('Every one of the 199 countries has between ' + inum(lo.n, 0) + ' and ' + inum(hi.n, 0) + ' datasets', 'كل واحدة من الـ199 دولة عندها بين ' + inum(lo.n, 0) + ' و' + inum(hi.n, 0) + ' مجموعة'),
    figs: [
      [L('Countries', 'دول'), String(list.length)],
      [L('Highest', 'الأعلى'), hi.iso + ' — ' + inum(hi.n, 0)],
      [L('Lowest', 'الأدنى'), lo.iso + ' — ' + inum(lo.n, 0)],
      [L('Range', 'المدى'), inum(hi.n / lo.n, 2) + '×'],
      [L('Datasets against population', 'المجموعات مقابل السكان'), r === null ? '—' : 'r = ' + inum(r, 2)]
    ],
    rows: list.slice(0, 4).map(function (o) { return [o.iso + ' (' + (D.countries[o.iso] ? cname(o.iso) : o.iso) + ')', inum(o.n, 0) + ' (' + pct(o.n / tot * 100, 2) + ')']; }),
    formula: 'r = ' + (r === null ? '—' : inum(r, 2)) + ' ' + L('between ln(datasets) and ln(population) across', 'بين لوغاريتم المجموعات ولوغاريتم السكان عبر') + ' ' + xs.length + ' ' + L('countries', 'دولة'),
    assumption: L('Only countries with a population series in this snapshot enter the correlation; the rest have counts but no denominator, and are shown as counts only.', 'الدول اللي عندها سلسلة سكان في اللقطة بس هي اللي داخلة الارتباط؛ الباقي عنده عدّادات بلا مقام، ومعروض كعدّادات فقط.'),
    concl: L('The catalogue treats countries remarkably evenly — a range of ' + inum(hi.n / lo.n, 1) + ' times between the richest and the thinnest coverage, while populations span four orders of magnitude. The weak link to population (r = ' + (r === null ? '—' : inum(r, 2)) + ') is why a per-person ranking reverses the absolute one.', 'الدليل بيعامل الدول بتساوٍ ملحوظ — مدى ' + inum(hi.n / lo.n, 1) + ' مرة بين أغنى تغطية وأفقرها، بينما السكان بيمتدوا على أربع مراتب عشرية. والرابط الضعيف بالسكان (r = ' + (r === null ? '—' : inum(r, 2)) + ') هو سبب إن ترتيب الفرد بيقلب ترتيب الأعداد.'),
    exp: {
      what: L('Whether the catalogue covers big and small countries differently.', 'هل الدليل بيغطي الدول الكبيرة والصغيرة بشكل مختلف.'),
      analogy: L('Like a survey that interviews the same number of people in every town, whatever its size.', 'زي مسح بيسأل نفس عدد الناس في كل بلدة مهما كان حجمها.'),
      where: L('The country facet (199 entries) and population for those with a series.', 'تصنيف الدول (199 مدخلاً) والسكان للي عندهم سلسلة.'),
      why: L('It decides whether a count can stand in for how much is known about a country.', 'بيحدد هل العدد يقدر يمثل قد إيه معروف عن البلد.')
    }
  };
});

/* ---------- L9: the Arab states inside a global catalogue ---------- */
push(SL, 'cat-arab-share', function () {
  var arab = {}, tot = 0, arTot = 0, n = 0, arN = 0;
  D.countryOrder.forEach(function (iso) { if (iso !== 'ARAB') arab[iso] = 1; });
  Object.keys(CAT.countries).forEach(function (iso) {
    var c = CAT.countries[iso].count;
    tot += c; n++;
    if (arab[iso]) { arTot += c; arN++; }
  });
  var share = arTot / tot * 100, cshare = arN / n * 100;
  return {
    title: L('The 22 Arab states hold ' + pct(share, 1) + ' of the catalogue\'s country counts', 'الدول العربية الـ22 بتحمل ' + pct(share, 1) + ' من عدّادات الدول في الدليل'),
    figs: [
      [L('Countries in the catalogue', 'دول في الدليل'), String(n)],
      [L('Arab states', 'دول عربية'), String(arN)],
      [L('Their share of counts', 'حصتهم من العدّادات'), pct(share, 1)],
      [L('Their share of countries', 'حصتهم من الدول'), pct(cshare, 1)],
      [L('Over-representation', 'التمثيل الزائد'), inum(share / cshare, 2) + '×']
    ],
    rows: [
      [L('Average per Arab state', 'المتوسط للدولة العربية'), inum(arTot / arN, 0)],
      [L('Average per other state', 'المتوسط للدولة الأخرى'), inum((tot - arTot) / (n - arN), 0)]
    ],
    formula: 'ratio = ' + inum(share, 2) + ' / ' + inum(cshare, 2) + ' = ' + inum(share / cshare, 3),
    assumption: L('Counts are per country and include multi-country datasets, so the totals exceed the catalogue total; the comparison is between averages, which is what makes it meaningful.', 'العدّادات لكل دولة وبتشمل مجموعات متعددة الدول، فالإجماليات أكبر من إجمالي الدليل؛ والمقارنة بين متوسطات، وده اللي بيخليها مفيدة.'),
    concl: L('Arab states are ' + pct(cshare, 1) + ' of the countries and ' + pct(share, 1) + ' of the counts — ' + inum(share / cshare, 2) + ' times their weight, with ' + inum(arTot / arN, 0) + ' datasets on average against ' + inum((tot - arTot) / (n - arN), 0) + ' for everyone else. The portal is regional by design, and the catalogue says so in numbers rather than in a mission statement.', 'الدول العربية ' + pct(cshare, 1) + ' من الدول و' + pct(share, 1) + ' من العدّادات — ' + inum(share / cshare, 2) + ' ضعف وزنها، بمتوسط ' + inum(arTot / arN, 0) + ' مجموعة مقابل ' + inum((tot - arTot) / (n - arN), 0) + ' لغيرها. البوابة إقليمية بالتصميم، والدليل بيقول ده بالأرقام مش ببيان مهمة.'),
    exp: {
      what: L('How much of a 199-country catalogue is about the Arab region.', 'قد إيه من دليل فيه 199 دولة بيتكلم عن المنطقة العربية.'),
      analogy: L('Like a world atlas with a third of its pages on one continent.', 'زي أطلس عالمي تلته عن قارة واحدة.'),
      where: L('The country facet and the 22 Arab codes in the snapshot.', 'تصنيف الدول والـ22 رمزاً عربياً في اللقطة.'),
      why: L('It tells you how far a "global" comparison built on this catalogue can be trusted.', 'بيقولك مقارنة «عالمية» مبنية على الدليل ده تستاهل ثقة قد إيه.')
    }
  };
});