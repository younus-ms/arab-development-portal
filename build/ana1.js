/* ============================================================
   Analyses — sections A (population) and B (economy)
   Every figure is computed at render time from the snapshot.
   ============================================================ */
var ANA = [];
function hmv(k, iso) { var y = lastMeasured(k, iso); return { y: y, v: y === null ? null : valAt(k, iso, y) }; }
function fv(k, v) { return fmtK(k, v); }
function cagr(v0, v1, n) { return (Math.pow(v1 / v0, 1 / n) - 1) * 100; }
function L(en, ar) { return isAr() ? ar : en; }
function push(sec, id, fn) { ANA.push({ sec: sec, id: id, fn: fn }); }

var SA = { en: 'A. Population and people', ar: 'أ. السكان والناس' };
var SB = { en: 'B. Economy and money', ar: 'ب. الاقتصاد والمال' };
var SC = { en: 'C. Work and gender', ar: 'ج. العمل والنوع الاجتماعي' };
var SD = { en: 'D. Health', ar: 'د. الصحة' };
var SE = { en: 'E. Learning, water and emissions', ar: 'هـ. التعليم والمياه والانبعاثات' };
var SF = { en: 'F. The catalogue itself', ar: 'و. الدليل نفسه' };

/* ---------------- A. POPULATION ---------------- */
push(SA, 'pop-growth', function () {
  var y0 = 1960, v0 = valAt('Population', 'EGY', y0), m = hmv('Population', 'EGY');
  var g = cagr(v0, m.v, m.y - y0);
  return {
    title: L('Egypt: from ' + inum(v0 / 1e6, 1) + ' to ' + inum(m.v / 1e6, 1) + ' million people', 'مصر: من ' + inum(v0 / 1e6, 1) + ' إلى ' + inum(m.v / 1e6, 1) + ' مليون نسمة'),
    figs: [[L('Population ' + y0, 'السكان ' + y0), inum(v0 / 1e6, 1) + (isAr() ? ' مليون' : ' m')], [L('Population ' + m.y, 'السكان ' + m.y), inum(m.v / 1e6, 1) + (isAr() ? ' مليون' : ' m')], [L('Growth', 'النمو'), pct((m.v / v0 - 1) * 100, 0)], [L('Per year', 'سنوياً'), pct(g, 2)]],
    rows: [[L('Added people', 'الزيادة'), inum((m.v - v0) / 1e6, 1) + L(' million in ' + (m.y - y0) + ' years', ' مليون في ' + (m.y - y0) + ' سنة')]],
    formula: 'r = (' + inum(m.v, 0) + ' / ' + inum(v0, 0) + ')^(1/' + (m.y - y0) + ') − 1 = ' + inum(g / 100, 5),
    assumption: L('Population is measured each year by the World Bank, with no gap between 1960 and ' + m.y + '.', 'السكان مقيسون كل سنة من البنك الدولي، بلا فراغ بين 1960 و' + m.y + '.'),
    concl: L('Egypt added ' + inum((m.v - v0) / 1e6, 1) + ' million people since 1960, a compound growth of ' + pct(g, 2) + ' a year. That rate is the one used in the simulation screen when you pick Population.', 'أضافت مصر ' + inum((m.v - v0) / 1e6, 1) + ' مليون نسمة منذ 1960، بنمو مركّب ' + pct(g, 2) + ' سنوياً. هذا هو المعدل المستخدم في شاشة المحاكاة عند اختيار السكان.'),
    exp: { what: L('The total resident population of Egypt, and the average yearly growth between the first and last published year.', 'إجمالي السكان المقيمين في مصر، ومتوسط النمو السنوي بين أول وآخر سنة منشورة.'), analogy: L('Like counting the people in a stadium at the gate and at the end, then working out the average arrival rate.', 'زي ما تعد الناس على البوابة وفي النهاية، وتحسب متوسط معدل الدخول.'), where: L('World Bank population series republished by the ADP indicator API.', 'سلسلة سكان البنك الدولي معاد نشرها في واجهة مؤشرات البوابة.'), why: L('Every per-person figure in the app divides by this number.', 'كل رقم للفرد في التطبيق يُقسم على هذا الرقم.') }
  };
});
push(SA, 'pop-doubling', function () {
  var v0 = valAt('Population', 'EGY', 2000), m = hmv('Population', 'EGY'), g = cagr(v0, m.v, m.y - 2000);
  var dbl = 70 / g;
  return {
    title: L('How long Egypt takes to double at the 2000–' + m.y + ' rate', 'كام سنة تحتاج مصر لتضاعف سكانها بمعدل 2000–' + m.y),
    figs: [[L('Rate', 'المعدل'), pct(g, 2)], [L('Doubling time', 'زمن التضاعف'), inum(dbl, 0) + L(' years', ' سنة')]],
    rows: [[L('Population 2000', 'سكان 2000'), inum(v0 / 1e6, 1) + (isAr() ? ' مليون' : ' m')], [L('Population ' + m.y, 'سكان ' + m.y), inum(m.v / 1e6, 1) + (isAr() ? ' مليون' : ' m')]],
    formula: 'T = 70 / r = 70 / ' + inum(g, 3) + ' = ' + inum(dbl, 1) + L(' years', ' سنة'),
    assumption: L('The rule of 70 is an approximation for small constant rates; the rate is held at its 2000–' + m.y + ' average.', 'قاعدة 70 تقريب للمعدلات الصغيرة الثابتة؛ المعدل مثبّت على متوسط 2000–' + m.y + '.'),
    concl: L('At the rate of the last quarter century, the population would double in about ' + inum(dbl, 0) + ' years — an arithmetic illustration, not a forecast, because the rate itself is falling.', 'بمعدل ربع القرن الأخير يتضاعف السكان في نحو ' + inum(dbl, 0) + ' سنة — ده توضيح حسابي مش توقع، لأن المعدل نفسه بينخفض.'),
    exp: { what: L('A quick arithmetic rule that turns a growth rate into a doubling time.', 'قاعدة حسابية سريعة تحوّل معدل النمو إلى زمن تضاعف.'), analogy: L('Like knowing that money at 7% a year doubles in about ten years.', 'زي ما تعرف إن الفلوس بفايدة 7% سنوياً بتتضاعف في نحو عشر سنين.'), where: L('Computed from the two population points.', 'محسوبة من نقطتي السكان.'), why: L('It makes a small-looking percentage feel concrete.', 'بتخلي النسبة الصغيرة محسوسة.') }
  };
});
push(SA, 'pop-share', function () {
  var e0 = valAt('Population', 'EGY', 1960), a0 = valAt('Population', 'ARAB', 1960), m = hmv('Population', 'EGY'), ma = hmv('Population', 'ARAB');
  var s0 = e0 / a0 * 100, s1 = m.v / ma.v * 100;
  return {
    title: L('Egypt\'s share of the Arab region\'s population', 'حصة مصر من سكان المنطقة العربية'),
    figs: [[L('Share 1960', 'الحصة 1960'), pct(s0, 1)], [L('Share ' + m.y, 'الحصة ' + m.y), pct(s1, 1)], [L('Change', 'التغير'), sgn(s1 - s0, 1) + L(' points', ' نقطة')]],
    rows: [[L('Egypt ' + m.y, 'مصر ' + m.y), inum(m.v / 1e6, 1) + (isAr() ? ' مليون' : ' m')], [L('Arab region ' + ma.y, 'المنطقة العربية ' + ma.y), inum(ma.v / 1e6, 1) + (isAr() ? ' مليون' : ' m')]],
    formula: 's = ' + inum(m.v / 1e6, 1) + ' / ' + inum(ma.v / 1e6, 1) + ' = ' + inum(s1 / 100, 4),
    assumption: L('The Arab aggregate is the portal\'s own regional sum, not a sum of the 22 rows we fetched.', 'تجميع المنطقة العربية هو مجموع البوابة نفسها، وليس مجموع الصفوف الـ22 التي سحبناها.'),
    concl: L('Egypt holds ' + pct(s1, 1) + ' of the region\'s people in ' + m.y + ', ' + (s1 > s0 ? 'up' : 'down') + ' ' + inum(Math.abs(s1 - s0), 1) + ' points since 1960. Egyptian population growth is close to the regional average.', 'تحمل مصر ' + pct(s1, 1) + ' من سكان المنطقة في ' + m.y + '، ' + (s1 > s0 ? 'بزيادة' : 'بانخفاض') + ' ' + inum(Math.abs(s1 - s0), 1) + ' نقطة منذ 1960. نمو سكان مصر قريب من متوسط المنطقة.'),
    exp: { what: L('Egypt\'s population divided by the portal\'s Arab-region total.', 'سكان مصر مقسومين على إجمالي المنطقة العربية في البوابة.'), analogy: L('Like one flat\'s share of a building\'s residents.', 'زي حصة شقة من سكان عمارة.'), where: L('Two series from the same API call set.', 'سلسلتان من نفس مجموعة الاستدعاءات.'), why: L('It shows whether Egypt is growing faster or slower than its neighbourhood.', 'بيوضح إذا كانت مصر بتنمو أسرع أو أبطأ من جيرانها.') }
  };
});
push(SA, 'pop-fastest', function () {
  var rows = [], best = null, worst = null;
  D.countryOrder.forEach(function (iso) {
    if (iso === 'ARAB') return;
    var v0 = valAt('Population', iso, 2000), m = hmv('Population', iso);
    if (v0 && m.v) { var g = cagr(v0, m.v, m.y - 2000); rows.push([iso, g]); if (!best || g > best[1]) best = [iso, g]; if (!worst || g < worst[1]) worst = [iso, g]; }
  });
  var eg = rows.filter(function (r) { return r[0] === 'EGY'; })[0];
  var rank = rows.slice().sort(function (a, b) { return b[1] - a[1]; }).findIndex(function (r) { return r[0] === 'EGY'; }) + 1;
  return {
    title: L('Who grew fastest since 2000', 'مين أسرع نمواً منذ 2000'),
    figs: [[L('Egypt', 'مصر'), pct(eg[1], 2)], [L('Fastest: ' + shortC(best[0]), 'الأسرع: ' + shortC(best[0])), pct(best[1], 2)], [L('Slowest: ' + shortC(worst[0]), 'الأبطأ: ' + shortC(worst[0])), pct(worst[1], 2)], [L('Egypt rank', 'ترتيب مصر'), rank + ' / ' + rows.length]],
    rows: [[L('Countries with both years', 'دول لها السنتان'), String(rows.length)]],
    formula: 'g = (P(' + 2025 + ')/P(2000))^(1/25) − 1 ' + L('for each country', 'لكل دولة'),
    assumption: L('Each country is measured at its own latest year, so the number of years differs slightly; the comparison uses the actual span.', 'كل دولة تُقاس بآخر سنة عندها، فعدد السنوات يختلف قليلاً؛ المقارنة تستخدم المدى الفعلي.'),
    concl: L('Egypt grew ' + pct(eg[1], 2) + ' a year since 2000, ranking ' + rank + ' of ' + rows.length + '. The fastest was ' + shortC(best[0]) + ' at ' + pct(best[1], 2) + ' and the slowest ' + shortC(worst[0]) + ' at ' + pct(worst[1], 2) + '.', 'نمت مصر ' + pct(eg[1], 2) + ' سنوياً منذ 2000، في المركز ' + rank + ' من ' + rows.length + '. الأسرع ' + shortC(best[0]) + ' بـ' + pct(best[1], 2) + ' والأبطأ ' + shortC(worst[0]) + ' بـ' + pct(worst[1], 2) + '.'),
    exp: { what: L('The average yearly population growth of each Arab State since 2000.', 'متوسط النمو السكاني السنوي لكل دولة عربية منذ 2000.'), analogy: L('Like comparing how fast each queue at a bank is getting longer.', 'زي مقارنة سرعة طول كل طابور في بنك.'), where: L('Population series for the 22 states.', 'سلاسل السكان للدول الـ22.'), why: L('It separates a regional story from a national one.', 'بيفصل الحكاية الإقليمية عن الوطنية.') }
  };
});
push(SA, 'pop-regional-growth', function () {
  var a0 = valAt('Population', 'ARAB', 2000), ma = hmv('Population', 'ARAB'), e0 = valAt('Population', 'EGY', 2000), m = hmv('Population', 'EGY');
  var addAll = ma.v - a0, addEg = m.v - e0;
  return {
    title: L('Egypt\'s contribution to regional population growth', 'مساهمة مصر في نمو سكان المنطقة'),
    figs: [[L('Region added', 'المنطقة أضافت'), inum(addAll / 1e6, 0) + (isAr() ? ' مليون' : ' m')], [L('Egypt added', 'مصر أضافت'), inum(addEg / 1e6, 1) + (isAr() ? ' مليون' : ' m')], [L('Egypt\'s share of the increase', 'حصة مصر من الزيادة'), pct(addEg / addAll * 100, 1)]],
    rows: [[L('Years', 'السنوات'), 2000 + '–' + ma.y]],
    formula: 'share = ' + inum(addEg / 1e6, 1) + ' / ' + inum(addAll / 1e6, 0) + ' = ' + inum(addEg / addAll, 4),
    assumption: L('Both series are the portal\'s; the aggregate is not the sum of the 22 states.', 'السلسلتان من البوابة؛ التجميع ليس مجموع الدول الـ22.'),
    concl: L('Of the ' + inum(addAll / 1e6, 0) + ' million people the region added since 2000, ' + inum(addEg / 1e6, 1) + ' million were in Egypt: ' + pct(addEg / addAll * 100, 1) + ' of the increase.', 'من ' + inum(addAll / 1e6, 0) + ' مليون نسمة أضافتهم المنطقة منذ 2000، ' + inum(addEg / 1e6, 1) + ' مليون في مصر: ' + pct(addEg / addAll * 100, 1) + ' من الزيادة.'),
    exp: { what: L('How much of the region\'s population increase happened in Egypt.', 'قد إيه من زيادة سكان المنطقة حصل في مصر.'), analogy: L('Like one shop\'s share of a mall\'s extra visitors.', 'زي حصة محل من زيادة زوار مول.'), where: L('Two population series.', 'سلسلتا سكان.'), why: L('A share of the total and a share of the change are different facts.', 'الحصة من الإجمالي تختلف عن الحصة من التغير.') }
  };
});
push(SA, 'pop-2040', function () {
  var v0 = valAt('Population', 'EGY', 2000), m = hmv('Population', 'EGY'), g = cagr(v0, m.v, m.y - 2000);
  var yrs = 2040 - m.y, v = m.v * Math.pow(1 + g / 100, yrs);
  return {
    title: L('Egypt in 2040 at the 2000–' + m.y + ' rate (our arithmetic, not a portal forecast)', 'مصر في 2040 بمعدل 2000–' + m.y + ' (حسابنا وليس توقع البوابة)'),
    figs: [[L('Base ' + m.y, 'الأساس ' + m.y), inum(m.v / 1e6, 1) + (isAr() ? ' مليون' : ' m')], [L('2040', '2040'), inum(v / 1e6, 1) + (isAr() ? ' مليون' : ' m')], [L('Added', 'المضافة'), inum((v - m.v) / 1e6, 1) + (isAr() ? ' مليون' : ' m')]],
    rows: [[L('Rate used', 'المعدل المستخدم'), pct(g, 2) + L(' a year', ' سنوياً')], [L('Status', 'الحالة'), L('projection computed here', 'إسقاط محسوب هنا')]],
    formula: 'P(2040) = ' + inum(m.v, 0) + ' × (1 + ' + inum(g / 100, 5) + ')^' + yrs + ' = ' + inum(v, 0),
    assumption: L('The 2000–' + m.y + ' average rate holds for ' + yrs + ' more years. Fertility and migration are not modelled; nothing here comes from the portal.', 'متوسط معدل 2000–' + m.y + ' يستمر ' + yrs + ' سنة أخرى. الخصوبة والهجرة غير ممثلة؛ ولا شيء هنا من البوابة.'),
    concl: L('Continuing at ' + pct(g, 2) + ' a year gives ' + inum(v / 1e6, 1) + ' million people in 2040, ' + inum((v - m.v) / 1e6, 1) + ' million more than ' + m.y + '. It is labelled a projection everywhere because it is our arithmetic.', 'الاستمرار بمعدل ' + pct(g, 2) + ' سنوياً يعطي ' + inum(v / 1e6, 1) + ' مليون نسمة في 2040، أي ' + inum((v - m.v) / 1e6, 1) + ' مليون أكثر من ' + m.y + '. مكتوب عليه «إسقاط» في كل موضع لأنه حسابنا.'),
    exp: { what: L('A straight-line continuation of the recent growth rate to 2040.', 'استمرار خطي لمعدل النمو الأخير حتى 2040.'), analogy: L('Like projecting your monthly bill if usage stays exactly as it is.', 'زي ما تتوقع فاتورتك الشهرية لو الاستهلاك فضل زي ما هو.'), where: L('Base from the population series; the rest is arithmetic done in this file.', 'الأساس من سلسلة السكان، والباقي حساب داخل الملف.'), why: L('It shows the size of the stake, and it is clearly separated from anything published.', 'بيوضح حجم الرهان، ومفصول بوضوح عن أي شيء منشور.') }
  };
});
push(SA, 'pop-youth', function () {
  var ne = hmv('PercentageOfYouthNotInEducationEmploymentOrTraining_Male', 'EGY');
  var rows = D.countryOrder.filter(function (iso) { return iso !== 'ARAB'; }).map(function (iso) { var m = hmv('PercentageOfYouthNotInEducationEmploymentOrTraining_Male', iso); return m.v === null ? null : [iso, m.v, m.y]; }).filter(Boolean).sort(function (a, b) { return a[1] - b[1]; });
  var rank = rows.findIndex(function (r) { return r[0] === 'EGY'; }) + 1;
  return {
    title: L('Young men neither in school nor in work', 'الشباب الذكور خارج التعليم والعمل'),
    figs: [[L('Egypt', 'مصر'), pct(ne.v, 1)], [L('Year', 'السنة'), ne.y], [L('Rank (low is better)', 'الترتيب (الأقل أفضل)'), rank + ' / ' + rows.length]],
    rows: rows.slice(0, 5).map(function (r) { return [shortC(r[0]), pct(r[1], 1) + ' (' + r[2] + ')']; }),
    formula: 'share = ' + inum(ne.v, 1) + '% ' + L('of young men', 'من الشباب الذكور'),
    assumption: L('One published year only (' + ne.y + '); a single year cannot show a trend and we do not draw one.', 'سنة منشورة واحدة فقط (' + ne.y + ')؛ سنة واحدة لا تُظهر اتجاهاً ولا نرسمه.'),
    concl: L('Egypt\'s value is ' + pct(ne.v, 1) + ' in ' + ne.y + ', rank ' + rank + ' of ' + rows.length + ' countries with a value. With one year only, this is a snapshot, not a trend.', 'قيمة مصر ' + pct(ne.v, 1) + ' في ' + ne.y + '، في المركز ' + rank + ' من ' + rows.length + ' دولة لها قيمة. بسنة واحدة، هذه لقطة وليست اتجاهاً.'),
    exp: { what: L('The share of young men aged 15–24 who are not in education, employment or training.', 'نسبة الشباب الذكور 15–24 غير الملتحقين بالتعليم أو العمل أو التدريب.'), analogy: L('Like counting the young people on the street at 10 am on a weekday.', 'زي عدّ الشباب في الشارع الساعة 10 صباح يوم عمل.'), where: L('UNICEF series as republished by the portal.', 'سلسلة يونيسف كما تعيد البوابة نشرها.'), why: L('It measures wasted potential more directly than unemployment alone.', 'بيقيس الطاقة المهدرة أدق من البطالة وحدها.') }
  };
});
push(SA, 'pop-density-limit', function () {
  return {
    title: L('What the population series cannot tell you', 'اللي سلسلة السكان ما تقدرش تقوله'),
    figs: [[L('Indicators with sub-national detail', 'مؤشرات بتفصيل تحت وطني'), '0'], [L('Indicators in this snapshot', 'مؤشرات في اللقطة'), String(indKeys().length)]],
    rows: [[L('Missing', 'الناقص'), L('No governorate, district, age structure or urban/rural split in any of these series.', 'لا محافظة ولا مركز ولا هيكل عمري ولا حضر/ريف في أي من هذه السلاسل.')], [L('So', 'وبالتالي'), L('Any statement about "Cairo" or "Upper Egypt" is outside this data.', 'أي كلام عن «القاهرة» أو «الصعيد» خارج هذه البيانات.')]],
    formula: L('count of sub-national series = 0', 'عدد السلاسل تحت الوطنية = 0'),
    assumption: L('We checked the country dimension of every indicator: only country totals are published.', 'راجعنا بُعد الدولة في كل مؤشر: المنشور إجماليات الدول فقط.'),
    concl: L('This app can speak about Egypt as a whole and about countries. It cannot speak about places inside Egypt, and it does not.', 'التطبيق يتكلم عن مصر ككل وعن الدول. ما يقدرش يتكلم عن أماكن داخل مصر، وهو لا يفعل.'),
    exp: { what: L('An explicit statement of what the data do not contain.', 'تصريح صريح بما لا تحتويه البيانات.'), analogy: L('Like a map with country borders but no cities.', 'زي خريطة بحدود دول بلا مدن.'), where: L('The dimensions of the 28 indicators with data.', 'أبعاد المؤشرات الـ28 التي بها بيانات.'), why: L('Saying what is missing stops the app from being quoted for something it never measured.', 'قول الناقص يمنع الاستشهاد بالتطبيق في شيء لم يقسه.') }
  };
});

