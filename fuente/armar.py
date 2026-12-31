# Junta todo en un solo index.html. Uso: python3 armar.py
import base64,json
b=lambda p:base64.b64encode(open(p,'rb').read()).decode();t=lambda p:open(p,encoding='utf-8').read()
ST=dict(bosque=(0,None),bosque2=(.25,['#ffe08a',.35]),bosque3=(.5,['#ffc45c',.6]),bosque4=(.75,['#ffb05a',.8]),bosque5=(1,['#e8a868',.9]))
def mp(k):
    m=json.load(open('mapa.json' if k=='bosque' else 'mapa_'+k+'.json'));m.update(id=k,seco=ST[k][0],tinte=ST[k][1]);return m
data=json.dumps({k:mp(k) for k in ST})
imgs=json.dumps([b(p+'.webp') for p in('canon_s','arquero_s','hongo','cristal','objetos','hechicero','arbol')])
dib=json.dumps({k:[b(f't_{k}{n}.webp') for n in range(4)] for k in('flecha','canon','hongo','cristal','cuartel','hielo')});filas=json.dumps({k:b(f'fila_{k}.webp') for k in('flecha','canon','hongo','cristal','cuartel','hielo','arbol')})
meds=json.dumps({k+n:b(f'p_{k}{n}.webp') for k in('flecha','canon','hongo','cristal','cuartel','hielo','arbol') for n in '34'})
hojas=json.dumps({n:dict(json.load(open(f'e_{n}.json')),img=b(f'e_{n}.webp')) for n in('rata','jabali','escarabajo','ciervo','cuervo','sapo','oso','rey','soldado','heroe')})
ui={n:b(f'p_{n}.webp' if n in('golpe','libro') else f'u_{n}.webp') for n in('tabla','vidas','monedas','placa','oleada','fuego','construir','bellotas','zarza','bandera','punto','heroe','golpe','libro')}
js=t('reglas.js').split("if (typeof module")[0]+'const DATA='+data+',IMGS='+imgs+',TDIB='+dib+',FILAS='+filas+',MEDS='+meds+',UIS='+json.dumps({k:ui[k] for k in('bandera','punto','construir','heroe','golpe','libro')}|{'calavera':ui['oleada']})+',HOJAS='+hojas+';\n'+t('principal.js').replace('/*DIBUJO*/',t('dibujo.js')).replace('/*MUNDO*/',t('mundo.js').replace('/*ISLAS*/',t('islas.js')))
shop=''.join(f'<button id="{k}"><img alt="" src="data:image/webp;base64,{b("ic_"+k+".webp")}"><span>{n}<span class="cost">{p}</span></span></button>' for k,i,n,p in(('flecha','i2','Flechas',70),('canon','i1','Miel',100),('hongo','i3','Hongo',90),('cristal','i4','Cristal',140),('cuartel','','Cuartel',70),('hielo','','Hielo',100),('arbol','','Árbol',110)))
h=t('base.html')
for k in ui: h=h.replace('@U_'+k+'@','data:image/webp;base64,'+ui[k])
open('index.html','w',encoding='utf-8').write(h.replace('@FONT@',b('lilita.woff2')).replace('@SHOP@',shop).replace('@JS@',js))
