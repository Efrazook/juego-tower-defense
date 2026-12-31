# Arte de la pelea y de la pantalla: cuartel, hielo, árbol, placas, botón, banderas y medallones. Uso: python arte.py
import numpy as np,json,glob
from PIL import Image
from scipy import ndimage as nd
U='/mnt/user-data/uploads/';A=lambda k:glob.glob(U+k+'*')[0].split('/')[-1]
exec(open('torres.py').read().split('K=2688/2000')[0].split("U='/mnt/user-data/uploads/'\n")[1])
def limpia(k): return key2(A(k),False)
def cajas(im,n,mn=400,d=5):
    a=np.array(im)[...,3];lb,m=nd.label(nd.binary_dilation(a>60,iterations=d));sz=nd.sum(a>60,lb,range(1,m+1));out=[]
    for i in np.argsort(sz)[::-1][:n]+1:
        ys,xs=np.where((lb==i)&(a>60));out.append((xs.min()-1,ys.min()-1,xs.max()+2,ys.max()+2,i))
    return lb,out
def saca(im,lb,b,al=None,an=None):
    q=np.array(im);q[lb!=b[4]]=0;q=Image.fromarray(q).crop(b[:4]);z=al/q.height if al else an/q.width;return small(q,(max(1,round(q.width*z)),max(1,round(q.height*z))))
PX=205;cu={}
# cuartel: un edificio por nivel, ancho en casillas
im=limpia('79bac538');lb,B=cajas(im,4,d=9);B.sort(key=lambda b:b[0]);cu['cuartel']=[]
for n,(b,w) in enumerate(zip(B,(.98,1.3,1.8,2.25))):
    t=saca(im,lb,b,an=int(w*PX));t.save(f't_cuartel{n}.webp',quality=86,method=6);cu['cuartel'].append([round(t.width/PX,3),round(t.height/PX,3),round(t.width/PX/2,3),0])
# torre de hielo: un solo dibujo escalado hasta que llegue la lámina de cuatro niveles
im=limpia('8bfcd71c');lb,B=cajas(im,1,d=9);b=B[0];cu['hielo']=[];cx,pl=(1020-b[0]),(b[3]-650)
for n,h in enumerate((1.05,1.65,2.45,3.05)):
    an=(1.2,1.1,1.0,1.0)[n];q=np.array(im);q[lb!=b[4]]=0;q=Image.fromarray(q).crop(b[:4]);z=h*PX/q.height;t=small(q,(round(q.width*z*an),round(q.height*z)));t.save(f't_hielo{n}.webp',quality=86,method=6);cu['hielo'].append([round(t.width/PX,3),round(t.height/PX,3),round(cx*z*an/PX,3),round(pl*z/PX,3)])
print(b)
# personajes en hojas de 6x6
small(limpia('5c78580b'),(1152,1152)).save('hechicero.webp',quality=84,method=6);small(limpia('18d06575'),(1536,1536)).save('arbol.webp',quality=80,method=6)
ALT=(1.15,1.7,2.35,3.05);cu['arbol']=[[round(h*.86,3),h,round(h*.43,3),0] for h in ALT];json.dump(cu,open('pelea.json','w'));print(json.dumps(cu))
# pantalla
im=limpia('0e0045a7');lb,B=cajas(im,4,d=7);B.sort(key=lambda b:b[1]);t=B[0];P=sorted(B[1:],key=lambda b:b[0]);saca(im,lb,t,an=640).save('u_tabla.webp',quality=86)
print('tabla',t,'placas',P)
for n,b in zip(('vidas','monedas','placa'),P): saca(im,lb,b,an=300).save(f'u_{n}.webp',quality=88)
im=limpia('64090e4f');lb,B=cajas(im,8,d=5);B.sort(key=lambda b:(b[1]>700,b[0]));F=B[:4];print('fila1',F,'fila2',B[4:])
# banderas: los cuatro cuadros comparten el mismo aro
W=600;o=Image.new('RGBA',(W*4,640))
for i,b in enumerate(F):
    q=np.array(im);q[lb!=b[4]]=0;r=q[b[3]-120:b[3]-20,:,3]>60;xs=np.where((lb[b[3]-60,:]==b[4])&(np.array(im)[b[3]-60,:,3]>60))[0];cxr=(xs.min()+xs.max())/2;q=Image.fromarray(q).crop((int(cxr-260),b[3]-638,int(cxr+340),b[3]+2));o.paste(q,(i*W,0));print(i,cxr,xs.max()-xs.min())
small(o,(1200,320)).save('u_bandera.webp',quality=86)
v=B[6];saca(im,lb,v,an=300).save('u_punto.webp',quality=86)
# medallones: recorte circular
def med(src,x,y,R,n,s):
    a=src[y-R:y+R,x-R:x+R].copy();yy,xx=np.mgrid[-R:R,-R:R]+.5;d=np.hypot(xx,yy);k=np.minimum(a[...,0],a[...,2])-a[...,1];e=d>R*.87;al=np.where(e,1-np.clip((k-22)/200,0,1),1)*np.clip(R-1-d,0,1);w=e&(al<.98)
    a=np.where(w[...,None],np.clip((a-(1-al[...,None])*np.array([255,0,255.]))/np.maximum(al[...,None],.1),0,255),a);a[...,0]=np.where(w,np.minimum(a[...,0],a[...,1]*1.6+20),a[...,0]);a[...,2]=np.where(w,np.minimum(a[...,2],a[...,1]+8),a[...,2])
    small(Image.fromarray(np.dstack([a,al*255]).astype('uint8'),'RGBA'),(s,s)).save(n+'.webp',quality=88)
raw=np.array(Image.open(U+A('64090e4f')).convert('RGB')).astype(float)
for b,n in zip((B[4],B[5],B[7]),('u_oleada','u_fuego','u_construir')): med(raw,(b[0]+b[2])//2,(b[1]+b[3])//2,(b[2]-b[0])//2,n,144)
im=limpia('7e165822');lb,B=cajas(im,4,d=5);B.sort(key=lambda b:(b[1]>900,b[0]));print('iconos',B);raw=np.array(Image.open(U+A('7e165822')).convert('RGB')).astype(float)
for b,n in zip(B,('p_cuartel3','p_cuartel4','u_bellotas','u_zarza')): med(raw,(b[0]+b[2])//2,(b[1]+b[3])//2,(b[2]-b[0])//2,n,144)
im=limpia('03adc617');lb,B=cajas(im,36,d=3);b=min(B,key=lambda b:abs((b[0]+b[2])/2-170)+abs((b[1]+b[3])/2-1192));saca(im,lb,b,al=300).save('u_heroe.webp',quality=86)
