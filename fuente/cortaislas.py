# Saca de las láminas de Efrain las siete islas, puente, rocas, barco, nube y la portada -> isl.json (webp en base64)
import numpy as np,json,base64,io
from PIL import Image
from scipy import ndimage as nd
def limpia(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float);R,G,B=a[...,0],a[...,1],a[...,2]
    m=np.minimum(R,B)-G;al=1-np.clip((m-28)/(200-28),0,1)
    c=np.clip((a-(1-al[...,None])*np.array([255,0,255]))/np.maximum(al,.05)[...,None],0,255)
    # cerca del borde ningún pixel queda más rosado que verde
    bor=nd.binary_dilation(al<.9,iterations=5);lim=c[...,1]+6;ex=np.minimum(c[...,0],c[...,2])-lim
    ex=np.where(bor,np.maximum(ex,0),0);c[...,0]-=ex;c[...,2]-=ex
    al[al<.08]=0
    L,n=nd.label(al>.3);s=nd.sum(al>.3,L,range(1,n+1))
    chico=np.isin(L,1+np.where(s<60)[0]);al[chico]=0
    return np.dstack([np.clip(c,0,255),al*255]).astype('uint8')
def b64(im,q):
    f=io.BytesIO();im.save(f,'WEBP',quality=q,method=6,alpha_quality=90);print(im.size,len(f.getvalue())//1024,'KB');return base64.b64encode(f.getvalue()).decode()
B=limpia('2.jpg');A=limpia('3.jpg');k=2720/1376;O={}
# mismo recuadro para todas: el claro redondo cae siempre en el mismo sitio
caja=lambda S,x,y:Image.fromarray(S[max(0,round((y)*k)):round((y+386)*k),round(x*k):round((x+570)*k)])
for id,S,x,y in[('bosque',A,72,20),('seco',A,739,20),('nada',A,72,370),('desierto',A,739,370),('humedo',B,72,20),('total',B,739,20),('ciudad',B,72,370)]:
    im=caja(S,x,y)
    if y==370:  # la fila de abajo comparte franja con la de arriba: se borra la punta de la isla de arriba
        a=np.array(im);L,n=nd.label(a[...,3]>20);t=np.bincount(L.ravel());t[0]=0;g=t.argmax();obj=nd.find_objects(L)
        for i,o in enumerate(obj,1):
            if i!=g and o[0].start==0:a[L==i]=0
        im=Image.fromarray(a)
    a=np.array(im);L,n=nd.label(a[...,3]>20)
    for i,o in enumerate(nd.find_objects(L),1):
        if o[0].stop>=a.shape[0]-1:a[L==i]=0
    im=Image.fromarray(a)
    O['isla_'+id]=b64(im,84);im.save('p_%s.png'%id)
for id,x0,y0,x1,y1 in[('puente',800,432,1014,576),('rocas',1062,452,1216,568),('barco',836,585,972,718),('nube',1042,606,1236,706)]:
    im=Image.fromarray(B[round(y0*k):round(y1*k),round(x0*k):round(x1*k)]);O[id]=b64(im,84);im.save('p_%s.png'%id)
# la ciudad nueva viene sola en su imagen y más grande: se encuadra para que su claro caiga donde el de las demás
C=limpia('c.jpg');z=2.72;im=Image.fromarray(C[round(32.2*z):round(542.4*z),round(123.3*z):round(876.7*z)]).resize((1127,763),Image.LANCZOS);O['isla_ciudad']=b64(im,84);im.save('p_ciudad.png')
O['portada']=b64(Image.open('1.jpg').convert('RGB'),82)
json.dump(O,open('/home/user/juego/isl.json','w'))
h=Image.new('RGB',(1500,1500),(70,150,180))
for i,n in enumerate('bosque seco nada desierto humedo total ciudad'.split()):
    im=Image.open('p_%s.png'%n);im=im.resize((500,im.height*500//im.width));h.paste(im,(i%3*500,i//3*380),im)
for i,n in enumerate('puente rocas barco nube'.split()):
    im=Image.open('p_%s.png'%n);h.paste(im,(i*370,1130),im)
h.save('hoja.png')
