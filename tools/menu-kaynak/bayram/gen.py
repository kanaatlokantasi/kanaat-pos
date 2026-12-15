import json,re,os,collections
import sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import data
import os
HERE=os.path.dirname(os.path.abspath(__file__))
SRC=os.path.join(HERE,'../../../menu/img/flags/')
PAL=json.load(open(os.path.join(HERE,'palettes.json')))
def snap(c):
    r,gg,b=(int(c[k:k+2],16) for k in (1,3,5))
    if min(r,gg,b)>205: return '#ffffff'
    if max(r,gg,b)<45: return '#000000'
    return c
def palette(cc):
    if cc=='AF': return None,['#2e7d32','#d9677a','#e9b949']
    if cc=='*ZH': return None,['#d7262e','#e9b949','#b3121b']
    OVR={'CN':['#ee1c25','#ffde00'],'MA':['#c1272d','#006233']}  # küçük yıldızlar alan eşiğinin altında kalıyor
    return cc.lower(),OVR.get(cc) or [snap(x.split(':')[0]) for x in PAL[cc.lower()]]
OUT=[]
for d,cc,n,g in data.H:
    fl,pal=palette(cc)
    OUT.append({"d":d,"c":cc,"f":fl,"p":pal,"n":n,"g":g})
js="const BAYRAM=%s;\nconst BAYG=%s;\nconst BAYHOME=%s;\n"%(json.dumps(OUT,ensure_ascii=False),json.dumps(data.G,ensure_ascii=False),json.dumps(data.HOME))
js+='\n'+open(os.path.join(HERE,'card.js'),encoding='utf-8').read()
open(os.path.join(HERE,'../../../menu/bayram.js'),'w',encoding='utf-8').write('// Kanaat QR menü – milli bayram kartları (kaynak: tools/menu-kaynak/bayram, python3 gen.py)\n'+js)
print(len(OUT))
