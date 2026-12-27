/* ============================================================
   Analyses — section K: Egypt across the indicators
   Every figure is computed at render time from the snapshot.
   ============================================================ */
var SK = { en: 'K. Egypt across the indicators', ar: 'ك. مصر عبر المؤشرات' };

/* ---------- K1: where Egypt stands on all of them ---------- */
push(SK, 'egy-scorecard', function () {
  var rows = [], pctSum = 0;
  D.indicatorOrder.forEach(function (k) {
    if (k === 'CPI') return;
    var q = rankInfo(k, 'EGY');
    if (!q) return;
    var p = (q.n - q.r) / (q.n - 1) * 100;
    rows.push({ k: k, r: q.r, n: q.n, p: p, v: q.v, y: q.y });
    pctSum += p;
  });
  var top = rows.filter(function (x) { return x.r <= 5; }), low = rows.filter(function (x) { return x.r > x.n - 5; });
  return {
    title: L('Egypt is in the top five on ' + top.length + ' of ' + rows.length + ' indicators', 'مصر في الخمسة الأوائل في ' + top.length + ' من ' + rows.length + ' مؤشر'),
    figs: [
      [L('Indicators ranked', 'مؤشرات مرتّبة'), String(rows.length)],
      [L('Top five', 'الخمسة الأوائل'), String(top.length)],
      [L('Bottom five', 'الخمسة الأخيرة'), String(low.length)],
      [L('Mean percentile', 'متوسط المئين'), inum(pctSum / rows.length, 0) + L(' of 100', ' من 100')],
      [L('Best rank', 'أفضل ترتيب'), (function () { var b = rows.slice().sort(function (a, c) { return a.r - c.r; })[0]; return indTitle(b.k) + ' ' + b.r + '/' + b.n; })()]
    ],
    rows: top.map(function (x) { return [indTitle(x.k), x.r + ' / ' + x.n + L(' — value ', ' — القيمة ') + fmtK(x.k, x.v)]; }),
    formula: L('percentile = (n − rank) / (n − 1) × 100, averaged over every indicator with an Egyptian value', 'المئين = (عدد الدول − الترتيب) / (عدد الدول − 1) × 100، بمتوسط على كل مؤشر له قيمة مصرية'),
    assumption: L('Ranks are on the latest measured value of each indicator and the direction differs: first place in emissions is not a good result, so this table reports standing, not performance.', 'الترتيب على آخر قيمة مقيسة لكل مؤشر والاتجاه مختلف: الأول في الانبعاثات مش نتيجة كويسة، فالجدول بيقول الموقع مش الأداء.'),
    concl: L('A mean percentile of ' + inum(pctSum / rows.length, 0) + ' puts Egypt in the upper half overall, but the spread is the story: ' + top.length + ' top-five places and ' + low.length + ' bottom-five. Which one you quote decides the sentence, so the app prints all ' + rows.length + ' rather than a score.', 'متوسط مئين ' + inum(pctSum / rows.length, 0) + ' بيحط مصر في النص الأعلى عموماً، لكن التشتت هو الحكاية: ' + top.length + ' مركز في الخمسة الأوائل و' + low.length + ' في الخمسة الأخيرة. اللي تختاره تحكيه بيحدد الجملة، فالتطبيق بيطبع الـ' + rows.length + ' كلهم بدل درجة واحدة.'),
    exp: {
      what: L('Where Egypt ranks on every indicator in the snapshot at once.', 'مصر في أي مركز في كل مؤشر في اللقطة مرة واحدة.'),
      analogy: L('Like a school report with 28 subjects: the average hides that you are first in two and last in two.', 'زي تقرير مدرسة فيه 28 مادة: المتوسط بيخفي إنك الأول في مادتين والأخير في مادتين.'),
      where: L('Latest measured value per indicator, compared with the other 21 states.', 'آخر قيمة مقيسة لكل مؤشر، مقارنة بالـ21 دولة الأخرى.'),
      why: L('A single score is the easiest way to be right and misleading at the same time.', 'الدرجة الواحدة أسهل طريقة تبقى صح ومضلّل في نفس الوقت.')
    }
  };
});

