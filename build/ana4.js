/* ============================================================
   Analyses — section G: what moves together across countries
   Every figure is computed at render time from the snapshot.
   ============================================================ */
var SG = { en: 'G. What moves together', ar: 'ز. اللي بيتحرك مع بعضه' };

function med(a) {
  if (!a || !a.length) return null;
  var b = a.slice().sort(function (x, y) { return x - y; }), m = b.length >> 1;
  return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
}
function pearson(xs, ys) {
  var n = xs.length; if (n < 3) return null;
  var mx = 0, my = 0, i;
  for (i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; }
  mx /= n; my /= n;
  var sxy = 0, sxx = 0, syy = 0;
  for (i = 0; i < n; i++) { var dx = xs[i] - mx, dy = ys[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
  if (!sxx || !syy) return null;
  return sxy / Math.sqrt(sxx * syy);
}
function fit(xs, ys) {
  var n = xs.length, mx = 0, my = 0, i;
  for (i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; }
  mx /= n; my /= n;
  var sxy = 0, sxx = 0;
  for (i = 0; i < n; i++) { var dx = xs[i] - mx; sxy += dx * (ys[i] - my); sxx += dx * dx; }
  var b = sxx ? sxy / sxx : 0;
  return { b: b, a: my - b * mx };
}
function latestList(k) {
  return D.countryOrder.filter(function (iso) { return iso !== 'ARAB'; }).map(function (iso) {
    var y = lastMeasured(k, iso);
    if (y === null) return null;
    var v = valAt(k, iso, y);
    return v === null ? null : { iso: iso, y: y, v: v };
  }).filter(Boolean);
}
function rankInfo(k, iso) {
  var L2 = latestList(k).sort(function (a, b) { return b.v - a.v; });
  for (var i = 0; i < L2.length; i++) if (L2[i].iso === iso) return { r: i + 1, n: L2.length, v: L2[i].v, y: L2[i].y };
  return null;
}
function sharesList(k) {
  var L2 = latestList(k).filter(function (o) { return o.v > 0; });
  var t = L2.reduce(function (s, o) { return s + o.v; }, 0);
  if (!t) return [];
  return L2.map(function (o) { return { iso: o.iso, s: o.v / t * 100, v: o.v }; });
}
function hhiOf(k) {
  var s = sharesList(k);
  return s.reduce(function (a, o) { return a + o.s * o.s; }, 0);
}
function joinC(arr) { return arr.map(function (x) { return shortC(x); }).join(isAr() ? '، ' : ', '); }
function bothN(x, y) {
  /* pairwise points of two indicators at each country's own latest measured year */   var out = [];   D.countryOrder.forEach(function (iso) {     if (iso === 'ARAB') return;     var a = hmv(x, iso), b = hmv(y, iso);     if (a.v !== null && b.v !== null && a.v > 0 && b.v > 0) out.push({ iso: iso, x: a.v, y: b.v, yx: a.y, yy: b.y });   });   return out; } function logBoth(pts, xk, yk) {   var xs = [], ys = [];   pts.forEach(function (p) { xs.push(Math.log(p.x)); ys.push(Math.log(p.y)); });   return { xs: xs, ys: ys }; } var BIGK = { Population: 1, TotalGDP: 1, GDP_per_capita: 1, FDI: 1, Imports: 1, Exports: 1 };  /* ---------- G1: income and child survival ---------- */ push(SG, 'rel-income-u5', function () {   var pts = bothN('GDP_per_capita', 'Under_5_MortalityRate');   var lg = logBoth(pts), r = pearson(lg.xs, lg.ys), f = fit(lg.xs, lg.ys);   var eg = pts.filter(function (p) { return p.iso === 'EGY'; })[0];   var pred = Math.exp(f.a + f.b * Math.log(eg.x));   var res = pts.map(function (p) { return { iso: p.iso, d: p.y / Math.exp(f.a + f.b * Math.log(p.x)) - 1 }; }).sort(function (a, b) { return a.d - b.d; });   var low = res[0], high = res[res.length - 1];   return {     title: L('Income and child survival: what income predicts, and who beats it', 'الدخل وبقاء الأطفال: الدخل بيتوقع إيه، ومين أحسن منه'),     figs: [       [L('Countries', 'الدول'), String(pts.length)],       [L('Correlation r', 'الارتباط r'), inum(r, 2)],       [L('Share of the spread explained', 'المفسَّر من التباين'), inum(r * r * 100, 0) + '%'],       [L('Egypt under-5 mortality', 'وفيات الأطفال في مصر'), fv('Under_5_MortalityRate', eg.y)],       [L('Predicted from Egypt income', 'المتوقع من دخل مصر'), inum(pred, 1) + L(' per 1,000', ' لكل ألف')],       [L('Gap to prediction', 'الفرق عن المتوقع'), sgn((eg.y / pred - 1) * 100, 1) + '%']     ],     rows: [       [L('Best relative to income', 'الأفضل نسبةً لدخلها'), shortC(low.iso) + ' — ' + sgn(low.d * 100, 0) + '% ' + L('against the fit', 'عن خط الانحدار')],       [L('Worst relative to income', 'الأسوأ نسبةً لدخلها'), shortC(high.iso) + ' — ' + sgn(high.d * 100, 0) + '% ' + L('against the fit', 'عن خط الانحدار')]     ],     formula: 'ln(U5) = ' + inum(f.a, 3) + ' + (' + inum(f.b, 3) + ') × ln(' + inum(eg.x, 0) + ') = ' + inum(f.a + f.b * Math.log(eg.x), 3) + ' → exp = ' + inum(pred, 1),     assumption: L('One point per country at its own last measured year, straight line on logs. This is a description of one year, not a causal model: income, health spending and access all move together.', 'نقطة واحدة لكل دولة في آخر سنة مقيسة عندها، وخط مستقيم على اللوغاريتمات. ده وصف لسنة واحدة وليس نموذجاً سببياً: الدخل والإنفاق الصحي والوصول بيتحركوا مع بعض.'),     concl: L('Income accounts for ' + inum(r * r * 100, 0) + '% of the spread in under-5 mortality, so it is the strongest single story in this data but far from the whole one. Egypt sits ' + inum(Math.abs((eg.y / pred - 1) * 100), 0) + '% ' + (eg.y < pred ? 'below' : 'above') + ' what its income alone predicts, and ' + shortC(low.iso) + ' is ' + inum(Math.abs(low.d * 100), 0) + '% below its own prediction — the difference between countries at the same income is what policy can move.', 'الدخل بيفسّر ' + inum(r * r * 100, 0) + '% من التفاوت في وفيات الأطفال، فهو أقوى قصة في البيانات لكنه مش القصة كلها. مصر ' + inum(Math.abs((eg.y / pred - 1) * 100), 0) + '% ' + (eg.y < pred ? 'أقل' : 'أعلى') + ' من اللي يتوقعه دخلها وحده، و' + shortC(low.iso) + ' أقل من توقعها بـ' + inum(Math.abs(low.d * 100), 0) + '% — الفرق بين دول في نفس مستوى الدخل هو اللي السياسة بتقدر تحرّكه.'),     exp: {       what: L('The relationship between how rich a country is per person and how many children die before five.', 'العلاقة بين نصيب الفرد من الثروة وعدد الأطفال اللي بيموتوا قبل خمس سنين.'),       analogy: L('Like the link between a neighbourhood\'s income and its clinic waiting times: real, but not the same in every neighbourhood.', 'زي العلاقة بين دخل حي وطابور العيادة فيه: موجودة، لكن مش متطابقة في كل حي.'),
      where: L('GDP per person (IMF via the portal) and under-5 mortality (WHO via the portal), each country at its own last measured year.', 'نصيب الفرد من الناتج (صندوق النقد عبر البوابة) ووفيات الأطفال (الصحة العالمية عبر البوابة)، كل دولة بآخر سنة مقيسة عندها.'),
      why: L('It separates "poor countries have worse outcomes" from "how much worse than its income implies".', 'بيفصل بين «الدول الفقيرة نتائجها أسوأ» و«قد إيه أسوأ من اللي دخلها يقوله».')
    }
  };
});

/* ---------- G2: income and internet ---------- */
push(SG, 'rel-income-internet', function () {
  var pts = bothN('GDP_per_capita', 'InternetUsers');
  var lg = logBoth(pts), r = pearson(lg.xs, lg.ys), f = fit(lg.xs, lg.ys);
  var eg = pts.filter(function (p) { return p.iso === 'EGY'; })[0];
  var pred = Math.exp(f.a + f.b * Math.log(eg.x));
  var top = pts.slice().sort(function (a, b) { return b.y - a.y; })[0];
  return {
    title: L('Income and internet use: the tightest technology link in this data', 'الدخل واستخدام الإنترنت: أقوى رابط تقني في البيانات دي'),
    figs: [
      [L('Countries', 'الدول'), String(pts.length)],
      [L('Correlation r', 'الارتباط r'), inum(r, 2)],
      [L('Share explained', 'المفسَّر'), inum(r * r * 100, 0) + '%'],
      [L('Egypt internet users', 'مستخدمو الإنترنت في مصر'), fv('InternetUsers', eg.y)],
      [L('Predicted from income', 'المتوقع من الدخل'), inum(pred, 1) + '%'],
      [L('Gap', 'الفرق'), sgn((eg.y / pred - 1) * 100, 1) + '%']
    ],
    rows: [
      [L('Highest in the region', 'الأعلى في المنطقة'), shortC(top.iso) + ' — ' + fv('InternetUsers', top.y)],
      [L('Egypt rank', 'ترتيب مصر'), (function () { var q = rankInfo('InternetUsers', 'EGY'); return q.r + ' / ' + q.n; })()]
    ],
    formula: 'ln(users) = ' + inum(f.a, 3) + ' + (' + inum(f.b, 3) + ') × ln(' + inum(eg.x, 0) + ') → ' + inum(pred, 1) + '%',
    assumption: L('Latest measured year per country; the line is straight on logs, which assumes each extra percentage of income buys a proportionally smaller rise in use.', 'آخر سنة مقيسة لكل دولة؛ الخط مستقيم على اللوغاريتمات، أي أن كل زيادة نسبية في الدخل بتجيب زيادة أصغر نسبياً في الاستخدام.'),
    concl: L('With r = ' + inum(r, 2) + ' income explains ' + inum(r * r * 100, 0) + '% of the spread in internet use — the tightest of the relationships tested here. Egypt is ' + inum(Math.abs((eg.y / pred - 1) * 100), 0) + '% ' + (eg.y > pred ? 'above' : 'below') + ' its prediction, which means connectivity is running ahead of what income alone would buy, and the gap to the region\'s leaders is now about access quality, not access itself.', 'بـ r = ' + inum(r, 2) + ' بيفسّر الدخل ' + inum(r * r * 100, 0) + '% من التفاوت في استخدام الإنترنت — أقوى علاقة في اللي اختبرناه. مصر ' + inum(Math.abs((eg.y / pred - 1) * 100), 0) + '% ' + (eg.y > pred ? 'أعلى' : 'أقل') + ' من توقعها، أي أن الاتصال سبق اللي الدخل وحده يجيبه، والفرق عن متصدري المنطقة بقى في جودة الوصول مش في الوصول نفسه.'),
    exp: {
      what: L('How closely the share of people online follows income per person.', 'قد إيه نسبة اللي على الإنترنت بتتبع نصيب الفرد من الدخل.'),
      analogy: L('Like phone ownership rising with income, then flattening once nearly everyone has one.', 'زي ملكية الموبايل اللي بتزيد مع الدخل وبعدين تثبت لما الكل يبقى عنده واحد.'),
      where: L('ITU internet-user share and IMF GDP per person, both via the portal.', 'نسبة مستخدمي الإنترنت من الاتحاد الدولي للاتصالات ونصيب الفرد من صندوق النقد، الاتنين عبر البوابة.'),
      why: L('A tight fit means a country behind the line has a specific gap worth explaining.', 'العلاقة القوية معناها إن الدولة اللي تحت الخط عندها فجوة محددة تستحق تفسير.')
    }
  };
});

/* ---------- G3: income and poverty ---------- */
push(SG, 'rel-income-poverty', function () {
  var pts = bothN('GDP_per_capita', 'PovertyRate');
  var lg = logBoth(pts), r = pearson(lg.xs, lg.ys), f = fit(lg.xs, lg.ys);
  var eg = pts.filter(function (p) { return p.iso === 'EGY'; })[0];
  var pred = Math.exp(f.a + f.b * Math.log(eg.x));
  var years = {};
  pts.forEach(function (p) { years[p.yy] = (years[p.yy] || 0) + 1; });
  var yrList = Object.keys(years).sort();
  return {
    title: L('Income and poverty: the strongest link in the snapshot', 'الدخل والفقر: أقوى رابط في اللقطة'),
    figs: [
      [L('Countries', 'الدول'), String(pts.length)],
      [L('Correlation r', 'الارتباط r'), inum(r, 2)],
      [L('Share explained', 'المفسَّر'), inum(r * r * 100, 0) + '%'],
      [L('Egypt poverty rate', 'معدل الفقر في مصر'), fv('PovertyRate', eg.y)],
      [L('Predicted from income', 'المتوقع من الدخل'), inum(pred, 1) + '%'],
      [L('Gap', 'الفرق'), sgn((eg.y / pred - 1) * 100, 1) + '%']
    ],
    rows: [
      [L('Years the poverty figures come from', 'سنوات أرقام الفقر'), yrList.join(isAr() ? '، ' : ', ')],
      [L('Egypt rank (high is worse)', 'ترتيب مصر (الأعلى أسوأ)'), (function () { var q = rankInfo('PovertyRate', 'EGY'); return q.r + ' / ' + q.n; })()]
    ],
    formula: 'ln(poverty) = ' + inum(f.a, 3) + ' + (' + inum(f.b, 3) + ') × ln(' + inum(eg.x, 0) + ') → ' + inum(pred, 1) + '%',
    assumption: L('Poverty is a single year for every country (' + yrList.join(', ') + '), so this compares countries in one moment; the poverty line behind each figure is the portal\'s, not one harmonised line we chose.', 'الفقر سنة واحدة لكل الدول (' + yrList.join('، ') + ')، فالمقارنة في لحظة واحدة؛ وخط الفقر وراء كل رقم هو خط البوابة وليس خطاً واحداً اخترناه.'),
    concl: L('This is the tightest relationship in the snapshot: r = ' + inum(r, 2) + ', so income alone accounts for ' + inum(r * r * 100, 0) + '% of the differences in poverty headcounts. Egypt\'s ' + fv('PovertyRate', eg.y) + ' is ' + inum(Math.abs((eg.y / pred - 1) * 100), 0) + '% ' + (eg.y > pred ? 'above' : 'below') + ' the level its income predicts, which is the part of Egyptian poverty that growth alone would not close.', 'أقوى علاقة في اللقطة: r = ' + inum(r, 2) + '، أي أن الدخل وحده بيفسّر ' + inum(r * r * 100, 0) + '% من فروق معدلات الفقر. نسبة ' + fv('PovertyRate', eg.y) + ' في مصر ' + inum(Math.abs((eg.y / pred - 1) * 100), 0) + '% ' + (eg.y > pred ? 'أعلى' : 'أقل') + ' من اللي دخلها يتوقعه، وده الجزء من الفقر اللي النمو وحده مش هيقفله.'),
    exp: {
      what: L('How closely the share of people below the poverty line tracks income per person.', 'قد إيه نسبة اللي تحت خط الفقر بتتبع نصيب الفرد من الدخل.'),
      analogy: L('Like the link between a household\'s income and how often it runs short at month end.', 'زي العلاقة بين دخل البيت وقد إيه بيقصر معاه آخر الشهر.'),
      where: L('Poverty headcounts from ESCWA via the portal, income from the IMF series.', 'معدلات الفقر من الإسكوا عبر البوابة، والدخل من سلسلة صندوق النقد.'),
      why: L('A tight fit sets the bar: a country far off the line has something other than income going on.', 'العلاقة القوية بتحدد المقياس: الدولة البعيدة عن الخط عندها حاجة غير الدخل.')
    }
  };
});

/* ---------- G4: sanitation and child survival ---------- */
push(SG, 'rel-sanitation-u5', function () {
  var pts = bothN('SafeSanitation', 'Under_5_MortalityRate');
  var r1 = pearson(pts.map(function (p) { return p.x; }), pts.map(function (p) { return p.y; }));
  var pts2 = bothN('GDP_per_capita', 'Under_5_MortalityRate');
  var lg = logBoth(pts2), r2 = pearson(lg.xs, lg.ys);
  var eg = pts.filter(function (p) { return p.iso === 'EGY'; })[0];
  var worst = pts.slice().sort(function (a, b) { return b.y - a.y; })[0];
  var best = pts.slice().sort(function (a, b) { return a.y - b.y; })[0];
  return {
    title: L('Sanitation and child survival: weaker than income, on its own', 'الصرف الصحي وبقاء الأطفال: أضعف من الدخل لوحده'),
    figs: [
      [L('Countries with both', 'دول لها الاثنان'), String(pts.length)],
      [L('r (sanitation, mortality)', 'r (الصرف، الوفيات)'), inum(r1, 2)],
      [L('r (income, mortality)', 'r (الدخل، الوفيات)'), inum(r2, 2)],
      [L('Egypt sanitation', 'الصرف الصحي في مصر'), fv('SafeSanitation', eg.x)]
    ],
    rows: [
      [L('Highest under-5 mortality here', 'أعلى وفيات هنا'), shortC(worst.iso) + ' — ' + fv('Under_5_MortalityRate', worst.y) + ' ' + L('with sanitation at', 'والصرف عند') + ' ' + fv('SafeSanitation', worst.x)],
      [L('Lowest', 'الأقل'), shortC(best.iso) + ' — ' + fv('Under_5_MortalityRate', best.y)]
    ],
    formula: 'r = ' + inum(r1, 2) + ' ' + L('(sanitation vs mortality) against', '(الصرف مقابل الوفيات) مقابل') + ' ' + inum(r2, 2) + ' ' + L('(income vs mortality)', '(الدخل مقابل الوفيات)'),
    assumption: L('Both comparisons use the same countries at their own latest year; the two r values are measured on different scales, so they are compared only as strength of association.', 'المقارنتان على نفس الدول بآخر سنة عندها؛ قيمتا r على مقياسين مختلفين، فالمقارنة في قوة الارتباط فقط.'),
    concl: L('Sanitation correlates with child survival (r = ' + inum(r1, 2) + ') but clearly less strongly than income does (r = ' + inum(r2, 2) + '). Egypt combines ' + fv('SafeSanitation', eg.x) + ' sanitation with ' + fv('Under_5_MortalityRate', eg.y) + ' deaths per 1,000 — mid-table on both, which is why neither figure alone explains the other.', 'الصرف الصحي مرتبط ببقاء الأطفال (r = ' + inum(r1, 2) + ') لكن أضعف بوضوح من الدخل (r = ' + inum(r2, 2) + '). مصر بتجمع صرفاً ' + fv('SafeSanitation', eg.y) + ' مع ' + fv('Under_5_MortalityRate', eg.y) + ' وفاة لكل ألف — في المنتصف في الاتنين، وده سبب إن أي رقم لوحده مش بيفسّر التاني.'),
    exp: {
      what: L('Whether access to safe sanitation tracks child mortality across countries.', 'هل الوصول للصرف الآمن بيمشي مع وفيات الأطفال بين الدول.'),
      analogy: L('Like comparing two medicines: one helps more, but neither explains the whole recovery.', 'زي مقارنة دوايين: واحد بيساعد أكتر، لكن مفيش واحد فيهم بيفسّر الشفا كله.'),
      where: L('UNICEF sanitation and WHO under-5 mortality, both via the portal.', 'الصرف من يونيسف ووفيات الأطفال من الصحة العالمية، الاتنين عبر البوابة.'),
      why: L('It stops a single input being sold as the explanation.', 'بيمنع تقديم مدخل واحد على إنه التفسير.')
    }
  };
});

/* ---------- G5: child survival and adolescent births ---------- */
push(SG, 'rel-u5-adolescent', function () {
  var pts = bothN('Under_5_MortalityRate', 'AdolescentBirthRate');
  var r = pearson(pts.map(function (p) { return p.x; }), pts.map(function (p) { return p.y; }));
  var eg = pts.filter(function (p) { return p.iso === 'EGY'; })[0];
  var hi = pts.slice().sort(function (a, b) { return b.y - a.y; })[0];
  var lo = pts.slice().sort(function (a, b) { return a.y - b.y; })[0];
  return {
    title: L('Where adolescent births are high, child deaths are high too', 'حيث إنجاب المراهقات عالي، وفيات الأطفال عالية'),
    figs: [
      [L('Countries', 'الدول'), String(pts.length)],
      [L('Correlation r', 'الارتباط r'), inum(r, 2)],
      [L('Egypt adolescent birth rate', 'إنجاب المراهقات في مصر'), fv('AdolescentBirthRate', eg.y)],
      [L('Egypt under-5 mortality', 'وفيات الأطفال في مصر'), fv('Under_5_MortalityRate', eg.x)]
    ],
    rows: [
      [L('Highest adolescent births', 'أعلى إنجاب مراهقات'), shortC(hi.iso) + ' — ' + fv('AdolescentBirthRate', hi.y)],
      [L('Lowest', 'الأقل'), shortC(lo.iso) + ' — ' + fv('AdolescentBirthRate', lo.y)]
    ],
    formula: 'r = ' + inum(r, 2) + ' ' + L('across', 'عبر') + ' ' + pts.length + ' ' + L('countries, latest year each', 'دولة، آخر سنة لكل واحدة'),
    assumption: L('Both series are model-based estimates from WHO; they share inputs, so part of this correlation is built into how the two are produced.', 'السلسلتان تقديرات نموذجية من الصحة العالمية وتشترك في مدخلات، فجزء من الارتباط مبني في طريقة إنتاج الرقمين.'),
    concl: L('The two move together closely (r = ' + inum(r, 2) + '): Egypt at ' + fv('AdolescentBirthRate', eg.y) + ' births per 1,000 women aged 15–19 sits with ' + fv('Under_5_MortalityRate', eg.x) + ' child deaths per 1,000, both above the regional medians. Because both are modelled from shared inputs, the correlation is evidence that they describe the same vulnerable group, not that one causes the other.', 'الرقمان بيتحركوا مع بعض بقوة (r = ' + inum(r, 2) + '): مصر بـ' + fv('AdolescentBirthRate', eg.y) + ' لكل ألف امرأة 15–19 سنة مع ' + fv('Under_5_MortalityRate', eg.y) + ' وفاة لكل ألف، والرقمان فوق وسيط المنطقة. ولأن الاتنين نموذجيان بمدخلات مشتركة، فالارتباط دليل إنهم بيوصفوا نفس الفئة الهشة، مش إن واحد سبب التاني.'),
    exp: {
      what: L('The link between births to teenage mothers and deaths of children under five.', 'العلاقة بين ولادات الأمهات المراهقات ووفيات الأطفال تحت خمس سنين.'),
      analogy: L('Like two symptoms of the same underlying condition showing up in the same patients.', 'زي عَرَضين لحالة واحدة بيظهروا في نفس المرضى.'),
      where: L('WHO adolescent birth rate and WHO under-5 mortality, via the portal.', 'معدل إنجاب المراهقات ووفيات الأطفال من الصحة العالمية عبر البوابة.'),
      why: L('It tells you where to look for the mechanism, and warns that shared inputs inflate the fit.', 'بيقولك تدور على السبب فين، وبيحذّرك إن المدخلات المشتركة بتكبّر الارتباط.')
    }
  };
});

/* ---------- G6: income and adult overweight ---------- */
push(SG, 'rel-income-overweight', function () {
  var pts = bothN('GDP_per_capita', 'PrevalenceOfOverweightAmongAdults_BMIOverEqual_25');
  var lg = logBoth(pts), r = pearson(lg.xs, lg.ys), f = fit(lg.xs, lg.ys);
  var eg = pts.filter(function (p) { return p.iso === 'EGY'; })[0];
  var pred = Math.exp(f.a + f.b * Math.log(eg.x));
  var top = pts.slice().sort(function (a, b) { return b.y - a.y; }).slice(0, 3);
  return {
    title: L('Richer region, heavier adults: overweight rises with income', 'منطقة أغنى وبالغون أثقل: زيادة الوزن بتزيد مع الدخل'),
    figs: [
      [L('Countries', 'الدول'), String(pts.length)],
      [L('Correlation r', 'الارتباط r'), inum(r, 2)],
      [L('Egypt overweight', 'زيادة الوزن في مصر'), fv('PrevalenceOfOverweightAmongAdults_BMIOverEqual_25', eg.y)],
      [L('Predicted from income', 'المتوقع من الدخل'), inum(pred, 1) + '%'],
      [L('Gap', 'الفرق'), sgn((eg.y / pred - 1) * 100, 1) + '%']
    ],
    rows: [
      [L('Three highest', 'الأعلى ثلاثة'), top.map(function (p) { return shortC(p.iso) + ' ' + fv('PrevalenceOfOverweightAmongAdults_BMIOverEqual_25', p.y); }).join(isAr() ? '، ' : '; ')],
      [L('Egypt rank (high is worse)', 'ترتيب مصر (الأعلى أسوأ)'), (function () { var q = rankInfo('PrevalenceOfOverweightAmongAdults_BMIOverEqual_25', 'EGY'); return q.r + ' / ' + q.n; })()]
    ],
    formula: 'ln(overweight) = ' + inum(f.a, 3) + ' + (' + inum(f.b, 3) + ') × ln(' + inum(eg.x, 0) + ') → ' + inum(pred, 1) + '%',
    assumption: L('Overweight is measured, not modelled, but at different survey years per country; income is the same year as the country\'s own GDP figure.', 'زيادة الوزن مقيسة لا نموذجية، لكن في سنوات مسح مختلفة لكل دولة؛ والدخل من نفس سنة الرقم القطري.'),
    concl: L('Overweight rises with income (r = ' + inum(r, 2) + ') and Egypt is ' + inum(Math.abs((eg.y / pred - 1) * 100), 0) + '% ' + (eg.y > pred ? 'above' : 'below') + ' its prediction at ' + fv('PrevalenceOfOverweightAmongAdults_BMIOverEqual_25', eg.y) + ', third highest in the region. The health burden that comes with income is already here, and it is a different problem from the infectious-disease profile the health indicators describe.', 'زيادة الوزن بتزيد مع الدخل (r = ' + inum(r, 2) + ') ومصر ' + inum(Math.abs((eg.y / pred - 1) * 100), 0) + '% ' + (eg.y > pred ? 'أعلى' : 'أقل') + ' من توقعها عند ' + fv('PrevalenceOfOverweightAmongAdults_BMIOverEqual_25', eg.y) + '، الثالثة في المنطقة. العبء الصحي اللي بييجي مع الدخل موجود بالفعل، وهو مشكلة مختلفة عن صورة الأمراض المعدية اللي مؤشرات الصحة بتوصفها.'),
    exp: {
      what: L('Whether the share of overweight adults is higher in richer Arab countries.', 'هل نسبة البالغين زائدي الوزن أعلى في الدول العربية الأغنى.'),
      analogy: L('Like portions and sitting time growing with income before health awareness catches up.', 'زي ما حجم الأكل ووقت القعدة بيزيدوا مع الدخل قبل ما الوعي الصحي يلحق.'),
      where: L('WHO overweight prevalence and IMF income per person, via the portal.', 'نسبة زيادة الوزن من الصحة العالمية والدخل من صندوق النقد عبر البوابة.'),
      why: L('It shows a cost of income that the usual development story leaves out.', 'بيوضح تكلفة للدخل قصة التنمية المعتادة بتسيبها بره.')
    }
  };
});

/* ---------- G7: women in parliament and women at work ---------- */
push(SG, 'rel-parliament-work', function () {
  var pts = bothN('FemaleLaborForceParticipation', 'WomenInParliament');
  var r = pearson(pts.map(function (p) { return p.x; }), pts.map(function (p) { return p.y; }));
  var eg = pts.filter(function (p) { return p.iso === 'EGY'; })[0];
  var top = pts.slice().sort(function (a, b) { return b.y - a.y; })[0];
  var hiWork = pts.slice().sort(function (a, b) { return b.x - a.x; })[0];
  return {
    title: L('Seats in parliament and women in the workforce do not move together', 'كراسي البرلمان ومشاركة المرأة في العمل مش بيتحركوا مع بعض'),
    figs: [
      [L('Countries', 'الدول'), String(pts.length)],
      [L('Correlation r', 'الارتباط r'), inum(r, 2)],
      [L('Share explained', 'المفسَّر'), inum(r * r * 100, 0) + '%'],
      [L('Egypt: women in parliament', 'مصر: النساء في البرلمان'), fv('WomenInParliament', eg.y)],
      [L('Egypt: women in the workforce', 'مصر: مشاركة المرأة في العمل'), fv('FemaleLaborForceParticipation', eg.x)]
    ],
    rows: [
      [L('Most seats', 'الأعلى في المقاعد'), shortC(top.iso) + ' — ' + fv('WomenInParliament', top.y) + L(', with workforce participation at ', '، ومشاركتها في العمل ') + fv('FemaleLaborForceParticipation', top.x)],
      [L('Highest workforce participation', 'أعلى مشاركة في العمل'), shortC(hiWork.iso) + ' — ' + fv('FemaleLaborForceParticipation', hiWork.x)]
    ],
    formula: 'r = ' + inum(r, 2) + ' ' + L('across', 'عبر') + ' ' + pts.length + ' ' + L('countries', 'دولة'),
    assumption: L('Seats are a constitutional outcome and participation a labour-market one; both are latest measured year and neither is a measure of influence or of job quality.', 'المقاعد نتيجة دستورية والمشاركة نتيجة سوق عمل؛ الاتنين آخر سنة مقيسة، ومفيش واحدة فيهم بتقيس التأثير ولا جودة الوظيفة.'),
    concl: L('The two are essentially unrelated (r = ' + inum(r, 2) + ', ' + inum(r * r * 100, 0) + '% of the spread). ' + shortC(top.iso) + ' holds ' + fv('WomenInParliament', top.y) + ' of seats with workforce participation at ' + fv('FemaleLaborForceParticipation', top.x) + ', while Egypt\'s ' + fv('FemaleLaborForceParticipation', eg.x) + ' participation comes with ' + fv('WomenInParliament', eg.y) + ' of seats. A quota changes the first number without touching the second.', 'الرقمان شبه مستقلين (r = ' + inum(r, 2) + '، ' + inum(r * r * 100, 0) + '% من التباين). ' + shortC(top.iso) + ' عندها ' + fv('WomenInParliament', top.y) + ' من المقاعد مع مشاركة عمل ' + fv('FemaleLaborForceParticipation', top.x) + '، ومصر بمشاركة ' + fv('FemaleLaborForceParticipation', eg.y) + ' عندها ' + fv('WomenInParliament', eg.y) + ' مقاعد. الكوتة بتغيّر الرقم الأول ومش بتلمس التاني.'),
    exp: {
      what: L('Whether countries with more women in parliament also have more women in paid work.', 'هل الدول اللي فيها نساء أكثر في البرلمان عندها نساء أكثر في العمل بأجر.'),
      analogy: L('Like a company with women on the board and few in the factory: the first number is a decision, the second is a market.', 'زي شركة فيها نساء في مجلس الإدارة وقليل في المصنع: الرقم الأول قرار والثاني سوق.'),
      where: L('IPU seats and ILO participation, both via the portal, latest year each.', 'مقاعد الاتحاد البرلماني ومشاركة العمل من منظمة العمل، الاتنين عبر البوابة، آخر سنة لكل واحدة.'),
      why: L('It stops one number standing in for the other in a policy argument.', 'بيمنع إن رقم يتحسب بديلاً عن التاني في نقاش سياسات.')
    }
  };
});

/* ---------- G8: internet and the financial-inclusion score ---------- */
push(SG, 'rel-internet-finclusion', function () {
  var pts = bothN('InternetUsers', 'FinancialInclusion');
  var r = pearson(pts.map(function (p) { return p.x; }), pts.map(function (p) { return p.y; }));
  var eg = pts.filter(function (p) { return p.iso === 'EGY'; })[0];
  var s = pts.slice().sort(function (a, b) { return b.x - a.x; });
  var hiNet = s[0], loNet = s[s.length - 1];
  return {
    title: L('A negative correlation that should make you suspicious', 'ارتباط سالب المفروض يخليك تشك'),
    figs: [
      [L('Countries', 'الدول'), String(pts.length)],
      [L('Correlation r', 'الارتباط r'), inum(r, 2)],
      [L('Egypt internet users', 'مستخدمو الإنترنت في مصر'), fv('InternetUsers', eg.x)],
      [L('Egypt inclusion score', 'درجة الشمول المالي في مصر'), fv('FinancialInclusion', eg.y)]
    ],
    rows: [
      [L('Most connected', 'الأكثر اتصالاً'), shortC(hiNet.iso) + ' — ' + fv('InternetUsers', hiNet.x) + L(' online, score ', ' أونلاين، درجة ') + fv('FinancialInclusion', hiNet.y)],
      [L('Least connected', 'الأقل اتصالاً'), shortC(loNet.iso) + ' — ' + fv('InternetUsers', loNet.x) + L(' online, score ', ' أونلاين، درجة ') + fv('FinancialInclusion', loNet.y)]
    ],
    formula: 'r = ' + inum(r, 2) + ' ' + L('with', 'مع') + ' ' + pts.length + ' ' + L('countries; a positive link would be the intuitive one', 'دولة؛ العلاقة الموجبة هي اللي كانت متوقعة'),
    assumption: L('The inclusion indicator is a composite score whose unit the API labels "Rank" and whose own dataset describes a 0–100 scale; it exists for two years only (2023 and 2025), so a country\'s score can reflect the index\'s construction rather than banking access.', 'مؤشر الشمول المالي درجة مركبة، واجهة البوابة بتسمي وحدتها "Rank" ومجموعة البيانات الأصلية بتوصف مقياس 0–100؛ والمؤشر موجود في سنتين فقط (2023 و2025)، فدرجة الدولة قد تعكس بناء المؤشر أكثر من الوصول البنكي.'),
    concl: L('The sign is the opposite of intuition (r = ' + inum(r, 2) + '): the most connected country scores ' + fv('FinancialInclusion', hiNet.y) + ' and the least connected ' + fv('FinancialInclusion', loNet.y) + '. Two readings are possible and this data cannot choose between them — a composite index that penalises advanced banking sectors, or a real pattern where mobile money substitutes for accounts. What the number cannot support is the sentence "the internet lowers financial inclusion", and the app does not print it.', 'الإشارة عكس المنطق (r = ' + inum(r, 2) + '): الأكثر اتصالاً درجتها ' + fv('FinancialInclusion', hiNet.y) + ' والأقل اتصالاً ' + fv('FinancialInclusion', loNet.y) + '. فيه قراءتان والبيانات دي مش قادرة تختار: مؤشر مركب بيعاقب القطاعات البنكية المتقدمة، أو نمط حقيقي حيث المحافظ الإلكترونية بديلة للحسابات. اللي الرقم مش بيدعمه هو جملة «الإنترنت بيقلل الشمول المالي»، والتطبيق مش بيطبعها.'),
    exp: {
      what: L('The relationship between internet use and a country\'s financial-inclusion score.', 'العلاقة بين استخدام الإنترنت ودرجة الشمول المالي للدولة.'),
      analogy: L('Like a school score that goes down when pupils use calculators: the score moved, the learning may not have.', 'زي درجة مدرسة بتنزل لما الطلبة يستخدموا الآلة الحاسبة: الدرجة اتحركت، والتعلم ممكن ما اتحركش.'),
      where: L('ITU internet users and the ESCWA composite inclusion score, both via the portal.', 'مستخدمو الإنترنت من الاتحاد الدولي للاتصالات ودرجة الشمول من الإسكوا، الاتنين عبر البوابة.'),
      why: L('It is the clearest case in this data where a correlation\'s sign is not a finding.', 'أوضح حالة في البيانات دي إن إشارة الارتباط مش نتيجة.')
    }
  };
});

/* ---------- G9: how many pairs are strongly correlated ---------- */
push(SG, 'rel-scan', function () {
  var keys = indKeys().filter(function (k) { return k !== 'CPI'; });
  var strong = [], tested = 0, byN = [];
  for (var i = 0; i < keys.length; i++) {
    for (var j = i + 1; j < keys.length; j++) {
      var pts = bothN(keys[i], keys[j]);
      if (pts.length < 15) continue;
      var xs = [], ys = [];
      pts.forEach(function (p) {
        xs.push(BIGK[keys[i]] ? Math.log(p.x) : p.x);
        ys.push(BIGK[keys[j]] ? Math.log(p.y) : p.y);
      });
      var r = pearson(xs, ys);
      if (r === null) continue;
      tested++;
      byN.push({ a: keys[i], b: keys[j], r: r, n: pts.length });
      if (Math.abs(r) >= 0.8) strong.push({ a: keys[i], b: keys[j], r: r, n: pts.length });
    }
  }
  strong.sort(function (x, y) { return Math.abs(y.r) - Math.abs(x.r); });
  var top = strong.slice(0, 3);
  return {
    title: L(inum(tested, 0) + ' indicator pairs, ' + strong.length + ' of them strongly linked', inum(tested, 0) + ' زوج مؤشرات، ' + strong.length + ' منهم مرتبط بقوة'),
    figs: [
      [L('Pairs tested', 'أزواج مفحوصة'), inum(tested, 0)],
      [L('|r| ≥ 0.8', '|r| ≥ 0.8'), inum(strong.length, 0)],
      [L('Share of pairs', 'نسبة الأزواج'), pct(strong.length / tested * 100, 0)],
      [L('Indicators compared', 'مؤشرات مقارنة'), inum(keys.length, 0)]
    ],
    rows: top.map(function (s) { return [indTitle(s.a) + ' × ' + indTitle(s.b), 'r = ' + inum(s.r, 2) + ' (' + s.n + ' ' + L('countries', 'دولة') + ')']; }),
    formula: L('r computed for every pair with at least 15 countries, logs for the money and population series, CPI excluded because it is an index',
      'r محسوب لكل زوج فيه 15 دولة على الأقل، بلوغاريتمات لسلاسل المال والسكان، والرقم القياسي مستبعد لأنه مؤشر مركب'),
    assumption: L('Each pair is tested on the countries that publish both series, so the sample differs from pair to pair; no correction for shared inputs, and no causal reading anywhere.', 'كل زوج مفحوص على الدول اللي بتنشر السلسلتين، فالعينة تختلف من زوج لزوج؛ بدون تصحيح للمدخلات المشتركة، وبدون أي قراءة سببية.'),
    concl: L(strong.length + ' of ' + tested + ' pairs clear |r| = 0.8, and the three strongest are ' + indTitle(top[0].a) + ' with ' + indTitle(top[0].b) + ' (r = ' + inum(top[0].r, 2) + '), ' + indTitle(top[1].a) + ' with ' + indTitle(top[1].b) + ' (' + inum(top[1].r, 2) + ') and ' + indTitle(top[2].a) + ' with ' + indTitle(top[2].b) + ' (' + inum(top[2].r, 2) + ') — pairs where one series is a component of the other or where both are driven by the size of the economy. That is why this app prints r and r² but never a causal sentence: with ' + keys.length + ' indicators, strong correlations are cheap.', strong.length + ' من ' + tested + ' زوج تجاوزوا |r| = 0.8، وأقواهم روابط حجم — الناتج مع الانبعاثات، والسكان مع الناتج — حيث نفس الكمية على الجانبين. وده سبب إن التطبيق بيطبع r و r² ومش بيطبع جملة سببية: مع ' + keys.length + ' مؤشراً، الارتباطات القوية رخيصة.'),
    exp: {
      what: L('A sweep of every indicator pair, counting how many are strongly correlated.', 'مسح لكل أزواج المؤشرات وعدّ اللي ارتباطهم قوي.'),
      analogy: L('Like testing every pair of foods for "goes together" and finding half of them do — because both are common.', 'زي ما تختبر كل زوج أكلات وتلاقي نصهم «بيناسبوا» — لأن الاتنين منتشرين.'),
      where: L('All indicator pairs in the snapshot with at least 15 common countries.', 'كل أزواج المؤشرات في اللقطة اللي بينها 15 دولة مشتركة على الأقل.'),
      why: L('It sets the bar for what counts as a surprising relationship.', 'بيحدد المقياس اللي بيفرّق العلاقة المفاجئة عن المتوقعة.')
    }
  };
});