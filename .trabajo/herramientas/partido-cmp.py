import json,sys,re
def load(f):
    t=open(f).read(); i=t.index('{'); return json.loads(t[i:t.rindex('}')+1])
for s in ['previa','alineaciones']:
  for w in ['390','1280']:
    m=load(f'cap/m-{s}-{w}.json'); j=load(f'cap/j-{s}-{w}.json')
    print('=====',s,w)
    for k in m:
        if k=='st':
            for kk in m[k]:
                if m[k][kk]!=j[k].get(kk): print('  st',kk,'\n     M',m[k][kk],'\n     J',j[k].get(kk))
        elif m[k]!=j.get(k): print(' ',k.ljust(18),'M',m[k],' J',j.get(k))
