/* ============================================================
   Analyses — sections C (work and gender) and D (health)
   ============================================================ */

/* ---------------- C. WORK AND GENDER ---------------- */
push(SC, 'unemployment', function () {
  var v0 = valAt('UnemploymentRate', 'EGY', 1991), m = hmv('UnemploymentRate', 'EGY');
  var ar = hmv('UnemploymentRate', 'ARAB');
  return {
    title: L('Unemployment: ' + pct(v0, 1) + ' in 1991 to ' + pct(m.v, 1) + ' in ' + m.y, 'البطالة: من ' + pct(v0, 1) + ' في 1991 إلى ' + pct(m.v, 1) + ' في ' + m.y),
    figs: [[L('1991', '1991'), pct(v0, 1)], [L(String(m.y), String(m.y)), pct(m.v, 1)], [L('Region ' + ar.y, 'المنطقة ' + ar.y), pct(ar.v, 1)], [L('Change', 'التغير'), sgn(m.v - v0, 1) + L(' points', ' نقطة')]],
    rows: [[L('Peak in the series', 'أعلى قيمة في السلسلة'), (function () { var ys = yearsOf('UnemploymentRate', 'EGY'), b = null; ys.forEach(function (y) { var v = valAt('UnemploymentRate', 'EGY', y); if (b === null || v > b[1]) b = [y, v]; }); return pct(b[1], 1) + ' (' + b[0] + ')'; })()]],
    formula: 'Δ = ' + inum(m.v, 2) + ' − ' + inum(v0, 2) + ' = ' + inum(m.v - v0, 2),
    assumption: L('ILO modelled estimates, not a labour-force survey count; the series has 37 published years for Egypt.', 'تقديرات نموذجية لمنظمة العمل الدولية وليست تعداد مسح قوة عمل؛ السلسلة بها 37 سنة منشورة لمصر.'),
    concl: L('Egypt\'s unemployment is ' + pct(m.v, 1) + ' in ' + m.y + ', ' + inum(Math.abs(m.v - v0), 1) + ' points ' + (m.v > v0 ? 'above' : 'below') + ' 1991, against ' + pct(ar.v, 1) + ' for the region in ' + ar.y + '.', 'بطالة مصر ' + pct(m.v, 1) + ' في ' + m.y + '، ' + inum(Math.abs(m.v - v0), 1) + ' نقطة ' + (m.v > v0 ? 'أعلى من' : 'أقل من') + ' 1991، مقابل ' + pct(ar.v, 1) + ' للمنطقة في ' + ar.y + '.'),
    exp: { what: L('The share of the labour force without work and looking for it.', 'نسبة القوى العاملة بلا عمل وتبحث عنه.'), analogy: L('Like the share of taxi drivers waiting empty at the rank.', 'زي نسبة سواقين التاكسي الواقفين فاضي في الموقف.'), where: L('ILO estimates republished by the portal.', 'تقديرات منظمة العمل الدولية معاد نشرها.'), why: L('It is the most quoted number about work, and the most often misread as a count of people.', 'أكثر رقم يُقتبس عن العمل، وأكثر رقم يُفهم خطأً كعدد أشخاص.') }
  };
});
push(SC, 'unemployment-rank', function () {
  var rows = D.countryOrder.filter(function (iso) { return iso !== 'ARAB'; }).map(function (iso) { var m = hmv('UnemploymentRate', iso); return m.v === null ? null : [iso, m.v, m.y]; }).filter(Boolean).sort(function (a, b) { return a[1] - b[1]; });
  var rank = rows.findIndex(function (r) { return r[0] === 'EGY'; }) + 1;
  return {
    title: L('Egypt\'s place on unemployment among the 22 Arab States', 'موقع مصر في البطالة بين الدول العربية الـ22'),
    figs: [[L('Rank (low is better)', 'الترتيب (الأقل أفضل)'), rank + ' / ' + rows.length], [L('Lowest', 'الأقل'), shortC(rows[0][0]) + ' ' + pct(rows[0][1], 1)], [L('Highest', 'الأعلى'), shortC(rows[rows.length - 1][0]) + ' ' + pct(rows[rows.length - 1][1], 1)]],
    rows: rows.slice(0, 4).map(function (r) { return [shortC(r[0]), pct(r[1], 1) + ' (' + r[2] + ')']; }),
    formula: L('order countries by unemployment, then read Egypt\'s position', 'ترتيب الدول حسب البطالة ثم قراءة موقع مصر'),
    assumption: L('Each country at its own last measured year; those years differ, and the table prints them.', 'كل دولة بآخر سنة مقيسة عندها؛ السنوات مختلفة والجدول يطبعها.'),
    concl: L('Egypt ranks ' + rank + ' of ' + rows.length + ' on unemployment at its own latest year. Ranking across different years is a comparison of positions, not of the same moment.', 'مصر في المركز ' + rank + ' من ' + rows.length + ' في البطالة بآخر سنة عندها. الترتيب عبر سنوات مختلفة مقارنة مواقع لا مقارنة لحظة واحدة.'),
    exp: { what: L('A ranking of countries on one indicator.', 'ترتيب دول على مؤشر واحد.'), analogy: L('Like a league table where teams played a different number of matches.', 'زي جدول دوري فرق لعبت عدد مباريات مختلف.'), where: L('ILO series for the 22 states.', 'سلاسل منظمة العمل الدولية للدول الـ22.'), why: L('Rank alone hides the size of the gap; the figures beside it show it.', 'الترتيب وحده يخفي حجم الفرق، والأرقام بجانبه تُظهره.') }
  };
});
push(SC, 'flfp', function () {
  var m = hmv('FemaleLaborForceParticipation', 'EGY'), ar = hmv('FemaleLaborForceParticipation', 'ARAB'), sa = hmv('FemaleLaborForceParticipation', 'SAU');
  return {
    title: L('Women in the labour force: Egypt, Saudi Arabia, the region', 'المرأة في القوى العاملة: مصر والسعودية والمنطقة'),
    figs: [[L('Egypt ' + m.y, 'مصر ' + m.y), pct(m.v, 1)], [L('Saudi ' + sa.y, 'السعودية ' + sa.y), pct(sa.v, 1)], [L('Region ' + ar.y, 'المنطقة ' + ar.y), pct(ar.v, 1)], [L('Egypt gap to region', 'فرق مصر عن المنطقة'), sgn(m.v - ar.v, 1) + L(' points', ' نقطة')]],
    rows: [[L('Years published (Egypt)', 'سنوات منشورة (مصر)'), String(yearsOf('FemaleLaborForceParticipation', 'EGY').length)]],
    formula: 'gap = ' + inum(m.v, 2) + ' − ' + inum(ar.v, 2) + ' = ' + inum(m.v - ar.v, 2),
    assumption: L('ILO definition: women working or actively looking, as a share of women of working age.', 'تعريف منظمة العمل الدولية: النساء العاملات أو الباحثات عن عمل كنسبة من النساء في سن العمل.'),
    concl: L('Egypt\'s female participation is ' + pct(m.v, 1) + ' in ' + m.y + ', ' + inum(Math.abs(m.v - ar.v), 1) + ' points ' + (m.v < ar.v ? 'below' : 'above') + ' the region and ' + inum(Math.abs(sa.v - m.v), 1) + ' points from Saudi Arabia.', 'مشاركة المرأة في مصر ' + pct(m.v, 1) + ' في ' + m.y + '، ' + inum(Math.abs(m.v - ar.v), 1) + ' نقطة ' + (m.v < ar.v ? 'أقل من' : 'أعلى من') + ' المنطقة، وبفارق ' + inum(Math.abs(sa.v - m.v), 1) + ' نقطة عن السعودية.'),
    exp: { what: L('The share of working-age women who work or are looking for work.', 'نسبة النساء في سن العمل اللاتي يعملن أو يبحثن عن عمل.'), analogy: L('Like counting how many of the women in a neighbourhood have a paid job outside the home.', 'زي عدّ كم ست في الحي عندها شغل بأجر خارج البيت.'), where: L('ILO series republished by the portal.', 'سلسلة منظمة العمل الدولية معاد نشرها.'), why: L('It is the single strongest indicator of unused economic capacity.', 'أقوى مؤشر منفرد على طاقة اقتصادية غير مستخدمة.') }
  };
});
push(SC, 'flfp-change', function () {
  var rows = D.countryOrder.filter(function (iso) { return iso !== 'ARAB'; }).map(function (iso) {
    var a = valAt('FemaleLaborForceParticipation', iso, 1990), m = hmv('FemaleLaborForceParticipation', iso);
    return (a === null || m.v === null) ? null : [iso, m.v - a, a, m.v];
  }).filter(Boolean).sort(function (x, y) { return y[1] - x[1]; });
  var eg = rows.filter(function (r) { return r[0] === 'EGY'; })[0];
  return {
    title: L('Who raised female participation most since 1990', 'مين رفع مشاركة المرأة أكثر منذ 1990'),
    figs: [[L('Egypt', 'مصر'), sgn(eg[1], 1) + L(' points', ' نقطة')], [L('Best: ' + shortC(rows[0][0]), 'الأفضل: ' + shortC(rows[0][0])), sgn(rows[0][1], 1)], [L('Worst: ' + shortC(rows[rows.length - 1][0]), 'الأسوأ: ' + shortC(rows[rows.length - 1][0])), sgn(rows[rows.length - 1][1], 1)]],
    rows: rows.slice(0, 5).map(function (r) { return [shortC(r[0]), pct(r[2], 1) + ' → ' + pct(r[3], 1)]; }),
    formula: 'Δ = ' + inum(eg[3], 2) + ' − ' + inum(eg[2], 2) + ' = ' + inum(eg[1], 2) + L(' points for Egypt', ' نقطة لمصر'),
    assumption: L('1990 and each country\'s last measured year; countries without a 1990 value are excluded rather than estimated.', '1990 وآخر سنة مقيسة لكل دولة؛ الدول بلا قيمة في 1990 مستبعدة ولم تُقدّر.'),
    concl: L('Egypt gained ' + inum(eg[1], 1) + ' points since 1990, while ' + shortC(rows[0][0]) + ' gained ' + inum(rows[0][1], 1) + '. Movement of a few points over three decades is slow by any standard.', 'كسبت مصر ' + inum(eg[1], 1) + ' نقطة منذ 1990، بينما كسبت ' + shortC(rows[0][0]) + ' ' + inum(rows[0][1], 1) + '. حركة نقاط قليلة على ثلاثة عقود بطيئة بأي مقياس.'),
    exp: { what: L('The change in female participation between 1990 and the latest measured year.', 'تغير مشاركة المرأة بين 1990 وآخر سنة مقيسة.'), analogy: L('Like comparing how many women in a company worked in 1990 and today.', 'زي مقارنة عدد النساء العاملات في شركة سنة 1990 والنهاردة.'), where: L('ILO series, 22 states.', 'سلاسل منظمة العمل الدولية، 22 دولة.'), why: L('Levels hide direction; change shows whether the door is opening.', 'المستويات تخفي الاتجاه، والتغير يوضح إذا كان الباب بيتفتح.') }
  };
});
push(SC, 'women-parliament', function () {
  var v0 = valAt('WomenInParliament', 'EGY', 1990), m = hmv('WomenInParliament', 'EGY'), ar = hmv('WomenInParliament', 'ARAB');
  return {
    title: L('Women in parliament: Egypt and the region', 'المرأة في البرلمان: مصر والمنطقة'),
    figs: [[L('Egypt 1990', 'مصر 1990'), pct(v0, 1)], [L('Egypt ' + m.y, 'مصر ' + m.y), pct(m.v, 1)], [L('Region ' + ar.y, 'المنطقة ' + ar.y), pct(ar.v, 1)], [L('Change', 'التغير'), sgn(m.v - v0, 1) + L(' points', ' نقطة')]],
    rows: [[L('Missing years (Egypt)', 'سنوات ناقصة (مصر)'), (missingYears('WomenInParliament', 'EGY').join(', ') || L('none', 'لا شيء'))]],
    formula: 'Δ = ' + inum(m.v, 2) + ' − ' + inum(v0, 2) + ' = ' + inum(m.v - v0, 2),
    assumption: L('Share of seats held by women, lower or single chamber, as IPU publishes it.', 'نسبة المقاعد التي تشغلها النساء في الغرفة الأدنى أو الوحيدة، كما ينشرها الاتحاد البرلماني.'),
    concl: L('Egypt moved from ' + pct(v0, 1) + ' in 1990 to ' + pct(m.v, 1) + ' in ' + m.y + ', ' + inum(Math.abs(m.v - ar.v), 1) + ' points ' + (m.v < ar.v ? 'below' : 'above') + ' the regional ' + pct(ar.v, 1) + '.', 'انتقلت مصر من ' + pct(v0, 1) + ' في 1990 إلى ' + pct(m.v, 1) + ' في ' + m.y + '، ' + inum(Math.abs(m.v - ar.v), 1) + ' نقطة ' + (m.v < ar.v ? 'أقل من' : 'أعلى من') + ' المنطقة ' + pct(ar.v, 1) + '.'),
    exp: { what: L('The share of parliamentary seats held by women.', 'نسبة مقاعد البرلمان التي تشغلها النساء.'), analogy: L('Like counting seats around a board table, by who sits in them.', 'زي عدّ الكراسي حول طربيزة إدارة، بحسب مين قاعد.'), where: L('IPU series republished by the portal.', 'سلسلة الاتحاد البرلماني معاد نشرها.'), why: L('It measures formal power, which quotas can move faster than attitudes.', 'بيقيس السلطة الرسمية، وهي اللي الحصص بتغيّرها أسرع من القناعات.') }
  };
});
push(SC, 'women-parliament-gap', function () {
  var rows = D.countryOrder.filter(function (iso) { return iso !== 'ARAB'; }).map(function (iso) { var m = hmv('WomenInParliament', iso); return m.v === null ? null : [iso, m.v, m.y]; }).filter(Boolean).sort(function (a, b) { return b[1] - a[1]; });
  var eg = rows.filter(function (r) { return r[0] === 'EGY'; })[0];
  var best = rows[0];
  return {
    title: L('Egypt\'s distance to the best Arab parliament on women\'s seats', 'بُعد مصر عن أفضل برلمان عربي في مقاعد النساء'),
    figs: [[L('Best: ' + shortC(best[0]), 'الأفضل: ' + shortC(best[0])), pct(best[1], 1)], [L('Egypt', 'مصر'), pct(eg[1], 1)], [L('Distance', 'المسافة'), inum(best[1] - eg[1], 1) + L(' points', ' نقطة')]],
    rows: [[L('Years', 'السنوات'), shortC(best[0]) + ' ' + best[2] + ' · ' + L('Egypt', 'مصر') + ' ' + eg[2]]],
    formula: 'distance = ' + inum(best[1], 2) + ' − ' + inum(eg[1], 2) + ' = ' + inum(best[1] - eg[1], 2),
    assumption: L('Different years for the two countries; the years are printed with each value.', 'سنتان مختلفتان للبلدين؛ والسنوات مطبوعة مع كل قيمة.'),
    concl: L('The gap to the highest Arab value is ' + inum(best[1] - eg[1], 1) + ' points. Closing it is a question of seats, not of time passing.', 'الفارق عن أعلى قيمة عربية ' + inum(best[1] - eg[1], 1) + ' نقطة. إغلاقه مسألة مقاعد لا مرور وقت.'),
    exp: { what: L('The difference between the highest Arab value and Egypt\'s.', 'الفرق بين أعلى قيمة عربية وقيمة مصر.'), analogy: L('Like the gap between first and tenth place in a race.', 'زي الفرق بين الأول والعاشر في سباق.'), where: L('IPU series, 22 states.', 'سلاسل الاتحاد البرلماني، 22 دولة.'), why: L('A gap in points is easier to act on than a rank.', 'الفارق بالنقاط أسهل في التعامل من الترتيب.') }
  };
});
push(SC, 'female-school', function () {
  var m = hmv('FemaleOutOfSchool', 'EGY'), sp = spanOf('FemaleOutOfSchool', 'EGY');
  var stale = 2026 - m.y;
  return {
    title: L('Girls out of school: the last number is ' + stale + ' years old', 'الفتيات خارج المدرسة: آخر رقم عمره ' + stale + ' سنة'),
    figs: [[L('Value ' + m.y, 'القيمة ' + m.y), pct(m.v, 1)], [L('First year', 'أول سنة'), sp ? sp[0] : '—'], [L('Years since', 'منذ'), String(stale)]],
    rows: [[L('Years published', 'سنوات منشورة'), String(yearsOf('FemaleOutOfSchool', 'EGY').length)], [L('What we do', 'ما نفعله'), L('print it with its year and never present it as current', 'نطبعه بسنتِه ولا نعرضه كأنه حالي')]],
    formula: 'age = 2026 − ' + m.y + ' = ' + stale + L(' years', ' سنة'),
    assumption: L('The series stops in ' + m.y + '; nothing is extrapolated forward.', 'السلسلة تتوقف في ' + m.y + '؛ لا استقراء للأمام.'),
    concl: L('The most recent published value is ' + pct(m.v, 1) + ' in ' + m.y + ', ' + stale + ' years before this snapshot. It is the best available number and it is not a current one, and the app says so wherever it appears.', 'آخر قيمة منشورة ' + pct(m.v, 1) + ' في ' + m.y + '، أي قبل اللقطة بـ' + stale + ' سنة. هي أفضل رقم متاح وليست رقماً حالياً، والتطبيق يقول ذلك في كل موضع.'),
    exp: { what: L('The share of girls of school age who are out of school.', 'نسبة الفتيات في سن الدراسة خارج المدرسة.'), analogy: L('Like a photo of a classroom from years ago: still true then, not now.', 'زي صورة فصل من سنين: كانت صح ساعتها، مش دلوقتي.'), where: L('UNESCO/UNEP series republished by the portal, ending ' + m.y + '.', 'سلسلة اليونسكو/برنامج البيئة معاد نشرها، تنتهي ' + m.y + '.'), why: L('Old data quoted as new is the most common way a careful reader is misled.', 'البيانات القديمة تُقدَّم كأنها جديدة هي أشهر طريقة لخداع القارئ الحريص.') }
  };
});
push(SC, 'youth-neet-region', function () {
  var rows = D.countryOrder.filter(function (iso) { return iso !== 'ARAB'; }).map(function (iso) { var m = hmv('PercentageOfYouthNotInEducationEmploymentOrTraining_Male', iso); return m.v === null ? null : [iso, m.v, m.y]; }).filter(Boolean);
  var avg = rows.reduce(function (a, r) { return a + r[1]; }, 0) / rows.length;
  var eg = rows.filter(function (r) { return r[0] === 'EGY'; })[0];
  return {
    title: L('Young men outside school and work: Egypt against the Arab average', 'الشباب الذكور خارج التعليم والعمل: مصر والمتوسط العربي'),
    figs: [[L('Egypt', 'مصر'), pct(eg[1], 1)], [L('Average of ' + rows.length, 'متوسط ' + rows.length), pct(avg, 1)], [L('Difference', 'الفرق'), sgn(eg[1] - avg, 1) + L(' points', ' نقطة')]],
    rows: [[L('Method', 'الطريقة'), L('unweighted mean of the countries that publish a value — not a population-weighted average', 'متوسط غير موزون للدول التي تنشر قيمة — وليس متوسطاً موزوناً بالسكان')]],
    formula: 'mean = Σ / n = ' + inum(avg, 2) + '%',
    assumption: L('An unweighted mean treats Comoros and Egypt equally; it is a description of the published table, not of the region\'s youth.', 'المتوسط غير الموزون يساوي بين جزر القمر ومصر؛ فهو وصف لجدول منشور لا لشباب المنطقة.'),
    concl: L('Egypt is ' + inum(Math.abs(eg[1] - avg), 1) + ' points ' + (eg[1] < avg ? 'below' : 'above') + ' the unweighted average of the countries that publish this indicator. The weighting matters, and we name it.', 'مصر ' + inum(Math.abs(eg[1] - avg), 1) + ' نقطة ' + (eg[1] < avg ? 'أقل من' : 'أعلى من') + ' المتوسط غير الموزون للدول التي تنشر المؤشر. طريقة الترجيح مهمة، ونسمّيها.'),
    exp: { what: L('A simple average across countries, stated as simple.', 'متوسط بسيط بين الدول، ويُقال إنه بسيط.'), analogy: L('Like averaging class marks without weighting by class size.', 'زي متوسط درجات فصول بدون ترجيح بعدد الطلبة.'), where: L('UNICEF series, countries with a value.', 'سلسلة يونيسف، الدول التي لها قيمة.'), why: L('A mean that pretends to be regional while ignoring population size is a quiet error.', 'متوسط يدّعي أنه إقليمي ويتجاهل حجم السكان خطأ صامت.') }
  };
});