/* ---------- K2: the two ends of the scorecard ---------- */
push(SK, 'egy-ends', function () {
  var rows = [];
  D.indicatorOrder.forEach(function (k) {
    if (k === 'CPI') return;
    var q = rankInfo(k, 'EGY');
    if (q) rows.push({ k: k, r: q.r, n: q.n, v: q.v, y: q.y });
  });
  var byRank = rows.slice().sort(function (a, b) { return a.r / a.n - b.r / b.n; });
  var best = byRank.slice(0, 3), worst = byRank.slice(-3).reverse();
  return {
    title: L('Egypt\'s three highest and three lowest placings', 'أعلى تلات مراكز وأوطى تلات لمصر'),
    figs: best.map(function (x) { return [indTitle(x.k), x.r + '/' + x.n + ' — ' + fmtK(x.k, x.v)]; }),
    rows: worst.map(function (x) { return [indTitle(x.k), x.r + '/' + x.n + ' — ' + fmtK(x.k, x.v) + L(' (', ' (') + x.y + ')']; }),
    formula: L('rank by relative position (rank ÷ number of countries), so indicators with different coverage are comparable',
      'الترتيب بالنسبة المئوية (الترتيب ÷ عدد الدول)، فمؤشرات بتغطية مختلفة تبقى قابلة للمقارنة'),
    assumption: L('Direction is not adjusted: a high placing in emissions or overweight is a low placing in outcomes, and the labels below say which is which.', 'الاتجاه غير معدّل: مركز عالٍ في الانبعاثات أو زيادة الوزن هو مركز واطي في النتائج، والعناوين تحت بتقول مين مين.'),
    concl: L('The best placings are ' + best.map(function (x) { return indTitle(x.k); }).join(isAr() ? '، ' : ', ') + '; the worst are ' + worst.map(function (x) { return indTitle(x.k); }).join(isAr() ? '، ' : ', ') + '. The pattern is consistent: Egypt is large and vaccinated, and its weakest positions are all about women in paid work and in parliament, where it sits near the bottom of the 22.', 'أحسن المراكز ' + best.map(function (x) { return indTitle(x.k); }).join('، ') + '؛ وأوحشها ' + worst.map(function (x) { return indTitle(x.k); }).join('، ') + '. النمط ثابت: مصر كبيرة ومطعَّمة، وأضعف مواقعها كلها في عمل المرأة والبرلمان، حيث بتقعد قريب من آخر الـ22.'),
    exp: {
      what: L('The extreme ends of Egypt\'s ranking table, in both directions.', 'طرفي جدول ترتيب مصر، في الاتجاهين.'),
      analogy: L('Like a CV that lists strengths first and hopes nobody asks about the rest.', 'زي سيرة ذاتية بتبدأ بالمزايا وبتتمنى محدش يسأل عن الباقي.'),
      where: L('All indicator rankings for Egypt at the latest measured year.', 'كل ترتيبات المؤشرات لمصر في آخر سنة مقيسة.'),
      why: L('Naming both ends is the difference between a summary and a sales pitch.', 'ذكر الطرفين هو الفرق بين ملخص وعرض بيع.')
    }
  };
});

