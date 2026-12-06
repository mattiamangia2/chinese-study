import csv,json,re,sys
sys.path.insert(0,'/home/user/work')
from opencc import OpenCC
from sentences import S
cc=OpenCC('s2twp')
OUT='/home/user/chinese-study/data/'
words=[]
for r in csv.DictReader(open('/mnt/project-files/data/vocabulary_clean.csv',encoding='utf-8-sig')):
    words.append(dict(p=r['pinyin'],e=r['english'],s=r['simplified'],t=r['traditional'],type=r['type'],lec=int(r['lecture']) if r['lecture'] else 0,topic=r['topic'],
      ex=dict(p=r['example_pinyin'],e=r['example_english'],s=r['example_simplified'],t=r['example_traditional']) if r['example_simplified'] else None,fix=r['what_i_fixed']))
basics=[("wǒ","I, me","我"),("nǐ","you","你"),("tā","he, him","他"),("wǒmen","we, us","我们"),("shì","to be","是"),("yǒu","to have; there is","有"),("méiyǒu","not have; there isn't","没有"),
("qù","to go","去"),("chī","to eat","吃"),("hěn","very","很"),("hǎo","good","好"),("ma","question particle (yes/no)","吗"),("bù","not","不"),("nà","that","那"),("nàr","there","那儿"),
("nǎlǐ","where","哪里"),("qǐngwèn","excuse me, may I ask","请问"),("tiān","day; sky","天"),("bàba","dad","爸爸"),("māma","mom","妈妈"),("hé","and (joins nouns)","和"),("yě","also, too","也"),("dōu","all, both","都"),("gè","general measure word","个"),("liǎng","two (before a measure word)","两"),
("jǐ","how many (small numbers)","几"),("suì","years old","岁"),("zì","character, word","字"),("kāfēi","coffee","咖啡"),("gǒu","dog","狗"),("yuè","month","月"),("xīngqī","week","星期"),
("nián","year","年"),("kuài","yuan (money, spoken); fast","块"),("niúròu","beef","牛肉"),("chuān","to wear, put on","穿"),("tuō","to take off","脱"),("děng","to wait","等"),
("zěnme","how","怎么"),("zhège","this one","这个"),("nàge","that one","那个"),("le","(change of situation)","了"),
("yī","one","一"),("èr","two","二"),("sān","three","三"),("sì","four","四"),("wǔ","five","五"),("liù","six","六"),("qī","seven","七"),("bā","eight","八"),("jiǔ","nine","九"),("shí","ten","十"),("líng","zero","零"),("méi","not (did not; is not doing)","没"),("xièxie","thank you","谢谢"),("tā","it (animals, things)","它")]
have={w['s'] for w in words}
for p,e,s in basics:
    if s in have: continue
    have.add(s)
    words.append(dict(p=p,e=e,s=s,t=cc.convert(s),type='',lec=1,topic='basics',ex=None,fix='added: basic word used in your examples'))
from hints import HINTS
for i,w in enumerate(words):
    w['id']=i
    if w['s'] in HINTS: w['hint']=HINTS[w['s']]
# segmentation
D=json.load(open('/home/user/work/dict.json'))
dd={}
for x in D: dd.setdefault(x[0],x)
known={}
for w in words:
    for part in re.split(r'[ /()]+',w['s']):
        if part: known.setdefault(part,w['id'])
def seg(text):
    i=0;used=set();new=[]
    while i<len(text):
        ch=text[i]
        if not re.match(r'[㐀-鿿]',ch): i+=1;continue
        m=None
        for L in range(6,0,-1):
            c=text[i:i+L]
            if c in known: m=('k',c);break
        if not m:
            for L in range(5,0,-1):
                c=text[i:i+L]
                if c in dd: m=('n',c);break
        if not m: m=('n',ch)
        c=m[1]
        if m[0]=='k': used.add(known[c])
        elif c not in [n['s'] for n in new]:
            x=dd.get(c); new.append(dict(s=c,t=cc.convert(c),p=x[2] if x else '',e=x[3] if x else ''))
        i+=len(c)
    return sorted(used),new
sents=[]
for k,(sit,s,p,e) in enumerate(S):
    u,n=seg(s); sents.append(dict(id=k,sit=sit,s=s,t=cc.convert(s),p=p,e=e,words=u,new=n))
cov=set(i for x in sents for i in x['words'])
missing=[w['s'] for w in words if w['id'] not in cov and w['lec']>1]
print('uncovered:',missing)
print('new words:',sorted({n['s'] for x in sents for n in x['new']}))
rules=[]
for r in csv.DictReader(open('/mnt/project-files/data/rules_clean.csv',encoding='utf-8-sig')):
    rules.append(dict(rule=r['rule'],p=r['sentence_pinyin'],e=r['sentence_english'],s=r['sentence_simplified'],t=r['sentence_traditional'],note=r['note']))
import os; os.makedirs(OUT,exist_ok=True)
for name,obj in [('words',words),('sentences',sents),('rules',rules)]:
    json.dump(obj,open(OUT+name+'.json','w'),ensure_ascii=False,indent=0)
import shutil; shutil.copy('/home/user/work/dict.json',OUT+'dict.json')