/* ---------------- D. HEALTH ---------------- */
push(SD, 'u5', function () {
  var v0 = valAt('Under_5_MortalityRate', 'EGY', 1990), m = hmv('Under_5_MortalityRate', 'EGY');
  var ratio = v0 / m.v, halvings = Math.log(ratio) / Math.log(2);
  return {
    title: L('Under-5 mortality fell ' + pct((1 - m.v / v0) * 100, 0) + ' since 1990', 'وفيات الأطفال دون الخامسة انخفضت ' + pct((1 - m.v / v0) * 100, 0) + ' منذ 1990'),
    figs: [[L('1990', '1990'), inum(v0, 1)], [L(String(m.y), String(m.y)), inum(m.v, 1)], [L('Fall', 'الانخفاض'), pct((1 - m.v / v0) * 100, 0)], [L('Halvings', 'مرات التنصيف'), inum(halvings, 2)]],
    rows: [[L('Unit', 'الوحدة'), L('deaths per 1,000 live births', 'وفاة لكل 1000 مولود حي')]],
    formula: '(' + inum(m.v, 2) + ' / ' + inum(v0, 2) + ') = ' + inum(m.v / v0, 4) + ' → ' + inum(halvings, 2) + L(' halvings', ' تنصيف'),
    assumption: L('WHO estimates for every year 1955–' + m.y + '; no year is missing in that span.', 'تقديرات منظمة الصحة العالمية لكل سنة 1955–' + m.y + '؛ لا سنة ناقصة في هذا المدى.'),
    concl: L('The rate fell from ' + inum(v0, 1) + ' to ' + inum(m.v, 1) + ' per 1,000 live births between 1990 and ' + m.y + ', more than ' + inum(Math.floor(halvings), 0) + ' halvings. At this pace the next halving takes about ' + inum((m.y - 1990) / halvings, 1) + ' years.', 'انخفض المعدل من ' + inum(v0, 1) + ' إلى ' + inum(m.v, 1) + ' لكل 1000 مولود حي بين 1990 و' + m.y + '، أي أكثر من ' + inum(Math.floor(halvings), 0) + ' تنصيف. وبهذا الإيقاع يحتاج التنصيف القادم نحو ' + inum((m.y - 1990) / halvings, 1) + ' سنة.'),
    exp: { what: L('The chance a child dies before turning five, per 1,000 live births.', 'احتمال وفاة الطفل قبل سن الخامسة، لكل 1000 مولود حي.'), analogy: L('Like the failure rate of a product in its first five years.', 'زي معدل فشل منتج في أول خمس سنين.'), where: L('WHO estimates republished by the portal.', 'تقديرات منظمة الصحة العالمية معاد نشرها.'), why: L('It is the best single summary of child health and basic services.', 'أفضل ملخص منفرد لصحة الطفل والخدمات الأساسية.') }
  };
});
push(SD, 'u5-region', function () {
  var m = hmv('Under_5_MortalityRate', 'EGY'), ar = hmv('Under_5_MortalityRate', 'ARAB');
  return {
    title: L('Egypt\'s child mortality against the Arab region', 'وفيات الأطفال في مصر مقابل المنطقة'),
    figs: [[L('Egypt ' + m.y, 'مصر ' + m.y), inum(m.v, 1)], [L('Region ' + ar.y, 'المنطقة ' + ar.y), inum(ar.v, 1)], [L('Egypt as share of region', 'مصر كنسبة من المنطقة'), pct(m.v / ar.v * 100, 0)]],
    rows: [[L('Difference', 'الفرق'), inum(ar.v - m.v, 1) + L(' deaths per 1,000 below the regional figure', ' وفاة لكل 1000 أقل من الرقم الإقليمي')]],
    formula: inum(m.v, 2) + ' / ' + inum(ar.v, 2) + ' = ' + inum(m.v / ar.v, 3),
    assumption: L('The regional aggregate is the portal\'s; both are WHO estimates for ' + m.y + '.', 'التجميع الإقليمي من البوابة؛ والاثنان تقديرات منظمة الصحة العالمية لسنة ' + m.y + '.'),
    concl: L('Egypt\'s child mortality is ' + pct(m.v / ar.v * 100, 0) + ' of the regional figure in ' + m.y + ', ' + inum(ar.v - m.v, 1) + ' points better. The regional average carries the weight of the worst-affected states.', 'وفيات الأطفال في مصر ' + pct(m.v / ar.v * 100, 0) + ' من الرقم الإقليمي في ' + m.y + '، أي أفضل بـ' + inum(ar.v - m.v, 1) + ' نقطة. المتوسط الإقليمي يحمل وزن الدول الأشد تضرراً.'),
    exp: { what: L('Egypt\'s rate compared with the regional aggregate.', 'معدل مصر مقابل التجميع الإقليمي.'), analogy: L('Like one school\'s exam average against the district average.', 'زي متوسط مدرسة مقابل متوسط المديرية.'), where: L('WHO series for Egypt and the portal aggregate.', 'سلسلة الصحة العالمية لمصر وتجميع البوابة.'), why: L('A country can look good against an average that includes conflict states.', 'الدولة ممكن تبان كويسة مقابل متوسط يشمل دول صراع.') }
  };
});
push(SD, 'u5-rank', function () {
  var rows = D.countryOrder.filter(function (iso) { return iso !== 'ARAB'; }).map(function (iso) { var m = hmv('Under_5_MortalityRate', iso); return m.v === null ? null : [iso, m.v, m.y]; }).filter(Boolean).sort(function (a, b) { return a[1] - b[1]; });
  var rank = rows.findIndex(function (r) { return r[0] === 'EGY'; }) + 1;
  return {
    title: L('Where Egypt sits on child mortality', 'موقع مصر في وفيات الأطفال'),
    figs: [[L('Rank (low is better)', 'الترتيب (الأقل أفضل)'), rank + ' / ' + rows.length], [L('Best', 'الأفضل'), shortC(rows[0][0]) + ' ' + inum(rows[0][1], 1)], [L('Worst', 'الأسوأ'), shortC(rows[rows.length - 1][0]) + ' ' + inum(rows[rows.length - 1][1], 1)]],
    rows: rows.slice(0, 4).map(function (r) { return [shortC(r[0]), inum(r[1], 1) + ' (' + r[2] + ')']; }),
    formula: L('sort by the rate, then read Egypt\'s position', 'ترتيب حسب المعدل ثم قراءة موقع مصر'),
    assumption: L('Each country at its last measured year; all are WHO estimates.', 'كل دولة بآخر سنة مقيسة؛ وكلها تقديرات الصحة العالمية.'),
    concl: L('Egypt ranks ' + rank + ' of ' + rows.length + '. The spread from ' + inum(rows[0][1], 1) + ' to ' + inum(rows[rows.length - 1][1], 1) + ' per 1,000 shows how unequal child survival is inside one region.', 'مصر في المركز ' + rank + ' من ' + rows.length + '. المدى من ' + inum(rows[0][1], 1) + ' إلى ' + inum(rows[rows.length - 1][1], 1) + ' لكل 1000 يوضح تفاوت بقاء الأطفال داخل منطقة واحدة.'),
    exp: { what: L('A ranking of the 22 states on child mortality.', 'ترتيب الدول الـ22 في وفيات الأطفال.'), analogy: L('Like ranking hospitals by a single outcome measure.', 'زي ترتيب مستشفيات بمقياس نتيجة واحد.'), where: L('WHO series, 22 states.', 'سلاسل الصحة العالمية، 22 دولة.'), why: L('The size of the spread matters more than the rank itself.', 'حجم التفاوت أهم من الترتيب نفسه.') }
  };
});
push(SD, 'mmr', function () {
  var v0 = valAt('MortalityRateAttributedToHouseholdAndAmbientAirPollution', 'EGY', 1990), m = hmv('MortalityRateAttributedToHouseholdAndAmbientAirPollution', 'EGY');
  return {
    title: L('Maternal mortality: ' + inum(v0, 0) + ' to ' + inum(m.v, 1) + ' per 100,000 births', 'وفيات الأمهات: من ' + inum(v0, 0) + ' إلى ' + inum(m.v, 1) + ' لكل 100 ألف مولود'),
    figs: [[L('1990', '1990'), inum(v0, 1)], [L(String(m.y), String(m.y)), inum(m.v, 1)], [L('Fall', 'الانخفاض'), pct((1 - m.v / v0) * 100, 0)]],
    rows: [[L('Unit', 'الوحدة'), L('maternal deaths per 100,000 live births', 'وفاة أمومة لكل 100 ألف مولود حي')], [L('Key note', 'ملاحظة المفتاح'), L('the portal keys this series as air-pollution mortality, but its title, definition and magnitudes are maternal mortality — see the quality register', 'البوابة تسمّي مفتاح السلسلة وفيات تلوث الهواء، لكن عنوانها وتعريفها وأحجامها وفيات أمومة — انظر سجل الجودة')]],
    formula: '(' + inum(m.v, 2) + ' / ' + inum(v0, 2) + ') = ' + inum(m.v / v0, 4),
    assumption: L('UNDP estimates; the series covers every year 1990–' + m.y + '.', 'تقديرات برنامج الأمم المتحدة الإنمائي؛ السلسلة تغطي كل سنة 1990–' + m.y + '.'),
    concl: L('Maternal mortality fell ' + pct((1 - m.v / v0) * 100, 0) + ' between 1990 and ' + m.y + ', to ' + inum(m.v, 1) + ' per 100,000 live births. The indicator key is mislabelled in the portal and we flag that rather than hide it.', 'انخفضت وفيات الأمهات ' + pct((1 - m.v / v0) * 100, 0) + ' بين 1990 و' + m.y + '، إلى ' + inum(m.v, 1) + ' لكل 100 ألف مولود حي. مفتاح المؤشر مُسمّى خطأً في البوابة ونعلّم ذلك بدل إخفائه.'),
    exp: { what: L('Deaths of mothers per 100,000 live births.', 'وفيات الأمهات لكل 100 ألف مولود حي.'), analogy: L('Like the failure rate of a procedure, measured per 100,000 attempts.', 'زي معدل فشل إجراء، مقيساً لكل 100 ألف محاولة.'), where: L('UNDP series republished by the portal; the dataset page is titled "Maternal mortality ratio".', 'سلسلة البرنامج الإنمائي معاد نشرها؛ وصفحة المجموعة عنوانها «نسبة وفيات الأمهات».'), why: L('It measures whether the health system protects women at the moment of highest risk.', 'بيقيس إذا كان النظام الصحي بيحمي النساء في أعلى لحظة خطر.') }
  };
});
push(SD, 'mmr-region', function () {
  var m = hmv('MortalityRateAttributedToHouseholdAndAmbientAirPollution', 'EGY'), ar = hmv('MortalityRateAttributedToHouseholdAndAmbientAirPollution', 'ARAB'), som = hmv('MortalityRateAttributedToHouseholdAndAmbientAirPollution', 'SOM');
  return {
    title: L('Maternal mortality: Egypt, the region, and the outlier', 'وفيات الأمهات: مصر والمنطقة والحالة الشاذة'),
    figs: [[L('Egypt ' + m.y, 'مصر ' + m.y), inum(m.v, 1)], [L('Region ' + ar.y, 'المنطقة ' + ar.y), inum(ar.v, 1)], [L('Somalia ' + som.y, 'الصومال ' + som.y), inum(som.v, 1)], [L('Somalia / Egypt', 'الصومال / مصر'), inum(som.v / m.v, 1) + '×']],
    rows: [[L('Egypt as share of region', 'مصر كنسبة من المنطقة'), pct(m.v / ar.v * 100, 0)]],
    formula: inum(som.v, 1) + ' / ' + inum(m.v, 1) + ' = ' + inum(som.v / m.v, 1),
    assumption: L('Same indicator, same year, same producer for all three.', 'نفس المؤشر ونفس السنة ونفس المنتج للثلاثة.'),
    concl: L('Egypt is at ' + inum(m.v, 1) + ' per 100,000 against a regional ' + inum(ar.v, 1) + ', and Somalia is ' + inum(som.v / m.v, 0) + ' times Egypt. A regional average here is mostly a statement about the worst-off states.', 'مصر عند ' + inum(m.v, 1) + ' لكل 100 ألف مقابل ' + inum(ar.v, 1) + ' للمنطقة، والصومال ' + inum(som.v / m.v, 0) + ' أضعاف مصر. المتوسط الإقليمي هنا عبارة عن حال الدول الأشد سوءاً في الأساس.'),
    exp: { what: L('The same maternal mortality indicator in three places.', 'نفس مؤشر وفيات الأمهات في ثلاثة مواضع.'), analogy: L('Like an average that mixes hospitals with and without emergency units.', 'زي متوسط بيخلط مستشفيات فيها طوارئ ومستشفيات مفيش.'), where: L('UNDP series, three rows.', 'سلسلة البرنامج الإنمائي، ثلاثة صفوف.'), why: L('It shows why an average can be useless for judging one country.', 'بيوضح ليه المتوسط ممكن يكون بلا فايدة للحكم على دولة واحدة.') }
  };
});
push(SD, 'dtp', function () {
  var v0 = valAt('DTP_Vaccine', 'EGY', 1980), m = hmv('DTP_Vaccine', 'EGY'), ar = hmv('DTP_Vaccine', 'ARAB');
  return {
    title: L('DTP vaccination coverage', 'تغطية تطعيم الدفتيريا والكزاز والسعال الديكي'),
    figs: [[L('1980', '1980'), pct(v0, 0)], [L(String(m.y), String(m.y)), pct(m.v, 0)], [L('Region ' + ar.y, 'المنطقة ' + ar.y), pct(ar.v, 0)], [L('Gain', 'المكسب'), sgn(m.v - v0, 0) + L(' points', ' نقطة')]],
    rows: [[L('What it counts', 'ما يعده'), L('share of one-year-olds who received three doses', 'نسبة من تلقوا ثلاث جرعات في عمر سنة')]],
    formula: 'Δ = ' + inum(m.v, 1) + ' − ' + inum(v0, 1) + ' = ' + inum(m.v - v0, 1),
    assumption: L('UNICEF/WMO administrative and survey estimates as the portal publishes them.', 'تقديرات إدارية ومسحية لليونيسف كما تنشرها البوابة.'),
    concl: L('Coverage went from ' + pct(v0, 0) + ' in 1980 to ' + pct(m.v, 0) + ' in ' + m.y + ', now ' + inum(m.v - ar.v, 0) + ' points ' + (m.v > ar.v ? 'above' : 'below') + ' the region. A coverage rate near 100% has little room to rise, so it is a level to defend, not a trend to celebrate.', 'انتقلت التغطية من ' + pct(v0, 0) + ' في 1980 إلى ' + pct(m.v, 0) + ' في ' + m.y + '، وهي الآن ' + inum(m.v - ar.v, 0) + ' نقطة ' + (m.v > ar.v ? 'أعلى من' : 'أقل من') + ' المنطقة. التغطية القريبة من 100% لا مجال كبير لارتفاعها، فهي مستوى يُحافظ عليه لا اتجاه يُحتفل به.'),
    exp: { what: L('The share of infants receiving the three-dose DTP course.', 'نسبة الرضّع الذين تلقوا جرعات الثلاثي كاملة.'), analogy: L('Like the share of cars that passed inspection.', 'زي نسبة عربيات نجحت في الفحص.'), where: L('UNICEF series republished by the portal.', 'سلسلة يونيسف معاد نشرها.'), why: L('It is a direct measure of whether routine services reach every child.', 'مقياس مباشر لوصول الخدمات الروتينية لكل طفل.') }
  };
});
push(SD, 'uhc', function () {
  var m = hmv('CoverageOfEssentialHealthServices', 'EGY'), ar = hmv('CoverageOfEssentialHealthServices', 'ARAB');
  var rows = D.countryOrder.filter(function (iso) { return iso !== 'ARAB'; }).map(function (iso) { var x = hmv('CoverageOfEssentialHealthServices', iso); return x.v === null ? null : [iso, x.v, x.y]; }).filter(Boolean).sort(function (a, b) { return b[1] - a[1]; });
  var rank = rows.findIndex(function (r) { return r[0] === 'EGY'; }) + 1;
  return {
    title: L('Coverage of essential health services', 'تغطية الخدمات الصحية الأساسية'),
    figs: [[L('Egypt ' + m.y, 'مصر ' + m.y), inum(m.v, 0) + ' / 100'], [L('Region ' + ar.y, 'المنطقة ' + ar.y), inum(ar.v, 0) + ' / 100'], [L('Rank', 'الترتيب'), rank + ' / ' + rows.length]],
    rows: [[L('Index scale', 'مقياس المؤشر'), L('0 to 100, a composite of 14 tracer services', 'من 0 إلى 100، مركّب من 14 خدمة مرجعية')]],
    formula: 'index = ' + inum(m.v, 1) + ' ' + L('out of 100', 'من 100'),
    assumption: L('A composite index, not a share of people; a score of 71 does not mean 71% of people were covered.', 'مؤشر مركب وليس نسبة أشخاص؛ درجة 71 لا تعني أن 71% من الناس حصلوا على التغطية.'),
    concl: L('Egypt scores ' + inum(m.v, 0) + ' of 100 in ' + m.y + ', ranking ' + rank + ' of ' + rows.length + ', and ' + inum(Math.abs(m.v - ar.v), 0) + ' points from the regional score. The index measures service coverage, not quality or financial protection.', 'تحصل مصر على ' + inum(m.v, 0) + ' من 100 في ' + m.y + '، في المركز ' + rank + ' من ' + rows.length + '، وبفارق ' + inum(Math.abs(m.v - ar.v), 0) + ' نقطة عن المنطقة. المؤشر يقيس تغطية الخدمات لا جودتها ولا الحماية المالية.'),
    exp: { what: L('A 0-100 index of how many essential services are available and used.', 'مؤشر من 0 إلى 100 لمدى توفر واستخدام الخدمات الأساسية.'), analogy: L('Like a restaurant hygiene score: a summary, not a menu.', 'زي درجة نظافة مطعم: ملخص مش قائمة طعام.'), where: L('UNICEF/WHO composite republished by the portal.', 'مؤشر يونيسف/الصحة العالمية المركب معاد نشره.'), why: L('It separates "services exist" from "people are protected from cost".', 'بيفصل «الخدمات موجودة» عن «الناس محمية من التكلفة».') }
  };
});
push(SD, 'stunting', function () {
  var sp = spanOf('ProportionOfChildrenWhoAreStunted', 'EGY'), v0 = valAt('ProportionOfChildrenWhoAreStunted', 'EGY', sp[0]), m = hmv('ProportionOfChildrenWhoAreStunted', 'EGY');
  return {
    title: L('Child stunting: ' + pct(m.v, 1) + ' in ' + m.y, 'التقزّم بين الأطفال: ' + pct(m.v, 1) + ' في ' + m.y),
    figs: [[L(String(sp[0]), String(sp[0])), pct(v0, 1)], [L(String(m.y), String(m.y)), pct(m.v, 1)], [L('Change', 'التغير'), sgn(m.v - v0, 1) + L(' points', ' نقطة')], [L('Years published', 'سنوات منشورة'), String(yearsOf('ProportionOfChildrenWhoAreStunted', 'EGY').length)]],
    rows: [[L('Missing years', 'سنوات ناقصة'), (missingYears('ProportionOfChildrenWhoAreStunted', 'EGY').join(', ') || L('none', 'لا شيء'))]],
    formula: 'Δ = ' + inum(m.v, 2) + ' − ' + inum(v0, 2) + ' = ' + inum(m.v - v0, 2),
    assumption: L('Survey-based; 9 published years for Egypt, so the line is drawn only through the years that exist.', 'قائم على المسوح؛ 9 سنوات منشورة لمصر، فالخط يُرسم فقط عبر السنوات الموجودة.'),
    concl: L('Stunting fell ' + inum(Math.abs(m.v - v0), 1) + ' points between ' + sp[0] + ' and ' + m.y + ' to ' + pct(m.v, 1) + '. One child in four is still stunted, and the survey years are unevenly spaced.', 'انخفض التقزّم ' + inum(Math.abs(m.v - v0), 1) + ' نقطة بين ' + sp[0] + ' و' + m.y + ' إلى ' + pct(m.v, 1) + '. ما زال طفل من كل أربعة متقزماً، وسنوات المسح متباعدة.'),
    exp: { what: L('The share of under-fives whose height is too low for their age.', 'نسبة الأطفال دون الخامسة الذين طولهم أقل من المتوقع لعمرهم.'), analogy: L('Like a plant that is short for its age because it lacked nutrients.', 'زي نبتة قصيرة بالنسبة لعمرها بسبب نقص التغذية.'), where: L('UNICEF survey estimates republished by the portal.', 'تقديرات مسوح يونيسف معاد نشرها.'), why: L('Stunting is the clearest sign of early-life deprivation and it is largely irreversible.', 'التقزّم أوضح علامة على الحرمان المبكر وهو غير قابل للعلاج تقريباً.') }
  };
});
push(SD, 'overweight', function () {
  var v0 = valAt('PrevalenceOfOverweightAmongAdults_BMIOverEqual_25', 'EGY', 1980), m = hmv('PrevalenceOfOverweightAmongAdults_BMIOverEqual_25', 'EGY');
  var ar = hmv('PrevalenceOfOverweightAmongAdults_BMIOverEqual_25', 'ARAB');
  return {
    title: L('Adult overweight: ' + pct(v0, 0) + ' in 1980 to ' + pct(m.v, 0) + ' in ' + m.y, 'زيادة الوزن بين البالغين: من ' + pct(v0, 0) + ' في 1980 إلى ' + pct(m.v, 0) + ' في ' + m.y),
    figs: [[L('1980', '1980'), pct(v0, 1)], [L(String(m.y), String(m.y)), pct(m.v, 1)], [L('Region ' + ar.y, 'المنطقة ' + ar.y), pct(ar.v, 1)], [L('Gain', 'المكسب'), sgn(m.v - v0, 1) + L(' points', ' نقطة')]],
    rows: [[L('Definition', 'التعريف'), L('adults with BMI of 25 or more', 'البالغون بمؤشر كتلة جسم 25 أو أكثر')]],
    formula: 'Δ = ' + inum(m.v, 2) + ' − ' + inum(v0, 2) + ' = ' + inum(m.v - v0, 2),
    assumption: L('WHO modelled estimates; a BMI threshold is a crude summary and does not describe diet.', 'تقديرات نموذجية للصحة العالمية؛ حد مؤشر كتلة الجسم ملخص خشن ولا يصف الغذاء.'),
    concl: L('Overweight rose ' + inum(m.v - v0, 1) + ' points since 1980 to ' + pct(m.v, 1) + ', ' + inum(m.v - ar.v, 1) + ' points above the region. Egypt now carries the two burdens at once: ' + pct(m.v, 1) + ' of adults overweight and ' + pct(lastMeasuredVal('ProportionOfChildrenWhoAreStunted', 'EGY'), 1) + ' of children stunted.', 'ارتفعت زيادة الوزن ' + inum(m.v - v0, 1) + ' نقطة منذ 1980 إلى ' + pct(m.v, 1) + '، أي ' + inum(m.v - ar.v, 1) + ' نقطة أعلى من المنطقة. مصر تحمل الآن العبءين معاً: ' + pct(m.v, 1) + ' من البالغين زائدو الوزن و' + pct(lastMeasuredVal('ProportionOfChildrenWhoAreStunted', 'EGY'), 1) + ' من الأطفال متقزمون.'),
    exp: { what: L('The share of adults above a body-mass threshold.', 'نسبة البالغين فوق حد مؤشر كتلة الجسم.'), analogy: L('Like counting how many people in a queue exceed a luggage weight limit.', 'زي عدّ اللي في الطابور عدّوا حد وزن الشنطة.'), where: L('WHO series republished by the portal.', 'سلسلة الصحة العالمية معاد نشرها.'), why: L('It is the cost side of the nutrition transition, and it shows up in health budgets.', 'ده جانب التكلفة في التحول الغذائي، ويظهر في ميزانيات الصحة.') }
  };
});
push(SD, 'adolescent-birth', function () {
  var sp = spanOf('AdolescentBirthRate', 'EGY'), v0 = valAt('AdolescentBirthRate', 'EGY', sp[0]), m = hmv('AdolescentBirthRate', 'EGY');
  var ar = hmv('AdolescentBirthRate', 'ARAB');
  return {
    title: L('Adolescent birth rate', 'معدل الإنجاب بين المراهقات'),
    figs: [[L(String(sp[0]), String(sp[0])), inum(v0, 1)], [L(String(m.y), String(m.y)), inum(m.v, 1)], [L('Region ' + ar.y, 'المنطقة ' + ar.y), inum(ar.v, 1)], [L('Years published', 'سنوات منشورة'), String(yearsOf('AdolescentBirthRate', 'EGY').length)]],
    rows: [[L('Missing years', 'سنوات ناقصة'), (missingYears('AdolescentBirthRate', 'EGY').join(', ') || L('none', 'لا شيء'))]],
    formula: inum(m.v, 1) + ' ' + L('births per 1,000 women aged 15-19', 'مولود لكل 1000 امرأة 15-19 سنة'),
    assumption: L('WHO estimates; 11 published years for Egypt, so the line is broken where years are missing.', 'تقديرات الصحة العالمية؛ 11 سنة منشورة لمصر، فالخط مقطوع حيث تنقص السنوات.'),
    concl: L('The rate is ' + inum(m.v, 1) + ' per 1,000 women aged 15-19 in ' + m.y + ', ' + inum(m.v - ar.v, 1) + ' points ' + (m.v > ar.v ? 'above' : 'below') + ' the region. Gaps in the series mean year-to-year change cannot be read as a trend.', 'المعدل ' + inum(m.v, 1) + ' لكل 1000 امرأة 15-19 سنة في ' + m.y + '، ' + inum(m.v - ar.v, 1) + ' نقطة ' + (m.v > ar.v ? 'أعلى من' : 'أقل من') + ' المنطقة. الفراغات في السلسلة تعني أن التغير السنوي لا يُقرأ كاتجاه.'),
    exp: { what: L('Births to teenage mothers per 1,000 women that age.', 'مواليد لأمهات مراهقات لكل 1000 امرأة في هذا العمر.'), analogy: L('Like measuring how early a generation starts its own households.', 'زي قياس قد إيه جيل بيبدأ بيته مبكراً.'), where: L('WHO series republished by the portal.', 'سلسلة الصحة العالمية معاد نشرها.'), why: L('It links education, marriage age and maternal risk in one number.', 'بيربط التعليم وسن الزواج وخطر الأمومة في رقم واحد.') }
  };
});
push(SD, 'health-summary', function () {
  var items = [
    ['Under_5_MortalityRate', 'EGY'], ['MortalityRateAttributedToHouseholdAndAmbientAirPollution', 'EGY'],
    ['DTP_Vaccine', 'EGY'], ['CoverageOfEssentialHealthServices', 'EGY'],
    ['ProportionOfChildrenWhoAreStunted', 'EGY'], ['PrevalenceOfOverweightAmongAdults_BMIOverEqual_25', 'EGY'],
    ['SafeSanitation', 'EGY'], ['AdolescentBirthRate', 'EGY']
  ];
  var rows = items.map(function (it) { var m = hmv(it[0], it[1]); var ar = hmv(it[0], 'ARAB'); return [indTitle(it[0]), inum(m.v, 1) + ' (' + m.y + ')', inum(ar.v, 1) + ' (' + ar.y + ')', (m.v / ar.v) ]; });
  return {
    title: L('Eight health numbers, side by side', 'ثمانية أرقام صحية جنب بعض'),
    figs: [[L('Indicators', 'المؤشرات'), String(items.length)], [L('All for Egypt', 'كلها لمصر'), L('latest measured', 'آخر سنة مقيسة')]],
    rows: rows.map(function (r) { return [r[0], r[1] + ' — ' + L('region', 'المنطقة') + ' ' + r[2]]; }),
    formula: L('each row: Egypt value (year) — regional value (year)', 'كل صف: قيمة مصر (السنة) — قيمة المنطقة (السنة)'),
    assumption: L('Units differ between rows (per 1,000, per 100,000, %, index); the table never adds them or averages them.', 'الوحدات تختلف بين الصفوف (لكل 1000، لكل 100 ألف، %، مؤشر)؛ والجدول لا يجمعها ولا يعدّل متوسطها.'),
    concl: L('Egypt is better than the regional figure on child mortality, vaccination and maternal mortality, and worse on overweight and sanitation. Adding such different units into one "health score" would be meaningless, so we do not.', 'مصر أفضل من الرقم الإقليمي في وفيات الأطفال والتطعيم ووفيات الأمهات، وأسوأ في زيادة الوزن والصرف الصحي. جمع وحدات مختلفة في «درجة صحية» واحدة بلا معنى، لذلك لا نفعله.'),
    exp: { what: L('A side-by-side view of eight indicators, each with its own unit and year.', 'عرض جانبي لثمانية مؤشرات، كل واحد بوحدته وسنته.'), analogy: L('Like a dashboard where speed, fuel and temperature are shown but never added together.', 'زي لوحة عدادات بتعرض السرعة والوقود والحرارة لكن ما تجمعهاش.'), where: L('Eight series from the same snapshot.', 'ثماني سلاسل من نفس اللقطة.'), why: L('It shows the whole picture without inventing a composite index.', 'بيعرض الصورة كاملة بدون اختراع مؤشر مركب.') }
  };
});