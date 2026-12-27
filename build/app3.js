/* ============================================================
   ADP app — screens 4-6 (simulation, analyses, sources) + boot, self-test, verify
   ============================================================ */
var SIM_MODE = {
  Population: 'compound', TotalGDP: 'compound', GDP_per_capita: 'compound', FDI: 'compound',
  Imports: 'compound', Exports: 'compound', CPI: 'compound', TotalDebt: 'compound',
  FinancialInclusion: 'pp', PercentageGdpRemittances: 'pp'
};
function simMode(k) { return SIM_MODE[k] || 'pp'; }
function defaultRate(k, iso) {
  var ys = yearsOf(k, iso).filter(function (y) { return !isProjected(k, iso, y); });
  if (ys.length < 2) return null;
  var y1 = ys[Math.max(0, ys.length - 11)], y0 = ys[ys.length - 1];
  var v1 = valAt(k, iso, y1), v0 = valAt(k, iso, y0);
  if (v1 === null || v0 === null || y0 === y1) return null;
  if (simMode(k) === 'compound') {
    if (v1 <= 0 || v0 <= 0) return null;
    return (Math.pow(v0 / v1, 1 / (y0 - y1)) - 1) * 100;
  }
  return (v0 - v1) / (y0 - y1);
}
function projectSeries(k, iso, rate, years, baseY, baseV) {
  var out = [], v = baseV;
  for (var i = 1; i <= years; i++) {
    v = simMode(k) === 'compound' ? v * (1 + rate / 100) : Math.max(0, Math.min(100, v + rate));
    out.push([baseY + i, v]);
  }
  return out;
}
function screenSimulate() {
  var sm = S.sim;
  if (!IND[sm.ind] || !IND[sm.ind].countries[sm.iso]) { sm.ind = 'Population'; sm.iso = 'EGY'; }
  var k = sm.ind, iso = sm.iso;
  var baseY = lastMeasured(k, iso), baseV = baseY === null ? null : valAt(k, iso, baseY);
  if (baseV === null) {
    return screenTitle('simulate', isAr() ? 'لا توجد قيمة مقيسة لهذا المؤشر في هذه الدولة.' : 'No measured value for this indicator in this country.');
  }
  if (sm.rate === null || isNaN(sm.rate)) sm.rate = defaultRate(k, iso);
  var rate = Number(sm.rate), yrs = Number(sm.years) || 10;
  var proj = projectSeries(k, iso, rate, yrs, baseY, baseV);
  var endY = baseY + yrs, endV = proj[proj.length - 1][1];
  var h = screenTitle('simulate', isAr()
    ? 'إسقاط حسابي بسيط: آخر قيمة مقيسة + معدل تختاره أنت = مسار للأمام. المعادلة مطبوعة بأرقامها، والقياس مفصول عن الإسقاط في الجدول والرسم.'
    : 'A plain arithmetic projection: the last measured value plus a rate you choose gives a forward path. The formula is printed with its real numbers, and measurement is separated from projection in both chart and table.');

  h += '<div class="card"><div class="controls">' +
    '<label class="ctl">' + t('indicator') + '<select id="selSimInd">' + indKeys().map(function (kk) { return '<option value="' + kk + '"' + (kk === k ? ' selected' : '') + '>' + indTitle(kk) + '</option>'; }).join('') + '</select></label>' +
    '<label class="ctl">' + t('country') + '<select id="selSimC">' + D.countryOrder.map(function (c) { return '<option value="' + c + '"' + (c === iso ? ' selected' : '') + '>' + shortC(c) + '</option>'; }).join('') + '</select></label>' +
    '<label class="ctl">' + (isAr() ? 'المعدل السنوي (%)' : 'Annual rate (%)') + '<input type="number" id="inpRate" step="0.1" value="' + (rate === null ? '' : rate.toFixed(2)) + '"></label>' +
    '<label class="ctl">' + (isAr() ? 'عدد السنوات' : 'Years ahead') + '<input type="number" id="inpYears" step="1" min="1" max="40" value="' + yrs + '"></label>' +
    '<button class="btn" id="btnSimGo">' + (isAr() ? 'احسب' : 'Compute') + '</button>' +
    '</div>' +
    '<div class="note info">' + (isAr()
      ? 'القاعدة: ' + (simMode(k) === 'compound' ? 'نمو مركّب (نسبة مئوية من القيمة نفسها كل سنة).' : 'إضافة نقاط مئوية ثابتة كل سنة (لأن المؤشر نسبة مئوية).') + ' المعدل الافتراضي محسوب من آخر 10 سنوات مقيسة، وتقدر تغيّره.'
      : 'Rule: ' + (simMode(k) === 'compound' ? 'compound growth (a percentage of the value itself each year).' : 'a fixed number of percentage points a year (the indicator is a percentage).') + ' The default rate is computed from the last 10 measured years and you can change it.') + '</div>' +
    '<div class="grid g4" style="margin-block-start:12px">' +
    kpiCard(isAr() ? 'آخر قيمة مقيسة' : 'Last measured', fmtK(k, baseV), (isAr() ? 'سنة ' : 'year ') + baseY) +
    kpiCard(isAr() ? 'المعدل المستخدم' : 'Rate used', inum(rate, 2) + (simMode(k) === 'compound' ? '%' : (isAr() ? ' نقطة' : ' pp')), (isAr() ? 'سنوياً' : 'per year')) +
    kpiCard(isAr() ? 'الإسقاط في ' + endY : 'Projection in ' + endY, fmtK(k, endV), t('projected')) +
    kpiCard(isAr() ? 'الفرق عن الأساس' : 'Change on base', sgn(endV - baseV, 1) + ' (' + sgn((endV / baseV - 1) * 100, 1) + '%)', (isAr() ? 'ليس قيمة منشورة' : 'not a published value')) +
    '</div>' +
    expBox({
      what: isAr() ? 'مسار حسابي من آخر قيمة مقيسة إلى سنة تختارها، بمعدل تختاره.' : 'An arithmetic path from the last measured value to a year you choose, at a rate you choose.',
      analogy: isAr() ? 'زي ما تحسب فلوسك بعد 10 سنين لو حسبت فايدة سنوية ثابتة: ده حساب مش تنبؤ.' : 'Like working out your savings in 10 years at a fixed interest rate: arithmetic, not a forecast.',
      where: isAr() ? 'الأساس من اللقطة (' + indTitle(k) + '، ' + shortC(iso) + '، ' + baseY + '). مفيش أي رقم من هنا منسوب للبوابة.' : 'The base comes from the snapshot (' + indTitle(k) + ', ' + shortC(iso) + ', ' + baseY + '). No number here is attributed to the portal.',
      why: isAr() ? 'الفصل بين «مقيس» و«محسوب» هو الفرق بين معلومة ورأي.' : 'Separating "measured" from "computed" is the difference between information and opinion.'
    }) + '</div>';

  /* formula with real numbers */
  var f;
  if (simMode(k) === 'compound') {
    f = 'V(' + endY + ') = ' + inum(baseV, 2) + ' × (1 ' + (rate >= 0 ? '+' : '−') + ' ' + inum(Math.abs(rate) / 100, 4) + ')^' + yrs + ' = ' + inum(endV, 2) + ' ' + keyUnit(k);
  } else {
    f = 'V(' + endY + ') = ' + inum(baseV, 2) + ' ' + (rate >= 0 ? '+' : '−') + ' (' + inum(Math.abs(rate), 2) + ' × ' + yrs + ') = ' + inum(endV, 2) + ' ' + keyUnit(k);
  }
  h += '<div class="card"><h3>' + t('formula') + '</h3><p class="mono" style="font-size:var(--t-3)">' + esc(f) + '</p>' +
    '<p class="small">' + (isAr() ? 'الافتراض: المعدل يفضل ثابت ' + yrs + ' سنة، ومفيش صدمات ولا تغيّر في التعريفات. ده افتراض حسابي، مش توقع من البوابة.'
      : 'Assumption: the rate stays constant for ' + yrs + ' years, with no shocks and no change in definitions. That is an arithmetic assumption, not a portal forecast.') + '</p></div>';

  /* chart with measured + projected */
  var pts = yearsOf(k, iso).filter(function (y) { return !isProjected(k, iso, y); }).map(function (y) { return [y, valAt(k, iso, y), false]; });
  var lastM = pts.length ? pts[pts.length - 1] : null;
  var simPts = [[baseY, baseV, false]].concat(proj.map(function (p) { return [p[0], p[1], true]; }));
  h += '<div class="card"><h3>' + (isAr() ? 'المقيس والإسقاط على نفس الرسم' : 'Measured and projected on one chart') + '</h3>' +
    '<figure>' + lineChart({ series: [{ label: t('measured'), color: '#0d6b62', pts: pts }, { label: t('projected'), color: '#a9551a', pts: simPts }], unit: keyUnit(k), aria: 'simulation' }) + '</figure>' +
    '<div class="legend"><span><i style="background:#0d6b62"></i>' + t('measured') + '</span><span><i style="background:#a9551a"></i>' + t('projected') + ' (' + (isAr() ? 'حسابنا' : 'our arithmetic') + ')</span></div></div>';

  /* reverse calculation */
  var target = sm.target === null || isNaN(sm.target) ? endV : Number(sm.target);
  var need;
  if (simMode(k) === 'compound') need = (Math.pow(target / baseV, 1 / yrs) - 1) * 100;
  else need = (target - baseV) / yrs;
  h += '<div class="card"><h3>' + (isAr() ? 'الحساب العكسي: إيه المعدل المطلوب للوصول لهدف؟' : 'Reverse: what rate reaches a target?') + '</h3>' +
    '<div class="controls"><label class="ctl">' + (isAr() ? 'الهدف في ' + endY : 'Target in ' + endY) + '<input type="number" id="inpTarget" step="0.1" value="' + (target === null ? '' : Number(target).toFixed(2)) + '"></label>' +
    '<button class="btn ghost" id="btnTargetGo">' + (isAr() ? 'احسب المعدل' : 'Compute the rate') + '</button></div>' +
    '<p>' + (isAr() ? 'المعدل المطلوب: <b>' + inum(need, 2) + (simMode(k) === 'compound' ? '% سنوياً' : ' نقطة مئوية سنوياً') + '</b> للوصول من ' + inum(baseV, 2) + ' (' + baseY + ') إلى ' + inum(target, 2) + ' (' + endY + ').'
      : 'Required rate: <b>' + inum(need, 2) + (simMode(k) === 'compound' ? '% a year' : ' percentage points a year') + '</b> to go from ' + inum(baseV, 2) + ' (' + baseY + ') to ' + inum(target, 2) + ' (' + endY + ').') + '</p>' +
    '<p class="mono" style="font-size:var(--t-2)">' + esc(simMode(k) === 'compound'
      ? 'r = (' + inum(target, 2) + ' / ' + inum(baseV, 2) + ')^(1/' + yrs + ') − 1 = ' + inum(need / 100, 4)
      : 'r = (' + inum(target, 2) + ' − ' + inum(baseV, 2) + ') / ' + yrs + ' = ' + inum(need, 2)) + '</p></div>';

  /* table measured vs projected */
  var hist = yearsOf(k, iso).slice(-6);
  h += '<div class="card"><h3>' + (isAr() ? 'الجدول: آخر 6 سنوات مقيسة ثم الإسقاط' : 'The table: last 6 measured years, then the projection') + '</h3><div class="tblwrap"><table><thead><tr><th>' + t('year') + '</th><th class="num">' + t('value') + '</th><th>' + (isAr() ? 'الحالة' : 'Status') + '</th><th>' + (isAr() ? 'من أين' : 'Where from') + '</th></tr></thead><tbody>';
  hist.forEach(function (y) {
    var v = valAt(k, iso, y);
    h += '<tr><td>' + y + '</td><td class="num">' + (v === null ? '—' : inum(v, decOf(k))) + '</td><td>' + (v === null ? pill('gap') : pill(isProjected(k, iso, y) ? 'proj' : 'm')) + '</td><td class="small">' + (isAr() ? 'البوابة' : 'portal') + '</td></tr>';
  });
  proj.forEach(function (p) {
    h += '<tr style="background:#fbf0e6"><td>' + p[0] + '</td><td class="num">' + inum(p[1], decOf(k)) + '</td><td>' + pill('proj') + '</td><td class="small">' + (isAr() ? 'حسابنا من المعادلة' : 'our arithmetic') + '</td></tr>';
  });
  h += '</tbody></table></div></div>';
  return h;
}