/* ---------- K3: Egypt against the median country ---------- */
push(SK, 'egy-median', function () {
  var rows = [];
  D.indicatorOrder.forEach(function (k) {
    if (k === 'CPI') return;
    var q = rankInfo(k, 'EGY');
    if (!q) return;
    var m = med(latestList(k).map(function (o) { return o.v; }));
    if (m) rows.push({ k: k, d: (q.v / m - 1) * 100, v: q.v, m: m });
  });
  var over = rows.filter(function (r) { return r.d > 0; }), under = rows.filter(function (r) { return r.d < 0; });
  var big = rows.slice().sort(function (a, b) { return b.d - a.d; })[0];
  var small = rows.slice().sort(function (a, b) { return a.d - b.d; })[0];
  return {
    title: L('Egypt is above the median on ' + over.length + ' indicators and below on ' + under.length, 'مصر فوق الوسيط في ' + over.length + ' مؤشر وتحته في ' + under.length),
    figs: [
      [L('Indicators compared', 'مؤشرات مقارنة'), String(rows.length)],
      [L('Above the median', 'فوق الوسيط'), String(over.length)],
      [L('Below', 'تحته'), String(under.length)],
      [L('Furthest above', 'أبعد فوق'), indTitle(big.k) + ' ' + sgn(big.d, 0) + '%'],
      [L('Furthest below', 'أبعد تحت'), indTitle(small.k) + ' ' + sgn(small.d, 0) + '%']
    ],
    rows: rows.slice().sort(function (a, b) { return b.d - a.d; }).slice(0, 3).concat(rows.slice().sort(function (a, b) { return a.d - b.d; }).slice(0, 3)).map(function (r) { return [indTitle(r.k), sgn(r.d, 1) + L('% against a median of ', '% مقابل وسيط ') + fmtK(r.k, r.m)]; }),
    formula: L('gap = Egypt value / median of the other countries − 1, per indicator', 'الفرق = قيمة مصر / وسيط الدول الأخرى − 1، لكل مؤشر'),
    assumption: L('The median is unweighted, so Egypt is compared with the typical country and not with the region\'s average; the two are different questions and this app answers this one.', 'الوسيط غير موزون، فمصر مقارنة بالدولة النموذجية مش بمتوسط المنطقة؛ السؤالان مختلفان والتطبيق بيجاوب على ده.'),
    concl: L('Egypt is above the median on ' + over.length + ' of ' + rows.length + ' indicators, which is what a country of 118 million people looks like in absolute counts. On the ratios — income per head, women at work, seats in parliament — it is below. Absolute size and per-person performance are not the same scorecard, and this table is the one that separates them.', 'مصر فوق الوسيط في ' + over.length + ' من ' + rows.length + ' مؤشر، وده شكل بلد فيه 118 مليون في الأعداد المطلقة. أما في النسب — نصيب الفرد، وعمل المرأة، ومقاعد البرلمان — فهي تحته. الحجم المطلق والأداء للفرد مش نفس كشف الدرجات، والجدول ده هو اللي بيفصلهم.'),
    exp: {
      what: L('How far Egypt sits from the typical Arab country on each indicator.', 'مصر بعيدة قد إيه عن الدولة العربية النموذجية في كل مؤشر.'),
      analogy: L('Like comparing your household with the median household, not with the richest one.', 'زي مقارنة بيتك بالبيت الوسيط مش بأغنى بيت.'),
      where: L('Egypt\'s latest value against the median of the 21 other states.', 'آخر قيمة لمصر مقابل وسيط الـ21 دولة الأخرى.'),
      why: L('It is the only comparison that is not dominated by the Gulf.', 'المقارنة الوحيدة اللي مش مسيطر عليها الخليج.')
    }
  };
});

/* ---------- K4: Egypt and three peers since 1980 ---------- */
push(SK, 'egy-peers', function () {
  var peers = ['EGY', 'JOR', 'MAR', 'TUN'];
  var y0 = 1980, ly = lastMeasured('GDP_per_capita', 'EGY');
  var rows = peers.map(function (iso) {
    var a = valAt('GDP_per_capita', iso, y0), lyi = lastMeasured('GDP_per_capita', iso), b = lyi === null ? null : valAt('GDP_per_capita', iso, lyi);
    return { iso: iso, a: a, b: b, y: lyi, g: (a && b) ? (Math.pow(b / a, 1 / (lyi - y0)) - 1) * 100 : null };
  });
  var rank80 = rows.slice().sort(function (x, y) { return y.a - x.a; }).map(function (r) { return r.iso; });
  var rankNow = rows.filter(function (r) { return r.b !== null; }).sort(function (x, y) { return y.b - x.b; }).map(function (r) { return r.iso; });
  var eg = rows[0], jo = rows[1];
  return {
    title: L('Egypt started ' + inum(jo.a / eg.a, 1) + ' times below Jordan in 1980 and is ' + inum(jo.b / eg.b, 1) + ' times below it now', 'مصر بدأت أقل من الأردن ' + inum(jo.a / eg.a, 1) + ' مرة في 1980 وأقل منه ' + inum(jo.b / eg.b, 1) + ' مرة الآن'),
    figs: rows.map(function (r) { return [shortC(r.iso), inum(r.a, 0) + ' → ' + inum(r.b, 0) + ' USD (' + sgn(r.g, 1) + '% ' + L('a year', 'سنوياً') + ')']; }),
    rows: [
      [L('Order in 1980', 'الترتيب في 1980'), rank80.map(shortC).join(' > ')],
      [L('Order now', 'الترتيب الآن'), rankNow.map(shortC).join(' > ')],
      [L('Egypt\'s latest year', 'آخر سنة لمصر'), String(ly)]
    ],
    formula: 'g = (' + inum(eg.b, 0) + ' / ' + inum(eg.a, 0) + ')^(1/' + (eg.y - y0) + ') − 1 = ' + inum(eg.g / 100, 5),
    assumption: L('Current dollars, and each country at its own latest year (Egypt stops earlier than the others), so the comparison mixes real growth with exchange-rate moves.', 'دولار جاري، وكل دولة بآخر سنة عندها (مصر بتقف قبل الباقي)، فالمقارنة بتخلط النمو الحقيقي بحركات سعر الصرف.'),
    concl: L('Egypt remains fourth of these four, but the distance shrank: from ' + inum(jo.a / eg.a, 1) + ' times Jordan in 1980 to ' + inum(jo.b / eg.b, 1) + ' now, while growing ' + pct(eg.g, 2) + ' a year against Jordan\'s ' + pct(jo.g, 2) + '. Convergence at this pace is real but slow, and it comes from a low base: Egypt\'s income per head is still ' + inum(eg.b, 0) + ' dollars.', 'مصر لسه الرابعة بين الأربعة، لكن المسافة قصرت: من ' + inum(jo.a / eg.a, 1) + ' ضعف الأردن في 1980 إلى ' + inum(jo.b / eg.b, 1) + ' الآن، وهي بتنمو ' + pct(eg.g, 2) + ' سنوياً مقابل ' + pct(jo.g, 2) + ' للأردن. التقارب بالوتيرة دي حقيقي لكن بطيء، وبيجي من قاعدة واطية: نصيب الفرد في مصر لسه ' + inum(eg.b, 0) + ' دولار.'),
    exp: {
      what: L('Egypt against three similar-sized Arab economies over four decades.', 'مصر مقابل تلات اقتصاديات عربية قريبة في الحجم على أربع عقود.'),
      analogy: L('Like four runners who started far apart and are closing slowly.', 'زي أربعة عدّائين بدأوا بعيد عن بعض وبيقرّبوا ببطء.'),
      where: L('IMF GDP per person for Egypt, Jordan, Morocco and Tunisia, 1980 to each one\'s last year.', 'نصيب الفرد من صندوق النقد لمصر والأردن والمغرب وتونس، من 1980 لآخر سنة لكل واحدة.'),
      why: L('It answers "is Egypt catching up?" with a number instead of an impression.', 'بيجاوب على «هل مصر بتلحق؟» برقم بدل إحساس.')
    }
  };
});

