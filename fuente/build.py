import base64,json
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
s=open('tpl5.html').read();m=json.load(open('maps.json'))
rd=lambda ps:[[[round(v,2) for v in q] for q in p] for p in ps]
s=s.replace('@START@',"[[4.5,4.6,'cristal'],[3.9,6.2,'flecha'],[6.9,8.2,'hongo'],[4.9,10.4,'canon']]:[[5.5,4,'flecha'],[7.9,4.4,'hongo'],[10.3,5,'canon'],[4.9,6,'cristal']]")
s=s.replace('@DATA@',json.dumps([dict(props=x[1],river=x[2],roads=rd(x[3]),img=x[0]) for x in m]))
for k,p in dict(FONT='../concepto/f/package/files/lilita-one-latin-400-normal.woff2',TORRE='torre_s.webp',CANON='canon_s.webp',TORRE2='torre2_s.webp',ARQUERO='arquero_s.webp',TORRE3='torre3.webp',TORRE4='torre4.webp',HONGO='hongo.webp',CRISTAL='cristal.webp',I3='i3.webp',I4='i4.webp',I1='i1.webp',I2='i2.webp').items(): s=s.replace('@'+k+'@',b(p))
open('index.html','w').write(s)
