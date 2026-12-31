# Recorta las láminas 1x4 de torres y arma los íconos con su personaje. Uso: python torres.py
import numpy as np,json
from PIL import Image
from scipy import ndimage as nd
U='/mnt/user-data/uploads/'
src=open('/home/user/prueba/prep2.py').read();exec(src[src.index('def key2'):src.index('Q=84')])
def small(im,s):
    a=np.array(im).astype(float);a[...,:3]*=a[...,3:]/255
    ch=[np.array(Image.fromarray(a[...,i].astype('float32')).resize(s,Image.LANCZOS)) for i in range(4)];al=np.clip(ch[3],0,255);o=np.stack([np.clip(c*255/np.maximum(al,1),0,255) for c in ch[:3]]+[al],-1);o[al<2]=0
    return Image.fromarray(o.astype('uint8'),'RGBA')
K=2688/2000
# archivo, fondo verde, [(centro x, plataforma y)] en la escala de 2000 px, base y
L=dict(flecha=('7f270a48-Gemini_Generated_Image_bc3ece095f7c14a2.jpeg',0,[(262,806),(720,606),(1200,338),(1712,232)]),
 hongo=('2b8ca485-Gemini_Generated_Image_e571ae7a5d63eb20__1_.jpeg',1,[(254,772),(685,592),(1167,332),(1696,234)]),
 cristal=('1db548db-Gemini_Generated_Image_e571ae7a5d63eb20__3_.jpeg',0,[(243,828),(714,628),(1187,334),(1707,228)]),
 canon=('4c6b17e5-Gemini_Generated_Image_e571ae7a5d63eb20.jpeg',0,[(228,852),(638,642),(1086,408),(1642,212)]))
ALTO4=3.05;PX=205 # casillas que mide el nivel 4 y pixeles por casilla
FIG=dict(flecha=('arquero_s',1.85,160,303),canon=('canon_s',1.7,158,294),hongo=('hongo',1.7,160,300),cristal=('cristal',1.35,160,279));FE=[.74,.9,1.08,1.3]
out={};chk=Image.new('RGBA',(1500,2700),(95,150,75,255))
def icono(k,n,im,cx,piso):  # im a PX por casilla
    f,s,px,py=FIG[k];s=s*2.5/1422*FE[n]*PX;o=Image.new('RGBA',(520,900));o.alpha_composite(im,(260-int(cx),890-im.height));q=Image.open(f+'.webp').convert('RGBA').crop((0,0,192,192)).resize((int(322*s),)*2,Image.LANCZOS)
    o.alpha_composite(q,(int(260-px*s),int(890-piso-py*s-(20*2.5/1422*PX if k=='cristal' else 0))));return o
row=0
for k,v in L.items():
    out[k]=[]
    if v:
        im=key2(v[0],bool(v[1]));a=np.array(im)[...,3];lb,m=nd.label(nd.binary_dilation(a>60,iterations=9));sz=nd.sum(a>60,lb,range(1,m+1));big=np.argsort(sz)[::-1][:4]+1;big=sorted(big,key=lambda i:np.where(lb==i)[1].mean());h4=None;P=[]
        for i in big:
            ys,xs=np.where((lb==i)&(a>60));P.append((xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3,i))
        esc=ALTO4*PX/(P[3][3]-P[3][1])
    for n in range(4):
        if v:
            x0,y0,x1,y1,i=P[n];q=np.array(im);q[lb!=i]=0;q=Image.fromarray(q).crop((x0,y0,x1,y1));t=small(q,(round((x1-x0)*esc),round((y1-y0)*esc)));cx=(v[2][n][0]*K-x0)*esc;piso=(y1-v[2][n][1]*K)*esc
        else:
            q=Image.open('torre4.webp').convert('RGBA');h=int([1.05,1.65,2.45,3.05][n]*PX);t=small(q,(int(386/711*h),h));cx=t.width/2;piso=h*.907
        t.save(f't_{k}{n}.webp',quality=86,method=6);out[k].append([round(t.width/PX,3),round(t.height/PX,3),round(cx/PX,3),round(piso/PX,3)])
        o=icono(k,n,t,cx,piso);chk.alpha_composite(o.resize((364,630)),(n*370,row*660));bb=o.getbbox() if n==0 else (0,0,520,900);w=o.crop(bb) if n==0 else o
        if n==0: z=96/w.height;small(w,(max(1,round(w.width*z)),96)).save(f'ic_{k}.webp',quality=88)
    f=Image.new('RGBA',(1560,900));xx=0
    for n in range(4):
        t=icono(k,n,Image.open(f't_{k}{n}.webp').convert('RGBA'),out[k][n][2]*PX,out[k][n][3]*PX);b=t.getbbox();t=t.crop((b[0],0,b[2],900));f.alpha_composite(t,(xx,0));xx+=t.width+18
    small(f.crop((0,0,xx-18,900)),(round((xx-18)*.27),243)).save(f'fila_{k}.webp',quality=86);row+=1
json.dump(out,open('torres.json','w'));print(json.dumps(out));chk.convert('RGB').save('chk.png')