/* ============================ ANALYSES ============================ */
function screenAnalyses() {
  var h = screenTitle('analyses', isAr()
    ? 'تحليلات مرقّمة، كل واحد بأرقامه المحسوبة وقت العرض، ومعادلته بالأرقام الحقيقية، وافتراضه، وخلاصته المكتوبة.'
    : 'Numbered analyses, each with figures computed at render time, its formula with real numbers, its assumption, and a written conclusion.');
  var bySec = {}, secOrder = [];
  ANA.forEach(function (a) {
    var key = a.sec.en;
    if (!bySec[key]) { bySec[key] = { sec: a.sec, items: [] }; secOrder.push(key); }
    bySec[key].items.push(a);
  });
  h += '<div class="card"><h3>' + ANA.length + ' ' + t('analysesCount') + ' — ' + secOrder.length + ' ' + t('sections') + '</h3><div class="idx">' +
    ANA.map(function (a, i) { return '<a href="#ana-' + (i + 1) + '">' + (i + 1) + '</a>'; }).join('') + '</div>' +
    '<p class="small">' + (isAr() ? 'كل رقم في كل تحليل يُحسب من اللقطة عند العرض، فمستحيل أن تنفصل الخلاصة عن البيانات.' : 'Every figure in every analysis is computed from the snapshot at render time, so a conclusion cannot drift from the data.') + '</p></div>';
  var n = 0;
  secOrder.forEach(function (key) {
    var sec = bySec[key].sec;
    h += '<h3 class="sec-title">' + (isAr() ? sec.ar : sec.en) + '</h3>';
    bySec[key].items.forEach(function (a) {
      n++;
      var r;
      try { r = a.fn(); } catch (e) { r = { title: a.id, figs: [], rows: [], formula: '—', assumption: '—', concl: (isAr() ? 'تعذّر حساب هذا التحليل.' : 'This analysis could not be computed.') }; }
      h += '<div class="ana" id="ana-' + n + '"><div class="hd"><span class="n">' + n + '</span><h4>' + esc(r.title) + '</h4></div>';
      if (r.figs && r.figs.length) {
        h += '<div class="figs">' + r.figs.map(function (f) { return '<span class="fig">' + esc(f[0]) + ' <b>' + f[1] + '</b></span>'; }).join('') + '</div>';
      }
      (r.rows || []).forEach(function (row) {
        h += '<div class="row"><span class="k">' + esc(row[0]) + ':</span> ' + row[1] + '</div>';
      });
      h += '<div class="row"><span class="k">' + t('formula') + ':</span> <span class="mono">' + esc(r.formula) + '</span></div>';
      h += '<div class="row"><span class="k">' + t('assumption') + ':</span> ' + esc(r.assumption) + '</div>';
      h += '<div class="concl">' + esc(r.concl) + '</div>';
      if (r.exp) h += expBox(r.exp);
      h += '</div>';
    });
  });
  return h;
}

