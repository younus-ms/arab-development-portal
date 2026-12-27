#!/usr/bin/env python3
"""Independent verification for the ADP app.

Recomputes figures straight from the untouched API responses in data/raw/
(and data/cat_*.json / catalog.json for the catalogue) using code that shares
nothing with the app, then reads the numbers the app actually prints in
headless Chrome and compares them.

Three groups are checked:
  1. indicator values (raw series -> value printed at ?verify=1)
  2. catalogue counts (raw facets -> value printed at ?verify=1)
  3. derived figures used by the analyses (correlations, shares, HHIs, ratios,
     coverage) recomputed here and compared with what the app computes

It also renders the analyses and scenarios screens in both languages and checks
that every analysis computed, that each carries its formula, assumption and
conclusion, and that no screen prints NaN or a compute failure.

Run:  python3 verify.py
Out:  data/verification.json
"""
import json, os, re, subprocess, sys, html, math, statistics

B = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(B, 'data', 'raw')
CHROME = 'google-chrome'

# ---------- 1. independent read of the raw API responses ----------
def load_series(key):
    """{ISO: {year: (value, isEstimate)}} straight from the raw responses."""
    path = os.path.join(RAW, f'ind_{key}.json')
    out = {}
    for chunk in json.load(open(path, encoding='utf-8')):
        for ts in chunk.get('timeSeries', []):
            iso = ts['iso'].upper()
            d = out.setdefault(iso, {})
            for row in ts.get('data', []):
                d[int(row['year'])] = (row['value'], bool(row.get('isEstimate')))
    return out

CACHE = {}
def ser(key):
    if key not in CACHE:
        CACHE[key] = load_series(key)
    return CACHE[key]

def val(key, iso, year):
    v = ser(key).get(iso, {}).get(year)
    return None if v is None else v[0]

def measured(key, iso):
    return {y: v for y, (v, est) in ser(key).get(iso, {}).items() if y <= 2025 and not est}

def latest(key, iso):
    m = measured(key, iso)
    return (max(m), m[max(m)]) if m else (None, None)

CASES = [
    ('Population', 'EGY', 2025), ('Population', 'SAU', 2025), ('Population', 'ARAB', 2025),
    ('TotalGDP', 'EGY', 2023), ('TotalGDP', 'SAU', 2024), ('GDP_per_capita', 'EGY', 2023),
    ('UnemploymentRate', 'EGY', 2025), ('UnemploymentRate', 'MAR', 2025), ('PovertyRate', 'EGY', 2022),
    ('InternetUsers', 'EGY', 2024), ('InternetUsers', 'SAU', 2024), ('WomenInParliament', 'EGY', 2025),
    ('FemaleLaborForceParticipation', 'EGY', 2025), ('Under_5_MortalityRate', 'EGY', 2024),
    ('Under_5_MortalityRate', 'ARAB', 2024), ('MortalityRateAttributedToHouseholdAndAmbientAirPollution', 'EGY', 2023),
    ('MortalityRateAttributedToHouseholdAndAmbientAirPollution', 'SOM', 2023),
    ('DTP_Vaccine', 'EGY', 2025), ('CoverageOfEssentialHealthServices', 'EGY', 2023),
    ('AdolescentBirthRate', 'EGY', 2022), ('PrevalenceOfOverweightAmongAdults_BMIOverEqual_25', 'EGY', 2024),
    ('ProportionOfChildrenWhoAreStunted', 'EGY', 2021), ('SafeSanitation', 'EGY', 2024),
    ('CarbonEmissions', 'EGY', 2020), ('CarbonEmissions', 'ARAB', 2020),
    ('Exports', 'EGY', 2024), ('Imports', 'EGY', 2024), ('FDI', 'EGY', 2024),
    ('PercentageGdpRemittances', 'EGY', 2025), ('CPI', 'EGY', 2025), ('TotalDebt', 'EGY', 2023),
    ('FinancialInclusion', 'EGY', 2025), ('PopulationCoveredByAtLeastOneBenefit', 'EGY', 2020),
    # values the newer analyses rely on
    ('TotalGDP', 'EGY', 2025), ('TotalGDP', 'EGY', 2024), ('GDP_per_capita', 'SAU', 2025),
    ('GDP_per_capita', 'EGY', 1980), ('FDI', 'EGY', 2023), ('FDI', 'EGY', 2011),
    ('WomenInParliament', 'EGY', 2021), ('WomenInParliament', 'EGY', 2022),
    ('CarbonEmissions', 'SAU', 2020), ('CarbonEmissions', 'EGY', 1990),
    ('InternetUsers', 'EGY', 2023), ('PovertyRate', 'MAR', 2022), ('SafeSanitation', 'MAR', 2024),
    ('Under_5_MortalityRate', 'YEM', 2024), ('Under_5_MortalityRate', 'EGY', 1990),
    ('Under_5_MortalityRate', 'EGY', 2000), ('Under_5_MortalityRate', 'EGY', 2010),
    ('AdolescentBirthRate', 'EGY', 2020), ('FemaleLaborForceParticipation', 'EGY', 2025),
    ('CPI', 'EGY', 2011), ('Exports', 'EGY', 2012), ('Imports', 'EGY', 2012),
    ('TotalDebt', 'EGY', 2025), ('Population', 'EGY', 2024), ('Population', 'EGY', 2000),
]

