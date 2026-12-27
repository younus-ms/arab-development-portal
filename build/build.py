import json, os, re, sys

B = '.'
shell = open(f'{B}/build/shell.html', encoding='utf-8').read()
snap = open(f'{B}/data/snapshot.json', encoding='utf-8').read()

# guard: nothing in the data may close the script tag
assert '</script' not in snap.lower(), 'snapshot contains </script'
json.loads(snap)

ana = '\n'.join(open(f'{B}/build/{f}', encoding='utf-8').read() for f in ['ana1.js', 'ana2.js', 'ana3.js', 'ana4.js', 'ana5.js', 'ana6.js', 'ana7.js', 'ana8.js', 'ana9.js'])
app = '\n'.join(open(f'{B}/build/{f}', encoding='utf-8').read() for f in ['app1.js', 'app2.js', 'app4.js', 'app3.js'])
for part, name in ((ana, 'ana'), (app, 'app')):
    assert '</script' not in part.lower(), name + ' contains </script'

out = shell.replace('__DATA__', snap).replace('__ANA__', ana).replace('__APP__', app)
target = f'{B}/ADP-ArabDevelopment.html'
open(target, 'w', encoding='utf-8').write(out)
print('wrote', target, os.path.getsize(target), 'bytes')
print('analyses defined:', len(re.findall(r"push\(S[A-L]", ana)))
