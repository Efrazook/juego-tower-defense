import base64,json
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
s=open('tpl4.html').read();m=json.load(open('maps.json'))
rd=lambda ps:[[[round(v,2) for v in q] for q in p] for p in ps]
s=s.replace('@DATA@',json.dumps([dict(props=x[1],river=x[2],roads=rd(x[3]),img=x[0]) for x in m]))
for k,p in dict(FONT='../concepto/f/package/files/lilita-one-latin-400-normal.woff2',TORRE='torre.webp',CANON='canon.webp',TORRE2='torre2.webp',ARQUERO='arquero.webp',I1='i1.webp',I2='i2.webp').items(): s=s.replace('@'+k+'@',b(p))
open('index.html','w').write(s)