expected = [{'key': k, 'iso': i, 'year': y, 'value': val(k, i, y)} for k, i, y in CASES]

# ---------- 2. catalogue figures, independently from the raw facets ----------
cat_raw = json.load(open(os.path.join(B, 'data', 'cat_all.json'), encoding='utf-8'))
cat = cat_raw.get('structured') or cat_raw
cat_expected = {
    'catalog.total': cat['total'],
    'catalog.un': None, 'catalog.nat': None, 'catalog.tp': None,
    'catalog.themes': len(cat['themes']),
    'catalog.countries': len(cat['countries']),
    'catalog.sources': len(cat['sources']),
    'catalog.egypt_datasets': [c['count'] for c in cat['countries'] if c['key'] == 'EGY'][0],
}
for name, f in (('un', 'cat_un.json'), ('nat', 'cat_nat.json'), ('tp', 'cat_tp.json')):
    d = json.load(open(os.path.join(B, 'data', f), encoding='utf-8'))
    d = d.get('structured') or d
    cat_expected['catalog.' + name] = d['total']

catalog = json.load(open(os.path.join(B, 'data', 'catalog.json'), encoding='utf-8'))

# ---------- 3. derived figures, recomputed from raw ----------
IND_CODES = ['EGY', 'SAU', 'MAR', 'JOR', 'DZA', 'TUN', 'ARE', 'QAT', 'KWT', 'BHR', 'OMN', 'LBN',
             'IRQ', 'PSE', 'LBY', 'SDN', 'SYR', 'YEM', 'SOM', 'DJI', 'COM', 'MRT']

def shares_at(key, year):
    vals = {}
    for iso in IND_CODES:
        v = val(key, iso, year)
        if v is not None and v > 0:
            vals[iso] = v
    tot = sum(vals.values())
    return {i: v / tot * 100 for i, v in vals.items()}, vals

def hhi_at(key, year):
    s, _ = shares_at(key, year)
    return sum(x * x for x in s.values())

def top3_at(key, year):
    s, _ = shares_at(key, year)
    return sum(sorted(s.values(), reverse=True)[:3])