/* ============================ SOURCES ============================ */
var SRC_NAMES = { wb: 'World Bank', comtrade: 'UN Comtrade', wipo: 'WIPO', desa: 'UN DESA', unesco: 'UNESCO',
  ourworldindata: 'Our World in Data', imf: 'IMF', wfp: 'World Food Programme', gastat: 'GASTAT (Saudi Arabia)',
  ilo: 'ILO', unicef: 'UNICEF', who: 'WHO', undp: 'UNDP', unep: 'UNEP', itu: 'ITU', ipu: 'IPU', unctad: 'UNCTAD',
  fao: 'FAO', eosis: 'Arab Official Statistics (EOSIS)', escwa: 'ESCWA', adp: 'Arab Development Portal',
  unhabitat: 'UN-Habitat', unodc: 'UNODC', unhcr: 'UNHCR', iom: 'IOM', unesco_uis: 'UNESCO UIS' };
function srcName(s) { return SRC_NAMES[s] || s; }
function screenSources() {
  var h = screenTitle('sources', isAr()
    ? 'المصدر، ورخصته بالحرف، والمسار الذي سحبنا منه فعلاً، وكل حدّ في البيانات. وكل ما لم نستطع التحقق منه مكتوب هنا.'
    : 'The source, its licence verbatim, the exact path we pulled from, and every limit in the data. Anything we could not verify is written here.');

  h += '<div class="card"><h3>' + (isAr() ? 'المصدر' : 'The source') + '</h3><dl class="kv">' +
    '<dt>' + (isAr() ? 'الجهة' : 'Publisher') + '</dt><dd>' + esc(META.publisher) + '</dd>' +
    '<dt>' + (isAr() ? 'الموقع' : 'Portal') + '</dt><dd><span class="mono">https://dataportal.unescwa.org/Datacatalog</span></dd>' +
    '<dt>' + (isAr() ? 'تاريخ اللقطة' : 'Snapshot date') + '</dt><dd>2026-12-26</dd>' +
    '<dt>' + (isAr() ? 'ما تغطيه' : 'What it covers') + '</dt><dd>' + (isAr()
      ? 'دليل بيانات إقليمي يجمع مجموعات بيانات من وكالات الأمم المتحدة والسلطات الإحصائية الوطنية ومؤسسات أخرى، إضافة إلى 29 مؤشراً رئيسياً للمنطقة العربية محسوباً لـ22 دولة عربية وتجميع إقليمي واحد.'
      : 'A regional data catalogue gathering datasets from UN agencies, national statistical authorities and other institutions, plus 29 Arab-region key indicators covering the 22 Arab States and one regional aggregate.') + '</dd>' +
    '<dt>' + (isAr() ? 'مصر' : 'Egypt') + '</dt><dd>' + (isAr()
      ? 'مصر موجودة في كل مؤشر من المؤشرات الـ28 التي بها بيانات، وفي 115,496 مجموعة بيانات بالدليل.'
      : 'Egypt appears in all 28 indicators that carry data, and in 115,496 catalogued datasets.') + '</dd>' +
    '<dt>' + (isAr() ? 'تركيا وجنوب أفريقيا' : 'Türkiye and South Africa') + '</dt><dd>' + (isAr()
      ? 'غير مغطاتين: البوابة تغطي الدول العربية فقط. لذلك لم نستبدلهما بدولة أخرى صامتة، بل استخدمنا الجيران العرب (السعودية، المغرب، الأردن، الجزائر، تونس) وقلنا ذلك صراحة.'
      : 'Not covered: the portal covers the Arab States only. We did not silently substitute another country; the comparison set is Arab peers (Saudi Arabia, Morocco, Jordan, Algeria, Tunisia) and that is stated here.') + '</dd>' +
    '</dl></div>';

  h += '<div class="card"><h3>' + (isAr() ? 'الترخيص كما تنشره البوابة' : 'Licence as the portal publishes it') + '</h3>' +
    '<p style="max-width:var(--read)">' + esc(isAr() ? META.licence_ar : META.licence_en) + '</p>' +
    '<p class="small mono">' + esc('Classification: Public · License: Research data license · "This dataset is licensed under research data license" (dataset page footer, read 26 Dec 2026)') + '</p>' +
    expBox({
      what: isAr() ? 'نص الترخيص الذي تعلنه البوابة على صفحة كل مجموعة بيانات، ومنع الاستخدام التجاري.' : 'The licence text the portal prints on each dataset page, and the commercial-use restriction.',
      analogy: isAr() ? 'زي لافتة على باب مكتبة: «الكتب للقراءة والبحث» — مش معناها إنك تطبعها وتبيعها.' : 'Like a sign on a library door: "books for reading and research" does not mean you may reprint and sell them.',
      where: isAr() ? 'من تذييل صفحات مجموعات البيانات في الدليل، مقروء في 26 ديسمبر 2026.' : 'From the dataset pages\' footer in the catalogue, read on 26 December 2026.',
      why: isAr() ? 'الاستخدام التجاري أو إعادة النشر يحتاج إذناً من الإسكوا والجهة المنتجة، وهذا مكتوب في التطبيق لا في الهامش.' : 'Commercial use or republication needs permission from ESCWA and the original producer, and that is stated in the app rather than buried.'
    }) + '</div>';

  h += '<div class="card"><h3>' + (isAr() ? 'المسار الذي سحبنا منه فعلاً' : 'The exact path we pulled from') + '</h3><dl class="kv">' +
    '<dt>' + (isAr() ? 'قائمة المؤشرات' : 'Indicator list') + '</dt><dd class="mono">' + esc(META.api_indicators_list) + '</dd>' +
    '<dt>' + (isAr() ? 'بيانات مؤشر' : 'Indicator data') + '</dt><dd class="mono">' + esc(META.api_indicators_data) + '</dd>' +
    '<dt>' + (isAr() ? 'الدليل (بحث وتصنيفات)' : 'Catalogue (search and facets)') + '</dt><dd class="mono">' + esc(META.catalog_endpoint) + '</dd>' +
    '<dt>' + (isAr() ? 'حدّ الطلب' : 'Request limit') + '</dt><dd>' + (isAr() ? 'الواجهة تسمح بـ8 دول كحد أقصى في الطلب الواحد، فسحبنا كل مؤشر على أربع دفعات.' : 'The API allows at most 8 country codes per request, so each indicator was fetched in four batches.') + '</dd>' +
    '<dt>' + (isAr() ? 'ما لم نستخدمه' : 'What we did not use') + '</dt><dd>' + (isAr()
      ? 'لم نستخدم واجهة Mustashar (المساعد الذكي) ولا أي وصف مولَّد بالذكاء الاصطناعي كأنه بيانات. أوصاف مجموعات البيانات في الدليل مولّدة آلياً ومعلَّم عليها في الموقع، ولم نبنِ عليها أي رقم.'
      : 'We did not use the Mustashar assistant or any AI-generated description as data. The catalogue marks its AI-generated dataset descriptions as such on the site, and no figure here rests on them.') + '</dd>' +
    '</dl></div>';

  /* catalog summary */
  var sc = CAT.scopes;
  h += '<div class="card"><h3>' + (isAr() ? 'ما يقوله الدليل عن نفسه (أرقام مقروءة في 26 ديسمبر 2026)' : 'What the catalogue says about itself (figures read on 26 December 2026)') + '</h3>' +
    '<div class="grid g4">' +
    kpiCard(isAr() ? 'إجمالي مجموعات البيانات' : 'Total datasets', inum(sc.all.total, 0), isAr() ? 'عدّاد الدليل' : 'catalogue counter') +
    kpiCard(isAr() ? 'وكالات الأمم المتحدة' : 'UN agencies', inum(sc.un.total, 0), '') +
    kpiCard(isAr() ? 'بيانات وطنية' : 'National data', inum(sc.nat.total, 0), '') +
    kpiCard(isAr() ? 'مؤسسات أخرى' : 'Other institutions', inum(sc.tp.total, 0), '') +
    '</div>' +
    '<div class="note">' + (isAr()
      ? 'المجموعات الثلاث المعروضة تجمع ' + inum(sc.un.total + sc.nat.total + sc.tp.total, 0) + ' مجموعة، وعدّاد الدليل الكلي ' + inum(sc.all.total, 0) + '. الفرق ' + inum(sc.all.total - sc.un.total - sc.nat.total - sc.tp.total, 0) + ' مجموعة تُحسب في الإجمالي ولا تنتمي لأي من المجموعات الثلاث التي تعرضها البوابة، ولا توجد مجموعة رابعة معروضة. نعرض الرقمين كما هما ولا نوزّع الفرق.'
      : 'The three displayed groups hold ' + inum(sc.un.total + sc.nat.total + sc.tp.total, 0) + ' datasets; the catalogue counter says ' + inum(sc.all.total, 0) + '. The difference of ' + inum(sc.all.total - sc.un.total - sc.nat.total - sc.tp.total, 0) + ' datasets is counted in the total but belongs to none of the three groups the portal displays, and no fourth group is offered. We print both numbers and do not split the remainder.') + '</div>' +
    expBox({
      what: isAr() ? 'أعداد مجموعات البيانات كما يعرضها الدليل، مقسّمة على المجموعات الثلاث.' : 'Dataset counts as the catalogue reports them, split by the three groups.',
      analogy: isAr() ? 'زي ما تقول مكتبة «عندنا 390 ألف كتاب» ثم تعرض ثلاثة أرفف مجموعها 311 ألف: الفرق كتب في المخزن مش على الرفوف.' : 'Like a library saying "we hold 390,000 books" and then showing three shelves totalling 311,000: the rest are in storage, not on a shelf.',
      where: isAr() ? 'من واجهة البحث في الدليل، تصنيفات Organizations، في 26 ديسمبر 2026.' : 'From the catalogue search endpoint\'s organisation facets, on 26 December 2026.',
      why: isAr() ? 'لو جمعنا المجموعات الثلاث وقدّمناها كإجمالي، كنا هنخفي 79 ألف مجموعة.' : 'Presenting the three groups as the total would hide 79,000 datasets.'
    }) + '</div>';

  /* indicator table */
  h += '<div class="card"><h3>' + (isAr() ? 'كل مؤشر: وحدته ومصدره وتغطيته' : 'Every indicator: unit, producer, coverage') + '</h3><div class="tblwrap"><table><thead><tr><th>#</th><th>' + t('indicator') + '</th><th>' + t('unit') + '</th><th>' + t('source') + '</th><th class="num">' + (isAr() ? 'دول' : 'Countries') + '</th><th class="num">' + t('first') + '</th><th class="num">' + (isAr() ? 'آخر سنة مقيسة (مصر)' : 'Last measured (Egypt)') + '</th></tr></thead><tbody>';
  D.indicatorOrder.forEach(function (k, i) {
    var sp = spanOf(k, 'EGY');
    h += '<tr><td class="num">' + (i + 1) + '</td><td>' + indTitle(k) + '</td><td class="small">' + esc(keyUnit(k)) + '</td><td class="small">' + esc(IND[k].source) + '</td><td class="num">' + Object.keys(IND[k].countries).length + '</td><td class="num">' + (sp ? sp[0] : '—') + '</td><td class="num">' + (lastMeasured(k, 'EGY') === null ? '—' : lastMeasured(k, 'EGY')) + '</td></tr>';
  });
  D.noData.forEach(function (k) {
    h += '<tr><td class="num">—</td><td>' + indTitle(k) + '</td><td class="small">—</td><td class="small">—</td><td class="num">0</td><td class="num">—</td><td class="num">' + t('nodata') + '</td></tr>';
  });
  h += '</tbody></table></div></div>';

  /* quality register */
  h += '<div class="card"><h3>' + (isAr() ? 'سجل جودة البيانات: كل فحص عملناه وما فعلناه' : 'Data-quality register: every check we ran and what we did') + '</h3>';
  D.quality.forEach(function (q, i) {
    h += '<div style="border-block-end:1px solid var(--line);padding-block:8px"><b>' + (i + 1) + '. ' + esc(q.k === '*' ? (isAr() ? 'كل السلاسل' : 'all series') : indTitle(q.k)) + '</b> <span class="tag">' + esc(q.kind) + '</span><div class="small" style="color:var(--ink-2);margin-block-start:3px">' + esc(isAr() ? q.ar : q.en) + '</div></div>';
  });
  h += '</div>';

  h += '<div class="card"><h3>' + (isAr() ? 'الحدود' : 'Limits') + '</h3><ul style="max-width:var(--read);margin:0;padding-inline-start:20px">' +
    (isAr() ? [
      'كثير من القيم تقديرات نماذج وطنية أو دولية، وليست إحصاءً كاملاً: معدلات البطالة والفقر ووفيات الأطفال أمثلة.',
      'المؤشرات المئوية لا تقول عدد الحالات، بل نسبة.',
      'آخر سنة مختلفة من مؤشر لآخر (2012 لبعض مؤشرات التعليم، 2020 للانبعاثات، 2025 للسكان والتطعيم).',
      'لا تفصيل تحت الوطني في هذه المؤشرات: لا محافظات ولا شرائح ثروة ولا نوع اجتماعي في نفس السلسلة.',
      'مؤشر واحد فقط (المؤشرات المركبة) يعطي درجات 0-100 بدل قيمة فيزيائية، ولا نستخدمه إلا لاتجاه التغير.',
      'الدليل نفسه حيّ: الأعداد تتغير بين قراءتين في نفس اليوم، والفرق موثّق في اللوج.'
    ] : [
      'Many values are national or international model estimates, not complete counts: unemployment, poverty and child mortality are examples.',
      'Percentage indicators say nothing about the number of cases, only the share.',
      'The latest year differs by indicator (2012 for some education series, 2020 for emissions, 2025 for population and vaccination).',
      'There is no sub-national detail in these indicators: no governorates, no wealth quintiles, no sex split inside one series.',
      'One indicator (the composite indices dataset) yields 0-100 scores rather than a physical quantity, and we use it only for direction of change.',
      'The catalogue itself is live: counts move between two reads on the same day, and the differences are logged.'
    ]).map(function (s) { return '<li style="margin:4px 0">' + s + '</li>'; }).join('') + '</ul></div>';

  h += '<div class="card"><h3>' + (isAr() ? 'تنزيل البيانات' : 'Download the data') + '</h3><div class="controls">' +
    '<button class="btn" id="btnCsvAll">' + (isAr() ? 'كل المؤشرات (CSV طويل)' : 'All indicators (long CSV)') + '</button>' +
    '<button class="btn ghost" id="btnCsvCat">' + (isAr() ? 'أعداد الدليل (CSV)' : 'Catalogue counts (CSV)') + '</button></div>' +
    '<p class="small">' + (isAr() ? 'الأرقام كلها بترميز UTF-8 مع BOM لتفتح عربي في Excel.' : 'Files are UTF-8 with a BOM so Arabic opens correctly in Excel.') + '</p></div>';
  return h;
}