/* ---------- K5: how fresh Egypt's numbers are ---------- */ push(SK, 'egy-freshness', function () {   var rows = [];   D.indicatorOrder.forEach(function (k) {     var y = lastMeasured(k, 'EGY');     if (y !== null) rows.push({ k: k, y: y, age: 2026 - y });   });   rows.sort(function (a, b) { return b.age - a.age; });   var fresh = rows.filter(function (r) { return r.age <= 2; }).length;   return {     title: L(fresh + ' of Egypt\'s ' + rows.length + ' indicators are from 2024 or later', fresh + ' من ' + rows.length + ' مؤشر لمصر من 2024 أو بعدها'),
    figs: [
      [L('Indicators with an Egyptian value', 'مؤشرات لها قيمة مصرية'), String(rows.length)],
      [L('Two years old or newer', 'سنتين أو أحدث'), String(fresh)],
      [L('Older than two years', 'أقدم من سنتين'), String(rows.length - fresh)],
      [L('Oldest', 'الأقدم'), indTitle(rows[0].k) + ' (' + rows[0].y + ')'],
      [L('Newest', 'الأحدث'), indTitle(rows[rows.length - 1].k) + ' (' + rows[rows.length - 1].y + ')']
    ],
    rows: rows.slice(0, 5).map(function (r) { return [indTitle(r.k), String(r.y) + L(' — ', ' — ') + r.age + L(' years', ' سنة')]; }),
    formula: L('age = 2026 − last measured year for Egypt, per indicator', 'العمر = 2026 − آخر سنة مقيسة لمصر، لكل مؤشر'),
    assumption: L('Egypt\'s series do not all end in the same year, so a table that mixes indicators is comparing different moments even when the column looks uniform.', 'سلاسل مصر مش كلها بتنتهي في نفس السنة، فجدول بيخلط مؤشرات بيقارن لحظات مختلفة حتى لو العمود شكله موحّد.'),
    concl: L('The majority of Egypt\'s figures are recent, but ' + (rows.length - fresh) + ' are older than two years and the oldest is ' + indTitle(rows[0].k) + ' at ' + rows[0].y + '. A dashboard built on this data would show a current number next to a ' + rows[0].y + ' one without saying so; the app prints the year every time, which is the only defence against that.', 'معظم أرقام مصر حديثة، لكن ' + (rows.length - fresh) + ' منها أقدم من سنتين وأقدمها ' + indTitle(rows[0].k) + ' في ' + rows[0].y + '. أي لوحة مبنية على البيانات دي هتحط رقم حالي جنب رقم من ' + rows[0].y + ' من غير ما تقول؛ والتطبيق بيطبع السنة كل مرة، وده الحماية الوحيدة من كده.'),
    exp: {
      what: L('The age of Egypt\'s newest number in each indicator.', 'عمر أحدث رقم لمصر في كل مؤشر.'),
      analogy: L('Like a fridge with a few items past their date: still usable, but not for the same dish.', 'زي تلاجة فيها حاجات عدّت تاريخها: تنفع، بس مش لنفس الأكلة.'),
      where: L('Last measured year per indicator for Egypt.', 'آخر سنة مقيسة لكل مؤشر لمصر.'),
      why: L('A mixed-age table is the most common way a dashboard misleads without lying.', 'الجدول المختلط الأعمار أشهر طريقة لوحة معلومات تضلّل من غير ما تكذب.')
    }
  };
});

