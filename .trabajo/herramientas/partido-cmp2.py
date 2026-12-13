import json,sys
def load(f):
    t=open(f).read(); i=t.index('{'); return json.loads(t[i:t.rindex('}')+1])
for w in sys.argv[1:]:
    m=load(f'cap/mm-{w}.json'); j=load(f'cap/jm-{w}.json'); print('=====',w)
    for k in m:
        if k=='st':
            for kk in m[k]:
                if m[k][kk]!=j[k].get(kk): print('  st',kk,'\n     M',m[k][kk],'\n     J',j[k].get(kk))
        elif m[k]!=j.get(k): print(' ',k.ljust(8),'M',m[k],' J',j.get(k))