/* ============================ SHELL ============================ */
var SCREENS = ['overview', 'series', 'compare', 'simulate', 'scenarios', 'analyses', 'sources'];
function render() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = UI[LANG].dir;
  document.getElementById('brandTitle').textContent = UI[LANG].brand;
  document.getElementById('brandSub').textContent = UI[LANG].sub;
  document.getElementById('deflangLabel').textContent = UI[LANG].deflang;
  document.getElementById('deflang').value = DEFLANG;
  document.getElementById('btnAr').setAttribute('aria-pressed', LANG === 'ar');
  document.getElementById('btnEn').setAttribute('aria-pressed', LANG === 'en');
  var tabs = document.getElementById('tabs');
  tabs.innerHTML = SCREENS.map(function (s) {
    return '<button type="button" data-screen="' + s + '" aria-current="' + (s === SCREEN) + '">' + t('nav')[s] + '</button>';
  }).join('');
  var main = document.getElementById('main');
  var html = '';
  if (SCREEN === 'overview') html = screenOverview();
  else if (SCREEN === 'series') html = screenSeries();
  else if (SCREEN === 'compare') html = screenCompare();
  else if (SCREEN === 'simulate') html = screenSimulate();
  else if (SCREEN === 'scenarios') html = screenScenarios();
  else if (SCREEN === 'analyses') html = screenAnalyses();
  else html = screenSources();
  main.innerHTML = html;
  document.getElementById('foot').innerHTML = '<p>' + (isAr()
    ? 'لقطة بيانات مجمّدة من بوابة التنمية العربية (الإسكوا / الصندوق العربي للإنماء الاقتصادي والاجتماعي) بتاريخ 26 ديسمبر 2026. الملف يعمل بدون إنترنت ولا يطلب أي اتصال.'
    : 'A frozen snapshot of the Arab Development Portal (ESCWA / Arab Fund for Economic and Social Development) taken on 26 December 2026. The file runs offline and makes no network request.') + '</p>';
  bindScreen();
}