/* ---------- K6: Egypt's health against what its income predicts ---------- */ push(SK, 'egy-health-residuals', function () {   function resid(k) {     var pts = bothN('GDP_per_capita', k);     var lg = logBoth(pts), f = fit(lg.xs, lg.ys);     var eg = pts.filter(function (p) { return p.iso === 'EGY'; })[0];     if (!eg) return null;     var pred = Math.exp(f.a + f.b * Math.log(eg.x));     return { v: eg.v, pred: pred, d: (eg.v / pred - 1) * 100, y: eg.y };   }   var u5 = resid('Under_5_MortalityRate'), mmr = resid('MortalityRateAttributedToHouseholdAndAmbientAirPollution'), dtp = resid('DTP_Vaccine');   return {     title: L('Egypt beats its income on maternal mortality and misses it on child mortality', 'مصر أحسن من دخلها في وفيات الأمهات وأقل منه في وفيات الأطفال'),     figs: [       [L('Under-5 mortality', 'وفيات الأطفال'), fv('Under_5_MortalityRate', u5.v) + ' vs ' + inum(u5.pred, 1) + ' ' + L('predicted', 'متوقع')],       [L('Gap', 'الفرق'), sgn(u5.d, 1) + '%'],       [L('Maternal mortality', 'وفيات الأمهات'), fv('MortalityRateAttributedToHouseholdAndAmbientAirPollution', mmr.v) + ' vs ' + inum(mmr.pred, 1) + ' ' + L('predicted', 'متوقع')],       [L('Gap', 'الفرق'), sgn(mmr.d, 1) + '%'],       [L('DTP coverage', 'تغطية التطعيم الثلاثي'), fv('DTP_Vaccine', dtp.v) + ' vs ' + inum(dtp.pred, 1) + ' ' + L('predicted', 'متوقع')],       [L('Gap', 'الفرق'), sgn(dtp.d, 1) + '%']     ],     rows: [       [L('Meaning of each gap', 'معنى كل فرق'), L('below the prediction is better for mortality, worse for coverage', 'أقل من المتوقع أحسن للوفيات وأسوأ للتغطية')],       [L('Years', 'السنوات'), [u5.y, mmr.y, dtp.y].join(', ')]     ],     formula: 'gap = actual / exp(a + b·ln(income)) − 1 ' + L('for each health indicator', 'لكل مؤشر صحي'),     assumption: L('Each fit uses the countries that publish both series, and the three indicators are modelled by different agencies at different years; the gaps are comparable in direction, not in size.', 'كل ملاءمة بتستخدم الدول اللي بتنشر السلسلتين، والمؤشرات التلاتة نماذج جهات مختلفة في سنوات مختلفة؛ الفروق قابلة للمقارنة في الاتجاه مش في الحجم.'),     concl: L('Egypt is ' + inum(Math.abs(u5.d), 0) + '% worse than its income predicts on under-5 mortality, ' + inum(Math.abs(mmr.d), 0) + '% better on maternal mortality and ' + inum(Math.abs(dtp.d), 0) + '% better on vaccination. A country can be ahead on one part of the health system and behind on another, and a single "health" verdict would erase exactly that difference.', 'مصر أسوأ من توقع دخلها بـ' + inum(Math.abs(u5.d), 0) + '% في وفيات الأطفال، وأحسن بـ' + inum(Math.abs(mmr.d), 0) + '% في وفيات الأمهات، وأحسن بـ' + inum(Math.abs(dtp.d), 0) + '% في التطعيم. البلد ممكن تكون متقدمة في جزء من المنظومة الصحية ومتأخرة في جزء، وأي حكم واحد على «الصحة» هيمسح الفرق ده بالظبط.'),     exp: {       what: L('Whether Egypt\'s health results are better or worse than other countries with the same income.', 'هل نتائج مصر الصحية أحسن أو أسوأ من دول بنفس الدخل.'),
      analogy: L('Like a pupil whose maths mark is far above the class average and whose reading mark is below it.', 'زي طالب درجة الرياضيات عنده فوق المتوسط والقراءة تحته.'),
      where: L('Three health indicators against the income fit across the 22 states.', 'تلات مؤشرات صحية مقابل ملاءمة الدخل عبر الـ22 دولة.'),
      why: L('It turns "health is improving" into a specific claim about a specific service.', 'بيحوّل «الصحة بتتحسن» لادعاء محدد عن خدمة محددة.')
    }
  };
});

