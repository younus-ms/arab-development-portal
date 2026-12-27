/* ============================================================
   ADP app — screens 1-3 (overview, series, comparison) + shell wiring
   ============================================================ */
var S = {
  ind: 'Population',
  countries: ['EGY', 'SAU', 'MAR', 'JOR', 'DZA', 'TUN'],
  sim: { ind: 'Population', iso: 'EGY', rate: null, years: 10, target: null },
  scn: { ind: 'GDP_per_capita', iso: 'EGY', peer: 'SAU', rate: null, rate2: null, years: 10, target: null },
  catScope: 'all'
};

function pill(kind) {
  if (kind === 'proj') return '<span class="tag proj">' + t('projected') + '</span>';
  if (kind === 'gap') return '<span class="tag gap">' + t('gap') + '</span>';
  return '<span class="tag">' + t('measured') + '</span>';
}
function screenTitle(key, lede) {
  return '<h2 class="screen">' + t('nav')[key] + '</h2><p class="lede">' + lede + '</p>';
}
function kpiCard(label, val, meta, exp) {
  return '<div class="kpi"><span class="lbl">' + label + '</span><span class="val">' + val + '</span><span class="meta">' + meta + '</span>' + (exp || '') + '</div>';
}

/* ============================ OVERVIEW ============================ */
function screenOverview() {
  var eg = 'EGY';
  var cards = [
    { k: 'Population', label: isAr() ? 'السكان' : 'Population' },
    { k: 'TotalGDP', label: isAr() ? 'إجمالي الناتج المحلي' : 'GDP' },
    { k: 'GDP_per_capita', label: isAr() ? 'نصيب الفرد من الناتج' : 'GDP per capita' },
    { k: 'UnemploymentRate', label: isAr() ? 'معدل البطالة' : 'Unemployment rate' },
    { k: 'PovertyRate', label: isAr() ? 'معدل الفقر الوطني' : 'National poverty rate' },
    { k: 'InternetUsers', label: isAr() ? 'مستخدمو الإنترنت' : 'Internet users' },
    { k: 'Under_5_MortalityRate', label: isAr() ? 'وفيات الأطفال دون الخامسة' : 'Under-5 mortality' },
    { k: 'MortalityRateAttributedToHouseholdAndAmbientAirPollution', label: isAr() ? 'وفيات الأمهات' : 'Maternal mortality' }
  ];
  var h = screenTitle('overview',
    (isAr() ? 'مصر أولاً: آخر قيمة مقيسة لكل مؤشر، والسنة التي تنتمي إليها، ومن نشرها. تحتها أربع جمل محسوبة من الأرقام نفسها، ثم جدول تغطية يسمّي السنوات الناقصة.'
            : 'Egypt first: the latest measured value of each headline indicator, the year it belongs to, and who published it. Four sentences computed from the numbers follow, then a coverage table that names the missing years.'));

  h += '<div class="grid g4">';
  cards.forEach(function (c) {
    var y = lastMeasured(c.k, eg), v = y === null ? null : valAt(c.k, eg, y);
    var src = IND[c.k].source || '';
    var unitLine = keyUnit(c.k);
    h += kpiCard(c.label, v === null ? '—' : fmtOnly(c.k, v),
      (v === null ? t('nodata') : unitLine + ' · ' + (isAr() ? 'سنة ' : 'year ') + y + ' · ' + src),
      expBox({
        what: isAr() ? indTitle(c.k) + ' لمصر، آخر سنة مقيسة فقط (' + y + '). الوحدة: ' + keyUnit(c.k) + '.'
                     : indTitle(c.k) + ' for Egypt, latest measured year only (' + y + '). Unit: ' + keyUnit(c.k) + '.',
        analogy: isAr() ? 'زي ما تبص على عداد الكهرباء في يوم محدد: الرقم معناه مرتبط باليوم، مش رقم عام.'
                        : 'Like reading an electricity meter on one particular day: the number only means something with its date attached.',
        where: isAr() ? 'من واجهة مؤشرات البوابة (api.arabdevelopmentportal.org)، والمصدر الأصلي المذكور: ' + src + '.'
                      : 'From the portal indicator API (api.arabdevelopmentportal.org); original producer named by the portal: ' + src + '.',
        why: isAr() ? 'الرقم بلا سنته وبلا مصدره ما ينفعش يُقارن ولا يُستشهد به.'
                     : 'A number without its year and producer cannot be compared or cited.'
      }));
  });
  h += '</div>';

  /* four computed sentences */
  var p0 = valAt('Population', eg, 2000), p1 = lastMeasuredVal('Population', eg), py = lastMeasured('Population', eg);
  var u5a = valAt('Under_5_MortalityRate', eg, 1990), u5b = lastMeasuredVal('Under_5_MortalityRate', eg), u5y = lastMeasured('Under_5_MortalityRate', eg);
  var i0 = valAt('InternetUsers', eg, 2000), i1 = lastMeasuredVal('InternetUsers', eg), iy = lastMeasured('InternetUsers', eg);
  var gd = lastMeasuredVal('TotalGDP', eg), gdy = lastMeasured('TotalGDP', eg);
  var gproj = null; var gp = projYears('TotalGDP', eg); if (gp.length) gproj = { y: gp[0], v: valAt('TotalGDP', eg, gp[0]) };
  var s1 = (isAr() ? 'عدد سكان مصر ' + fmtK('Population', p1) + ' في ' + py + '، بزيادة ' + inum((p1 - p0) / 1e6, 1) + ' مليون نسمة (' + pct((p1 / p0 - 1) * 100, 1) + ') عن ' + inum(p0 / 1e6, 1) + ' مليون في 2000.'
                  : 'Egypt\'s population was ' + fmtK('Population', p1) + ' in ' + py + ', up ' + inum((p1 - p0) / 1e6, 1) + ' million people (' + pct((p1 / p0 - 1) * 100, 1) + ') on ' + inum(p0 / 1e6, 1) + ' million in 2000.');
  var s2 = (isAr() ? 'وفيات الأطفال دون الخامسة نزلت من ' + inum(u5a, 1) + ' لكل 1000 مولود حي في 1990 إلى ' + inum(u5b, 1) + ' في ' + u5y + ' (' + pct((u5b / u5a - 1) * 100, 1) + ').'
                  : 'Under-5 mortality fell from ' + inum(u5a, 1) + ' per 1,000 live births in 1990 to ' + inum(u5b, 1) + ' in ' + u5y + ' (' + pct((u5b / u5a - 1) * 100, 1) + ').');
  var s3 = (isAr() ? 'مستخدمو الإنترنت ارتفعوا من ' + pct(i0, 1) + ' في 2000 إلى ' + pct(i1, 1) + ' في ' + iy + '.'
                  : 'Internet users rose from ' + pct(i0, 1) + ' in 2000 to ' + pct(i1, 1) + ' in ' + iy + '.');
  var s4 = (isAr() ? 'آخر ناتج محلي مقيس لمصر ' + fmtK('TotalGDP', gd) + ' في ' + gdy + (gproj ? '، وتوقّع البوابة (صندوق النقد) لسنة ' + gproj.y + ' هو ' + fmtK('TotalGDP', gproj.v) + ' — إسقاط وليس قياساً.' : '.')
                  : 'Egypt\'s last measured GDP was ' + fmtK('TotalGDP', gd) + ' in ' + gdy + (gproj ? '; the portal\'s forecast for ' + gproj.y + ' is ' + fmtK('TotalGDP', gproj.v) + ' — a projection, not a measurement.' : '.'));

  h += '<div class="card"><h3>' + (isAr() ? 'أربع جمل محسوبة من الأرقام' : 'Four sentences computed from the numbers') + '</h3>' +
    '<ul style="margin:0;padding-inline-start:20px">' + [s1, s2, s3, s4].map(function (s) { return '<li style="margin:4px 0">' + s + '</li>'; }).join('') + '</ul>' +
    expBox({
      what: isAr() ? 'كل جملة محسوبة من نقطتين في السلسلة نفسها، والفرق بينهما معروض كنسبة مئوية.' : 'Each sentence is computed from two points of the same series, and the difference is shown as a percentage.',
      analogy: isAr() ? 'زي ما تقول «وزني زاد 5 كيلو من 2019 لـ2024»: رقمين وتاريخين وفرق بينهم.' : 'Like saying "I gained 5 kg between 2019 and 2024": two numbers, two dates, one difference.',
      where: isAr() ? 'من نفس لقطة المؤشرات المدمجة في الملف؛ السنة مكتوبة في كل جملة.' : 'From the same embedded indicator snapshot; the year is printed in every sentence.',
      why: isAr() ? 'الجملة المكتوبة على الأرقام تمنع القارئ من استنتاج اتجاه من رقمين مش متقابلين.' : 'Writing the sentence over the numbers stops a reader from inferring a trend from two unrelated figures.'
    }) + '</div>';

  /* chart 1: population */
  var pts = yearsOf('Population', eg).map(function (y) { return [y, valAt('Population', eg, y), isProjected('Population', eg, y)]; });
  h += '<div class="card"><h3>' + (isAr() ? 'سكان مصر ' : 'Egypt population ') + '1960–' + (spanOf('Population', eg) || [0, 0])[1] + '</h3>' +
    '<figure>' + lineChart({ series: [{ label: cname(eg), pts: pts }], unit: isAr() ? 'نسمة' : 'people', aria: 'Egypt population' }) + '</figure>' +
    '<div class="legend"><span><i style="background:#0d6b62"></i>' + t('measured') + '</span><span><i style="background:#a9551a"></i>' + t('projected') + '</span></div>' +
    expBox({
      what: isAr() ? 'سكان مصر كل سنة من 1960 لآخر سنة منشورة، من البنك الدولي.' : 'Egypt\'s population every year from 1960 to the latest published year, from the World Bank.',
      analogy: isAr() ? 'زي عدّاد عداد بشري: كل سنة رقم، والخط يوصّل بينهم.' : 'Like a people-counter: one number a year, and the line joins them.',
      where: isAr() ? 'مؤشر Population من واجهة البوابة، مصدره البنك الدولي.' : 'The Population indicator from the portal API, produced by the World Bank.',
      why: isAr() ? 'المقام في أي معدل للفرد: من غيره معدل النمو الاقتصادي ما يتقارنش بالناس.' : 'It is the denominator of every per-person rate; without it, economic growth cannot be compared with people.'
    }) + '</div>';

  /* chart 2: under-5 mortality Egypt vs Arab region */
  var s2a = { label: cname(eg), pts: yearsOf('Under_5_MortalityRate', eg).map(function (y) { return [y, valAt('Under_5_MortalityRate', eg, y), isProjected('Under_5_MortalityRate', eg, y)]; }) };
  var s2b = { label: shortC('ARAB'), color: '#1f4e79', pts: yearsOf('Under_5_MortalityRate', 'ARAB').map(function (y) { return [y, valAt('Under_5_MortalityRate', 'ARAB', y), isProjected('Under_5_MortalityRate', 'ARAB', y)]; }) };
  h += '<div class="card"><h3>' + (isAr() ? 'وفيات الأطفال دون الخامسة: مصر والمنطقة العربية' : 'Under-5 mortality: Egypt and the Arab region') + '</h3>' +
    '<figure>' + lineChart({ series: [s2a, s2b], unit: isAr() ? 'لكل 1000 مولود حي' : 'per 1,000 live births', aria: 'under-5 mortality' }) + '</figure>' +
    '<div class="legend"><span><i style="background:#0d6b62"></i>' + cname(eg) + '</span><span><i style="background:#1f4e79"></i>' + shortC('ARAB') + '</span></div>' +
    expBox({
      what: isAr() ? 'احتمال وفاة الطفل قبل عيد ميلاده الخامس، لكل 1000 مولود حي، مصر مقابل تجميع المنطقة العربية.' : 'The chance a child dies before its fifth birthday, per 1,000 live births, Egypt against the portal\'s Arab-region aggregate.',
      analogy: isAr() ? 'زي ما تقيس نسبة السيارات اللي بتتعطل قبل 5 سنين من إنتاجها.' : 'Like measuring the share of cars that break down within five years of being built.',
      where: isAr() ? 'مؤشر Under_5_MortalityRate، مصدره منظمة الصحة العالمية كما تسمّيه البوابة.' : 'The Under_5_MortalityRate indicator, produced by WHO as the portal names it.',
      why: isAr() ? 'أقرب مؤشر واحد لصحة الأطفال ومستوى الخدمات الأساسية.' : 'The single closest indicator of child health and basic service delivery.'
    }) + '</div>';

  /* coverage table for Egypt */
  var rows = D.indicatorOrder.map(function (k) {
    var sp = spanOf(k, eg); if (!sp) return null;
    var miss = missingYears(k, eg), pr = projYears(k, eg);
    return { k: k, first: sp[0], last: lastMeasured(k, eg), miss: miss.length, missList: miss, proj: pr.length };
  }).filter(Boolean);
  h += '<div class="card"><h3>' + (isAr() ? 'تغطية البيانات لمصر، مؤشراً مؤشراً' : 'Data coverage for Egypt, indicator by indicator') + '</h3>' +
    '<div class="tblwrap"><table><thead><tr><th>' + t('indicator') + '</th><th class="num">' + t('first') + '</th><th class="num">' + t('last') + '</th><th class="num">' + (isAr() ? 'سنوات ناقصة' : 'Missing years') + '</th><th class="num">' + (isAr() ? 'سنوات إسقاط' : 'Projected years') + '</th><th>' + t('source') + '</th></tr></thead><tbody>';
  rows.forEach(function (r) {
    h += '<tr><td>' + indTitle(r.k) + '</td><td class="num">' + r.first + '</td><td class="num">' + (r.last === null ? '—' : r.last) + '</td><td class="num">' + r.miss + (r.miss ? ' <span class="pill">(' + r.missList.slice(0, 6).join(', ') + (r.miss > 6 ? '…' : '') + ')</span>' : '') + '</td><td class="num">' + r.proj + '</td><td class="small">' + esc(IND[r.k].source) + '</td></tr>';
  });
  h += '</tbody></table></div>' +
    '<p class="small">' + t('gapNote') + ' ' + t('projNote') + '</p>' +
    expBox({
      what: isAr() ? 'لكل مؤشر: أول سنة، آخر سنة مقيسة، عدد السنوات الناقصة بالاسم، وعدد سنوات الإسقاط.' : 'For each indicator: first year, last measured year, the missing years named, and how many years are projections.',
      analogy: isAr() ? 'زي جدول حضور: مين حاضر في أي سنة، ومين غايب، ومين لسه ما اتولدش.' : 'Like an attendance sheet: who is present in which year, who is missing, and who has not arrived yet.',
      where: isAr() ? 'محسوبة من اللقطة نفسها: أي سنة غير موجودة في السلسلة تُعد ناقصة.' : 'Computed from the snapshot itself: any year absent from the series counts as missing.',
      why: isAr() ? 'ده اللي بيمنع الوهم: مؤشر بيه 10 سنوات ناقصة ما ينفعش يتحسب عليه «اتجاه من 1990».' : 'This is what prevents illusion: an indicator with 10 missing years cannot carry a "trend since 1990".'
    }) + '</div>';

  h += '<div class="note info">' + (isAr()
    ? 'المصدر لا يغطي تركيا ولا جنوب أفريقيا: البوابة تغطي الدول العربية الـ22 وتجميعاً إقليمياً واحداً. لذلك دول المقارنة هنا سعودية ومغرب وأردن وجزائر وتونس، وليست turkey/جنوب أفريقيا.'
    : 'This source does not cover Türkiye or South Africa: the portal covers the 22 Arab States plus one regional aggregate. The comparison set here is therefore Saudi Arabia, Morocco, Jordan, Algeria and Tunisia.') + '</div>';
  return h;
}

