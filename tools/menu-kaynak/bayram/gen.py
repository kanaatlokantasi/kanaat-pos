import json,re,os,collections
import sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import data
import os
HERE=os.path.dirname(os.path.abspath(__file__))
SRC=os.path.join(HERE,'../../../menu/img/flags/')
def palette(cc):
    if cc=='AF': return None,['#2e7d32','#d9677a','#e9b949']
    if cc=='*ZH': return None,['#d7262e','#e9b949','#b3121b']
    s=open(SRC+cc.lower()+'.svg').read()
    cols=[c.lower() for c in re.findall(r'fill="(#[0-9a-fA-F]{3,6})"',s)]
    def lum(c):
        c=c.lstrip('#');c=''.join(x*2 for x in c) if len(c)==3 else c
        r,g,b=(int(c[i:i+2],16)/255 for i in (0,2,4));return .2126*r+.7152*g+.0722*b
    cols=[c for c in cols if 0.03<lum(c)<0.9]
    seen=[];[seen.append(c) for c in cols if c not in seen]
    if len(seen)<2: seen+=['#c9a227']
    return cc.lower(),seen[:3]
OUT=[]
for d,cc,n,g in data.H:
    fl,pal=palette(cc)
    OUT.append({"d":d,"c":cc,"f":fl,"p":pal,"n":n,"g":g})
js="const BAYRAM=%s;\nconst BAYG=%s;\nconst BAYHOME=%s;\n"%(json.dumps(OUT,ensure_ascii=False),json.dumps(data.G,ensure_ascii=False),json.dumps(data.HOME))
js+='\n'+open(os.path.join(HERE,'card.js'),encoding='utf-8').read()
open(os.path.join(HERE,'../../../menu/bayram.js'),'w',encoding='utf-8').write('// Kanaat QR menü – milli bayram kartları (kaynak: tools/menu-kaynak/bayram, python3 gen.py)\n'+js)
print(len(OUT))
