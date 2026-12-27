/* ============================================================
   ADP app — screen: scenarios (simulation lab)
   Each scenario prints its formula, keeps measured and projected
   apart, and offers a reverse calculation where a target makes sense.
   ============================================================ */
var ADDITIVE = { Population: 1, TotalGDP: 1, CarbonEmissions: 1, FDI: 1, Imports: 1, Exports: 1 };

function scnRate(k, iso) {
  var r = defaultRate(k, iso);
  return (r === null || isNaN(r)) ? 0 : r;
}
function pathFrom(k, rate, years, baseY, baseV) {
  return projectSeries(k, 'EGY', rate, years, baseY, baseV);
}
function yearsToReach(base, target, rate, mode) {
  if (mode === 'compound') {
    if (base <= 0 || target <= 0) return null;
    if (rate <= 0) return target > base ? null : 0;
    return Math.log(target / base) / Math.log(1 + rate / 100);
  }
  if (!rate) return null;
  var t = (target - base) / rate;
  return t < 0 ? 0 : t;
}
function rateToReach(base, target, years, mode) {
  if (mode === 'compound') {
    if (base <= 0 || target <= 0) return null;
    return (Math.pow(target / base, 1 / years) - 1) * 100;
  }
  return (target - base) / years;
}
function fmtRate(k, r) {
  return inum(r, 2) + (simMode(k) === 'compound' ? '%' : (isAr() ? ' نقطة' : ' pp'));
}