/* ============================ SERIES ============================ */
function seriesRows(k, iso) {
  return yearsOf(k, iso).map(function (y) { return [y, valAt(k, iso, y), isProjected(k, iso, y)]; });
}
function screenSeries() {
  var k = S.ind, cs = S.countries.length ? S.countries : ['EGY'];
  var h = screenTitle('series', isAr()
    ? 'مؤشر واحد، سنة بسنة، لكل الدول المختارة. كل صف يسمّي السنة وحالتها: مقيس أو إسقاط. السنوات الغائبة مكتوبة بالاسم تحت الجدول.'
    : 'One indicator, year by year, for the countries you pick. Every row names its year and its status: measured or projection. Missing years are named under the table.');

  h += '<div class="card"><div class="controls">' +
    '<label class="ctl">' + t('indicator') + '<select id="selInd">' +
    indKeys().map(function (kk) { return '<option value="' + kk + '"' + (kk === k ? ' selected' : '') + '>' + indTitle(kk) + '</option>'; }).join('') +
    '</select></label>' +
    '<button class="btn ghost" id="btnAllC">' + (isAr() ? 'كل الدول' : 'All countries') + '</button>' +
    '<button class="btn ghost" id="btnEgOnly">' + (isAr() ? 'مصر فقط' : 'Egypt only') + '</button>' +
    '<button class="btn" id="btnCsvSeries">' + t('exportCsv') + '</button>' +
    '</div>' +
    '<div class="chips" id="chipsSeries">' + D.countryOrder.map(function (iso, i) {
      var on = cs.indexOf(iso) >= 0;
      return '<button class="chip" data-iso="' + iso + '" aria-pressed="' + on + '"><span class="sw" style="background:' + PALETTE[cs.indexOf(iso) % PALETTE.length] + '"></span>' + shortC(iso) + '</button>';
    }).join('') + '</div>' +
    expBox({
      what: isAr() ? 'المؤشر المختار لكل دولة مختارة، من أول سنة منشورة لآخر سنة.' : 'The chosen indicator for each chosen country, from the first published year to the last.',
      analogy: isAr() ? 'زي ما تحدد مقياس واحد (الطول مثلاً) وتقيسه على كذا شخص في كذا سنة.' : 'Like fixing one measure (height, say) and reading it for several people across several years.',
      where: isAr() ? 'واجهة المؤشرات في البوابة، بلا أي تعديل على القيم.' : 'The portal indicator API, with no change to the values.',
      why: isAr() ? 'مؤشر واحد في وقت واحد يمنع خلط المقاييس، وهو الشرط الأول لأي مقارنة صحيحة.' : 'One indicator at a time prevents mixing units, the first condition of any fair comparison.'
    }) + '</div>';

  /* chart */
  var series = cs.map(function (iso, i) {
    return { label: shortC(iso), color: PALETTE[i % PALETTE.length], pts: seriesRows(k, iso) };
  });
  h += '<div class="card"><h3>' + indTitle(k) + ' <span class="pill">' + keyUnit(k) + '</span></h3>' +
    '<figure>' + lineChart({ series: series, unit: keyUnit(k), aria: indTitle(k) }) + '</figure>' +
    '<div class="legend">' + cs.map(function (iso, i) { return '<span><i style="background:' + PALETTE[i % PALETTE.length] + '"></i>' + shortC(iso) + '</span>'; }).join('') + '</div>' +
    (IND[k].note_en ? '<div class="note">' + (isAr() ? IND[k].note_ar : IND[k].note_en) + '</div>' : '') +
    expBox({
      what: isAr() ? 'خط لكل دولة. الخط المتقطع يعني سنوات إسقاط، والانقطاع في الخط يعني سنة ناقصة.' : 'One line per country. A dashed segment means projected years; a break in the line means a missing year.',
      analogy: isAr() ? 'زي رسم بياني لدرجات الحرارة: لو يوم مش متسجل، الخط بيقف مش بيكمّل بالتقريب.' : 'Like a temperature chart: if a day was not recorded, the line stops instead of guessing.',
      where: isAr() ? 'كل نقطة من اللقطة المدمجة، وكل قيمة تحمل سنتها.' : 'Every point comes from the embedded snapshot, and every value carries its year.',
      why: isAr() ? 'لو ملينا الفراغات بالتقريب، هنرسم اتجاه مش موجود في البيانات.' : 'If gaps were filled by estimation, the chart would draw a trend the data does not contain.'
    }) + '</div>';

  /* table: country x year */
  var allYears = {};
  cs.forEach(function (iso) { yearsOf(k, iso).forEach(function (y) { allYears[y] = 1; }); });
  var ys = Object.keys(allYears).map(Number).sort(function (a, b) { return b - a; });
  h += '<div class="card"><h3>' + (isAr() ? 'الجدول: كل سنة وكل دولة' : 'The table: every year, every country') + '</h3><div class="tblwrap"><table><thead><tr><th>' + t('year') + '</th>' +
    cs.map(function (iso) { return '<th class="num">' + shortC(iso) + '</th>'; }).join('') + '</tr></thead><tbody>';
  ys.forEach(function (y) {
    h += '<tr><td>' + y + (y > 2025 ? ' ' + pill('proj') : '') + '</td>' + cs.map(function (iso) {
      var v = valAt(k, iso, y);
      if (v === null) return '<td class="num"><span class="tag gap">' + t('gap') + '</span></td>';
      return '<td class="num">' + inum(v, decOf(k)) + (isProjected(k, iso, y) ? ' ' + pill('proj') : '') + '</td>';
    }).join('') + '</tr>';
  });
  h += '</tbody></table></div>';
  var gaps = cs.map(function (iso) { var m = missingYears(k, iso); return m.length ? shortC(iso) + ': ' + m.join(', ') : null; }).filter(Boolean);
  h += '<p class="small">' + t('gapNote') + '</p>' + (gaps.length ? '<p class="small"><b>' + t('missing') + ':</b> ' + gaps.join(' · ') + '</p>' : '<p class="small">' + (isAr() ? 'لا سنوات ناقصة داخل مدى أي سلسلة معروضة.' : 'No missing years inside the range of any series shown.') + '</p>');
  var pr = cs.map(function (iso) { var p = projYears(k, iso); return p.length ? shortC(iso) + ': ' + p[0] + '–' + p[p.length - 1] : null; }).filter(Boolean);
  if (pr.length) h += '<p class="small"><b>' + t('projected') + ':</b> ' + pr.join(' · ') + '</p>';
  h += '</div>';
  return h;
}

