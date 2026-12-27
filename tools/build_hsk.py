"""Adds the words and grammar rules up to HSK 3 that are not in the lectures yet.
Run it after builddata.py (or alone, it replaces its own part). Needs opencc-python-reimplemented.

Sources in tools/hsk/:
  levels.txt       the official word list of the 2025 HSK syllabus (the one used in exams since 13 December 2026), levels 1-3
  words1-4.txt     word|pinyin|english|type|picture|example|example pinyin|example english   (# = topic)
  rules.txt        # level | rule, > explanation, then example|pinyin|english|note

Words that are already in a lecture are left out here, so when a lecture covers one of them, just add it to
vocabulary.csv: it moves to that lecture by itself. New words get lec 101 / 102 / 103 = HSK 1 / 2 / 3.
Every word on the official list gets hsk: 1, 2 or 3."""
import glob, json, os, re
from opencc import OpenCC
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = lambda *p: os.path.join(root, 'tools', 'hsk', *p)
cc = OpenCC('s2tw')
# single characters the converter cannot guess without a sentence
FIX = {'面': '麵', '周': '週', '干': '乾', '游': '游', '衣服干了吗？': '衣服乾了嗎？', '商场里人很多。': '商場裡人很多。'}
trad = lambda s: FIX.get(s) or cc.convert(s)
data = lambda n: os.path.join(root, 'data', n + '.json')
load = lambda n: json.load(open(data(n), encoding='utf-8'))
def save(n, o): json.dump(o, open(data(n), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)

level = {}
for l in open(src('levels.txt'), encoding='utf-8'):
    if l.startswith('#'): n = int(l[1:])
    else:
        for w in l.split(): level.setdefault(w, n)

words = [w for w in load('words') if w['lec'] < 100]
have = set()
for w in words:
    parts = [w['s']] + ([p for p in re.split(r'[ /()]+', w['s']) if p] if '…' not in w['s'] else [])
    have.update(parts)
    lv = [level[p] for p in parts if p in level]
    w.pop('hsk', None)
    if lv: w['hsk'] = min(lv)
new, topic = [], None
for f in sorted(glob.glob(src('words*.txt'))):
    for l in open(f, encoding='utf-8'):
        l = l.rstrip('\n')
        if l.startswith('#'): topic = l[1:].strip()
        elif l:
            p = l.split('|')            # the picture may contain | itself
            s, py, en, typ = p[:4]; xs, xp, xe = p[-3:]
            if s in have: continue
            lv = level.get(s, 2)
            new.append(dict(p=py, e=en, s=s, t=trad(s), type=typ, lec=100 + lv, topic=topic,
                            ex=dict(p=xp, e=xe, s=xs, t=trad(xs)), fix='', hsk=lv))
new.sort(key=lambda w: w['lec'])        # stable: topics keep their order inside a level
words += new
for i, w in enumerate(words): w['id'] = i
save('words', words)

rules = [r for r in load('rules') if 'hsk' not in r]
for l in open(src('rules.txt'), encoding='utf-8'):
    l = l.strip()
    if l.startswith('#'): lv, title = [x.strip() for x in l[1:].split('|', 1)]; how = ''
    elif l.startswith('>'): how = l[1:].strip()
    elif l:
        p = l.split('|')
        rules.append(dict(rule=title, p=p[1], e=p[2], s=p[0], t=trad(p[0]), note=p[3] if len(p) > 3 else '', how=how, hsk=int(lv)))
save('rules', rules)

known = {w['s'] for w in words} | have
alias = {'边', '第', '好玩儿', '些', '有时'}    # in the app inside another word (这边, 第一, 好玩, 一些, 有时候)
print(len(new), 'new words:', {n: sum(w['hsk'] == n for w in new) for n in (1, 2, 3)}, '| official words not in the app:', [w for w in level if w not in known and w not in alias])