function on(id, ev, fn) { var n = document.getElementById(id); if (n) n[ev] = fn; }
function bindScreen() {
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'), function (b) {
    b.onclick = function () { SCREEN = b.getAttribute('data-screen'); render(); window.scrollTo(0, 0); };
  });
  on('selInd', 'onchange', function () { S.ind = this.value; render(); });
  on('selInd2', 'onchange', function () { S.ind = this.value; render(); });
  on('btnAllC', 'onclick', function () { S.countries = D.countryOrder.slice(); render(); });
  on('btnEgOnly', 'onclick', function () { S.countries = ['EGY']; render(); });
  Array.prototype.forEach.call(document.querySelectorAll('#chipsSeries .chip'), function (c) {
    c.onclick = function () {
      var iso = c.getAttribute('data-iso'), i = S.countries.indexOf(iso);
      if (i >= 0) S.countries.splice(i, 1); else S.countries.push(iso);
      if (!S.countries.length) S.countries = ['EGY'];
      render();
    };
  });
  on('btnCsvSeries', 'onclick', function () {
    var rows = [['indicator', 'country', 'year', 'value', 'status']];
    S.countries.forEach(function (iso) {
      yearsOf(S.ind, iso).forEach(function (y) {
        rows.push([IND[S.ind].title_en, iso, y, valAt(S.ind, iso, y), isProjected(S.ind, iso, y) ? 'projection' : 'measured']);
      });
    });
    csvDownload('ADP-series-' + S.ind + '.csv', rows);
  });
  on('btnCsvCmp', 'onclick', function () {
    var rows = [['indicator', 'country', 'year', 'value']];
    D.countryOrder.forEach(function (iso) { var y = lastMeasured(S.ind, iso); if (y) rows.push([IND[S.ind].title_en, iso, y, valAt(S.ind, iso, y)]); });
    csvDownload('ADP-compare-' + S.ind + '.csv', rows);
  });
  on('btnCsvAll', 'onclick', function () {
    var rows = [['indicator_key', 'indicator', 'unit', 'source', 'country', 'year', 'value', 'status']];
    D.indicatorOrder.forEach(function (k) {
      Object.keys(IND[k].countries).forEach(function (iso) {
        yearsOf(k, iso).forEach(function (y) {
          rows.push([k, IND[k].title_en, IND[k].unit_en, IND[k].source, iso, y, valAt(k, iso, y), isProjected(k, iso, y) ? 'projection' : 'measured']);
        });
      });
    });
    csvDownload('ADP-all-indicators.csv', rows);
  });
  on('btnCsvCat', 'onclick', function () {
    var rows = [['scope', 'theme', 'datasets']];
    Object.keys(CAT.scopes).forEach(function (sc) {
      Object.keys(CAT.scopes[sc].themes).forEach(function (th) { rows.push([sc, th, CAT.scopes[sc].themes[th]]); });
    });
    csvDownload('ADP-catalog-counts.csv', rows);
  });
  on('selSimInd', 'onchange', function () { S.sim.ind = this.value; S.sim.rate = null; S.sim.target = null; render(); });
  on('selSimC', 'onchange', function () { S.sim.iso = this.value; S.sim.rate = null; S.sim.target = null; render(); });
  on('inpRate', 'onchange', function () { S.sim.rate = parseFloat(this.value); render(); });
  on('inpYears', 'onchange', function () { S.sim.years = parseInt(this.value, 10) || 10; render(); });
  on('btnSimGo', 'onclick', function () { render(); });
  on('inpTarget', 'onchange', function () { S.sim.target = parseFloat(this.value); render(); });
  on('btnTargetGo', 'onclick', function () { render(); });
  if (typeof bindScenarios === 'function') bindScenarios();
}

