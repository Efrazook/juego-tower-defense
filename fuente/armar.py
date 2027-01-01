# Junta todo en un solo index.html. Uso: python3 armar.py
import base64,json
b=lambda p:base64.b64encode(open(p,'rb').read()).decode();t=lambda p:open(p,encoding='utf-8').read()
ST=('bosque','bosque2','bosque3','bosque4','bosque5')+tuple(l+n for l in('seco','nada','desierto','humedo','total','ciudad') for n in('','2','3','4','5')) # menos el primero, su dibujo va en arte/m_ID.webp
import hashlib,os
def suelta(n,d=None): # deja la imagen en arte/ y devuelve su dirección con una marca que cambia solo si cambia el dibujo
    d=d if d is not None else open(n,'rb').read();q='arte/'+n
    if not os.path.exists(q) or open(q,'rb').read()!=d: open(q,'wb').write(d)
    return n+'?v='+hashlib.md5(d).hexdigest()[:6]
def mp(k):
    m=json.load(open('mapa.json' if k=='bosque' else 'mapa_'+k+'.json'));m.update(id=k);g=m.pop('img',None)
    if g: suelta('m_bosque.webp',base64.b64decode(g))
    return m
T7=('flecha','canon','hongo','cristal','cuartel','hielo','arbol');J=json.dumps
data=J({k:mp(k) for k in ST})
imgs=J([suelta(p+'.webp') for p in('canon_s','arquero_s','hongo','cristal','objetos','hechicero','arbolgolpe')])
dib=J({k:[suelta(f't_{k}{n}.webp') for n in range(4)] for k in T7});filas=J({k:suelta(f'fila_{k}.webp') for k in T7});meds=J({k+n:suelta(f'p_{k}{n}.webp') for k in T7 for n in '34'})
CAP1=('rata','jabali','escarabajo','ciervo','cuervo','sapo','oso','rey','soldado','heroe')
for n in CAP1: suelta(f'e_{n}.webp')
hojas=J({n:dict(json.load(open(f'e_{n}.json')),img=1) for n in CAP1}|{n:json.load(open(f'e_{n}.json')) for n in('zorro','puerco','avispa','lobo','termita','murcielago','topo','talador','lagarto','escorpion','buitre','cobra','mosquito','cocodrilo','garza','hipopotamo','hormiga','armadillo','langosta','coloso','mapache','rinoceronte','gargola','sediento')})
AU={n:f'p_{n}.webp' if n in('golpe','libro','mover') else f'u_{n}.webp' for n in('tabla','vidas','monedas','placa','oleada','fuego','construir','bellotas','zarza','bandera','sena','santo','pasto','punto','heroe','golpe','libro','mover')}
ui={n:b(AU[n]) for n in AU};ui['fondo']=b('fondo.webp') # fondo de los menús; el salón de Efrain, ver fondo.py
isl=json.load(open('isl.json'));portada=isl.pop('portada');uis={k:suelta(AU[k]) for k in('bandera','sena','santo','pasto','punto','construir','heroe','golpe','libro','mover')};uis['calavera']=suelta(AU['oleada'])
uis|={k:suelta(k+'.webp',base64.b64decode(v)) for k,v in (isl|json.load(open('med.json'))).items()}
uis['bandera']='data:image/webp;base64,'+ui['bandera'] # va adentro: el juego lee sus colores para la versión gris
# lo que se necesita para la portada y el mapa de islas, con su peso para mostrar el avance
pronto=J({k:os.path.getsize('arte/'+uis[k].split('?')[0]) for k in [*isl,'construir','heroe','libro','calavera']}|{'bandera':1})
js=t('reglas.js').split("if (typeof module")[0]+'const DATA='+data+',IMGS='+imgs+',TDIB='+dib+',FILAS='+filas+',MEDS='+meds+',UIS='+J(uis)+',PRONTO='+pronto+',HOJAS='+hojas+';\n'+t('historias.js')+t('principal.js').replace('/*DIBUJO*/',t('dibujo.js')).replace('/*MUNDO*/',t('mundo.js').replace('/*ISLAS*/',t('islas.js')))
shop=''.join(f'<button id="{k}"><img alt="" src="data:image/webp;base64,{b("ic_"+k+".webp")}"><span>{n}<span class="cost">{p}</span></span></button>' for k,i,n,p in(('flecha','i2','Flechas',70),('canon','i1','Miel',100),('hongo','i3','Hongo',90),('cristal','i4','Cristal',140),('cuartel','','Cuartel',70),('hielo','','Hielo',100),('arbol','','Árbol',110)))
h=t('base.html')
NOMBRE=('The Last','Seed');BAJADA='Tower Defense' # nombre del juego en dos líneas y bajada: cambiarlos solo aquí
h=h.replace('@NOMBRE@',' '.join(NOMBRE)).replace('@NOMBREBR@','<br>'.join(NOMBRE)+'<small>'+BAJADA+'</small>')
from PIL import Image
import io
mi=io.BytesIO();Image.open(io.BytesIO(base64.b64decode(portada))).convert('RGB').resize((96,54),Image.LANCZOS).save(mi,'WEBP',quality=60) # portada diminuta: se ve borrosa mientras baja la buena
h=h.replace('@MINI@','data:image/webp;base64,'+base64.b64encode(mi.getvalue()).decode())
h=h.replace('@CARGADOR@',t('cargador.js').replace('@MEDIDAS@',str(list(Image.open(io.BytesIO(base64.b64decode(portada))).size)))).replace('@PORTADA@','data:image/webp;base64,'+portada)
for k in ui: h=h.replace('@U_'+k+'@','data:image/webp;base64,'+ui[k])
open('index.html','w',encoding='utf-8').write(h.replace('@FONT@',b('lilita.woff2')).replace('@SHOP@',shop).replace('@JS@',js))