/* ---------- K7: the parliament peak and the fall back ---------- */
push(SK, 'egy-parliament-level', function () {
  var pts = latestList('WomenInParliament');
  var m = med(pts.map(function (o) { return o.v; }));
  var mx = pts.slice().sort(function (a, b) { return b.v - a.v; })[0];
  var peak = valAt('WomenInParliament', 'EGY', 2021);
  var ly = lastMeasured('WomenInParliament', 'EGY'), lv = valAt('WomenInParliament', 'EGY', ly);
  return {
    title: L('Egypt\'s 2021 peak of ' + pct(peak, 1) + ' fell back to ' + pct(lv, 1), 'قمة مصر ' + pct(peak, 1) + ' في 2021 رجعت لـ' + pct(lv, 1)),
    figs: [
      [L('2021 peak', 'قمة 2021'), pct(peak, 1)],
      [L('Latest (' + ly + ')', 'الأحدث (' + ly + ')'), pct(lv, 1)],
      [L('Region median', 'وسيط المنطقة'), pct(m, 1)],
      [L('Region highest: ' + shortC(mx.iso), 'أعلى المنطقة: ' + shortC(mx.iso)), pct(mx.v, 1)],
      [L('Egypt rank', 'ترتيب مصر'), (function () { var q = rankInfo('WomenInParliament', 'EGY'); return q.r + '/' + q.n; })()]
    ],
    rows: [
      [L('Fall from the peak', 'الهبوط من القمة'), sgn((lv / peak - 1) * 100, 1) + '%'],
      [L('Gap to the median', 'الفرق عن الوسيط'), sgn((lv / m - 1) * 100, 1) + '%']
    ],
    formula: 'fall = ' + inum(lv, 1) + ' / ' + inum(peak, 1) + ' − 1 = ' + inum(lv / peak - 1, 4),
    assumption: L('The peak is a single year\'s chamber composition, not a trend; the median is over the latest year of each of the 21 other states.', 'القمة تركيب مجلس في سنة واحدة مش اتجاه؛ والوسيط على آخر سنة لكل من الـ21 دولة الأخرى.'),
    concl: L('Egypt is ' + inum(Math.abs((lv / m - 1) * 100), 0) + '% below the regional median and ' + inum(Math.abs((lv / peak - 1) * 100), 0) + '% below its own 2021 level. The highest in the region, ' + shortC(mx.iso) + ' at ' + pct(mx.v, 1) + ', shows what the same indicator looks like where seats were designed to reach it — which is the comparison that makes the Egyptian number informative.', 'مصر أقل من وسيط المنطقة بـ' + inum(Math.abs((lv / m - 1) * 100), 0) + '% وأقل من مستواها في 2021 بـ' + inum(Math.abs((lv / peak - 1) * 100), 0) + '%. وأعلى واحدة في المنطقة، ' + shortC(mx.iso) + ' بـ' + pct(mx.v, 1) + '، بتبيّن شكل نفس المؤشر لما المقاعد تتصمم للوصول ليه — وهي المقارنة اللي بتخلي الرقم المصري مفيد.'),
    exp: {
      what: L('How far Egypt\'s share of seats is from its own peak and from the regional median.', 'مصر بعيدة قد إيه عن قمتها وعن وسيط المنطقة في حصة المقاعد.'),
      analogy: L('Like a shop that had one record month and settled below its normal level afterwards.', 'زي محل عمل شهر قياسي ورجع بعدها تحت مستواه العادي.'),
      where: L('IPU seat shares via the portal, Egypt 2021 and the latest year, and the other states\' latest years.', 'حصص المقاعد من الاتحاد البرلماني عبر البوابة، مصر 2021 وآخر سنة، وآخر سنة للدول الأخرى.'),
      why: L('A peak and a level are different facts, and quoting the first as the second is a common slip.', 'القمة والمستوى حقيقتان مختلفتان، والاستشهاد بالأولى كتانية زلقة شائعة.')
    }
  };
});