function screenScenarios() {
  var sc = S.scn;
  if (!IND[sc.ind] || !IND[sc.ind].countries[sc.iso]) { sc.ind = 'GDP_per_capita'; sc.iso = 'EGY'; }
  if (!IND[sc.ind] || !IND[sc.ind].countries[sc.peer]) sc.peer = 'SAU';
  var k = sc.ind, iso = sc.iso, peer = sc.peer, N = Math.max(1, Math.min(40, parseInt(sc.years, 10) || 10));
  var mode = simMode(k);
  var baseY = lastMeasured(k, iso), baseV = baseY === null ? null : valAt(k, iso, baseY);
  var peerY = lastMeasured(k, peer), peerV = peerY === null ? null : valAt(k, peer, peerY);
  var rEg = sc.rate === null || isNaN(sc.rate) ? scnRate(k, iso) : Number(sc.rate);
  var rPeer = scnRate(k, peer);
  var h = screenTitle('scenarios', isAr()
    ? 'خمسة سيناريوهات حسابية على نفس اللقطة: كل واحد بيطبع معادلته بأرقامه، بيفصل المقيس عن المتوقع، وفيه حساب عكسي حيث الهدف له معنى. مفيش رقم هنا منسوب للبوابة.'
    : 'Five arithmetic scenarios on the same snapshot: each prints its formula with real numbers, keeps measured apart from projected, and carries a reverse calculation where a target makes sense. No number here is attributed to the portal.');

  if (baseV === null || peerV === null) {
    return h + '<div class="card"><p>' + (isAr() ? 'لا توجد قيمة مقيسة لهذا المؤشر في إحدى الدولتين.' : 'No measured value for this indicator in one of the two countries.') + '</p></div>';
  }

  /* controls */
  h += '<div class="card"><div class="controls">' +
    '<label class="ctl">' + t('indicator') + '<select id="selScnInd">' + indKeys().map(function (kk) { return '<option value="' + kk + '"' + (kk === k ? ' selected' : '') + '>' + indTitle(kk) + '</option>'; }).join('') + '</select></label>' +
    '<label class="ctl">' + (isAr() ? 'الدولة' : 'Country') + '<select id="selScnC">' + D.countryOrder.map(function (c) { return '<option value="' + c + '"' + (c === iso ? ' selected' : '') + '>' + shortC(c) + '</option>'; }).join('') + '</select></label>' +
    '<label class="ctl">' + (isAr() ? 'دولة المقارنة' : 'Comparison country') + '<select id="selScnPeer">' + D.countryOrder.map(function (c) { return '<option value="' + c + '"' + (c === peer ? ' selected' : '') + '>' + shortC(c) + '</option>'; }).join('') + '</select></label>' +
    '<label class="ctl">' + (isAr() ? 'معدل الدولة السنوي' : 'Country rate') + '<input type="number" id="inpScnRate" step="0.1" value="' + (rEg === null ? '' : Number(rEg).toFixed(2)) + '"></label>' +
    '<label class="ctl">' + (isAr() ? 'عدد السنوات' : 'Years ahead') + '<input type="number" id="inpScnYears" step="1" min="1" max="40" value="' + N + '"></label>' +
    '</div>' +
    '<div class="note info">' + (isAr()
      ? 'الأساس مقيس من اللقطة، والباقي حساب. القاعدة: ' + (mode === 'compound' ? 'نمو مركّب.' : 'إضافة نقاط مئوية ثابتة كل سنة.')
      : 'The base is measured in the snapshot; everything after it is arithmetic. Rule: ' + (mode === 'compound' ? 'compound growth.' : 'a fixed number of percentage points a year.')) + '</div></div>';

  var endY = baseY + N;

  /* ---------- S1: catch-up with the peer ---------- */
  var t1 = yearsToReach(baseV, peerV, rEg, mode);
  var needRate = rateToReach(baseV, peerV, N, mode);
  var proj1 = pathFrom(k, rEg, N, baseY, baseV);
  h += '<div class="card"><h3>' + (isAr() ? '1) لحاق بدولة: إمتى نوصل لمستوى ' + shortC(peer) + ' الحالي؟' : '1) Catch-up: when would we reach ' + shortC(peer) + '\'s current level?') + '</h3>' +
    '<div class="grid g4">' +
    kpiCard((isAr() ? 'مقيس ' + shortC(iso) + ' ' : 'Measured ' + shortC(iso) + ' ') + baseY, fmtK(k, baseV), t('measured')) +
    kpiCard((isAr() ? 'مقيس ' + shortC(peer) + ' ' : 'Measured ' + shortC(peer) + ' ') + peerY, fmtK(k, peerV), t('measured')) +
    kpiCard(isAr() ? 'المعدل المستخدم' : 'Rate used', fmtRate(k, rEg), isAr() ? 'سنوياً' : 'per year') +
    kpiCard(isAr() ? 'سنوات اللحاق' : 'Years to catch up', t1 === null ? (isAr() ? 'لا يحدث' : 'never at this rate') : inum(t1, 1), isAr() ? 'بنفس المعدل' : 'at this rate') +
    '</div>' +
    '<p class="mono" style="font-size:var(--t-2)">' + esc(mode === 'compound'
      ? 't = ln(' + inum(peerV, 2) + ' / ' + inum(baseV, 2) + ') / ln(1 + ' + inum(rEg / 100, 5) + ') = ' + (t1 === null ? '—' : inum(t1, 1)) + ' ' + (isAr() ? 'سنة' : 'years')
      : 't = (' + inum(peerV, 2) + ' − ' + inum(baseV, 2) + ') / ' + inum(rEg, 2) + ' = ' + (t1 === null ? '—' : inum(t1, 1)) + ' ' + (isAr() ? 'سنة' : 'years')) + '</p>' +
    '<p class="small">' + (isAr()
      ? 'الحساب العكسي: للوصول لمستوى ' + shortC(peer) + ' خلال ' + N + ' سنة يحتاج معدل <b>' + (needRate === null ? '—' : fmtRate(k, needRate)) + '</b> سنوياً، مقابل ' + fmtRate(k, rEg) + ' الآن.'
      : 'Reverse: to reach ' + shortC(peer) + '\'s level within ' + N + ' years the rate must be <b>' + (needRate === null ? '—' : fmtRate(k, needRate)) + '</b> a year, against ' + fmtRate(k, rEg) + ' now.') + '</p>' +
    '<p class="mono" style="font-size:var(--t-2)">' + esc(mode === 'compound'
      ? 'r = (' + inum(peerV, 2) + ' / ' + inum(baseV, 2) + ')^(1/' + N + ') − 1 = ' + (needRate === null ? '—' : inum(needRate / 100, 5))
      : 'r = (' + inum(peerV, 2) + ' − ' + inum(baseV, 2) + ') / ' + N + ' = ' + (needRate === null ? '—' : inum(needRate, 2))) + '</p>' +
    expBox({
      what: isAr() ? 'مسار حسابي للدولة حتى تصل لمستوى دولة المقارنة اليوم.' : 'An arithmetic path for the country until it reaches the comparison country\'s level today.',
      analogy: isAr() ? 'زي ما تحسب إمتى هتوصل لمحطة سبقتك لو مشيت بنفس سرعتك.' : 'Like working out when you reach a station ahead of you at your current speed.',
      where: isAr() ? 'الأساسان من اللقطة؛ الباقي حساب داخل الملف.' : 'Both bases come from the snapshot; the rest is arithmetic in this file.',
      why: isAr() ? 'بيحوّل فجوة إلى مدة زمنية، وده اللي بيتناقش عليه فعلاً.' : 'It turns a gap into a duration, which is what decisions are argued in.'
    }) + '</div>';

  /* ---------- S2: two paths ---------- */
  var r2 = sc.rate2 === null || isNaN(sc.rate2) ? rEg * 1.5 : Number(sc.rate2);
  var projA = pathFrom(k, rEg, N, baseY, baseV), projB = pathFrom(k, r2, N, baseY, baseV);
  var endA = projA[projA.length - 1][1], endB = projB[projB.length - 1][1];
  h += '<div class="card"><h3>' + (isAr() ? '2) مساران: نفس الأساس بمعدلين' : '2) Two paths from one base') + '</h3>' +
    '<div class="controls"><label class="ctl">' + (isAr() ? 'المعدل الثاني' : 'Second rate') + '<input type="number" id="inpScnRate2" step="0.1" value="' + Number(r2).toFixed(2) + '"></label></div>' +
    '<div class="grid g4">' +
    kpiCard((isAr() ? 'الأساس ' : 'Base ') + baseY, fmtK(k, baseV), t('measured')) +
    kpiCard((isAr() ? 'المسار الأول ' : 'Path one ') + endY, fmtK(k, endA), fmtRate(k, rEg) + (isAr() ? ' سنوياً' : ' a year')) +
    kpiCard((isAr() ? 'المسار الثاني ' : 'Path two ') + endY, fmtK(k, endB), fmtRate(k, r2) + (isAr() ? ' سنوياً' : ' a year')) +
    kpiCard(isAr() ? 'الفرق بين المسارين' : 'Difference', fmtK(k, Math.abs(endB - endA)), t('projected')) +
    '</div>' +
    '<figure>' + lineChart({ series: [
      { label: (isAr() ? 'مقيس' : 'measured'), color: '#0d6b62', pts: yearsOf(k, iso).filter(function (y) { return !isProjected(k, iso, y); }).map(function (y) { return [y, valAt(k, iso, y), false]; }) },
      { label: fmtRate(k, rEg), color: '#a9551a', pts: [[baseY, baseV, false]].concat(projA.map(function (p) { return [p[0], p[1], true]; })) },
      { label: fmtRate(k, r2), color: '#1f4e79', pts: [[baseY, baseV, false]].concat(projB.map(function (p) { return [p[0], p[1], true]; })) }
    ], unit: keyUnit(k), aria: 'two paths' }) + '</figure>' +
    '<div class="legend"><span><i style="background:#0d6b62"></i>' + t('measured') + '</span><span><i style="background:#a9551a"></i>' + fmtRate(k, rEg) + '</span><span><i style="background:#1f4e79"></i>' + fmtRate(k, r2) + '</span></div>' +
    '<p class="mono" style="font-size:var(--t-2)">' + esc('V(' + endY + ') = ' + inum(baseV, 2) + ' × (1 ' + (r2 >= 0 ? '+' : '−') + ' ' + inum(Math.abs(r2) / 100, 4) + ')^' + N + ' = ' + inum(endB, 2)) + '</p>' +
    expBox({
      what: isAr() ? 'مساران من نفس القيمة المقيسة، بمعدلين مختلفين، للفرق بينهما بعد N سنة.' : 'Two paths from the same measured value at two rates, and the difference after N years.',
      analogy: isAr() ? 'زي حسابين توفير بنفس الإيداع وفايدتين مختلفتين.' : 'Like two savings accounts with the same deposit and different interest rates.',
      where: isAr() ? 'الأساس مقيس من اللقطة، والمعدلان اختيار.' : 'The base is measured; both rates are a choice.',
      why: isAr() ? 'الفرق بين معدلين صغيرين بيكبر بمرور الوقت، وده اللي بيتنسى.' : 'A small difference between rates compounds, which is what gets forgotten.'
    }) + '</div>';

  /* ---------- S3: holding a share of the region ---------- */
  var additive = !!ADDITIVE[k];
  var shareK = additive ? k : 'TotalGDP';
  var regY = lastMeasured(shareK, 'ARAB'), regV = regY === null ? null : valAt(shareK, 'ARAB', regY);
  var baseShareV = additive ? baseV : (lastMeasured(shareK, iso) === null ? null : valAt(shareK, iso, lastMeasured(shareK, iso)));
  var baseShareY = additive ? baseY : lastMeasured(shareK, iso);
  var rReg = regY === null ? 0 : scnRate(shareK, 'ARAB');
  var shareNow = (regV && baseShareV ? baseShareV / regV * 100 : null);
  var egEnd = additive ? projA[projA.length - 1][1] : baseShareV * Math.pow(1 + rEg / 100, N);
  var regEnd = regV === null ? null : (simMode(shareK) === 'compound' ? regV * Math.pow(1 + rReg / 100, N) : Math.min(100, regV + rReg * N));
  var shareEnd = (regEnd ? egEnd / regEnd * 100 : null);
  h += '<div class="card"><h3>' + (isAr() ? '3) الحفاظ على الحصة: هل الحصة بتكبر ولا بتصغر؟' : '3) Holding a share: is the share growing or shrinking?') + '</h3>';
  if (regV === null) {
    h += '<p>' + (isAr() ? 'لا يوجد تجميع للمنطقة لهذا المؤشر، فالحصة بلا معنى هنا.' : 'The region has no aggregate for this indicator, so a share has no meaning here.') + '</p>';
  } else {
    if (!additive) {
      h += '<p class="small">' + (isAr() ? 'هذا المؤشر ليس مجموعاً يمكن تقسيمه (نسبة أو للفرد)، فالحصة تحت محسوبة من الناتج المحلي الإجمالي بدلاً منه.' : 'This indicator is not an additive total (it is a rate or a per-person value), so the share below is computed from GDP instead.') + '</p>';
    }
    h += '<div class="grid g4">' +
      kpiCard((isAr() ? 'الحصة الآن ' : 'Share now ') + baseShareY, shareNow === null ? '—' : pct(shareNow, 1), fmtK(shareK, baseShareV) + ' / ' + fmtK(shareK, regV)) +
      kpiCard((isAr() ? 'الحصة في ' : 'Share in ') + endY, shareEnd === null ? '—' : pct(shareEnd, 1), t('projected')) +
      kpiCard(isAr() ? 'معدل الدولة' : 'Country rate', fmtRate(shareK, rEg), isAr() ? 'سنوياً' : 'a year') +
      kpiCard(isAr() ? 'معدل المنطقة' : 'Region rate', fmtRate(shareK, rReg), isAr() ? 'سنوياً' : 'a year') +
      '</div>' +
      '<p class="mono" style="font-size:var(--t-2)">' + esc('s(' + endY + ') = ' + inum(egEnd, 2) + ' / ' + inum(regEnd, 2) + ' = ' + inum(shareEnd / 100, 4)) + '</p>' +
      '<p class="small">' + (isAr()
        ? 'الحساب العكسي: الحصة تفضل ثابتة على ' + pct(shareNow, 1) + ' لو نمو الدولة = نمو المنطقة = ' + fmtRate(k, rReg) + ' سنوياً. أي معدل أعلى من كده بيرفع الحصة، وأي أقل بيخفّضها.'
        : 'Reverse: the share stays at ' + pct(shareNow, 1) + ' only if the country grows exactly as fast as the region, ' + fmtRate(k, rReg) + ' a year. Anything above that raises the share, anything below lowers it.') + '</p>' +
      expBox({
        what: isAr() ? 'حصة الدولة من إجمالي المنطقة اليوم وبعد N سنة.' : 'The country\'s share of the regional total today and after N years.',
        analogy: isAr() ? 'زي حصة شقة من فاتورة العمارة لما الاستهلاك يزيد بسرعات مختلفة.' : 'Like one flat\'s share of a building bill when consumption grows at different speeds.',
        where: isAr() ? 'قيم الدولة والمنطقة من اللقطة؛ والباقي حساب.' : 'Country and regional values from the snapshot; the rest is arithmetic.',
        why: isAr() ? 'الحصة هي الرقم اللي بيتقال في المفاوضات، مش المستوى.' : 'The share is the number used in negotiations, not the level.'
      });
  }
  h += '</div>';

  /* ---------- S4: doubling and halving ---------- */
  var dbl = (mode === 'compound' && rEg > 0) ? Math.log(2) / Math.log(1 + rEg / 100) : null;
  var hlf = (mode === 'compound' && rEg < 0) ? Math.log(0.5) / Math.log(1 + rEg / 100) : null;
  var tgt = sc.target === null || isNaN(sc.target) ? baseV * 2 : Number(sc.target);
  var need4 = yearsToReach(baseV, tgt, rEg, mode);
  h += '<div class="card"><h3>' + (isAr() ? '4) التضاعف: كام سنة لقيمة مضاعفة؟' : '4) Doubling: how long to twice the value?') + '</h3>' +
    '<div class="grid g4">' +
    kpiCard((isAr() ? 'الأساس ' : 'Base ') + baseY, fmtK(k, baseV), t('measured')) +
    kpiCard(isAr() ? 'زمن التضاعف' : 'Doubling time', dbl === null ? (hlf === null ? '—' : (isAr() ? 'بينصّف في ' + inum(hlf, 1) : 'halves in ' + inum(hlf, 1))) : inum(dbl, 1) + (isAr() ? ' سنة' : ' years'), fmtRate(k, rEg)) +
    kpiCard(isAr() ? 'الهدف' : 'Target', fmtK(k, tgt), isAr() ? 'تختاره أنت' : 'your choice') +
    kpiCard(isAr() ? 'سنوات للهدف' : 'Years to target', need4 === null ? (isAr() ? 'لا يحدث' : 'never') : inum(need4, 1), isAr() ? 'بنفس المعدل' : 'at this rate') +
    '</div>' +
    '<div class="controls"><label class="ctl">' + (isAr() ? 'الهدف' : 'Target value') + '<input type="number" id="inpScnTarget" step="0.1" value="' + Number(tgt).toFixed(2) + '"></label></div>' +
    '<p class="mono" style="font-size:var(--t-2)">' + esc(mode === 'compound'
      ? 'T = ln(2) / ln(1 + ' + inum(rEg / 100, 5) + ') = ' + (dbl === null ? '—' : inum(dbl, 1)) + ';  t = ln(' + inum(tgt, 2) + ' / ' + inum(baseV, 2) + ') / ln(1 + ' + inum(rEg / 100, 5) + ') = ' + (need4 === null ? '—' : inum(need4, 1))
      : 't = (' + inum(tgt, 2) + ' − ' + inum(baseV, 2) + ') / ' + inum(rEg, 2) + ' = ' + (need4 === null ? '—' : inum(need4, 1))) + '</p>' +
    '<p class="small">' + (isAr()
      ? 'الحساب العكسي: للوصول للهدف خلال ' + N + ' سنة يحتاج معدل ' + (function () { var nr = rateToReach(baseV, tgt, N, mode); return nr === null ? '—' : fmtRate(k, nr); })() + ' سنوياً.'
      : 'Reverse: to hit the target within ' + N + ' years the rate must be ' + (function () { var nr = rateToReach(baseV, tgt, N, mode); return nr === null ? '—' : fmtRate(k, nr); })() + ' a year.') + '</p>' +
    expBox({
      what: isAr() ? 'كام سنة تحتاج القيمة لتتضاعف (أو تتنصّف) بالمعدل الحالي، وكام سنة للهدف اللي تختاره.' : 'How long the value needs to double (or halve) at the current rate, and how long to a target you choose.',
      analogy: isAr() ? 'زي قاعدة 72 للفلوس: 72 ÷ الفايدة = سنين التضاعف.' : 'Like the rule of 72 for money: 72 ÷ the rate gives the doubling time.',
      where: isAr() ? 'المعدل محسوب من آخر 10 سنوات مقيسة في اللقطة.' : 'The rate is computed from the last 10 measured years in the snapshot.',
      why: isAr() ? 'التضاعف أسهل رقم يتخيله الناس وأصعب واحد يتقدّر بالحدس.' : 'Doubling is the easiest number to picture and the hardest to guess.'
    }) + '</div>';

  /* ---------- S5: table of the two paths, measured and projected ---------- */
  h += '<div class="card"><h3>' + (isAr() ? '5) جدول المسارين: مقيس ثم إسقاط، بلا خلط' : '5) Both paths year by year: measured, then projected') + '</h3>' +
    '<div class="tblwrap"><table><thead><tr><th>' + t('year') + '</th><th class="num">' + t('value') + '</th><th>' + (isAr() ? 'الحالة' : 'Status') + '</th><th class="num">' + fmtRate(k, r2) + '</th><th>' + (isAr() ? 'الحالة' : 'Status') + '</th></tr></thead><tbody>';
  yearsOf(k, iso).filter(function (y) { return !isProjected(k, iso, y); }).slice(-4).forEach(function (y) {
    h += '<tr><td>' + y + '</td><td class="num">' + inum(valAt(k, iso, y), decOf(k)) + '</td><td>' + pill('m') + '</td><td class="num">—</td><td class="small">' + (isAr() ? 'لا مسار' : 'no path') + '</td></tr>';
  });
  projA.forEach(function (p, i) {
    h += '<tr style="background:#fbf0e6"><td>' + p[0] + '</td><td class="num">' + inum(p[1], decOf(k)) + '</td><td>' + pill('proj') + '</td><td class="num">' + inum(projB[i][1], decOf(k)) + '</td><td>' + pill('proj') + '</td></tr>';
  });
  h += '</tbody></table></div><p class="small">' + (isAr()
    ? 'كل الصفوف اللي بعد ' + baseY + ' حسابنا، مكتوب عليها «إسقاط» ومش بنسبها للبوابة.'
    : 'Every row after ' + baseY + ' is our arithmetic, labelled as a projection and not attributed to the portal.') + '</p></div>';

  return h;
}

function bindScenarios() {
  on('selScnInd', 'onchange', function () { S.scn.ind = this.value; S.scn.rate = null; S.scn.rate2 = null; S.scn.target = null; render(); });
  on('selScnC', 'onchange', function () { S.scn.iso = this.value; S.scn.rate = null; S.scn.target = null; render(); });
  on('selScnPeer', 'onchange', function () { S.scn.peer = this.value; render(); });
  on('inpScnRate', 'onchange', function () { S.scn.rate = parseFloat(this.value); render(); });
  on('inpScnYears', 'onchange', function () { S.scn.years = parseInt(this.value, 10) || 10; render(); });
  on('inpScnRate2', 'onchange', function () { S.scn.rate2 = parseFloat(this.value); render(); });
  on('inpScnTarget', 'onchange', function () { S.scn.target = parseFloat(this.value); render(); });
}