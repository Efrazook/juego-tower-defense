# Iconos y filas de la enciclopedia para cuartel, hielo y árbol; pasa los provisorios a webp
import json,numpy as np
from PIL import Image
exec(open('prep2.py').read().split('def small')[0].split('def key2')[0]) if 0 else None
def small(im,s):
    a=np.array(im).astype(float);a[...,:3]*=a[...,3:]/255;ch=[np.array(Image.fromarray(a[...,i].astype('float32')).resize(s,Image.LANCZOS)) for i in range(4)];al=np.clip(ch[3],0,255);o=np.stack([np.clip(c*255/np.maximum(al,1),0,255) for c in ch[:3]]+[al],-1);o[al<2]=0;return Image.fromarray(o.astype('uint8'),'RGBA')
for k in('hielo3','hielo4','arbol3','arbol4','golpe'): small(Image.open(f'p_{k}.png').convert('RGBA'),(144,144)).save(f'p_{k}.webp',quality=88)
C=json.load(open('pelea.json'));PX=205;FE=[.74,.9,1.08,1.3];HE=Image.open('hechicero.webp').convert('RGBA').crop((0,0,192,192));AB=Image.open('arbol.webp').convert('RGBA')
def pieza(k,n):
    o=Image.new('RGBA',(900,1000));w,h,cx,pi=[v*PX for v in C[k][n]]
    if k=='arbol': z=int(h*1.13);o.alpha_composite(AB.crop((0,0,256,256)).resize((z,z),Image.LANCZOS),(450-z//2,990-int(z*.955)))
    else: b=Image.open(f't_{k}{n}.webp').convert('RGBA');o.alpha_composite(b,(int(450-cx),990-b.height))
    if k=='hielo': z=int(322*1.45*2.5/1422*FE[n]*PX);o.alpha_composite(HE.resize((z,z),Image.LANCZOS),(int(450-150/322*z),int(990-pi-308/322*z)))
    return o
for k in('cuartel','hielo','arbol'):
    f=Image.new('RGBA',(2400,1000));x=0
    for n in range(4):
        t=pieza(k,n);b=t.getbbox();t=t.crop((b[0],0,b[2],1000));f.alpha_composite(t,(x,0));x+=t.width+18
    b=f.getbbox();f=f.crop((0,b[1],x-18,1000));z=243/f.height;small(f,(round(f.width*z),243)).save(f'fila_{k}.webp',quality=86)
    t=pieza(k,1 if k!='hielo' else 0);t=t.crop(t.getbbox());z=96/t.height;small(t,(round(t.width*z),96)).save(f'ic_{k}.webp',quality=88)