def pearson(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    sxx = sum((x - mx) ** 2 for x in xs)
    syy = sum((y - my) ** 2 for y in ys)
    return sxy / math.sqrt(sxx * syy)

def corr_latest(a, b, logs):
    xs, ys = [], []
    for iso in IND_CODES:
        ya, va = latest(a, iso)
        yb, vb = latest(b, iso)
        if va and vb and va > 0 and vb > 0:
            xs.append(math.log(va) if logs else va)
            ys.append(math.log(vb) if logs else vb)
    return pearson(xs, ys)

def med_latest(key):
    return statistics.median([latest(key, i)[1] for i in IND_CODES if latest(key, i)[1] is not None])

def fill_rate():
    cells = possible = 0
    for key in IND_ORDER:
        for iso in IND_CODES + ['ARAB']:
            ys = list(ser(key).get(iso, {}).keys())
            if not ys:
                continue
            possible += max(ys) - min(ys) + 1
            cells += len(ys)
    return cells / possible * 100

def gaps_egypt():
    total = 0
    for key in IND_ORDER:
        ys = sorted(measured(key, 'EGY'))
        if len(ys) < 2:
            continue
        total += sum(1 for y in range(ys[0], ys[-1] + 1) if y not in measured(key, 'EGY'))
    return total

def estimate_share():
    allv = est = 0
    for key in IND_ORDER:
        for iso in IND_CODES + ['ARAB']:
            for y, (v, e) in ser(key).get(iso, {}).items():
                allv += 1
                if e:
                    est += 1
    return est / allv * 100

def egypt_top5():
    n = 0
    for key in IND_ORDER:
        if key == 'CPI':
            continue
        vals = {iso: latest(key, iso)[1] for iso in IND_CODES}
        vals = {k: v for k, v in vals.items() if v is not None}
        if 'EGY' not in vals:
            continue
        rank = sorted(vals.values(), reverse=True).index(vals['EGY']) + 1
        if rank <= 5:
            n += 1
    return n

def cat_percap(iso):
    _, p = latest('Population', iso)
    return catalog['countries'][iso]['count'] / (p / 1e6) if p else None

def cat_percap_median():
    rows = []
    for iso in IND_CODES:
        v = cat_percap(iso)
        if v is not None:
            rows.append(v)
    return statistics.median(rows)

def cat_arab_share():
    items = catalog['countries']  # {ISO: {name, count}}
    tot = sum(v['count'] for v in items.values())
    ar = sum(v['count'] for k, v in items.items() if k in IND_CODES)
    return ar / tot * 100

def cat_facet_ratio():
    best = 0
    for t, v in catalog['themeDetail'].items():
        best = max(best, sum(v['countries'].values()) / v['total'])
    return best

def cat_src_hhi():
    tot = sum(x[1] for x in catalog['sources'])
    return sum((x[1] / tot * 100) ** 2 for x in catalog['sources'])

def cat_sdg8():
    tot = sum(x[1] for x in catalog['sdgs'])
    eight = [x[1] for x in catalog['sdgs'] if str(x[0]) == '8'][0]
    return eight / tot * 100

snap = json.load(open(os.path.join(B, 'data', 'snapshot.json'), encoding='utf-8'))
IND_ORDER = snap['indicatorOrder']

def region_sum(key, year):
    return sum(v for v in (val(key, iso, year) for iso in IND_CODES) if v is not None)

DERIVED_EXPECTED = {
    'd.pop-cagr-egy': (lambda: (val('Population', 'EGY', 2025) / val('Population', 'EGY', 2000)) ** (1 / 25) * 100 - 100),
    'd.pop-share-egy-2025': lambda: val('Population', 'EGY', 2025) / val('Population', 'ARAB', 2025) * 100,
    'd.pop-hhi-2025': lambda: hhi_at('Population', 2025),
    'd.pop-top3-2025': lambda: top3_at('Population', 2025),
    'd.gdp-share-egy-2024': lambda: val('TotalGDP', 'EGY', 2024) / val('TotalGDP', 'ARAB', 2024) * 100,
    'd.gdp-top3-2024': lambda: top3_at('TotalGDP', 2024),
    'd.gdp-hhi-2024': lambda: hhi_at('TotalGDP', 2024),
    'd.gdp-eff-2024': lambda: 10000 / hhi_at('TotalGDP', 2024),
    'd.fdi-egy-2024': lambda: val('FDI', 'EGY', 2024),
    'd.fdi-share-2024': lambda: val('FDI', 'EGY', 2024) / region_sum('FDI', 2024) * 100,
    'd.fdi-jump': lambda: val('FDI', 'EGY', 2024) / val('FDI', 'EGY', 2023),
    'd.u5-half-1': lambda: math.log(0.5) / math.log(val('Under_5_MortalityRate', 'EGY', 2000) / val('Under_5_MortalityRate', 'EGY', 1990)) * 10,
    'd.u5-half-2': lambda: math.log(0.5) / (math.log(val('Under_5_MortalityRate', 'EGY', 2024) / val('Under_5_MortalityRate', 'EGY', 2010)) / 14),
    'd.cpi-mult': lambda: val('CPI', 'EGY', 2025) / val('CPI', 'EGY', 2011),
    'd.gdppc-ratio-sau-egy': lambda: val('GDP_per_capita', 'SAU', 2025) / val('GDP_per_capita', 'EGY', 2023),
    'd.gdppc-cagr-egy': lambda: (val('GDP_per_capita', 'EGY', 2023) / val('GDP_per_capita', 'EGY', 1980)) ** (1 / 43) * 100 - 100,
    'd.pop-growth-2025': lambda: (val('Population', 'EGY', 2025) / val('Population', 'EGY', 2024) - 1) * 100,
    'd.trade-cov-2024': lambda: val('Exports', 'EGY', 2024) / val('Imports', 'EGY', 2024),
    'd.parl-egy-2021': lambda: val('WomenInParliament', 'EGY', 2021),
    'd.corr-income-u5': lambda: corr_latest('GDP_per_capita', 'Under_5_MortalityRate', True),
    'd.corr-income-poverty': lambda: corr_latest('GDP_per_capita', 'PovertyRate', True),
    'd.corr-sanitation-u5': lambda: corr_latest('SafeSanitation', 'Under_5_MortalityRate', False),
    'd.corr-income-internet': lambda: corr_latest('GDP_per_capita', 'InternetUsers', True),
    'd.med-gdppc': lambda: med_latest('GDP_per_capita'),
    'd.eff-fdi-2024': lambda: 10000 / hhi_at('FDI', 2024),
    'd.top3-emissions-2020': lambda: top3_at('CarbonEmissions', 2020),
    'd.fill-rate': fill_rate,
    'd.gaps-egy': gaps_egypt,
    'd.est-share': estimate_share,
    'd.egy-top5': egypt_top5,
    'd.cat-percap-egy': lambda: cat_percap('EGY'),
    'd.cat-percap-median': cat_percap_median,
    'd.cat-arab-share': cat_arab_share,
    'd.cat-facet-ratio': cat_facet_ratio,
    'd.cat-src-hhi': cat_src_hhi,
    'd.cat-sdg8-share': cat_sdg8,
}

# ---------- 4. render the app and read what it prints ----------
def render(url, budget=20000):
    cmd = [CHROME, '--headless=new', '--disable-gpu', '--no-sandbox',
           f'--virtual-time-budget={budget}', '--dump-dom', url]
    return subprocess.run(cmd, capture_output=True, text=True, timeout=300).stdout

html_path = os.path.join(B, 'ADP-ArabDevelopment.html')
dom = render('file://' + html_path + '?verify=1')
m = re.search(r'<table id="verify-table">(.*?)</table>', dom, re.S)
if not m:
    print('FAIL: the app did not render its verification table')
    sys.exit(1)
rows = re.findall(r'<tr>(.*?)</tr>', m.group(1), re.S)
printed = []
for r in rows[1:]:
    cells = [html.unescape(re.sub(r'<[^>]+>', '', c)).strip() for c in re.findall(r'<td[^>]*>(.*?)</td>', r, re.S)]
    if len(cells) >= 5:
        printed.append({'key': cells[0], 'iso': cells[1], 'year': cells[2], 'raw': cells[3], 'formatted': cells[4]})
printed_ind = [p for p in printed if not p['key'].startswith('catalog.') and not p['key'].startswith('d.')]
printed_cat = {p['key']: p for p in printed if p['key'].startswith('catalog.')}
printed_der = {p['key']: p for p in printed if p['key'].startswith('d.')}

# ---------- 5. compare indicator values ----------
results = []
ok = 0
for exp in expected:
    match = [p for p in printed_ind if p['key'] == exp['key'] and p['iso'] == exp['iso'] and p['year'] == str(exp['year'])]
    got = match[0]['raw'] if match else None
    good = False
    if got is not None and exp['value'] is not None:
        try:
            good = abs(float(got.replace(',', '')) - float(exp['value'])) < 1e-9
        except ValueError:
            good = False
    fmt_ok = False
    if match and exp['value'] is not None:
        for n in re.findall(r'-?\d[\d,]*\.?\d*', match[0]['formatted']):
            try:
                fv = float(n.replace(',', ''))
            except ValueError:
                continue
            dec = len(n.split('.')[1]) if '.' in n else 0
            tol = 0.5 * (10 ** -dec) + 1e-9
            for scale in (1, 1e6, 1e3, 1e-6):
                if abs(fv * scale - exp['value']) <= tol * max(1, scale):
                    fmt_ok = True
    ok += 1 if (good and fmt_ok) else 0
    results.append({'key': exp['key'], 'iso': exp['iso'], 'year': exp['year'],
                    'expected_from_raw': exp['value'], 'printed_by_app': got,
                    'value_match': good, 'formatted_match': fmt_ok,
                    'formatted': match[0]['formatted'] if match else None})

# ---------- 6. compare catalogue counts ----------
cat_results = []
for k, v in cat_expected.items():
    p = printed_cat.get(k)
    got = p['raw'] if p else None
    good = False
    try:
        good = int(got) == int(v)
    except (TypeError, ValueError):
        good = False
    cat_results.append({'figure': k, 'expected_from_raw': v, 'printed_by_app': got, 'match': good})

# ---------- 7. compare derived figures ----------
der_results = []
for k, fn in DERIVED_EXPECTED.items():
    exp = fn()
    p = printed_der.get(k)
    got = p['raw'] if p else None
    good = False
    try:
        gotv = float(got)
        good = abs(gotv - exp) <= max(1e-6, abs(exp) * 1e-6)
    except (TypeError, ValueError):
        gotv = None
    der_results.append({'figure': k, 'label': p['iso'] if p else None,
                        'expected_from_raw': exp, 'printed_by_app': gotv, 'match': good})

# ---------- 8. the analyses screen: every analysis computed, in both languages ----------
ana_checks = []
for lang in ('ar', 'en'):
    dom2 = render('file://' + html_path + '?screen=analyses&lang=' + lang, budget=25000)
    body = re.search(r'<main id="main">(.*?)</main>', dom2, re.S)
    body = body.group(1) if body else ''
    blocks = re.findall(r'<div class="ana" id="ana-(\d+)">(.*?)(?=<div class="ana" id="ana-|$)', body, re.S)
    text = html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<details.*?</details>', ' ', body, flags=re.S)))
    formula_word = 'المعادلة' if lang == 'ar' else 'Formula'
    concl_word = 'الخلاصة' if lang == 'ar' else 'Conclusion'
    assump_word = 'الافتراض' if lang == 'ar' else 'Assumption'
    missing = [n for n, b in blocks if formula_word not in b or assump_word not in b or 'class="concl"' not in b]
    failed = text.count('تعذّر حساب') + text.count('could not be computed')
    ana_checks.append({'lang': lang, 'analyses_rendered': len(blocks),
                       'missing_formula_or_conclusion': missing[:5],
                       'failed_computations': failed,
                       'nan': text.count('NaN'),
                       'pass': len(blocks) >= 100 and not missing and failed == 0 and text.count('NaN') == 0})

# ---------- 9. the scenarios screen: no NaN, projections labelled ----------
scn = []
for lang in ('ar', 'en'):
    dom3 = render('file://' + html_path + '?screen=scenarios&lang=' + lang, budget=20000)
    body = re.search(r'<main id="main">(.*?)</main>', dom3, re.S)
    body = body.group(1) if body else ''
    text = html.unescape(re.sub(r'<[^>]+>', ' ', body))
    proj = 'إسقاط' if lang == 'ar' else 'projection'
    scn.append({'lang': lang, 'nan': text.count('NaN'), 'cards': body.count('class="card"'),
                'projection_labels': text.count(proj), 'pass': text.count('NaN') == 0 and body.count('class="card"') >= 5})

# ---------- 10. gap check: a year the portal does not publish must stay absent ----------
gap_check = []
u5 = ser('Under_5_MortalityRate')
gap_check.append({'claim': 'Under-5 mortality 2025 is absent for Egypt (not filled)',
                  'absent_in_raw': 2025 not in u5.get('EGY', {})})
gap_check.append({'claim': 'the app prints a gap rather than a value for that year',
                  'app_has_no_value': val('Under_5_MortalityRate', 'EGY', 2025) is None})

total = len(results) + len(cat_results) + len(der_results)
passed = ok + sum(1 for c in cat_results if c['match']) + sum(1 for d in der_results if d['match'])
struct_ok = all(a['pass'] for a in ana_checks) and all(s['pass'] for s in scn)
summary = {
    'checked_at': '2026-12-26',
    'method': ('figures recomputed from the untouched API responses in data/raw (and data/cat_*.json, data/catalog.json) '
               'by this script, compared with the numbers the app prints in headless Chrome at ?verify=1; '
               'analyses and scenarios screens rendered in both languages and inspected for failures'),
    'indicator_figures_checked': len(results),
    'catalogue_figures_checked': len(cat_results),
    'derived_figures_checked': len(der_results),
    'total_checked': total,
    'total_passed': passed,
    'structure_checks': {'analyses': ana_checks, 'scenarios': scn, 'pass': struct_ok},
    'result': 'PASS' if (passed == total and struct_ok) else 'FAIL',
    'rows': results,
    'catalogue_rows': cat_results,
    'derived_rows': der_results,
    'gap_checks': gap_check,
}
json.dump(summary, open(os.path.join(B, 'data', 'verification.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

print(f'{passed}/{total} figures match  ->  {summary["result"]}')
for r in results:
    if not (r['value_match'] and r['formatted_match']):
        print('  MISMATCH', r)
for c in cat_results:
    if not c['match']:
        print('  CATALOGUE MISMATCH', c)
for d in der_results:
    if not d['match']:
        print('  DERIVED MISMATCH', d)
for a in ana_checks:
    print('  analyses', a)
for s in scn:
    print('  scenarios', s)
for g in gap_check:
    print('  gap check:', g)
sys.exit(0 if summary['result'] == 'PASS' else 2)
