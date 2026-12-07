import json
from strings import S,ORDER
from illus import scene
BG='#efe4cf';COL='#7a5a33'
def pl(s):return s
back=scene(COL,.6,2.6,bg=BG,parts='back',ms=(0.55,0.42))
wave=scene(COL,.45,2.4,bg=BG,parts='waves')
tower=scene(COL,.7,2.8,bg=BG,parts='tower',twb=336,tws=0.9)
fix=lambda s:s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ',1).replace('width="100%" height="100%"','width="1080" height="900"',1)
t=open('kart.tpl.js',encoding='utf-8').read()
t=t.replace('__STR__',json.dumps(S,ensure_ascii=False)).replace('__ORD__',json.dumps(ORDER)).replace('__BACK__',json.dumps(fix(back))).replace('__WAVE__',json.dumps(fix(wave))).replace('__TOWER__',json.dumps(fix(tower)))
open('/home/claude/kanaat-pos/menu/kart.js','w',encoding='utf-8').write(t)
print(len(t))
