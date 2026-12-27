import json, glob, os

OUT = '.'
os.makedirs(OUT, exist_ok=True)

def load(p):
    d = json.load(open(p))
    return d.get('structured') or d

scopes = {
    'all': load('/tmp/cat_all.json'),
    'un': load('/tmp/cat_un.json'),
    'nat': load('/tmp/cat_nat.json'),
    'tp': load('/tmp/cat_tp.json'),
}

AR_THEME = {
    'Banking and Finance': 'المصارف والتمويل', 'Education': 'التعليم', 'Health': 'الصحة',
    'Gender': 'النوع الإجتماعي', 'Environment': 'البيئة', 'Labor and Employment': 'العمل والتوظيف',
    'Trade': 'التجارة', 'Macroeconomy': 'الاقتصاد الكلي', 'Demography': 'ديموغرافيا',
    'ICT': 'تكنولوجيا المعلومات والاتصالات', 'Urbanization': 'التوسع الحضري',
    'Water and Food Security': 'الأمن المائي والغذائي', 'Governance': 'الحَوكمة',
    'Energy': 'الطاقة', 'Poverty': 'الفقر', 'Youth': 'الشباب',
}

cat = {'fetched': '2026-12-26', 'scopes': {}, 'themes': {}, 'countries': {},
       'sdgs': [], 'sources': [], 'projects': [], 'themeDetail': {}}

for k, d in scopes.items():
    cat['scopes'][k] = {
        'total': d['total'],
        'themes': {t['id']: t['count'] for t in d['themes']},
        'sources': [[s.get('name') or s.get('id'), s['count']] for s in d['sources']],
        'projects': [[p.get('name') or p.get('id'), p['count']] for p in d['projects']],
        'countries': {c['key']: c['count'] for c in d['countries']},
        'sdgs': {s['id']: s['count'] for s in d['sdgs']},
    }

cat['themes'] = {t['id']: {'count': t['count'], 'ar': AR_THEME.get(t['id'], t['id'])}
                 for t in scopes['all']['themes']}
cat['countries'] = {c['key']: {'name': c['name'], 'count': c['count']}
                    for c in scopes['all']['countries']}
cat['sdgs'] = [[s['id'], s['count']] for s in scopes['all']['sdgs']]
cat['sources'] = [[s.get('name') or s.get('id'), s['count']] for s in scopes['all']['sources']]
cat['projects'] = [[p.get('name') or p.get('id'), p['count']] for p in scopes['all']['projects']]

for f in sorted(glob.glob('/tmp/th/*.json')):
    d = load(f)
    if not d:
        continue
    name = d['theme']
    pages = d['pages']
    p1 = pages[0]
    cat['themeDetail'][name] = {
        'total': p1['total'],
        'countries': dict(p1['countries']),
        'sdgs': dict(p1['sdgs']),
        'sources': p1['sources'],
        'projects': p1['projects'],
        'sample': [it for pg in pages for it in pg['items']],
    }

json.dump(cat, open(f'{OUT}/catalog.json', 'w'), ensure_ascii=False)

print('scopes', {k: v['total'] for k, v in cat['scopes'].items()})
print('sum3', sum(cat['scopes'][k]['total'] for k in ('un', 'nat', 'tp')), 'all', cat['scopes']['all']['total'])
print('themes', len(cat['themes']), 'countries', len(cat['countries']), 'sources', len(cat['sources']))
print('themeDetail', len(cat['themeDetail']), 'sample items', sum(len(v['sample']) for v in cat['themeDetail'].values()))
print('theme sum', sum(v['count'] for v in cat['themes'].values()))
per = {}
for v in cat['themeDetail'].values():
    for it in v['sample']:
        per[it['p']] = per.get(it['p'], 0) + 1
print('sample periodicity', per)
print('multi-country in sample', sum(1 for v in cat['themeDetail'].values() for it in v['sample'] if it['nc'] > 1))
