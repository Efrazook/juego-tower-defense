# Junta todo en un solo index.html. Uso: python3 armar.py
import base64,json
b=lambda p:base64.b64encode(open(p,'rb').read()).decode();t=lambda p:open(p,encoding='utf-8').read()
ST=('bosque','bosque2','bosque3','bosque4','bosque5')+tuple(l+n for l in('seco','nada','desierto','humedo','total','ciudad') for n in('','2','3','4','5')) # menos el primero, su dibujo va en arte/m_ID.webp
def mp(k):
    m=json.load(open('mapa.json' if k=='bosque' else 'mapa_'+k+'.json'));m.update(id=k);return m
data=json.dumps({k:mp(k) for k in ST})
imgs=json.dumps([b(p+'.webp') for p in('canon_s','arquero_s','hongo','cristal','objetos','hechicero','arbolgolpe')])
dib=json.dumps({k:[b(f't_{k}{n}.webp') for n in range(4)] for k in('flecha','canon','hongo','cristal','cuartel','hielo','arbol')});filas=json.dumps({k:b(f'fila_{k}.webp') for k in('flecha','canon','hongo','cristal','cuartel','hielo','arbol')})
meds=json.dumps({k+n:b(f'p_{k}{n}.webp') for k in('flecha','canon','hongo','cristal','cuartel','hielo','arbol') for n in '34'})
hojas=json.dumps({n:dict(json.load(open(f'e_{n}.json')),img=b(f'e_{n}.webp')) for n in('rata','jabali','escarabajo','ciervo','cuervo','sapo','oso','rey','soldado','heroe')}|{n:json.load(open(f'e_{n}.json')) for n in('zorro','puerco','avispa','lobo','termita','murcielago','topo','talador','lagarto','escorpion','buitre','cobra','mosquito','cocodrilo','garza','hipopotamo','hormiga','armadillo','langosta','coloso','mapache','rinoceronte','gargola','sediento')})
ui={n:b(f'p_{n}.webp' if n in('golpe','libro','mover') else f'u_{n}.webp') for n in('tabla','vidas','monedas','placa','oleada','fuego','construir','bellotas','zarza','bandera','sena','santo','pasto','punto','heroe','golpe','libro','mover')}
ui['fondo']=b('fondo.webp') # fondo de los menús; el salón de Efrain, ver fondo.py
js=t('reglas.js').split("if (typeof module")[0]+'const DATA='+data+',IMGS='+imgs+',TDIB='+dib+',FILAS='+filas+',MEDS='+meds+',UIS='+json.dumps({k:ui[k] for k in('bandera','sena','santo','pasto','punto','construir','heroe','golpe','libro','mover')}|{'calavera':ui['oleada']}|json.load(open('isl.json'))|json.load(open('med.json')))+',HOJAS='+hojas+';\n'+t('historias.js')+t('principal.js').replace('/*DIBUJO*/',t('dibujo.js')).replace('/*MUNDO*/',t('mundo.js').replace('/*ISLAS*/',t('islas.js')))
shop=''.join(f'<button id="{k}"><img alt="" src="data:image/webp;base64,{b("ic_"+k+".webp")}"><span>{n}<span class="cost">{p}</span></span></button>' for k,i,n,p in(('flecha','i2','Flechas',70),('canon','i1','Miel',100),('hongo','i3','Hongo',90),('cristal','i4','Cristal',140),('cuartel','','Cuartel',70),('hielo','','Hielo',100),('arbol','','Árbol',110)))
h=t('base.html')
NOMBRE=('The Last','Seed');BAJADA='Tower Defense' # nombre del juego en dos líneas y bajada: cambiarlos solo aquí
h=h.replace('@NOMBRE@',' '.join(NOMBRE)).replace('@NOMBREBR@','<br>'.join(NOMBRE)+'<small>'+BAJADA+'</small>')
for k in ui: h=h.replace('@U_'+k+'@','data:image/webp;base64,'+ui[k])
open('index.html','w',encoding='utf-8').write(h.replace('@FONT@',b('lilita.woff2')).replace('@SHOP@',shop).replace('@JS@',js))