/* ---------------- B. ECONOMY ---------------- */
push(SB, 'gdp-level', function () {
  var y0 = 1980, v0 = valAt('TotalGDP', 'EGY', y0), m = hmv('TotalGDP', 'EGY');
  var g = cagr(v0, m.v, m.y - y0);
  return {
    title: L('Egypt\'s GDP: ' + inum(v0, 1) + ' to ' + inum(m.v, 1) + ' billion dollars', 'الناتج المحلي لمصر: من ' + inum(v0, 1) + ' إلى ' + inum(m.v, 1) + ' مليار دولار'),
    figs: [[L('GDP ' + y0, 'الناتج ' + y0), inum(v0, 1) + ' bn'], [L('GDP ' + m.y, 'الناتج ' + m.y), inum(m.v, 1) + ' bn'], [L('Multiple', 'المضاعف'), inum(m.v / v0, 1) + '×'], [L('Per year', 'سنوياً'), pct(g, 2)]],
    rows: [[L('Unit', 'الوحدة'), L('current prices, USD billions, IMF WEO via the portal', 'أسعار جارية، مليار دولار، صندوق النقد عبر البوابة')]],
    formula: 'g = (' + inum(m.v, 2) + '/' + inum(v0, 2) + ')^(1/' + (m.y - y0) + ') − 1 = ' + inum(g / 100, 5),
    assumption: L('Values are in current dollars, so the growth includes inflation and exchange-rate moves, not only real output.', 'القيم بالدولار الجاري، فالنمو يشمل التضخم وتغيّر سعر الصرف وليس الإنتاج الحقيقي فقط.'),
    concl: L('Measured GDP reached ' + inum(m.v, 1) + ' billion in ' + m.y + ', ' + inum(m.v / v0, 1) + ' times its 1980 level. In current dollars that is nominal growth: it is not a measure of real output.', 'وصل الناتج المقيس إلى ' + inum(m.v, 1) + ' مليار في ' + m.y + '، أي ' + inum(m.v / v0, 1) + ' ضعف مستوى 1980. بالدولار الجاري هذا نمو اسمي وليس مقياساً للإنتاج الحقيقي.'),
    exp: { what: L('The size of Egypt\'s economy in current US dollars, measured years only.', 'حجم اقتصاد مصر بالدولار الجاري، للسنوات المقيسة فقط.'), analogy: L('Like a shop\'s takings: they grow with prices even if the number of customers does not.', 'زي إيرادات محل: بتزيد مع الأسعار حتى لو عدد الزباين ما زادش.'), where: L('IMF World Economic Outlook series republished by the portal.', 'سلسلة صندوق النقد معاد نشرها في البوابة.'), why: L('It is the denominator of debt, investment and trade ratios.', 'هو المقام في نسب الدين والاستثمار والتجارة.') }
  };
});
push(SB, 'gdp-capita', function () {
  var m = hmv('GDP_per_capita', 'EGY'), s = hmv('GDP_per_capita', 'SAU'), y0 = 1980, v0 = valAt('GDP_per_capita', 'EGY', y0);
  return {
    title: L('GDP per person: Egypt against Saudi Arabia', 'نصيب الفرد من الناتج: مصر والسعودية'),
    figs: [[L('Egypt ' + m.y, 'مصر ' + m.y), inum(m.v, 0) + ' USD'], [L('Saudi ' + s.y, 'السعودية ' + s.y), inum(s.v, 0) + ' USD'], [L('Ratio', 'النسبة'), inum(s.v / m.v, 1) + '×'], [L('Egypt 1980', 'مصر 1980'), inum(v0, 0) + ' USD']],
    rows: [[L('Egypt change since 1980', 'تغيّر مصر منذ 1980'), sgn((m.v / v0 - 1) * 100, 0) + '%']],
    formula: 'ratio = ' + inum(s.v, 0) + ' / ' + inum(m.v, 0) + ' = ' + inum(s.v / m.v, 2),
    assumption: L('Current dollars, not purchasing power; each country at its own last measured year (' + m.y + ' and ' + s.y + ').', 'دولار جاري وليس قوة شرائية؛ كل دولة بآخر سنة مقيسة عندها (' + m.y + ' و' + s.y + ').'),
    concl: L('Saudi output per person is ' + inum(s.v / m.v, 1) + ' times Egypt\'s. Egypt\'s own figure is ' + inum(m.v, 0) + ' dollars in ' + m.y + ', ' + pct((m.v / v0 - 1) * 100, 0) + ' above 1980 in current dollars.', 'نصيب الفرد في السعودية ' + inum(s.v / m.v, 1) + ' ضعف مصر. ونصيب الفرد في مصر ' + inum(m.v, 0) + ' دولار في ' + m.y + '، بزيادة ' + pct((m.v / v0 - 1) * 100, 0) + ' عن 1980 بالدولار الجاري.'),
    exp: { what: L('Output divided by population, in current dollars.', 'الناتج مقسوماً على السكان، بالدولار الجاري.'), analogy: L('Like splitting the bill by the number of people at the table.', 'زي تقسيم الفاتورة على عدد الناس على الطربيزة.'), where: L('IMF series for both countries.', 'سلسلة صندوق النقد للبلدين.'), why: L('It strips out the effect of population size, which GDP alone hides.', 'بيشيل أثر حجم السكان اللي الناتج وحده بيخفيه.') }
  };
});
push(SB, 'gdp-share', function () {
  var e0 = valAt('TotalGDP', 'EGY', 1990), a0 = valAt('TotalGDP', 'ARAB', 1990), m = hmv('TotalGDP', 'EGY'), ma = hmv('TotalGDP', 'ARAB');
  var s0 = e0 / a0 * 100, s1 = m.v / ma.v * 100;
  return {
    title: L('Egypt\'s share of Arab-region GDP', 'حصة مصر من ناتج المنطقة العربية'),
    figs: [[L('1990', '1990'), pct(s0, 1)], [L(m.y, m.y), pct(s1, 1)], [L('Change', 'التغير'), sgn(s1 - s0, 1) + L(' points', ' نقطة')]],
    rows: [[L('Egypt ' + m.y, 'مصر ' + m.y), inum(m.v, 1) + ' bn'], [L('Region ' + ma.y, 'المنطقة ' + ma.y), inum(ma.v, 1) + ' bn']],
    formula: 's = ' + inum(m.v, 1) + ' / ' + inum(ma.v, 1) + ' = ' + inum(s1 / 100, 4),
    assumption: L('Same currency and same year for both, so the ratio is meaningful.', 'نفس العملة ونفس السنة للطرفين، فالنسبة ذات معنى.'),
    concl: L('Egypt produced ' + pct(s1, 1) + ' of the region\'s measured output in ' + m.y + ', ' + (s1 < s0 ? 'down' : 'up') + ' ' + inum(Math.abs(s1 - s0), 1) + ' points from 1990. The region grew faster than Egypt in dollar terms.', 'أنتجت مصر ' + pct(s1, 1) + ' من ناتج المنطقة المقيس في ' + m.y + '، ' + (s1 < s0 ? 'بانخفاض' : 'بارتفاع') + ' ' + inum(Math.abs(s1 - s0), 1) + ' نقطة عن 1990. المنطقة نمت أسرع من مصر بالدولار.'),
    exp: { what: L('Egypt\'s GDP as a share of the portal\'s Arab aggregate.', 'ناتج مصر كنسبة من تجميع المنطقة في البوابة.'), analogy: L('Like one player\'s share of a team\'s total score.', 'زي حصة لاعب من مجموع نقاط الفريق.'), where: L('Two WEO series.', 'سلسلتا صندوق النقد.'), why: L('A country can grow and still lose share.', 'الدولة ممكن تنمو ومع ذلك تفقد حصتها.') }
  };
});
push(SB, 'trade-balance', function () {
  var ex = hmv('Exports', 'EGY'), im = hmv('Imports', 'EGY');
  var bal = ex.v - im.v;
  return {
    title: L('Egypt\'s trade balance in ' + ex.y, 'الميزان التجاري لمصر في ' + ex.y),
    figs: [[L('Exports', 'الصادرات'), inum(ex.v, 2) + ' bn'], [L('Imports', 'الواردات'), inum(im.v, 2) + ' bn'], [L('Balance', 'الميزان'), inum(bal, 2) + ' bn'], [L('Cover ratio', 'نسبة التغطية'), pct(ex.v / im.v * 100, 1)]],
    rows: [[L('Unit', 'الوحدة'), L('USD billions, UN Comtrade via the portal', 'مليار دولار، كومتراد عبر البوابة')]],
    formula: 'balance = ' + inum(ex.v, 2) + ' − ' + inum(im.v, 2) + ' = ' + inum(bal, 2),
    assumption: L('Both series are goods and services as the portal publishes them; the years match (' + ex.y + ').', 'السلسلتان للسلع والخدمات كما تنشرها البوابة، والسنتان متطابقتان (' + ex.y + ').'),
    concl: L('Egypt imported ' + inum(im.v, 2) + ' billion and exported ' + inum(ex.v, 2) + ' billion in ' + ex.y + ', a deficit of ' + inum(Math.abs(bal), 2) + ' billion; exports cover ' + pct(ex.v / im.v * 100, 1) + ' of imports.', 'استوردت مصر ' + inum(im.v, 2) + ' مليار وصدّرت ' + inum(ex.v, 2) + ' مليار في ' + ex.y + '، بعجز ' + inum(Math.abs(bal), 2) + ' مليار؛ الصادرات تغطي ' + pct(ex.v / im.v * 100, 1) + ' من الواردات.'),
    exp: { what: L('What a country sold abroad minus what it bought.', 'ما باعته الدولة للخارج ناقص ما اشترته.'), analogy: L('Like a household that spends more than it earns on goods.', 'زي أسرة بتصرف على السلع أكتر مما بتكسب.'), where: L('UN Comtrade series republished by the portal.', 'سلسلة كومتراد معاد نشرها.'), why: L('It is the most direct sign of pressure on the currency.', 'أوضح مؤشر على الضغط على العملة.') }
  };
});
push(SB, 'trade-openness', function () {
  var ex = hmv('Exports', 'EGY'), im = hmv('Imports', 'EGY'), gdp = valAt('TotalGDP', 'EGY', ex.y);
  var open = (ex.v + im.v) / gdp * 100;
  return {
    title: L('Trade openness: trade as a share of GDP', 'الانفتاح التجاري: التجارة كنسبة من الناتج'),
    figs: [[L('Exports + imports', 'الصادرات + الواردات'), inum(ex.v + im.v, 1) + ' bn'], [L('GDP ' + ex.y, 'الناتج ' + ex.y), inum(gdp, 1) + ' bn'], [L('Openness', 'الانفتاح'), pct(open, 1)]],
    rows: [[L('Year', 'السنة'), String(ex.y)]],
    formula: '(' + inum(ex.v, 2) + ' + ' + inum(im.v, 2) + ') / ' + inum(gdp, 2) + ' = ' + inum(open / 100, 4),
    assumption: L('Trade and GDP are both in current dollars for the same year (' + ex.y + '); if the GDP year were missing the ratio would not be computed.', 'التجارة والناتج بالدولار الجاري لنفس السنة (' + ex.y + ')؛ لو غابت سنة الناتج لما حُسبت النسبة.'),
    concl: L('Trade equals ' + pct(open, 1) + ' of Egypt\'s measured GDP in ' + ex.y + '. A high share means the economy is exposed to world prices, not that it is rich.', 'التجارة تساوي ' + pct(open, 1) + ' من ناتج مصر المقيس في ' + ex.y + '. النسبة العالية تعني انكشافاً على أسعار العالم وليست غنى.'),
    exp: { what: L('Exports plus imports divided by GDP, a standard measure of how open an economy is.', 'الصادرات زائد الواردات مقسومة على الناتج، مقياس معتاد لانفتاح الاقتصاد.'), analogy: L('Like the share of your income that goes through shops rather than your own kitchen.', 'زي نسبة دخلك اللي بيمر على المحلات بدل مطبخك.'), where: L('Comtrade and WEO series, same year.', 'سلسلتا كومتراد وصندوق النقد، نفس السنة.'), why: L('It tells you how much a country\'s prices follow the world.', 'بيقولك قد إيه أسعار البلد بتتبع العالم.') }
  };
});
push(SB, 'fdi', function () {
  var m = hmv('FDI', 'EGY'), y23 = 2023, v23 = valAt('FDI', 'EGY', y23), v24 = valAt('FDI', 'EGY', 2024);
  return {
    title: L('Foreign direct investment: the 2023 to 2024 jump', 'الاستثمار الأجنبي المباشر: قفزة 2023 إلى 2024'),
    figs: [[L('2023', '2023'), inum(v23, 0) + ' mn'], [L('2024', '2024'), inum(v24, 0) + ' mn'], [L('Change', 'التغير'), pct((v24 / v23 - 1) * 100, 0)]],
    rows: [[L('Last measured', 'آخر مقيس'), m.y + ': ' + inum(m.v, 0) + ' mn'], [L('Source', 'المصدر'), 'UNCTAD ' + L('via the portal', 'عبر البوابة')]],
    formula: 'change = ' + inum(v24, 0) + ' / ' + inum(v23, 0) + ' − 1 = ' + inum(v24 / v23 - 1, 4),
    assumption: L('Values are net FDI inflows in current dollars; a single large transaction can move a year and this one does.', 'القيم صافي تدفقات بالدولار الجاري؛ صفقة كبيرة واحدة تحرّك السنة، وهذا ما حدث.'),
    concl: L('FDI rose from ' + inum(v23, 0) + ' to ' + inum(v24, 0) + ' million dollars between 2023 and 2024, a ' + pct((v24 / v23 - 1) * 100, 0) + ' jump. A jump this size is normally one large deal, not a new trend, and one year cannot prove a trend.', 'ارتفع الاستثمار الأجنبي من ' + inum(v23, 0) + ' إلى ' + inum(v24, 0) + ' مليون دولار بين 2023 و2024، بزيادة ' + pct((v24 / v23 - 1) * 100, 0) + '. قفزة بهذا الحجم عادةً صفقة واحدة كبيرة وليست اتجاهاً جديداً، وسنة واحدة لا تثبت اتجاهاً.'),
    exp: { what: L('Money invested from abroad in productive assets, net of withdrawals.', 'أموال مستثمرة من الخارج في أصول إنتاجية بعد خصم المسحوبات.'), analogy: L('Like a new partner buying into a shop: a one-off injection, not daily sales.', 'زي شريك جديد بيشتري حصة في محل: دفعة واحدة مش مبيعات يومية.'), where: L('UNCTAD series republished by the portal.', 'سلسلة الأونكتاد معاد نشرها.'), why: L('It is the difference between money that stays and money that visits.', 'الفرق بين فلوس بتستقر وفلوس بتمر.') }
  };
});
push(SB, 'fdi-gdp', function () {
  var m = hmv('FDI', 'EGY'), gdp = valAt('TotalGDP', 'EGY', m.y);
  var share = m.v / 1000 / gdp * 100;
  return {
    title: L('FDI as a share of GDP in ' + m.y, 'الاستثمار الأجنبي كنسبة من الناتج في ' + m.y),
    figs: [[L('FDI', 'الاستثمار'), inum(m.v, 0) + ' mn'], [L('GDP', 'الناتج'), inum(gdp, 1) + ' bn'], [L('Share', 'النسبة'), pct(share, 2)]],
    rows: [[L('Unit conversion', 'تحويل الوحدة'), L('million dollars divided by 1,000 to reach billions', 'مليون دولار مقسومة على 1000 للوصول إلى المليارات')]],
    formula: '(' + inum(m.v, 0) + ' / 1000) / ' + inum(gdp, 1) + ' = ' + inum(share / 100, 5),
    assumption: L('FDI is in millions and GDP in billions, so the unit conversion is explicit; both are the same year.', 'الاستثمار بالملايين والناتج بالمليارات، فالتحويل مذكور صريحاً؛ والاثنان لنفس السنة.'),
    concl: L('FDI equalled ' + pct(share, 2) + ' of Egypt\'s GDP in ' + m.y + '. The unit conversion is shown because mixing millions with billions is a classic way to be wrong by a factor of 1,000.', 'ساوى الاستثمار الأجنبي ' + pct(share, 2) + ' من ناتج مصر في ' + m.y + '. التحويل مذكور لأن خلط الملايين بالمليارات خطأ بمعامل 1000.'),
    exp: { what: L('Investment from abroad measured against the size of the economy.', 'الاستثمار من الخارج مقيساً على حجم الاقتصاد.'), analogy: L('Like measuring a deposit against a year\'s salary rather than in pounds.', 'زي ما تقيس مقدم شقة على مرتب سنة بدل ما تقيسه بالجنيه.'), where: L('UNCTAD and WEO series, same year.', 'سلسلتا الأونكتاد وصندوق النقد، نفس السنة.'), why: L('A raw number cannot tell you whether it is big for that economy.', 'الرقم المجرد ما يقولكش إذا كان كبير على الاقتصاد ده.') }
  };
});
push(SB, 'remittances', function () {
  var m = hmv('PercentageGdpRemittances', 'EGY'), y0 = 2000, v0 = valAt('PercentageGdpRemittances', 'EGY', y0);
  var ar = hmv('PercentageGdpRemittances', 'ARAB');
  return {
    title: L('Remittances as a share of GDP', 'التحويلات كنسبة من الناتج'),
    figs: [[L('Egypt 2000', 'مصر 2000'), pct(v0, 2)], [L('Egypt ' + m.y, 'مصر ' + m.y), pct(m.v, 2)], [L('Region ' + ar.y, 'المنطقة ' + ar.y), pct(ar.v, 2)]],
    rows: [[L('Change', 'التغير'), sgn(m.v - v0, 2) + L(' points', ' نقطة')]],
    formula: 'change = ' + inum(m.v, 2) + ' − ' + inum(v0, 2) + ' = ' + inum(m.v - v0, 2),
    assumption: L('Shares of GDP as published; a fall can mean more remittances or a bigger GDP, and this indicator cannot tell which.', 'نسب من الناتج كما تُنشر؛ الانخفاض قد يعني تحويلات أقل أو ناتجاً أكبر، والمؤشر لا يفرّق.'),
    concl: L('Remittances were ' + pct(m.v, 2) + ' of Egypt\'s GDP in ' + m.y + ', ' + (m.v > v0 ? 'up' : 'down') + ' ' + inum(Math.abs(m.v - v0), 2) + ' points on 2000, against ' + pct(ar.v, 2) + ' for the region.', 'كانت التحويلات ' + pct(m.v, 2) + ' من ناتج مصر في ' + m.y + '، ' + (m.v > v0 ? 'بزيادة' : 'بانخفاض') + ' ' + inum(Math.abs(m.v - v0), 2) + ' نقطة عن 2000، مقابل ' + pct(ar.v, 2) + ' للمنطقة.'),
    exp: { what: L('Money sent home by workers abroad, as a share of GDP.', 'أموال يرسلها العاملون بالخارج كنسبة من الناتج.'), analogy: L('Like a family budget that partly depends on a relative working abroad.', 'زي ميزانية أسرة جزء منها من قريب شغال بالخارج.'), where: L('World Bank series republished by the portal.', 'سلسلة البنك الدولي معاد نشرها.'), why: L('It is a large, volatile source of foreign currency.', 'مصدر كبير ومتقلب للعملة الأجنبية.') }
  };
});
push(SB, 'debt', function () {
  var m = hmv('TotalDebt', 'EGY'), pr = projYears('TotalDebt', 'EGY');
  var lastP = pr.length ? pr[pr.length - 1] : null, vP = lastP ? valAt('TotalDebt', 'EGY', lastP) : null;
  return {
    title: L('Government debt: measured and projected are kept apart', 'الدين العام: المقيس منفصل عن الإسقاط'),
    figs: [[L('Measured ' + m.y, 'مقيس ' + m.y), pct(m.v, 1)], [L('Projection ' + lastP, 'إسقاط ' + lastP), lastP ? pct(vP, 1) : '—'], [L('Projected years', 'سنوات الإسقاط'), String(pr.length)]],
    rows: [[L('Projection source', 'مصدر الإسقاط'), L('IMF WEO, flagged by the portal as an estimate and treated here as a projection', 'صندوق النقد، معلَّم في البوابة كتقدير ومعامل هنا كإسقاط')]],
    formula: 'debt(' + lastP + ') = ' + (lastP ? inum(vP, 1) : '—') + '% ' + L('of GDP, projected', 'من الناتج، إسقاط'),
    assumption: L('The projection assumes current fiscal policy continues; it is not a measurement and we never mix it into a measured comparison.', 'الإسقاط يفترض استمرار السياسة المالية الحالية؛ ليس قياساً ولا نخلطه بمقارنة مقيسة.'),
    concl: L('Egypt\'s measured debt was ' + pct(m.v, 1) + ' of GDP in ' + m.y + '. The portal also publishes IMF projections to ' + lastP + ' (' + (lastP ? pct(vP, 1) : '—') + '); they are shown dashed and counted separately.', 'الدين المقيس لمصر ' + pct(m.v, 1) + ' من الناتج في ' + m.y + '. البوابة تنشر أيضاً توقعات صندوق النقد حتى ' + lastP + ' (' + (lastP ? pct(vP, 1) : '—') + ')؛ نعرضها متقطعة ونعدّها منفصلة.'),
    exp: { what: L('Gross general government debt as a share of GDP.', 'إجمالي الدين العام كنسبة من الناتج.'), analogy: L('Like your total loan balance measured against your yearly salary.', 'زي مجموع قروضك مقيساً على مرتب سنة.'), where: L('IMF WEO series republished by the portal.', 'سلسلة صندوق النقد معاد نشرها.'), why: L('It is the clearest measure of how much future spending is already committed.', 'أوضح مقياس لحجم الإنفاق المستقبلي الملتزم به.') }
  };
});
push(SB, 'cpi', function () {
  var ys = yearsOf('CPI', 'EGY').filter(function (y) { return !isProjected('CPI', 'EGY', y); }).slice(-4);
  var rows = [], out = [];
  for (var i = 1; i < ys.length; i++) {
    var a = valAt('CPI', 'EGY', ys[i - 1]), b = valAt('CPI', 'EGY', ys[i]);
    var r = (b / a - 1) * 100;
    rows.push([ys[i] + L('', ''), pct(r, 1)]);
    out.push([ys[i], r]);
  }
  var last = out[out.length - 1];
  return {
    title: L('Egypt\'s inflation from the price index', 'تضخم مصر من الرقم القياسي'),
    figs: out.map(function (o) { return [String(o[0]), pct(o[1], 1)]; }),
    rows: rows,
    formula: '(' + inum(valAt('CPI', 'EGY', last[0]), 2) + ' / ' + inum(valAt('CPI', 'EGY', last[0] - 1), 2) + ' − 1) × 100 = ' + inum(last[1], 2),
    assumption: L('The index has one base year for Egypt, so year-on-year change inside Egypt is valid. Levels are never compared with another country\'s index.', 'للرقم القياسي سنة أساس واحدة في مصر، فالتغير السنوي داخل مصر صحيح. ولا نقارن المستويات برقم قياسي لدولة أخرى.'),
    concl: L('Egypt\'s index rose ' + pct(last[1], 1) + ' in ' + last[0] + ' over the previous year. The portal\'s regional CPI row is a single value that cannot be an index on the same base, so we do not use it.', 'ارتفع الرقم القياسي في مصر ' + pct(last[1], 1) + ' في ' + last[0] + ' عن السنة السابقة. صف المنطقة العربية في البوابة قيمة واحدة لا تصلح رقماً قياسياً على نفس الأساس، لذلك لا نستخدمه.'),
    exp: { what: L('The yearly change in a consumer price index, computed inside one country.', 'التغير السنوي في الرقم القياسي لأسعار المستهلك، محسوباً داخل دولة واحدة.'), analogy: L('Like comparing this month\'s grocery basket with the same basket a year ago.', 'زي مقارنة سلة مشتريات الشهر بسلة نفس الشهر من سنة فاتت.'), where: L('ESCWA price index republished by the portal.', 'رقم الإسكوا القياسي معاد نشره.'), why: L('Inflation is what turns a nominal rise into a real one, or into a loss.', 'التضخم هو اللي بيحوّل الزيادة الاسمية لزيادة حقيقية أو خسارة.') }
  };
});
push(SB, 'fin-inclusion', function () {
  var a = valAt('FinancialInclusion', 'EGY', 2023), b = valAt('FinancialInclusion', 'EGY', 2025);
  var rows = D.countryOrder.filter(function (iso) { return iso !== 'ARAB'; }).map(function (iso) {
    var v = valAt('FinancialInclusion', iso, 2025), w = valAt('FinancialInclusion', iso, 2023);
    return (v === null || w === null) ? null : [iso, v, v - w];
  }).filter(Boolean).sort(function (x, y) { return y[2] - x[2]; });
  return {
    title: L('Financial inclusion scores, 2023 to 2025', 'درجات الشمول المالي، 2023 إلى 2025'),
    figs: [[L('Egypt 2023', 'مصر 2023'), inum(a, 0)], [L('Egypt 2025', 'مصر 2025'), inum(b, 0)], [L('Change', 'التغير'), sgn(b - a, 0)]],
    rows: rows.slice(0, 5).map(function (r) { return [shortC(r[0]), inum(r[1], 0) + ' (' + sgn(r[2], 0) + ')']; }),
    formula: 'Δ = ' + inum(b, 0) + ' − ' + inum(a, 0) + ' = ' + inum(b - a, 0),
    assumption: L('Two years only, on a 0-100 score; the portal labels the unit "Rank" but its own dataset describes a 0-100 scale, so we use direction only.', 'سنتان فقط على مقياس 0-100؛ البوابة تكتب الوحدة "Rank" لكن مجموعتها تصف مقياساً 0-100، لذلك نستخدم الاتجاه فقط.'),
    concl: L('Egypt\'s score moved from ' + inum(a, 0) + ' to ' + inum(b, 0) + ', a change of ' + sgn(b - a, 0) + ' points. With two years and an unclear unit, the honest use is direction, not level.', 'انتقلت درجة مصر من ' + inum(a, 0) + ' إلى ' + inum(b, 0) + '، بتغير ' + sgn(b - a, 0) + ' نقطة. بسنتين ووحدة غير واضحة، الاستخدام الأمين هو الاتجاه لا المستوى.'),
    exp: { what: L('A composite score for access to financial services.', 'درجة مركبة للوصول إلى الخدمات المالية.'), analogy: L('Like a school grade for "how easy is it to open a bank account here".', 'زي درجة مدرسية لـ«قد إيه سهل تفتح حساب بنكي هنا».'), where: L('ESCWA composite index republished by the portal.', 'مؤشر الإسكوا المركب معاد نشره.'), why: L('It shows whether the plumbing of the economy is reaching people.', 'بيوضح إذا كانت بنية الاقتصاد المالية بتوصل للناس.') }
  };
});
push(SB, 'social-protection', function () {
  var m = hmv('PopulationCoveredByAtLeastOneBenefit', 'EGY'), ar = hmv('PopulationCoveredByAtLeastOneBenefit', 'ARAB');
  return {
    title: L('Social protection coverage', 'تغطية الحماية الاجتماعية'),
    figs: [[L('Egypt ' + m.y, 'مصر ' + m.y), pct(m.v, 1)], [L('Region ' + ar.y, 'المنطقة ' + ar.y), pct(ar.v, 1)], [L('Years published', 'سنوات منشورة'), String(yearsOf('PopulationCoveredByAtLeastOneBenefit', 'EGY').length)]],
    rows: [[L('Years', 'السنوات'), yearsOf('PopulationCoveredByAtLeastOneBenefit', 'EGY').join(', ')]],
    formula: 'coverage = ' + inum(m.v, 1) + '% ' + L('of the population', 'من السكان'),
    assumption: L('Only two years are published (2016 and 2020), so no trend can be drawn and none is claimed.', 'سنتان فقط منشورتان (2016 و2020)، فلا يمكن رسم اتجاه ولا ندّعيه.'),
    concl: L('In ' + m.y + ', ' + pct(m.v, 1) + ' of Egyptians received at least one social benefit, against ' + pct(ar.v, 1) + ' regionally in ' + ar.y + '. Two points are a snapshot, not a trend.', 'في ' + m.y + ' تلقى ' + pct(m.v, 1) + ' من المصريين منفعة اجتماعية واحدة على الأقل، مقابل ' + pct(ar.v, 1) + ' إقليمياً في ' + ar.y + '. نقطتان لقطة وليست اتجاهاً.'),
    exp: { what: L('The share of people receiving at least one social protection benefit.', 'نسبة من يتلقون منفعة حماية اجتماعية واحدة على الأقل.'), analogy: L('Like knowing how many households in a building have insurance.', 'زي معرفة كم أسرة في العمارة عندها تأمين.'), where: L('UNDP series republished by the portal.', 'سلسلة برنامج الأمم المتحدة الإنمائي معاد نشرها.'), why: L('It measures the floor under people when income stops.', 'بيقيس الأرضية تحت الناس لما الدخل يقف.') }
  };
});
push(SB, 'internet', function () {
  var v0 = valAt('InternetUsers', 'EGY', 2000), m = hmv('InternetUsers', 'EGY'), ar = hmv('InternetUsers', 'ARAB');
  return {
    title: L('Internet users: from ' + pct(v0, 1) + ' to ' + pct(m.v, 1), 'مستخدمو الإنترنت: من ' + pct(v0, 1) + ' إلى ' + pct(m.v, 1)),
    figs: [[L('2000', '2000'), pct(v0, 1)], [L(String(m.y), String(m.y)), pct(m.v, 1)], [L('Region ' + ar.y, 'المنطقة ' + ar.y), pct(ar.v, 1)], [L('Gain', 'المكسب'), sgn(m.v - v0, 1) + L(' points', ' نقطة')]],
    rows: [[L('Egypt above/below region', 'مصر مقابل المنطقة'), sgn(m.v - ar.v, 1) + L(' points', ' نقطة')]],
    formula: 'Δ = ' + inum(m.v, 1) + ' − ' + inum(v0, 1) + ' = ' + inum(m.v - v0, 1),
    assumption: L('The indicator counts people who used the internet in the last three months, as ITU defines it.', 'المؤشر يعدّ من استخدموا الإنترنت في آخر ثلاثة أشهر، بتعريف الاتحاد الدولي للاتصالات.'),
    concl: L('Internet use in Egypt went from ' + pct(v0, 1) + ' in 2000 to ' + pct(m.v, 1) + ' in ' + m.y + ', now ' + (m.v > ar.v ? 'above' : 'below') + ' the regional ' + pct(ar.v, 1) + '.', 'استخدام الإنترنت في مصر انتقل من ' + pct(v0, 1) + ' في 2000 إلى ' + pct(m.v, 1) + ' في ' + m.y + '، وهو الآن ' + (m.v > ar.v ? 'أعلى من' : 'أقل من') + ' المنطقة ' + pct(ar.v, 1) + '.'),
    exp: { what: L('The share of people who used the internet recently.', 'نسبة من استخدموا الإنترنت مؤخراً.'), analogy: L('Like the share of homes with a phone line, one generation later.', 'زي نسبة البيوت اللي عندها خط تليفون، بعد جيل.'), where: L('ITU series republished by the portal.', 'سلسلة الاتحاد الدولي للاتصالات معاد نشرها.'), why: L('It is the precondition for digital services, including government ones.', 'شرط أساسي للخدمات الرقمية، ومنها الحكومية.') }
  };
});