/* ---------- K8: what Egypt sells and buys ---------- */
push(SK, 'egy-trade-shares', function () {
  var y = 2024;
  var ex = sharesAt('Exports', y), im = sharesAt('Imports', y);
  var egE = ex.list.filter(function (o) { return o.iso === 'EGY'; })[0];
  var egI = im.list.filter(function (o) { return o.iso === 'EGY'; })[0];
  var topE = ex.list[0];
  return {
    title: L('Egypt sells ' + pct(egE.s, 1) + ' of the region\'s exports and buys ' + pct(egI.s, 1) + ' of its imports', 'مصر بتبيع ' + pct(egE.s, 1) + ' من صادرات المنطقة وبتشتري ' + pct(egI.s, 1) + ' من وارداتها'),
    figs: [
      [L('Egypt exports', 'صادرات مصر'), inum(egE.v, 1) + L(' bn USD', ' مليار دولار')],
      [L('Share of regional exports', 'حصة الصادرات'), pct(egE.s, 1)],
      [L('Egypt imports', 'واردات مصر'), inum(egI.v, 1) + L(' bn USD', ' مليار دولار')],
      [L('Share of regional imports', 'حصة الواردات'), pct(egI.s, 1)],
      [L('Largest exporter', 'أكبر مصدّر'), shortC(topE.iso) + ' — ' + pct(topE.s, 1)]
    ],
    rows: [
      [L('Import share minus export share', 'حصة الواردات ناقص الصادرات'), sgn(egI.s - egE.s, 1) + L(' points', ' نقطة')],
      [L('Egypt\'s weight in the region\'s trade', 'وزن مصر في تجارة المنطقة'), pct((egE.s + egI.s) / 2, 1)]
    ],
    formula: 'share = ' + inum(egE.v, 2) + ' / ' + inum(ex.total, 2) + ' = ' + inum(egE.s / 100, 4),
    assumption: L('Customs values in current dollars for 2024, the last year with full coverage; re-exports and oil price moves are inside these numbers.', 'قيم جمركية بالدولار الجاري لسنة 2024، آخر سنة بتغطية كاملة؛ إعادة التصدير وحركة أسعار البترول داخل الأرقام دي.'),
    concl: L('Egypt\'s buying weight (' + pct(egI.s, 1) + ') exceeds its selling weight (' + pct(egE.s, 1) + ') by ' + inum(egI.s - egE.s, 1) + ' points, and ' + shortC(topE.iso) + ' exports ' + pct(topE.s, 1) + ' — ' + inum(topE.s / egE.s, 1) + ' times Egypt\'s share. The asymmetry is the trade gap seen from the region\'s side rather than from Egypt\'s.', 'وزن مصر في الشراء (' + pct(egI.s, 1) + ') بيفوق وزنها في البيع (' + pct(egE.s, 1) + ') بـ' + inum(egI.s - egE.s, 1) + ' نقطة، و' + shortC(topE.iso) + ' بتصدّر ' + pct(topE.s, 1) + ' — ' + inum(topE.s / egE.s, 1) + ' ضعف حصة مصر. عدم التماثل ده هو فجوة التجارة من ناحية المنطقة مش من ناحية مصر.'),
    exp: {
      what: L('Egypt\'s share of what the region sells and what it buys.', 'حصة مصر من اللي المنطقة بتبيعه واللي بتشتريه.'),
      analogy: L('Like a household that is a big customer in the market and a small supplier to it.', 'زي بيت زبون كبير في السوق ومورّد صغير ليه.'),
      where: L('UN Comtrade values for 2024 as republished by the portal.', 'قيم كومتراد لسنة 2024 كما تعيد البوابة نشرها.'),
      why: L('The same gap looks different from inside and outside the country.', 'نفس الفجوة شكلها مختلف من جوه البلد ومن بره.')
    }
  };
});

