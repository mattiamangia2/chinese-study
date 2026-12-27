"""Copy stroke data for every character in data/words.json and data/families.json from the hanzi-writer-data npm package.
Usage: npm pack hanzi-writer-data && tar xzf hanzi-writer-data-*.tgz && python3 tools/strokes.py package/"""
import json, os, re, shutil, sys
src = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
words = json.load(open(os.path.join(root, 'data/words.json')))
words += [w for f in json.load(open(os.path.join(root, 'data/families.json'))) for w in f['words']]
chars = {c for w in words for c in w['s'] + w['t'] if re.match(r'[㐀-鿿]', c)}
missing = []
for c in sorted(chars):
    f = os.path.join(src, c + '.json')
    if os.path.exists(f): shutil.copy(f, os.path.join(root, 'data/strokes', c + '.json'))
    else: missing.append(c)
print(len(chars), 'characters; missing:', ''.join(missing))
