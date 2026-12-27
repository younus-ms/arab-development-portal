/* ============================================================
   ADP open-data app — core: data access, language, helpers, SVG charts
   ============================================================ */
var D = JSON.parse(document.getElementById('data').textContent);
var IND = D.indicators, CAT = D.catalog, META = D.meta;

var LS_LANG = 'adp.lang', LS_DEF = 'adp.deflang';
function stored(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
var DEFLANG = stored(LS_DEF) || 'ar';
var LANG = stored(LS_LANG) || DEFLANG;
var SCREEN = 'overview';

/* ---------- UI strings ---------- */
var UI = {
  ar: {
    dir: 'rtl', brand: 'بوابة التنمية العربية', sub: 'دليل البيانات ومؤشرات المنطقة العربية — لقطة 26 ديسمبر 2026',
    deflang: 'اللغة الافتراضية',
    nav: { overview: 'نظرة عامة', series: 'السلاسل الزمنية', compare: 'مقارنة الدول', simulate: 'محاكاة', scenarios: 'السيناريوهات', analyses: 'التحليلات', sources: 'المصادر والمنهج' },
    exp: 'شرح مبسط', expEn: 'Plain explanation',
    what: 'ما الذي يقيسه؟', analogy: 'مثال من الحياة', where: 'من أين تأتي الأرقام؟', why: 'لماذا يهم؟',
    measured: 'مقيس', projected: 'إسقاط', gap: 'فراغ', nodata: 'لا توجد بيانات منشورة',
    year: 'السنة', value: 'القيمة', indicator: 'المؤشر', country: 'الدولة', source: 'المصدر',
    unit: 'الوحدة', latest: 'آخر قيمة مقيسة', first: 'أول سنة', last: 'آخر سنة', missing: 'سنوات ناقصة',
    exportCsv: 'تنزيل CSV', all: 'الكل', none: 'لا شيء', show: 'اعرض',
    formula: 'المعادلة', assumption: 'الافتراض', conclusion: 'الخلاصة', figures: 'الأرقام',
    analysesCount: 'تحليلاً مرقّماً', sections: 'أقسام',
    gapNote: 'السنوات الناقصة تبقى فراغاً: الخط يتوقف عندها ولا نستوفيها بأي طريقة.',
    projNote: 'السنوات بعد 2025 تُعامل كإسقاطات وتُرسم بخط متقطع ولا تُخلط مع المقيس.',
    egFirst: 'مصر أولاً', peers: 'دول المقارنة'
  },
  en: {
    dir: 'ltr', brand: 'Arab Development Portal', sub: 'Data catalog and Arab-region key indicators — snapshot 26 December 2026',
    deflang: 'Default language',
    nav: { overview: 'Overview', series: 'Series', compare: 'Country comparison', simulate: 'Simulation', scenarios: 'Scenarios', analyses: 'Analyses', sources: 'Sources & method' },
    exp: 'Plain explanation', expEn: 'شرح مبسط',
    what: 'What it measures', analogy: 'An everyday analogy', where: 'Where the numbers come from', why: 'Why it matters',
    measured: 'measured', projected: 'projection', gap: 'gap', nodata: 'no data published',
    year: 'Year', value: 'Value', indicator: 'Indicator', country: 'Country', source: 'Source',
    unit: 'Unit', latest: 'Latest measured', first: 'First year', last: 'Last year', missing: 'Missing years',
    exportCsv: 'Download CSV', all: 'All', none: 'None', show: 'Show',
    formula: 'Formula', assumption: 'Assumption', conclusion: 'Conclusion', figures: 'Figures',
    analysesCount: 'numbered analyses', sections: 'sections',
    gapNote: 'A year the portal does not publish stays a gap: the line stops there and nothing is filled in.',
    projNote: 'Years after 2025 are treated as projections, drawn dashed, and never mixed with measured values.',
    egFirst: 'Egypt first', peers: 'Comparison set'
  }
};
function t(k) { var v = UI[LANG][k]; return v === undefined ? k : v; }
function isAr() { return LANG === 'ar'; }

/* ---------- formatting (Latin digits in both languages, so Excel pastes cleanly) ---------- */
function inum(v, dec) {
  if (v === null || v === undefined || isNaN(v)) return '—';
  var d = (dec === undefined || dec === null) ? (Math.abs(v) >= 100 ? 0 : 2) : dec;
  var s = Math.abs(v).toFixed(d);
  var parts = s.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (v < 0 ? '-' : '') + parts.join('.');
}
function sgn(v, dec) { return (v > 0 ? '+' : '') + inum(v, dec); }
function pct(v, dec) { return '\u200E' + inum(v, dec === undefined ? 1 : dec) + '%'; }
function keyUnit(k) { var i = IND[k]; return isAr() ? (i.unit_ar || '') : (i.unit_en || ''); }
function indTitle(k) { var i = IND[k]; if (!i) return k; return isAr() ? i.title_ar : i.title_en; }
function cname(iso) { var c = D.countries[iso]; return c ? (isAr() ? c.ar : c.en) : iso; }
function shortC(iso) { return iso === 'ARAB' ? (isAr() ? 'المنطقة العربية' : 'Arab Region') : cname(iso); }

/* value formatting by indicator: compact where the number is huge */
function fmtK(k, v) {
  if (v === null || v === undefined || isNaN(v)) return '—';
  var i = IND[k], unit = keyUnit(k);
  if (k === 'Population') return inum(v / 1e6, 1) + (isAr() ? ' مليون نسمة' : ' million people');
  if (k === 'TotalGDP') return inum(v, 1) + ' ' + (isAr() ? 'مليار دولار' : 'bn USD');
  if (k === 'GDP_per_capita') return inum(v, 0) + ' ' + (isAr() ? 'دولار' : 'USD');
  if (k === 'Imports' || k === 'Exports') return inum(v, 2) + ' ' + (isAr() ? 'مليار دولار' : 'bn USD');
  if (k === 'FDI') return inum(v, 0) + ' ' + (isAr() ? 'مليون دولار' : 'mn USD');
  var dec = i ? i.decimals : 2;
  if (unit.indexOf('%') === 0 || unit.indexOf('% of') === 0) return inum(v, dec) + '%';
  return inum(v, dec) + (unit ? ' ' + unit : '');
}

function decOf(k) { return k === 'Population' ? 0 : (IND[k] ? IND[k].decimals : 2); }
function fmtOnly(k, v) {
  if (v === null || v === undefined || isNaN(v)) return '—';
  var unit = keyUnit(k);
  var dec = IND[k] ? IND[k].decimals : 2;
  if (k === 'Population') return inum(v / 1e6, 1);
  if (k === 'TotalGDP' || k === 'Imports' || k === 'Exports') return inum(v, 1);
  if (k === 'GDP_per_capita') return inum(v, 0);
  if (k === 'FDI') return inum(v, 0);
  if (unit.indexOf('%') === 0) return inum(v, dec) + '%';
  return inum(v, dec);
}
/* ---------- series access ---------- */
function indKeys() { return D.indicatorOrder.filter(function (k) { return IND[k] && Object.keys(IND[k].countries).length; }); }
function hasData(k) { return IND[k] && Object.keys(IND[k].countries).length > 0; }
function raw(k, iso) { var c = IND[k].countries[iso]; return c ? c.data : null; }
function yearsOf(k, iso) { var d = raw(k, iso); return d ? Object.keys(d).map(Number).sort(function (a, b) { return a - b; }) : []; }
function valAt(k, iso, y) { var d = raw(k, iso); if (!d) return null; var r = d[String(y)]; return r ? r[0] : null; }
function isEst(k, iso, y) { var d = raw(k, iso); if (!d) return false; var r = d[String(y)]; return r ? !!r[1] : false; }
function isProjected(k, iso, y) { return y > 2025 || isEst(k, iso, y); }
/* last measured year: year<=2025 and not flagged an estimate */
function lastMeasured(k, iso) {
  var ys = yearsOf(k, iso), out = null;
  for (var i = 0; i < ys.length; i++) if (!isProjected(k, iso, ys[i])) out = ys[i];
  return out;
}
function lastMeasuredVal(k, iso) { var y = lastMeasured(k, iso); return y === null ? null : valAt(k, iso, y); }
function projYears(k, iso) { return yearsOf(k, iso).filter(function (y) { return isProjected(k, iso, y); }); }
function missingYears(k, iso) {
  var ys = yearsOf(k, iso); if (!ys.length) return [];
  var out = []; for (var y = ys[0]; y <= ys[ys.length - 1]; y++) if (valAt(k, iso, y) === null) out.push(y);
  return out;
}
function spanOf(k, iso) { var ys = yearsOf(k, iso); return ys.length ? [ys[0], ys[ys.length - 1]] : null; }

/* ---------- SVG charts (hand-written, no libraries) ---------- */
var PALETTE = ['#0d6b62', '#1f4e79', '#a9551a', '#6b4c9a', '#2b7a3d', '#8c2f39', '#0f6f8f', '#7a5a1a'];
function niceTicks(min, max, n) {
  if (min === max) { min = min - 1; max = max + 1; }
  var span = max - min, step = Math.pow(10, Math.floor(Math.log(span / n) / Math.LN10)), err = span / n / step;
  if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
  var lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, ticks = [];
  for (var v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return ticks;
}
function compact(v) {
  var a = Math.abs(v);
  if (a >= 1e9) return inum(v / 1e9, a >= 1e10 ? 0 : 1) + 'B';
  if (a >= 1e6) return inum(v / 1e6, a >= 1e7 ? 0 : 1) + 'M';
  if (a >= 1e4) return inum(v / 1e3, 0) + 'k';
  if (a >= 100) return inum(v, 0);
  if (a >= 1) return inum(v, 1);
  return inum(v, 2);
}
function lineChart(opts) {
  var series = opts.series || [];
  var allY = [], allX = [];
  series.forEach(function (s) { s.pts.forEach(function (p) { if (p[1] !== null) { allY.push(p[1]); allX.push(p[0]); } }); });
  if (!allY.length) return '<p class="small">' + (isAr() ? 'لا توجد نقاط لرسمها.' : 'No points to draw.') + '</p>';
  var ymin = Math.min.apply(null, allY), ymax = Math.max.apply(null, allY);
  if (opts.zeroBase) ymin = Math.min(0, ymin);
  var ticks = niceTicks(ymin, ymax, 5), tmin = ticks[0], tmax = ticks[ticks.length - 1];
  var tickLabels = ticks.map(function (v) { return compact(v); });
  var maxLab = tickLabels.reduce(function (m, l) { return Math.max(m, l.length); }, 0);
  var W = 900, H = opts.height || 320, ml = Math.max(46, maxLab * 7.2 + 16), mr = 18, mt = 22, mb = 34;
  var xmin = Math.min.apply(null, allX), xmax = Math.max.apply(null, allX);
  if (xmax === xmin) xmax = xmin + 1;
  function X(y) { return ml + (y - xmin) / (xmax - xmin) * (W - ml - mr); }
  function Y(v) { return mt + (tmax - v) / (tmax - tmin) * (H - mt - mb); }
  var out = ['<svg viewBox="0 0 ' + W + ' ' + H + '" direction="ltr" role="img" aria-label="' + (opts.aria || 'chart') + '">'];
  ticks.forEach(function (v, i) {
    out.push('<line x1="' + ml + '" y1="' + Y(v).toFixed(1) + '" x2="' + (W - mr) + '" y2="' + Y(v).toFixed(1) + '" stroke="#e4e9ec"/>');
    out.push('<text x="' + (ml - 8) + '" y="' + (Y(v) + 4).toFixed(1) + '" font-size="11" fill="#8695a0" text-anchor="end">' + tickLabels[i] + '</text>');
  });
  var xs = niceTicks(xmin, xmax, 6).filter(function (v) { return v >= xmin && v <= xmax; });
  xs.forEach(function (v) {
    out.push('<text x="' + X(v).toFixed(1) + '" y="' + (H - mb + 16) + '" font-size="11" fill="#8695a0" text-anchor="middle">' + v + '</text>');
  });
  out.push('<line x1="' + ml + '" y1="' + (H - mb) + '" x2="' + (W - mr) + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>');
  if (opts.unit) out.push('<text x="' + ml + '" y="12" font-size="11" fill="#5a6a76">' + opts.unit + '</text>');
  series.forEach(function (s, si) {
    var col = s.color || PALETTE[si % PALETTE.length];
    var segs = [], cur = [], mode = null;
    s.pts.forEach(function (p) {
      var y = p[0], v = p[1], pr = p[2] === true;
      if (v === null) { if (cur.length) { segs.push({ pts: cur, proj: mode }); cur = []; } mode = null; return; }
      if (mode === null) mode = pr;
      if (pr !== mode && cur.length) { segs.push({ pts: cur.slice(), proj: mode }); cur = [cur[cur.length - 1]]; mode = pr; }
      cur.push([y, v]);
    });
    if (cur.length) segs.push({ pts: cur, proj: mode });
    segs.forEach(function (seg) {
      if (seg.pts.length === 1) {
        out.push('<circle cx="' + X(seg.pts[0][0]).toFixed(1) + '" cy="' + Y(seg.pts[0][1]).toFixed(1) + '" r="2.5" fill="' + col + '"/>');
        return;
      }
      var d = seg.pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(' ');
      out.push('<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"' + (seg.proj ? ' stroke-dasharray="6 4"' : '') + '/>');
    });
    var lp = null; s.pts.forEach(function (p) { if (p[1] !== null) lp = p; });
    if (lp) out.push('<circle cx="' + X(lp[0]).toFixed(1) + '" cy="' + Y(lp[1]).toFixed(1) + '" r="3.4" fill="' + col + '"><title>' + (s.label || '') + ' ' + lp[0] + ': ' + inum(lp[1], 2) + '</title></circle>');
  });
  out.push('</svg>');
  return out.join('');
}
function barChart(opts) {
  var items = opts.items || [];
  var W = 900, rowH = 26, ml = opts.labelWidth || 200, mr = 120;
  var H = Math.max(60, items.length * rowH + 12);
  var max = opts.max || Math.max.apply(null, items.map(function (i) { return Math.abs(i.value) || 0; })) || 1;
  var out = ['<svg viewBox="0 0 ' + W + ' ' + H + '" direction="ltr" role="img" aria-label="' + (opts.aria || 'bars') + '">'];
  items.forEach(function (it, i) {
    var y = 6 + i * rowH, avail = W - ml - mr;
    var w = Math.max(1, Math.abs(it.value) / max * avail);
    var col = it.color || PALETTE[0];
    var txt = it.text || compact(it.value);
    var tx = ml + w + 6;
    var inside = tx + txt.length * 6.5 > W - 4;
    out.push('<text x="' + (ml - 8) + '" y="' + (y + 13) + '" font-size="12" fill="#2f404b" text-anchor="end">' + (it.label || '') + '</text>');
    out.push('<rect x="' + ml + '" y="' + y + '" width="' + avail + '" height="16" rx="3" fill="#eef2f4"/>');
    out.push('<rect x="' + ml + '" y="' + y + '" width="' + w.toFixed(1) + '" height="16" rx="3" fill="' + col + '"><title>' + (it.label || '') + ': ' + txt + '</title></rect>');
    if (inside) {
      out.push('<text x="' + (ml + w - 6) + '" y="' + (y + 12) + '" font-size="11" fill="#ffffff" text-anchor="end">' + txt + '</text>');
    } else {
      out.push('<text x="' + tx.toFixed(1) + '" y="' + (y + 12) + '" font-size="11" fill="#0f1d26" text-anchor="start">' + txt + '</text>');
    }
  });
  out.push('</svg>');
  return out.join('');
}
function stackedBars(opts) {
  /* opts.rows = [{label, parts:[{value,color,name}]}] ; opts.keys = legend */
  var rows = opts.rows || [], W = 900, rowH = 30, H = Math.max(60, rows.length * rowH + 26), ml = opts.labelWidth || 170, mr = 16;
  var totals = rows.map(function (r) { return r.parts.reduce(function (a, p) { return a + Math.max(0, p.value); }, 0); });
  var max = Math.max.apply(null, totals) || 1;
  var out = ['<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (opts.aria || 'stacked bars') + '">'];
  rows.forEach(function (r, i) {
    var y = 8 + i * rowH, x = ml, wsum = 0;
    out.push('<text x="' + (ml - 8) + '" y="' + (y + 14) + '" font-size="12" fill="#2f404b" text-anchor="end">' + r.label + '</text>');
    r.parts.forEach(function (p) {
      var w = Math.max(0, p.value) / max * (W - ml - mr);
      if (w <= 0) return;
      out.push('<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="17" fill="' + p.color + '"><title>' + (p.name || '') + ': ' + inum(p.value, 0) + '</title></rect>');
      x += w; wsum += p.value;
    });
    out.push('<text x="' + (x + 6) + '" y="' + (y + 14) + '" font-size="11" fill="#5a6a76">' + inum(wsum, 0) + '</text>');
  });
  out.push('</svg>');
  return out.join('');
}

/* ---------- small UI builders ---------- */
function expBox(o) {
  /* o = {what, analogy, where, why} all already localised strings */
  return '<details class="exp"><summary>' + (isAr() ? 'شرح مبسط' : 'Plain explanation') + '</summary><div class="body">' +
    '<p><b>' + t('what') + ':</b> ' + o.what + '</p>' +
    '<p><b>' + t('analogy') + ':</b> ' + o.analogy + '</p>' +
    '<p><b>' + t('where') + ':</b> ' + o.where + '</p>' +
    '<p><b>' + t('why') + ':</b> ' + o.why + '</p></div></details>';
}
function csvDownload(name, rows) {
  var csv = rows.map(function (r) { return r.map(function (c) {
    var s = (c === null || c === undefined) ? '' : String(c);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }).join(','); }).join('\r\n');
  var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