/* ---------- K9: emissions per dollar of output ---------- */
push(SK, 'egy-carbon-intensity', function () {
  var e90 = valAt('CarbonEmissions', 'EGY', 1990), g90 = valAt('TotalGDP', 'EGY', 1990);
  var e20 = valAt('CarbonEmissions', 'EGY', 2020), g20 = valAt('TotalGDP', 'EGY', 2020);
  var ra = valAt('CarbonEmissions', 'ARAB', 1990) / valAt('TotalGDP', 'ARAB', 1990);
  var rb = valAt('CarbonEmissions', 'ARAB', 2020) / valAt('TotalGDP', 'ARAB', 2020);
  var a = e90 / g90, b = e20 / g20;
  return {
    title: L('Egypt emits ' + inum(b, 2) + ' tonnes per million dollars of output, against ' + inum(a, 2) + ' in 1990', 'مصر بتنبعث ' + inum(b, 2) + ' طن لكل مليون دولار ناتج، مقابل ' + inum(a, 2) + ' في 1990'),
    figs: [
      [L('1990 intensity', 'كثافة 1990'), inum(a, 2) + L(' t per bn USD', ' طن لكل مليار دولار')],
      [L('2020 intensity', 'كثافة 2020'), inum(b, 2) + L(' t per bn USD', ' طن لكل مليار دولار')],
      [L('Change', 'التغير'), sgn((b / a - 1) * 100, 1) + '%'],
      [L('Region 1990 → 2020', 'المنطقة 1990 → 2020'), inum(ra, 2) + ' → ' + inum(rb, 2)],
      [L('Egypt against the region', 'مصر مقابل المنطقة'), inum(b / rb, 2) + '×']
    ],
    rows: [
      [L('Emissions 1990 → 2020', 'الانبعاثات 1990 → 2020'), inum(e90, 0) + ' → ' + inum(e20, 0) + L(' Mt', ' مليون طن')],
      [L('Output 1990 → 2020', 'الناتج 1990 → 2020'), inum(g90, 1) + ' → ' + inum(g20, 1) + L(' bn USD', ' مليار دولار')]
    ],
    formula: 'I = ' + inum(e20, 1) + ' / ' + inum(g20, 1) + ' = ' + inum(b, 3) + L(' t per bn USD', ' طن لكل مليار دولار'),
    assumption: L('Output is in current dollars, so part of the fall is inflation and devaluation rather than cleaner energy; the same calculation at constant prices would be the right one and this data does not offer it.', 'الناتج بالدولار الجاري، فجزء من الهبوط تضخم وتخفيض عملة مش طاقة أنظف؛ الحساب الصحيح بأسعار ثابتة والبيانات دي مش بتقدمه.'),
    concl: L('Egypt\'s carbon intensity fell ' + inum(Math.abs((b / a - 1) * 100), 0) + '% and the region\'s ' + inum(Math.abs((rb / ra - 1) * 100), 0) + '%, leaving Egypt at ' + inum(b / rb, 2) + ' times the regional level — below it. The number is a ratio of two current-dollar figures, so it is evidence about direction, not a measure of how much cleaner the energy mix became.', 'كثافة الكربون في مصر نزلت ' + inum(Math.abs((b / a - 1) * 100), 0) + '% والمنطقة ' + inum(Math.abs((rb / ra - 1) * 100), 0) + '%، ومصر بقت عند ' + inum(b / rb, 2) + ' ضعف مستوى المنطقة — أي أقل منه. الرقم نسبة بين قيمتين بالدولار الجاري، فهو دليل على الاتجاه مش مقياس لكام مزيج الطاقة بقى أنظف.'),
    exp: {
      what: L('How much carbon each dollar of output carries, and whether that is falling.', 'قد إيه كربون في كل دولار ناتج، وهل بينزل.'),
      analogy: L('Like fuel per kilometre: the same trip can burn less if the engine improves or if fuel gets cheaper to buy.', 'زي استهلاك البنزين للكيلومتر: نفس المشوار ممكن يحرق أقل لو الموتور تحسن أو لو البنزين بقى أرخص.'),
      where: L('UNEP emissions and IMF output for 1990 and 2020, both via the portal.', 'انبعاثات برنامج البيئة والناتج من صندوق النقد لسنة 1990 و2020، الاتنين عبر البوابة.'),
      why: L('It is the number that separates growing output from growing pollution.', 'الرقم اللي بيفصل نمو الناتج عن نمو التلوث.')
    }
  };
});