document.getElementById('btnAr').onclick = function () { LANG = 'ar'; store(LS_LANG, LANG); render(); };
document.getElementById('btnEn').onclick = function () { LANG = 'en'; store(LS_LANG, LANG); render(); };
document.getElementById('deflang').onchange = function () {
  DEFLANG = this.value; store(LS_DEF, DEFLANG);
  LANG = DEFLANG; store(LS_LANG, LANG); render();
};

/* ============================================================
   VERIFY MODE — indicator values, catalogue counts, and derived figures
   Each row is printed here and recomputed independently by verify.py
   from the untouched raw responses in data/raw and data/cat_*.json.
   ============================================================ */
var VERIFY_ROWS = [
  ['Population', 'EGY', 2025], ['Population', 'SAU', 2025], ['Population', 'ARAB', 2025],
  ['TotalGDP', 'EGY', 2023], ['TotalGDP', 'SAU', 2024], ['GDP_per_capita', 'EGY', 2023],
  ['UnemploymentRate', 'EGY', 2025], ['UnemploymentRate', 'MAR', 2025], ['PovertyRate', 'EGY', 2022],
  ['InternetUsers', 'EGY', 2024], ['InternetUsers', 'SAU', 2024], ['WomenInParliament', 'EGY', 2025],
  ['FemaleLaborForceParticipation', 'EGY', 2025], ['Under_5_MortalityRate', 'EGY', 2024],
  ['Under_5_MortalityRate', 'ARAB', 2024], ['MortalityRateAttributedToHouseholdAndAmbientAirPollution', 'EGY', 2023],
  ['MortalityRateAttributedToHouseholdAndAmbientAirPollution', 'SOM', 2023],
  ['DTP_Vaccine', 'EGY', 2025], ['CoverageOfEssentialHealthServices', 'EGY', 2023],
  ['AdolescentBirthRate', 'EGY', 2022], ['PrevalenceOfOverweightAmongAdults_BMIOverEqual_25', 'EGY', 2024],
  ['ProportionOfChildrenWhoAreStunted', 'EGY', 2021], ['SafeSanitation', 'EGY', 2024],
  ['CarbonEmissions', 'EGY', 2020], ['CarbonEmissions', 'ARAB', 2020],
  ['Exports', 'EGY', 2024], ['Imports', 'EGY', 2024], ['FDI', 'EGY', 2024],
  ['PercentageGdpRemittances', 'EGY', 2025], ['CPI', 'EGY', 2025], ['TotalDebt', 'EGY', 2023],
  ['FinancialInclusion', 'EGY', 2025], ['PopulationCoveredByAtLeastOneBenefit', 'EGY', 2020],
  /* values used by the newer analyses */
  ['TotalGDP', 'EGY', 2025], ['TotalGDP', 'EGY', 2024], ['GDP_per_capita', 'SAU', 2025],
  ['GDP_per_capita', 'EGY', 1980], ['FDI', 'EGY', 2023], ['FDI', 'EGY', 2011],
  ['WomenInParliament', 'EGY', 2021], ['WomenInParliament', 'EGY', 2022],
  ['CarbonEmissions', 'SAU', 2020], ['CarbonEmissions', 'EGY', 1990],
  ['InternetUsers', 'EGY', 2023], ['PovertyRate', 'MAR', 2022], ['SafeSanitation', 'MAR', 2024],
  ['Under_5_MortalityRate', 'YEM', 2024], ['Under_5_MortalityRate', 'EGY', 1990],
  ['Under_5_MortalityRate', 'EGY', 2000], ['Under_5_MortalityRate', 'EGY', 2010],
  ['AdolescentBirthRate', 'EGY', 2020], ['FemaleLaborForceParticipation', 'EGY', 2025],
  ['CPI', 'EGY', 2011], ['Exports', 'EGY', 2012], ['Imports', 'EGY', 2012],
  ['TotalDebt', 'EGY', 2025], ['Population', 'EGY', 2024], ['Population', 'EGY', 2000]
];

