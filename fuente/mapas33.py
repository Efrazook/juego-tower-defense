# Mapas pintados por la IA de Efrain (16:9) -> arte/m_ID.webp y mapa_ID.json. Uso: python mapas31.py
import json,os,math
from PIL import Image
A='/home/user/arte33/';R=json.load(open(A+'caminos.json'));S=json.load(open(A+'sitios.json'))
CU={k:len(v) for k,v in S.items()}
for k,p in dict(desierto=[20.9,2.05],desierto4=[10.15,1.95],total2=[17.45,1.85]).items(): # el brote, un poco más adentro
    for r in R[k]:r[-1]=p
for k,n in CU.items():
    r=R[k];r=r if len(r)>1 else [r[0],r[0]];s=S[k][:n] # sitios.json viene ordenado por parecido: los que sobran son falsos
    # los que vuelan pasan sobre la zona con más puntos, con un desvío corto
    A0,B0=r[0][0],r[0][-1];rec=math.dist(A0,B0);mejor=(-1,)
    for X in range(4,23):
        for Y in range(3,13):
            L=math.dist(A0,(X,Y))+math.dist((X,Y),B0)
            if L>rec*1.22: continue
            P=[(A0[0]+(X-A0[0])*t/20,A0[1]+(Y-A0[1])*t/20) for t in range(21)]+[(X+(B0[0]-X)*t/20,Y+(B0[1]-Y)*t/20) for t in range(21)]
            v=sum(sum(math.dist(p,q)<2.1 for p in P)*L/42 for q in s)-L*.3
            if v>mejor[0]: mejor=(v,X,Y)
    vu=[A0,[mejor[1],mejor[2]],B0]
    json.dump(dict(gh=14.625,pinta=1,roads=r,river=[[-9,-9],[-8,-9]],props=[],sitios=s,vuelo=vu),open(f'mapa_{k}.json','w'))
    if os.path.exists(f'arte/m_{k}.webp'): continue
    im=Image.open(A+f'm_{k}.jpg').convert('RGB').resize((2340,1316),Image.LANCZOS);im.save(f'arte/m_{k}.webp',quality=74,method=6);print(k,len(s),os.path.getsize(f'arte/m_{k}.webp')//1024)
