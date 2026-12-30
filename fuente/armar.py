# Junta todo en un solo index.html. Uso: python3 armar.py
import base64,json
b=lambda p:base64.b64encode(open(p,'rb').read()).decode();t=lambda p:open(p,encoding='utf-8').read()
m=json.load(open('maps.json'));rd=lambda ps:[[[round(v,2) for v in q] for q in p] for p in ps]
data=json.dumps([dict(props=x[1],river=x[2],roads=rd(x[3]),img=x[0]) for x in m])
imgs=json.dumps([b(p+'.webp') for p in('torre_s','torre2_s','torre3','torre4','canon_s','arquero_s','hongo','cristal','objetos')])
hojas=json.dumps({n:dict(json.load(open(f'e_{n}.json')),img=b(f'e_{n}.webp')) for n in('rata','jabali','escarabajo','ciervo','cuervo','sapo','oso','rey')})
js=t('reglas.js').split("if (typeof module")[0]+'const DATA='+data+',IMGS='+imgs+',HOJAS='+hojas+';\n'+t('principal.js').replace('/*DIBUJO*/',t('dibujo.js')).replace('/*MUNDO*/',t('mundo.js'))
shop=''.join(f'<button id="{k}"><img alt="" src="data:image/webp;base64,{b(i+".webp")}"><span>{n}<span class="cost">{p}</span></span></button>' for k,i,n,p in(('flecha','i2','Flechas',70),('canon','i1','Miel',100),('hongo','i3','Hongo',90),('cristal','i4','Cristal',140)))
open('index.html','w',encoding='utf-8').write(t('base.html').replace('@FONT@',b('lilita.woff2')).replace('@SHOP@',shop).replace('@JS@',js))