function vCorr(a, b, logs) {
  var pts = bothN(a, b), xs = [], ys = [];
  pts.forEach(function (p) {
    xs.push(logs ? Math.log(p.x) : p.x);
    ys.push(logs ? Math.log(p.y) : p.y);
  });
  return pearson(xs, ys);
}
function vMedLatest(k) {
  return med(latestList(k).map(function (o) { return o.v; }));
}
function vHhiYear(k, y) {
  var s = sharesAt(k, y), h = 0;
  s.list.forEach(function (o) { h += o.s * o.s; });
  return h;
}
function vTop3Year(k, y) {
  var s = sharesAt(k, y);
  return s.list.slice(0, 3).reduce(function (a, o) { return a + o.s; }, 0);
}
var DERIVED = [
  ['d.pop-cagr-egy', 'Population EGY CAGR 2000-2025 (%)', function () { return (Math.pow(valAt('Population', 'EGY', 2025) / valAt('Population', 'EGY', 2000), 1 / 25) - 1) * 100; }],
  ['d.pop-share-egy-2025', 'Population EGY / ARAB 2025 (%)', function () { return valAt('Population', 'EGY', 2025) / valAt('Population', 'ARAB', 2025) * 100; }],
  ['d.pop-hhi-2025', 'HHI of Population 2025', function () { return vHhiYear('Population', 2025); }],
  ['d.pop-top3-2025', 'Top-3 share of Population 2025 (%)', function () { return vTop3Year('Population', 2025); }],
  ['d.gdp-share-egy-2024', 'TotalGDP EGY / ARAB 2024 (%)', function () { return valAt('TotalGDP', 'EGY', 2024) / valAt('TotalGDP', 'ARAB', 2024) * 100; }],
  ['d.gdp-top3-2024', 'Top-3 share of TotalGDP 2024 (%)', function () { return vTop3Year('TotalGDP', 2024); }],
  ['d.gdp-hhi-2024', 'HHI of TotalGDP 2024', function () { return vHhiYear('TotalGDP', 2024); }],
  ['d.gdp-eff-2024', 'Effective number of economies, GDP 2024', function () { return 10000 / vHhiYear('TotalGDP', 2024); }],
  ['d.fdi-egy-2024', 'FDI EGY 2024 (mn USD)', function () { return valAt('FDI', 'EGY', 2024); }],
  ['d.fdi-share-2024', 'FDI EGY / sum of countries 2024 (%)', function () { var s = regionSum('FDI', 2024); return valAt('FDI', 'EGY', 2024) / s.sum * 100; }],
  ['d.fdi-jump', 'FDI EGY 2024 / 2023 (multiple)', function () { return valAt('FDI', 'EGY', 2024) / valAt('FDI', 'EGY', 2023); }],
  ['d.u5-half-1', 'Years to halve U5 mortality, 1990-2000', function () { return Math.log(0.5) / Math.log(valAt('Under_5_MortalityRate', 'EGY', 2000) / valAt('Under_5_MortalityRate', 'EGY', 1990)) * 10; }],
  ['d.u5-half-2', 'Years to halve U5 mortality at 2010-2024 pace', function () { var r = Math.log(valAt('Under_5_MortalityRate', 'EGY', 2024) / valAt('Under_5_MortalityRate', 'EGY', 2010)) / 14; return Math.log(0.5) / r; }],
  ['d.cpi-mult', 'CPI EGY 2025 / 2011 (multiple)', function () { return valAt('CPI', 'EGY', 2025) / valAt('CPI', 'EGY', 2011); }],
  ['d.gdppc-ratio-sau-egy', 'GDP per capita SAU 2025 / EGY 2023', function () { return valAt('GDP_per_capita', 'SAU', 2025) / valAt('GDP_per_capita', 'EGY', 2023); }],
  ['d.gdppc-cagr-egy', 'GDP per capita EGY CAGR 1980-2023 (%)', function () { return (Math.pow(valAt('GDP_per_capita', 'EGY', 2023) / valAt('GDP_per_capita', 'EGY', 1980), 1 / 43) - 1) * 100; }],
  ['d.pop-growth-2025', 'Population EGY growth 2024-2025 (%)', function () { return (valAt('Population', 'EGY', 2025) / valAt('Population', 'EGY', 2024) - 1) * 100; }],
  ['d.trade-cov-2024', 'Exports / Imports EGY 2024', function () { return valAt('Exports', 'EGY', 2024) / valAt('Imports', 'EGY', 2024); }],
  ['d.parl-egy-2021', 'Women in parliament EGY 2021 (%)', function () { return valAt('WomenInParliament', 'EGY', 2021); }],
  ['d.corr-income-u5', 'r: ln GDP pc vs ln U5 mortality', function () { return vCorr('GDP_per_capita', 'Under_5_MortalityRate', true); }],
  ['d.corr-income-poverty', 'r: ln GDP pc vs ln poverty', function () { return vCorr('GDP_per_capita', 'PovertyRate', true); }],
  ['d.corr-sanitation-u5', 'r: sanitation vs U5 mortality', function () { return vCorr('SafeSanitation', 'Under_5_MortalityRate', false); }],
  ['d.corr-income-internet', 'r: ln GDP pc vs ln internet users', function () { return vCorr('GDP_per_capita', 'InternetUsers', true); }],
  ['d.med-gdppc', 'Median latest GDP per capita (USD)', function () { return vMedLatest('GDP_per_capita'); }],
  ['d.eff-fdi-2024', 'Effective number of recipients, FDI 2024', function () { return 10000 / vHhiYear('FDI', 2024); }],
  ['d.top3-emissions-2020', 'Top-3 share of emissions 2020 (%)', function () { return vTop3Year('CarbonEmissions', 2020); }],
  ['d.fill-rate', 'Published cells / cells the spans allow (%)', function () {
    var cells = 0, possible = 0;
    D.indicatorOrder.forEach(function (k) {
      D.countryOrder.forEach(function (iso) {
        var ys = yearsOf(k, iso);
        if (!ys.length) return;
        possible += ys[ys.length - 1] - ys[0] + 1;
        cells += ys.length;
      });
    });
    return cells / possible * 100;
  }],
  ['d.gaps-egy', 'Missing years inside Egypt series (count)', function () {
    var t = 0;
    D.indicatorOrder.forEach(function (k) { t += missingYears(k, 'EGY').length; });
    return t;
  }],
  ['d.est-share', 'Values flagged as estimates (%)', function () {
    var all = 0, est = 0;
    D.indicatorOrder.forEach(function (k) {
      D.countryOrder.forEach(function (iso) {
        var d = raw(k, iso);
        if (!d) return;
        Object.keys(d).forEach(function (y) { all++; if (d[y][1]) est++; });
      });
    });
    return est / all * 100;
  }],
  ['d.egy-top5', 'Indicators where Egypt ranks in the top five (count)', function () {
    var n = 0;
    D.indicatorOrder.forEach(function (k) {
      if (k === 'CPI') return;
      var q = rankInfo(k, 'EGY');
      if (q && q.r <= 5) n++;
    });
    return n;
  }],
  ['d.cat-percap-egy', 'Catalogue datasets per million people, Egypt', function () { return CAT.countries.EGY.count / (valAt('Population', 'EGY', 2025) / 1e6); }],
  ['d.cat-percap-median', 'Median datasets per million, 22 Arab states', function () {
    var rows = [];
    D.countryOrder.forEach(function (iso) {
      if (iso === 'ARAB') return;
      var c = CAT.countries[iso], y = lastMeasured('Population', iso);
      if (!c || y === null) return;
      var p = valAt('Population', iso, y);
      if (p) rows.push(c.count / p * 1e6);
    });
    return med(rows);
  }],
  ['d.cat-arab-share', 'Arab states share of catalogue country counts (%)', function () {
    var arab = {}, tot = 0, ar = 0;
    D.countryOrder.forEach(function (iso) { if (iso !== 'ARAB') arab[iso] = 1; });
    Object.keys(CAT.countries).forEach(function (iso) {
      tot += CAT.countries[iso].count;
      if (arab[iso]) ar += CAT.countries[iso].count;
    });
    return ar / tot * 100;
  }],
  ['d.cat-facet-ratio', 'Largest theme facet inflation (x theme total)', function () {
    var best = 0;
    Object.keys(CAT.themeDetail).forEach(function (t) {
      var sum = 0;
      Object.keys(CAT.themeDetail[t].countries).forEach(function (iso) { sum += CAT.themeDetail[t].countries[iso]; });
      best = Math.max(best, sum / CAT.themeDetail[t].total);
    });
    return best;
  }],
  ['d.cat-src-hhi', 'HHI of catalogue sources', function () {
    var tot = 0, h = 0;
    CAT.sources.forEach(function (x) { tot += x[1]; });
    CAT.sources.forEach(function (x) { var s = x[1] / tot * 100; h += s * s; });
    return h;
  }],
  ['d.cat-sdg8-share', 'SDG 8 share of SDG tags (%)', function () {
    var tot = 0, eight = 0;
    CAT.sdgs.forEach(function (x) { tot += x[1]; if (String(x[0]) === '8') eight = x[1]; });
    return eight / tot * 100;
  }]
];

