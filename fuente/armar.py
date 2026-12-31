# Junta todo en un solo index.html. Uso: python3 armar.py
import base64,json
b=lambda p:base64.b64encode(open(p,'rb').read()).decode();t=lambda p:open(p,encoding='utf-8').read()
data=open('mapa.json').read()
imgs=json.dumps([b(p+'.webp') for p in('canon_s','arquero_s','hongo','cristal','objetos','hechicero','arbol')])
dib=json.dumps({k:[b(f't_{k}{n}.webp') for n in range(4)] for k in('flecha','canon','hongo','cristal','cuartel','hielo')});filas=json.dumps({k:b(f'fila_{k}.webp') for k in('flecha','canon','hongo','cristal','cuartel','hielo','arbol')})
meds=json.dumps({k+n:b(f'p_{k}{n}.webp') for k in('flecha','canon','hongo','cristal','cuartel','hielo','arbol') for n in '34'})
hojas=json.dumps({n:dict(json.load(open(f'e_{n}.json')),img=b(f'e_{n}.webp')) for n in('rata','jabali','escarabajo','ciervo','cuervo','sapo','oso','rey','soldado','heroe')})
ui={n:b('p_golpe.webp' if n=='golpe' else f'u_{n}.webp') for n in('tabla','vidas','monedas','placa','oleada','fuego','construir','bellotas','zarza','bandera','punto','heroe','golpe')}
js=t('reglas.js').split("if (typeof module")[0]+'const DATA='+data+',IMGS='+imgs+',TDIB='+dib+',FILAS='+filas+',MEDS='+meds+',UIS='+json.dumps({k:ui[k] for k in('bandera','punto','construir','heroe','golpe')})+',HOJAS='+hojas+';\n'+t('principal.js').replace('/*DIBUJO*/',t('dibujo.js')).replace('/*MUNDO*/',t('mundo.js'))
shop=''.join(f'<button id="{k}"><img alt="" src="data:image/webp;base64,{b("ic_"+k+".webp")}"><span>{n}<span class="cost">{p}</span></span></button>' for k,i,n,p in(('flecha','i2','Flechas',70),('canon','i1','Miel',100),('hongo','i3','Hongo',90),('cristal','i4','Cristal',140),('cuartel','','Cuartel',70),('hielo','','Hielo',100),('arbol','','Árbol',110)))
h=t('base.html')
for k in ui: h=h.replace('@U_'+k+'@','data:image/webp;base64,'+ui[k])
open('index.html','w',encoding='utf-8').write(h.replace('@FONT@',b('lilita.woff2')).replace('@SHOP@',shop).replace('@JS@',js))
