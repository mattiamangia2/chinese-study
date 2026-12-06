import json,re
from wordfreq import get_frequency_dict as g
fr=g('zh')
d=json.load(open('/home/user/dl/t/package/data/cedict.json'))
bad=re.compile(r'^(surname|variant of|old variant|archaic variant|see |used in|Japanese variant|erhua variant|\(old\)|\(archaic\)|abbr\. for)',re.I)
best={}
for e in d:
    s=e['simplified']; p=e['pinyin']
    if not re.fullmatch(r'[㐀-鿿]{1,5}',s): continue
    if re.search(r'[A-Z]',p[:1]) : pass
    eng=[x for x in e['english'] if not bad.match(x)]
    if not eng: continue
    f=fr.get(s,0)
    if len(s)>1 and f<8e-7: continue
    if len(s)==1 and f<1e-7: continue
    key=(s,p.lower())
    txt='; '.join(eng)
    if len(txt)>90: txt=txt[:87].rsplit(' ',1)[0]+'…'
    if key in best: continue
    best[key]=[s,e['traditional'],p.replace('u:','v'),txt,round(f*1e7)]
L=sorted(best.values(),key=lambda x:-x[4])
print(len(L))
json.dump(L,open('/home/user/work/dict.json','w'),ensure_ascii=False,separators=(',',':'))
