/* ============================================================
   Analyses — sections E (water, emissions, what is missing) and F (the catalogue)
   ============================================================ */

/* ---------------- E. WATER, EMISSIONS, MISSING DATA ---------------- */
push(SE, 'sanitation', function () {
  var v0 = valAt('SafeSanitation', 'EGY', 2000), m = hmv('SafeSanitation', 'EGY'), ar = hmv('SafeSanitation', 'ARAB');
  return {
    title: L('Safe sanitation: ' + pct(v0, 1) + ' in 2000 to ' + pct(m.v, 1) + ' in ' + m.y, 'الصرف الصحي الآمن: من ' + pct(v0, 1) + ' في 2000 إلى ' + pct(m.v, 1) + ' في ' + m.y),
    figs: [[L('2000', '2000'), pct(v0, 1)], [L(String(m.y), String(m.y)), pct(m.v, 1)], [L('Region ' + ar.y, 'المنطقة ' + ar.y), pct(ar.v, 1)], [L('Gain', 'المكسب'), sgn(m.v - v0, 1) + L(' points', ' نقطة')]],
    rows: [[L('Gap to region', 'الفارق عن المنطقة'), sgn(m.v - ar.v, 1) + L(' points', ' نقطة')]],
    formula: 'Δ = ' + inum(m.v, 2) + ' − ' + inum(v0, 2) + ' = ' + inum(m.v - v0, 2),
    assumption: L('The share of people using safely managed sanitation, as UNICEF publishes it.', 'نسبة من يستخدمون صرفاً صحياً مُداراً بأمان، كما تنشر يونيسف.'),
    concl: L('Egypt gained ' + inum(m.v - v0, 1) + ' points in ' + (m.y - 2000) + ' years and stands ' + inum(m.v - ar.v, 1) + ' points ' + (m.v > ar.v ? 'above' : 'below') + ' the region. ' + pct(100 - m.v, 1) + ' of people are still without safely managed sanitation.', 'كسبت مصر ' + inum(m.v - v0, 1) + ' نقطة في ' + (m.y - 2000) + ' سنة، وهي ' + inum(m.v - ar.v, 1) + ' نقطة ' + (m.v > ar.v ? 'أعلى من' : 'أقل من') + ' المنطقة. وما زال ' + pct(100 - m.v, 1) + ' من الناس بلا صرف صحي آمن.'),
    exp: { what: L('The share of people whose waste is disposed of safely.', 'نسبة من يتم التخلص من فضلاتهم بأمان.'), analogy: L('Like the share of homes connected to a proper drain rather than a hole in the ground.', 'زي نسبة البيوت الموصولة بمجرى مناسب بدل حفرة في الأرض.'), where: L('UNICEF series republished by the portal.', 'سلسلة يونيسف معاد نشرها.'), why: L('Sanitation is the cheapest large gain available in child health.', 'الصرف الصحي أرخص مكسب كبير متاح في صحة الطفل.') }
  };
});
push(SE, 'sanitation-u5', function () {
  var xs = [], ys = [], pts = [];
  D.countryOrder.forEach(function (iso) {
    if (iso === 'ARAB') return;
    var a = hmv('SafeSanitation', iso), b = hmv('Under_5_MortalityRate', iso);
    if (a.v !== null && b.v !== null) { xs.push(a.v); ys.push(b.v); pts.push([iso, a.v, b.v]); }
  });
  var n = xs.length, mx = xs.reduce(function (s, v) { return s + v; }, 0) / n, my = ys.reduce(function (s, v) { return s + v; }, 0) / n;
  var cov = 0, vx = 0, vy = 0;
  for (var i = 0; i < n; i++) { cov += (xs[i] - mx) * (ys[i] - my); vx += Math.pow(xs[i] - mx, 2); vy += Math.pow(ys[i] - my, 2); }
  var r = cov / Math.sqrt(vx * vy);
  return {
    title: L('Sanitation and child mortality move together (r = ' + inum(r, 2) + ')', 'الصرف الصحي ووفيات الأطفال يتحركان معاً (r = ' + inum(r, 2) + ')'),
    figs: [[L('Countries', 'الدول'), String(n)], [L('Correlation r', 'معامل الارتباط r'), inum(r, 2)], [L('r²', 'r²'), inum(r * r, 2)]],
    rows: pts.slice(0, 4).map(function (p) { return [shortC(p[0]), L('sanitation ', 'صرف ') + pct(p[1], 0) + ' · ' + L('under-5 ', 'وفيات ') + inum(p[2], 1)]; }),
    formula: 'r = Σ(x−x̄)(y−ȳ) / √(Σ(x−x̄)² Σ(y−ȳ)²) = ' + inum(r, 4),
    assumption: L('One point per country, each at its own latest measured year for both indicators. A correlation across countries says nothing about cause, and nothing about change over time inside a country.', 'نقطة لكل دولة، كل واحدة بآخر سنة مقيسة للمؤشرين. الارتباط بين الدول لا يقول شيئاً عن السبب ولا عن التغير الزمني داخل الدولة.'),
    concl: L('Countries with more safe sanitation tend to have lower child mortality (r = ' + inum(r, 2) + '). That is co-movement across ' + n + ' countries, not proof that sanitation caused the difference, and it cannot be used to predict what happens if one country improves.', 'الدول ذات الصرف الأفضل تميل لوفيات أطفال أقل (r = ' + inum(r, 2) + '). هذا تحرك مشترك بين ' + n + ' دولة وليس دليلاً على أن الصرف سبّب الفرق، ولا يُستخدم للتنبؤ بما يحدث لو تحسنت دولة واحدة.'),
    exp: { what: L('A single number between -1 and 1 summarising how two measures move together across countries.', 'رقم بين -1 و1 يلخص كيف يتحرك مقياسان معاً بين الدول.'), analogy: L('Like noticing that taller people tend to weigh more: a pattern, not a cause.', 'زي ملاحظة أن الأطول وزناً أكثر: نمط وليس سبباً.'), where: L('Two series for the same countries.', 'سلسلتان لنفس الدول.'), why: L('Correlations are quoted as causes constantly; saying what it is not keeps the reader safe.', 'الارتباطات تُقتبس كأسباب باستمرار؛ وتوضيح ما ليست عليه يحمي القارئ.') }
  };
});
push(SE, 'ghg-share', function () {
  var e0 = valAt('CarbonEmissions', 'EGY', 1990), a0 = valAt('CarbonEmissions', 'ARAB', 1990), m = hmv('CarbonEmissions', 'EGY'), ma = hmv('CarbonEmissions', 'ARAB');
  return {
    title: L('Egypt\'s share of Arab greenhouse-gas emissions', 'حصة مصر من انبعاثات المنطقة العربية'),
    figs: [[L('1990', '1990'), pct(e0 / a0 * 100, 1)], [L(m.y, m.y), pct(m.v / ma.v * 100, 1)], [L('Egypt growth', 'نمو مصر'), pct((m.v / e0 - 1) * 100, 0)], [L('Region growth', 'نمو المنطقة'), pct((ma.v / a0 - 1) * 100, 0)]],
    rows: [[L('Unit', 'الوحدة'), L('million tonnes CO2 equivalent (the API label says kt; the dataset page says million tonnes)', 'مليون طن مكافئ CO2 (الواجهة تكتب kt وصفحة المجموعة تكتب مليون طن)')], [L('Egypt ' + m.y, 'مصر ' + m.y), inum(m.v, 1) + ' Mt'], [L('Region ' + ma.y, 'المنطقة ' + ma.y), inum(ma.v, 1) + ' Mt']],
    formula: inum(m.v, 2) + ' / ' + inum(ma.v, 2) + ' = ' + inum(m.v / ma.v, 4),
    assumption: L('Total greenhouse gases, not CO2 alone, in CO2 equivalent; the portal publishes this series only to 2020.', 'إجمالي غازات الدفيئة وليس CO2 وحده، بمكافئ CO2؛ والبوابة تنشر هذه السلسلة حتى 2020 فقط.'),
    concl: L('Egypt produced ' + pct(m.v / ma.v * 100, 1) + ' of the region\'s emissions in ' + m.y + ', down from ' + pct(e0 / a0 * 100, 1) + ' in 1990, because the region\'s emissions grew ' + pct((ma.v / a0 - 1) * 100, 0) + ' while Egypt\'s grew ' + pct((m.v / e0 - 1) * 100, 0) + '.', 'أنتجت مصر ' + pct(m.v / ma.v * 100, 1) + ' من انبعاثات المنطقة في ' + m.y + '، بانخفاض عن ' + pct(e0 / a0 * 100, 1) + ' في 1990، لأن انبعاثات المنطقة نمت ' + pct((ma.v / a0 - 1) * 100, 0) + ' ونمت مصر ' + pct((m.v / e0 - 1) * 100, 0) + '.'),
    exp: { what: L('Egypt\'s greenhouse-gas total against the regional total.', 'إجمالي غازات الدفيئة في مصر مقابل إجمالي المنطقة.'), analogy: L('Like one household\'s share of a building\'s electricity bill.', 'زي حصة شقة من فاتورة كهرباء العمارة.'), where: L('UNEP series republished by the portal, 1990–2020.', 'سلسلة برنامج البيئة معاد نشرها، 1990–2020.'), why: L('It separates "growing" from "growing faster than neighbours".', 'بيفصل «بينمو» عن «بينمو أسرع من الجيران».') }
  };
});
push(SE, 'ghg-capita', function () {
  var e90 = valAt('CarbonEmissions', 'EGY', 1990), p90 = valAt('Population', 'EGY', 1990);
  var e20 = valAt('CarbonEmissions', 'EGY', 2020), p20 = valAt('Population', 'EGY', 2020);
  var pc90 = e90 * 1e6 / p90, pc20 = e20 * 1e6 / p20;
  return {
    title: L('Emissions per person in Egypt', 'الانبعاثات للفرد في مصر'),
    figs: [[L('1990', '1990'), inum(pc90, 2) + ' t'], [L('2020', '2020'), inum(pc20, 2) + ' t'], [L('Change', 'التغير'), pct((pc20 / pc90 - 1) * 100, 0)]],
    rows: [[L('Conversion', 'التحويل'), L('million tonnes × 1,000,000 / population = tonnes per person', 'مليون طن × 1,000,000 ÷ السكان = طن للفرد')]],
    formula: '(' + inum(e20, 2) + ' × 1,000,000) / ' + inum(p20, 0) + ' = ' + inum(pc20, 3),
    assumption: L('Emissions and population are the same year; emissions are CO2 equivalent and cover all greenhouse gases.', 'الانبعاثات والسكان لنفس السنة؛ والانبعاثات بمكافئ CO2 وتشمل كل غازات الدفيئة.'),
    concl: L('Emissions per person rose from ' + inum(pc90, 2) + ' to ' + inum(pc20, 2) + ' tonnes between 1990 and 2020, ' + pct((pc20 / pc90 - 1) * 100, 0) + '. A rising total with a rising population can still hide a rising per-person figure, and here it does not hide it.', 'ارتفعت الانبعاثات للفرد من ' + inum(pc90, 2) + ' إلى ' + inum(pc20, 2) + ' طن بين 1990 و2020، أي ' + pct((pc20 / pc90 - 1) * 100, 0) + '. الإجمالي الصاعد مع سكان صاعدين قد يخفي رقماً للفرد صاعداً، وهنا لا يخفيه.'),
    exp: { what: L('Total emissions divided by the number of people.', 'إجمالي الانبعاثات مقسوماً على عدد الناس.'), analogy: L('Like a household\'s electricity use per person rather than per flat.', 'زي استهلاك الكهرباء للفرد بدل الشقة.'), where: L('UNEP emissions and World Bank population, same years.', 'انبعاثات برنامج البيئة وسكان البنك الدولي، نفس السنوات.'), why: L('Per-person figures are the fair basis for comparing countries of different size.', 'أرقام الفرد هي الأساس العادل لمقارنة دول مختلفة الحجم.') }
  };
});
push(SE, 'empty-indicator', function () {
  var k = D.noData[0];
  return {
    title: L('An indicator the portal lists but does not fill', 'مؤشر تدرجه البوابة ولا تملأه'),
    figs: [[L('Countries requested', 'دول مطلوبة'), '23'], [L('Observations returned', 'مشاهدات معادة'), '0'], [L('Indicators with data', 'مؤشرات بها بيانات'), String(indKeys().length)]],
    rows: [[L('Indicator', 'المؤشر'), indTitle(k) + ' (' + k + ')'], [L('What we do', 'ما نفعله'), L('list it with "no data published" and use it in no calculation', 'ندرجه بعلامة «لا توجد بيانات منشورة» ولا نستخدمه في أي حساب')]],
    formula: L('observations = 0 for all 23 country codes', 'المشاهدات = 0 لكل الرموز الـ23'),
    assumption: L('We requested it with the same four batches as every other indicator; the response was an empty time-series array every time.', 'طلبناها بنفس الدفعات الأربع كبقية المؤشرات؛ والاستجابة كانت مصفوفة سلاسل فارغة كل مرة.'),
    concl: L('The indicator exists in the portal\'s list and returns nothing. Reporting "no data" is the only honest option; dropping it silently would make the catalogue look complete.', 'المؤشر موجود في قائمة البوابة ولا يعيد شيئاً. الإبلاغ بـ«لا توجد بيانات» هو الخيار الأمين الوحيد؛ وحذفه بصمت سيجعل الدليل يبدو مكتملاً.'),
    exp: { what: L('A listed indicator that carries no observations.', 'مؤشر مدرج بلا مشاهدات.'), analogy: L('Like an empty shelf with a label on it.', 'زي رف فاضي عليه لافتة.'), where: L('The indicator list and the data endpoint of the same API.', 'قائمة المؤشرات ونقطة البيانات في نفس الواجهة.'), why: L('An empty series reported as empty is a finding; an empty series reported as zero would be a lie.', 'السلسلة الفارغة تُبلَّغ كفارغة = معلومة؛ وتُبلَّغ كصفر = كذب.') }
  };
});