/* ============================ COMPARISON ============================ */
function screenCompare() {
  var k = S.ind;
  var cs = D.countryOrder.filter(function (iso) { return iso !== 'ARAB'; });
  var items = cs.map(function (iso) {
    var y = lastMeasured(k, iso), v = y === null ? null : valAt(k, iso, y);
    return { iso: iso, y: y, v: v };
  }).filter(function (o) { return o.v !== null; });
  items.sort(function (a, b) { return b.v - a.v; });
  var h = screenTitle('compare', isAr()
    ? 'نفس المؤشر في الدول العربية الـ22، كل دولة بآخر سنة مقيسة عندها — لأن السنوات تختلف من دولة لدولة، والتاريخ مكتوب مع كل رقم.'
    : 'The same indicator across the 22 Arab States, each country at its own latest measured year — because the years differ by country, and the date is printed with every number.');

  h += '<div class="card"><div class="controls"><label class="ctl">' + t('indicator') + '<select id="selInd2">' +
    indKeys().map(function (kk) { return '<option value="' + kk + '"' + (kk === k ? ' selected' : '') + '>' + indTitle(kk) + '</option>'; }).join('') +
    '</select></label><button class="btn" id="btnCsvCmp">' + t('exportCsv') + '</button></div>' +
    expBox({
      what: isAr() ? 'ترتيب الدول تنازلياً على المؤشر، كل دولة بآخر سنة مقيسة عندها.' : 'Countries ranked on the indicator, each at its own latest measured year.',
      analogy: isAr() ? 'زي ترتيب فصول المدرسة في مادة واحدة، مع كتابة تاريخ آخر امتحان لكل فصل.' : 'Like ranking school classes on one subject, printing the date of each class\'s last exam.',
      where: isAr() ? 'من اللقطة؛ السنة المذكورة مع كل عمود هي آخر سنة غير مُسقطة.' : 'From the snapshot; the year beside each bar is that country\'s last non-projected year.',
      why: isAr() ? 'المقارنة بين سنوات مختلفة تحتاج التصريح بذلك، وإلا تبدو الفروق أكبر أو أصغر مما هي.' : 'Comparing different years requires saying so, or the gaps look bigger or smaller than they are.'
    }) + '</div>';

  var egRank = items.findIndex(function (o) { return o.iso === 'EGY'; }) + 1;
  var top = items[0], bot = items[items.length - 1];
  h += '<div class="card"><h3>' + indTitle(k) + ' <span class="pill">' + keyUnit(k) + '</span></h3>' +
    '<figure>' + barChart({
      items: items.map(function (o) {
        return { label: shortC(o.iso) + ' (' + o.y + ')', value: o.v, color: o.iso === 'EGY' ? '#0d6b62' : '#1f4e79', text: inum(o.v, decOf(k)) };
      }), aria: indTitle(k)
    }) + '</figure>' +
    '<p class="small">' + (function () {
      var d = k === 'Population' ? 0 : IND[k].decimals;
      return isAr() ? 'مصر في المركز ' + egRank + ' من ' + items.length + ' دولة لها قيمة. الأعلى: ' + shortC(top.iso) + ' (' + inum(top.v, d) + '، ' + top.y + '). الأدنى: ' + shortC(bot.iso) + ' (' + inum(bot.v, d) + '، ' + bot.y + ').'
        : 'Egypt ranks ' + egRank + ' of ' + items.length + ' countries with a value. Highest: ' + shortC(top.iso) + ' (' + inum(top.v, d) + ', ' + top.y + '). Lowest: ' + shortC(bot.iso) + ' (' + inum(bot.v, d) + ', ' + bot.y + ').';
    })() + '</p>' +
    '</div>';

  h += '<div class="card"><h3>' + (isAr() ? 'الجدول: القيمة وسنتها والفرق عن الأعلى' : 'The table: value, its year, and the gap to the top') + '</h3><div class="tblwrap"><table><thead><tr><th>' + t('country') + '</th><th class="num">' + t('value') + '</th><th class="num">' + t('year') + '</th><th class="num">' + (isAr() ? 'الفرق عن الأعلى' : 'Gap to top') + '</th><th class="num">' + (isAr() ? 'النسبة من الأعلى' : 'Share of top') + '</th></tr></thead><tbody>';
  items.forEach(function (o) {
    h += '<tr' + (o.iso === 'EGY' ? ' style="background:#e8f2f0"' : '') + '><td>' + shortC(o.iso) + '</td><td class="num">' + inum(o.v, k === 'Population' ? 0 : IND[k].decimals) + '</td><td class="num">' + o.y + '</td><td class="num">' + inum(o.v - top.v, decOf(k)) + '</td><td class="num">' + pct(o.v / top.v * 100, 1) + '</td></tr>';
  });
  h += '</tbody></table></div><p class="small">' + (isAr() ? 'الدول التي لا تنشر قيمة لهذا المؤشر غير موجودة في الجدول ولم تُقدّر.' : 'Countries that publish no value for this indicator are absent from the table and were not estimated.') + '</p></div>';
  return h;
}