function renderVerify() {
  var rows = VERIFY_ROWS.map(function (r) {
    var v = valAt(r[0], r[1], r[2]);
    return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td class="num">' +
      (v === null ? 'NULL' : v) + '</td><td class="num">' + fmtK(r[0], v) + '</td></tr>';
  }).join('');
  var catRows = [
    ['total', CAT.scopes.all.total], ['un', CAT.scopes.un.total], ['nat', CAT.scopes.nat.total], ['tp', CAT.scopes.tp.total],
    ['themes', Object.keys(CAT.themes).length], ['countries', Object.keys(CAT.countries).length],
    ['sources', CAT.sources.length], ['egypt_datasets', CAT.countries.EGY.count]
  ].map(function (r) { return '<tr><td>catalog.' + r[0] + '</td><td></td><td></td><td class="num">' + r[1] + '</td><td class="num">' + r[1] + '</td></tr>'; }).join('');
  var derRows = DERIVED.map(function (d) {
    var v;
    try { v = d[2](); } catch (e) { v = 'ERR'; }
    return '<tr><td>' + d[0] + '</td><td>' + d[1] + '</td><td></td><td class="num">' + v + '</td><td class="num">' + v + '</td></tr>';
  }).join('');
  document.getElementById('main').innerHTML = '<h2 class="screen">VERIFY</h2>' +
    '<table id="verify-table"><thead><tr><th>key</th><th>iso</th><th>year</th><th>raw</th><th>formatted</th></tr></thead><tbody>' +
    rows + catRows + derRows + '</tbody></table>';
}

/* ============================ SELF-TEST ============================ */
function selfTest() {
  var errs = [], counts = { screens: 0, analyses: 0, details: 0, tables: 0, charts: 0, controls: 0, langs: 0, perScreen: {} };
  var oldErr = window.onerror;
  window.onerror = function (m) { errs.push(String(m)); return false; };
  function step(tag, fn) { try { fn(); } catch (e) { errs.push(tag + ': ' + (e && e.message ? e.message : String(e))); } }
  var langs = ['ar', 'en'];
  try {
    langs.forEach(function (lg) {
      counts.langs++;
      LANG = lg; store(LS_LANG, lg);
      SCREENS.forEach(function (s) {
        SCREEN = s;
        step(s + '/' + lg + ' render', function () { render(); });
        counts.screens++;
        counts.perScreen[s + '/' + lg] = document.querySelectorAll('#main .card').length;
        counts.tables += document.querySelectorAll('#main table').length;
        counts.charts += document.querySelectorAll('#main svg').length;
        step(s + '/' + lg + ' details', function () {
          Array.prototype.forEach.call(document.querySelectorAll('details'), function (d) { d.open = true; counts.details++; });
        });
        step(s + '/' + lg + ' selects', function () {
          Array.prototype.forEach.call(document.querySelectorAll('select'), function (sel) {
            if (sel.id === 'deflang') return;
            if (sel.options.length > 1) { sel.selectedIndex = 1; if (sel.onchange) sel.onchange(); counts.controls++; }
          });
        });
        step(s + '/' + lg + ' numbers', function () {
          Array.prototype.forEach.call(document.querySelectorAll('input[type=number]'), function (inp) {
            inp.value = String(parseFloat(inp.value || '0') * 1.1 + 1); if (inp.onchange) inp.onchange(); counts.controls++;
          });
        });
        step(s + '/' + lg + ' chips', function () {
          Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (c) { if (c.onclick) c.onclick(); counts.controls++; });
        });
        if (s === 'analyses') counts.analyses = document.querySelectorAll('.ana').length;
      });
    });
  } catch (e) { errs.push('loop: ' + e.message); }
  window.onerror = oldErr;
  var rep = { langs: counts.langs, screens: counts.screens, analyses: counts.analyses, details: counts.details, tables: counts.tables, charts: counts.charts, controls: counts.controls, errors: errs.length, errorList: errs.slice(0, 12), perScreen: counts.perScreen };
  var pre = document.createElement('pre');
  pre.id = 'selftest-out';
  pre.textContent = JSON.stringify(rep);
  document.body.appendChild(pre);
  window.__SELFTEST__ = rep;
  return rep;
}

/* ============================ BOOT ============================ */
var qs = new URLSearchParams(location.search);
if (qs.get('verify') === '1') {
  renderVerify();
} else if (qs.get('screen') && SCREENS.indexOf(qs.get('screen')) >= 0) {
  SCREEN = qs.get('screen');
  if (qs.get('lang') === 'ar' || qs.get('lang') === 'en') { LANG = qs.get('lang'); }
  render();
} else {
  render();
}
if (qs.get('selftest') === '1') { setTimeout(function () { selfTest(); }, 50); }