/* ---------------- F. THE CATALOGUE ---------------- */
push(SF, 'cat-total', function () {
  var sc = CAT.scopes, sum3 = sc.un.total + sc.nat.total + sc.tp.total, rest = sc.all.total - sum3;
  return {
    title: L(inum(sc.all.total, 0) + ' datasets, and ' + inum(rest, 0) + ' with no displayed group', inum(sc.all.total, 0) + ' مجموعة بيانات، و' + inum(rest, 0) + ' بلا مجموعة معروضة'),
    figs: [[L('Total', 'الإجمالي'), inum(sc.all.total, 0)], [L('Three groups', 'المجموعات الثلاث'), inum(sum3, 0)], [L('Remainder', 'الباقي'), inum(rest, 0)], [L('Remainder share', 'نسبة الباقي'), pct(rest / sc.all.total * 100, 1)]],
    rows: [[L('UN agencies', 'وكالات الأمم المتحدة'), inum(sc.un.total, 0)], [L('National data', 'بيانات وطنية'), inum(sc.nat.total, 0)], [L('Other institutions', 'مؤسسات أخرى'), inum(sc.tp.total, 0)]],
    formula: inum(sc.all.total, 0) + ' − (' + inum(sc.un.total, 0) + ' + ' + inum(sc.nat.total, 0) + ' + ' + inum(sc.tp.total, 0) + ') = ' + inum(rest, 0),
    assumption: L('Both numbers come from the same endpoint on the same day; the portal offers no fourth group, so we do not invent one.', 'الرقمان من نفس النقطة في نفس اليوم؛ والبوابة لا تعرض مجموعة رابعة، فلا نخترعها.'),
    concl: L(pct(rest / sc.all.total * 100, 1) + ' of the catalogue\'s total is not attributed to any group the portal displays. We report the gap instead of distributing it across the three groups.', pct(rest / sc.all.total * 100, 1) + ' من إجمالي الدليل غير منسوب لأي مجموعة تعرضها البوابة. نُبلغ عن الفجوة بدل توزيعها على المجموعات الثلاث.'),
    exp: { what: L('The catalogue\'s own total against the sum of the groups it shows.', 'إجمالي الدليل مقابل مجموع المجموعات التي يعرضها.'), analogy: L('Like a warehouse count that does not match the three labelled shelves.', 'زي جرد مخزن ما يطابقش الرفوف الثلاثة المعلّمة.'), where: L('The catalogue search endpoint\'s organisation facets.', 'تصنيفات المنظمات في نقطة بحث الدليل.'), why: L('An unexplained 79,000 datasets is a fact about the catalogue, and hiding it would make every share wrong.', '79 ألف مجموعة غير مفسرة حقيقة عن الدليل، وإخفاؤها يجعل كل نسبة خطأ.') }
  };
});
push(SF, 'cat-themes', function () {
  var th = CAT.themes, keys = Object.keys(th), total = keys.reduce(function (s, k) { return s + th[k].count; }, 0);
  var sorted = keys.slice().sort(function (a, b) { return th[b].count - th[a].count; });
  var hhi = keys.reduce(function (s, k) { return s + Math.pow(th[k].count / total, 2); }, 0);
  return {
    title: L('Themes: ' + keys.length + ' labels, and one big one', 'الموضوعات: ' + keys.length + ' تصنيفاً وأكبرها واحد'),
    figs: [[L('Top theme', 'أكبر موضوع'), (isAr() ? th[sorted[0]].ar : sorted[0]) + ' ' + pct(th[sorted[0]].count / total * 100, 1)], [L('Smallest', 'الأصغر'), (isAr() ? th[sorted[keys.length - 1]].ar : sorted[keys.length - 1]) + ' ' + pct(th[sorted[keys.length - 1]].count / total * 100, 1)], [L('Concentration (HHI)', 'التركيز (HHI)'), inum(hhi, 3)], [L('Assignments', 'إسنادات'), inum(total, 0)]],
    rows: sorted.slice(0, 6).map(function (k) { return [isAr() ? th[k].ar : k, inum(th[k].count, 0) + ' (' + pct(th[k].count / total * 100, 1) + ')']; }),
    formula: 'HHI = Σ(share²) = ' + inum(hhi, 4) + ' ' + L('(1/16 = 0.0625 if perfectly even)', '(1/16 = 0.0625 لو التوزيع متساوٍ تماماً)'),
    assumption: L('A dataset can carry more than one theme, so assignments exceed the number of themed datasets; the Unclassified theme is not in the facet list and is counted separately.', 'المجموعة قد تحمل أكثر من موضوع، فالإسنادات تتجاوز عدد المجموعات المصنفة؛ وموضوع «غير مصنف» ليس في القائمة ويُعد منفصلاً.'),
    concl: L('The largest theme holds ' + pct(th[sorted[0]].count / total * 100, 1) + ' of all assignments. The catalogue is broad but shallow: many themes, and a lot of repetition of the same economic series.', 'أكبر موضوع يحمل ' + pct(th[sorted[0]].count / total * 100, 1) + ' من الإسنادات. الدليل واسع لكنه ضحل: موضوعات كثيرة وتكرار كثير لنفس السلاسل الاقتصادية.'),
    exp: { what: L('How the catalogue\'s datasets are spread over its 16 themes.', 'كيف تتوزع مجموعات الدليل على موضوعاته الـ16.'), analogy: L('Like counting books per shelf in a library.', 'زي عدّ الكتب على كل رف في مكتبة.'), where: L('The theme facet of the catalogue search.', 'تصنيف الموضوعات في بحث الدليل.'), why: L('A catalogue that looks huge can be one theme repeated many times.', 'دليل يبدو ضخماً قد يكون موضوعاً واحداً مكرراً.') }
  };
});
push(SF, 'cat-egypt', function () {
  var cs = CAT.countries, keys = Object.keys(cs).sort(function (a, b) { return cs[b].count - cs[a].count; });
  var eg = cs.EGY.count, rank = keys.indexOf('EGY') + 1;
  return {
    title: L('Egypt is the most-covered country in the catalogue', 'مصر أكثر دولة مغطاة في الدليل'),
    figs: [[L('Datasets covering Egypt', 'مجموعات تغطي مصر'), inum(eg, 0)], [L('Rank of 199', 'الترتيب من 199'), String(rank)], [L('Share of the catalogue', 'نسبة من الدليل'), pct(eg / CAT.scopes.all.total * 100, 1)]],
    rows: keys.slice(0, 5).map(function (k) { return [(cs[k].name || k), inum(cs[k].count, 0)]; }),
    formula: inum(eg, 0) + ' / ' + inum(CAT.scopes.all.total, 0) + ' = ' + inum(eg / CAT.scopes.all.total, 4),
    assumption: L('A dataset that names several countries is counted once for each, so the share can exceed what a single-country count would give.', 'المجموعة التي تذكر عدة دول تُعد لكل دولة، فالنسبة قد تتجاوز ما يعطيه عدّ الدول المفردة.'),
    concl: L(inum(eg, 0) + ' catalogued datasets name Egypt, ' + pct(eg / CAT.scopes.all.total * 100, 1) + ' of the total, and Egypt ranks ' + rank + ' of 199 countries. The catalogue is Arab-focused, and Egypt sits at the top of that focus.', inum(eg, 0) + ' مجموعة في الدليل تذكر مصر، أي ' + pct(eg / CAT.scopes.all.total * 100, 1) + ' من الإجمالي، ومصر في المركز ' + rank + ' من 199 دولة. الدليل عربي التوجه، ومصر في قمته.'),
    exp: { what: L('How many catalogued datasets name Egypt as a covered country.', 'كم مجموعة في الدليل تذكر مصر كدولة مغطاة.'), analogy: L('Like counting how many files in an archive mention one city.', 'زي عدّ كم ملف في أرشيف يذكر مدينة واحدة.'), where: L('The country facet of the catalogue search.', 'تصنيف الدول في بحث الدليل.'), why: L('It shows whether a catalogue is actually about the region it claims.', 'بيوضح إذا كان الدليل فعلاً عن المنطقة التي يدّعيها.') }
  };
});
push(SF, 'cat-multicountry', function () {
  var cs = CAT.countries, sum = Object.keys(cs).reduce(function (s, k) { return s + cs[k].count; }, 0);
  var avg = sum / CAT.scopes.all.total;
  return {
    title: L('On average a dataset names ' + inum(avg, 1) + ' countries', 'في المتوسط تذكر المجموعة ' + inum(avg, 1) + ' دولة'),
    figs: [[L('Country mentions', 'إشارات الدول'), inum(sum, 0)], [L('Datasets', 'المجموعات'), inum(CAT.scopes.all.total, 0)], [L('Per dataset', 'لكل مجموعة'), inum(avg, 2)]],
    rows: [[L('Countries named at least once', 'دول مذكورة مرة على الأقل'), String(Object.keys(cs).length)]],
    formula: inum(sum, 0) + ' / ' + inum(CAT.scopes.all.total, 0) + ' = ' + inum(avg, 3),
    assumption: L('The sum of the country facet counts counts each dataset once per country it names; it is not a count of distinct datasets.', 'مجموع تصنيف الدول يعدّ كل مجموعة مرة لكل دولة تذكرها؛ وليس عدّاً للمجموعات المتمايزة.'),
    concl: L('The average dataset names ' + inum(avg, 2) + ' countries, so most of this catalogue is multi-country series rather than national ones. Summing country counts as if they were separate datasets would inflate the catalogue by ' + pct((sum / CAT.scopes.all.total - 1) * 100, 0) + '.', 'المجموعة في المتوسط تذكر ' + inum(avg, 2) + ' دولة، فمعظم الدليل سلاسل متعددة الدول لا وطنية. وجمع أعداد الدول كأنها مجموعات منفصلة سيضخّم الدليل بـ' + pct((sum / CAT.scopes.all.total - 1) * 100, 0) + '.'),
    exp: { what: L('Country mentions per dataset.', 'إشارات الدول لكل مجموعة.'), analogy: L('Like counting how many cities each train ticket mentions.', 'زي عدّ كم مدينة يذكرها كل تذكرة قطار.'), where: L('Country facet total divided by the catalogue total.', 'مجموع تصنيف الدول مقسوماً على إجمالي الدليل.'), why: L('It is the exact trap the brief warns about: summing rows that name several countries.', 'ده بالظبط الفخ اللي محذّر منه: جمع صفوف تذكر عدة دول.') }
  };
});
push(SF, 'cat-sources', function () {
  var src = CAT.sources, total = CAT.scopes.all.total;
  var sorted = src.slice().sort(function (a, b) { return b[1] - a[1]; });
  var top10 = sorted.slice(0, 10).reduce(function (s, r) { return s + r[1]; }, 0);
  var cum = 0, n50 = 0;
  for (var i = 0; i < sorted.length; i++) { cum += sorted[i][1]; n50++; if (cum >= total / 2) break; }
  return {
    title: L('Who supplies the catalogue', 'مين بيغذي الدليل'),
    figs: [[L('Sources', 'المصادر'), String(src.length)], [L('Top 10 share', 'حصة أعلى 10'), pct(top10 / total * 100, 1)], [L('Sources to reach half', 'مصادر للوصول للنصف'), String(n50)], [L('Largest', 'الأكبر'), srcName(sorted[0][0]) + ' ' + pct(sorted[0][1] / total * 100, 1)]],
    rows: sorted.slice(0, 8).map(function (r) { return [srcName(r[0]), inum(r[1], 0) + ' (' + pct(r[1] / total * 100, 1) + ')']; }),
    formula: 'Σ top 10 = ' + inum(top10, 0) + ' / ' + inum(total, 0) + ' = ' + inum(top10 / total, 3),
    assumption: L('The source facet lists 537 sources; the names shown here are the portal\'s codes mapped to the institutions they stand for.', 'تصنيف المصادر يسرد 537 مصدراً؛ والأسماء المعروضة هي رموز البوابة محوّلة إلى الجهات التي تعنيها.'),
    concl: L('Ten sources supply ' + pct(top10 / total * 100, 1) + ' of the catalogue and ' + n50 + ' sources are enough for half. The largest is ' + srcName(sorted[0][0]) + ' alone at ' + pct(sorted[0][1] / total * 100, 1) + '.', 'عشرة مصادر تغذي ' + pct(top10 / total * 100, 1) + ' من الدليل، و' + n50 + ' مصدراً تكفي للنصف. وأكبر مصدر ' + srcName(sorted[0][0]) + ' وحده بـ' + pct(sorted[0][1] / total * 100, 1) + '.'),
    exp: { what: L('Which institutions\' datasets fill the catalogue.', 'مجموعات أي الجهات تملأ الدليل.'), analogy: L('Like seeing that most books in a library come from three publishers.', 'زي ما تلاحظ أن معظم كتب مكتبة من ثلاث دور نشر.'), where: L('The source facet of the catalogue search.', 'تصنيف المصادر في بحث الدليل.'), why: L('A catalogue\'s independence is limited by who supplies it.', 'استقلال الدليل محدود بمن يغذيه.') }
  };
});
push(SF, 'cat-sdgs', function () {
  var sd = CAT.sdgs.slice().sort(function (a, b) { return b[1] - a[1]; });
  var total = CAT.scopes.all.total, sum = sd.reduce(function (s, r) { return s + r[1]; }, 0);
  return {
    title: L('SDG tags: every goal is tagged, most of all goal 8', 'وسوم أهداف التنمية: كل الأهداف موسومة وأكثرها الهدف 8'),
    figs: [[L('Goals tagged', 'أهداف موسومة'), String(sd.length)], [L('Largest', 'الأكبر'), 'SDG ' + sd[0][0] + ' ' + pct(sd[0][1] / total * 100, 1)], [L('Smallest', 'الأصغر'), 'SDG ' + sd[sd.length - 1][0] + ' ' + pct(sd[sd.length - 1][1] / total * 100, 1)], [L('Tags per dataset', 'وسوم لكل مجموعة'), inum(sum / total, 2)]],
    rows: sd.slice(0, 6).map(function (r) { return ['SDG ' + r[0], inum(r[1], 0)]; }),
    formula: 'Σ tags = ' + inum(sum, 0) + '; ' + inum(sum, 0) + ' / ' + inum(total, 0) + ' = ' + inum(sum / total, 2) + L(' tags per dataset', ' وسم لكل مجموعة'),
    assumption: L('A dataset can carry several SDG tags, so the tag total exceeds the number of datasets.', 'المجموعة قد تحمل عدة وسوم، فمجموع الوسوم يتجاوز عدد المجموعات.'),
    concl: L('The average dataset carries ' + inum(sum / total, 2) + ' SDG tags, and SDG 8 (decent work and growth) appears on ' + pct(sd[0][1] / total * 100, 1) + ' of the catalogue. Heavy tagging means an SDG filter returns a large, unspecific set.', 'المجموعة تحمل في المتوسط ' + inum(sum / total, 2) + ' وسماً، والهدف 8 (العمل اللائق والنمو) يظهر على ' + pct(sd[0][1] / total * 100, 1) + ' من الدليل. الوسم الكثيف يعني أن الترشيح بالهدف يعيد مجموعة كبيرة غير محددة.'),
    exp: { what: L('How often each Sustainable Development Goal is attached to a dataset.', 'كم مرة يُلصق كل هدف تنمية مستدامة بمجموعة.'), analogy: L('Like tags on blog posts: popular tags stop being useful for searching.', 'زي الوسوم على المقالات: الوسم الشائع ما يبقاش مفيد في البحث.'), where: L('The SDG facet of the catalogue search.', 'تصنيف الأهداف في بحث الدليل.'), why: L('Tag counts are a measure of cataloguing behaviour, not of how much data exists on a goal.', 'أعداد الوسوم تقيس سلوك الفهرسة لا حجم البيانات عن الهدف.') }
  };
});
push(SF, 'cat-egypt-themes', function () {
  var rows = [], avg = 0, n = 0;
  Object.keys(CAT.themeDetail).forEach(function (th) {
    var d = CAT.themeDetail[th], all = 0, cnt = 0;
    Object.keys(d.countries).forEach(function (iso) { all += d.countries[iso]; cnt++; });
    if (d.countries.EGY === undefined) return;
    rows.push([th, d.countries.EGY, all / cnt]);
    avg += d.countries.EGY; n++;
  });
  rows.sort(function (a, b) { return (b[1] / b[2]) - (a[1] / a[2]); });
  var top = rows[0], bot = rows[rows.length - 1];
  return {
    title: L('Egypt\'s thematic profile in the catalogue', 'الملف الموضوعي لمصر داخل الدليل'),
    figs: [[L('Themes', 'الموضوعات'), String(rows.length)], [L('Egypt\'s strongest ratio', 'أقوى نسبة لمصر'), (isAr() ? CAT.themes[top[0]].ar : top[0]) + ' ' + inum(top[1] / top[2], 2) + '×'], [L('Weakest', 'الأضعف'), (isAr() ? CAT.themes[bot[0]].ar : bot[0]) + ' ' + inum(bot[1] / bot[2], 2) + '×']],
    rows: rows.slice(0, 5).map(function (r) { return [(isAr() ? CAT.themes[r[0]].ar : r[0]), inum(r[1], 0) + L(' vs country-average ', ' مقابل متوسط الدول ') + inum(r[2], 0)]; }),
    formula: 'ratio = Egypt\'s datasets in theme / mean datasets per country in that theme',
    assumption: L('The comparison is Egypt against the mean across the 199 countries the facet lists, not against Arab peers only.', 'المقارنة بين مصر ومتوسط الـ199 دولة في التصنيف، وليس مع الجيران العرب فقط.'),
    concl: L('Egypt is ' + inum(top[1] / top[2], 1) + ' times the country average in ' + (isAr() ? CAT.themes[top[0]].ar : top[0]) + ' and ' + inum(bot[1] / bot[2], 1) + ' times in ' + (isAr() ? CAT.themes[bot[0]].ar : bot[0]) + '. The catalogue covers Egypt unevenly by theme, and that shapes what an analysis can even ask.', 'مصر ' + inum(top[1] / top[2], 1) + ' ضعف متوسط الدول في ' + (isAr() ? CAT.themes[top[0]].ar : top[0]) + ' و' + inum(bot[1] / bot[2], 1) + ' ضعف في ' + (isAr() ? CAT.themes[bot[0]].ar : bot[0]) + '. الدليل يغطي مصر بشكل غير متساوٍ بين الموضوعات، وهذا يحدد ما يمكن أن تسأله أي تحليلات.'),
    exp: { what: L('How Egypt\'s dataset counts compare with the average country in each theme.', 'كيف تقارن أعداد مجموعات مصر بمتوسط الدول في كل موضوع.'), analogy: L('Like seeing which aisles of a supermarket stock more of your brand.', 'زي ملاحظة أي أرفف سوبرماركت فيها بضاعتك أكتر.'), where: L('The country facet inside each theme\'s search.', 'تصنيف الدول داخل بحث كل موضوع.'), why: L('Coverage shapes questions: a theme with little data cannot carry a confident answer.', 'التغطية تحدد الأسئلة: موضوع بقليل من البيانات لا يحمل إجابة واثقة.') }
  };
});
push(SF, 'cat-live', function () {
  var landEn = 214831, landAr = 202301, api = CAT.scopes.un.total;
  return {
    title: L('The catalogue disagrees with its own landing page', 'الدليل يخالف صفحته الرئيسية'),
    figs: [[L('English landing page', 'الصفحة الإنجليزية'), inum(landEn, 0)], [L('Arabic landing page', 'الصفحة العربية'), inum(landAr, 0)], [L('Search endpoint', 'نقطة البحث'), inum(api, 0)]],
    rows: [[L('Same organisation group', 'نفس مجموعة المنظمات'), L('UN agencies, three readings', 'وكالات الأمم المتحدة، ثلاث قراءات')], [L('Reading date', 'تاريخ القراءة'), '2026-12-26']],
    formula: inum(api, 0) + ' − ' + inum(landEn, 0) + ' = ' + inum(api - landEn, 0) + L(' datasets between two pages of the same site', ' مجموعة بين صفحتين في نفس الموقع'),
    assumption: L('Both pages were read on the same day; the landing pages carry their own "last updated" dates, which differ by months.', 'الصفحتان قُرئتا في نفس اليوم؛ ولكل صفحة تاريخ «آخر تحديث» خاص بها يختلف بالأشهر.'),
    concl: L('The English landing page said ' + inum(landEn, 0) + ', the Arabic page ' + inum(landAr, 0) + ', and the search endpoint ' + inum(api, 0) + ' for the same group on the same day. We use the endpoint, the only one that answers per dataset, and we print the disagreement rather than pick the friendliest number.', 'الصفحة الإنجليزية قالت ' + inum(landEn, 0) + ' والعربية ' + inum(landAr, 0) + ' ونقطة البحث ' + inum(api, 0) + ' لنفس المجموعة في نفس اليوم. نستخدم نقطة البحث لأنها الوحيدة التي تجيب لكل مجموعة، ونطبع الخلاف بدل اختيار الرقم الأجمل.'),
    exp: { what: L('Three counts of the same thing, from three pages of one portal.', 'ثلاثة أعداد لنفس الشيء من ثلاث صفحات في بوابة واحدة.'), analogy: L('Like a shop window saying "sale ends today" and the till saying something else.', 'زي واجهة محل بتقول «العرض ينتهي النهاردة» والكاشير بيقول حاجة تانية.'), where: L('The two catalogue landing pages and the search endpoint, all read 26 Dec 2026.', 'صفحتا الدليل الرئيسيتان ونقطة البحث، كلها مقروءة 26 ديسمبر 2026.'), why: L('If a portal disagrees with itself, quoting the first number you see is a trap.', 'لو البوابة بتخالف نفسها، الاقتباس من أول رقم تشوفه فخ.') }
  };
});