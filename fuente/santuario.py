# Corta la lámina 2x2 del santuario -> u_santo.webp (4 estados en fila, sin el parche de suelo) y u_pasto.webp (el suelo con flores, va debajo en lugares verdes)
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
a=np.asarray(Image.open('/home/user/med/sant.jpg').convert('RGB')).astype(float)
m=np.minimum(a[...,0],a[...,2])-a[...,1];al=1-np.clip((m-16)/215,0,1);al[al<.05]=0;al[al>.96]=1
c=np.clip((a-(1-al[...,None])*np.array([254,1,252]))/np.maximum(al,.08)[...,None],0,255);ex=np.maximum(np.minimum(c[...,0],c[...,2])-c[...,1]-4,0);c[...,0]-=ex;c[...,2]-=ex
al=np.clip((al-.3)/.62,0,1);op=al>.97;d,ix=nd.distance_transform_edt(~nd.binary_opening(op,iterations=1),return_indices=True);al[d>4]=0;c=np.where((al<.97)[...,None],c[ix[0],ix[1]],c) # borde: color del vecino sólido; el halo se dibuja por código
# alinear por la piedra: mejor calce de los bordes de la base contra el estado sano
g=a[...,1];ed=np.abs(nd.sobel(g,0))+np.abs(nd.sobel(g,1));ed=nd.gaussian_filter(ed,3);K=1.06
X0,X1,Y0,Y1=int(150*K),int(815*K),int(700*K),int(895*K);R=ed[Y0:Y1,X0:X1];R=R-R.mean();of=[(0,0)]
for ox,oy in((1024,0),(0,1024),(1024,1024)):
    b=(-1,0,0)
    for dy in range(-30,31,2):
        for dx in range(-14,15,2):
            y,x=Y0+oy+dy,X0+ox+dx;q=ed[y:y+Y1-Y0,x:x+X1-X0]
            if q.shape!=R.shape:continue
            q=q-q.mean();v=(q*R).sum()/np.sqrt((q*q).sum()*(R*R).sum());b=max(b,(v,ox+dx,oy+dy))
    of.append(b[1:]);print(b)
W,H=1000,1000;S=[];P=[]
ES=5;big=Image.new('L',(W,H));d=ImageDraw.Draw(big);cx,cy,rx,ry,h=[v*K for v in(483,652,327,181,54)]
d.ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=255);d.ellipse((cx-rx,cy-ry+h,cx+rx,cy+ry+h),fill=255);d.rectangle((cx-rx,cy,cx+rx,cy+h),fill=255);pied=np.asarray(big)>0
for k,(ox,oy) in enumerate(of):
    p=np.zeros((H,W,4));y1=min(2048,oy+H);x1=min(2048,ox+W);p[:y1-oy,:x1-ox,:3]=c[oy:y1,ox:x1];p[:y1-oy,:x1-ox,3]=al[oy:y1,ox:x1]*255
    Y,X=np.mgrid[:H,:W]/K;keep=pied|((Y<445)&(np.abs(X-483)<275))|((Y<475)&(np.abs(X-483)<140))|((Y<600)&(np.abs(X-483)<112))
    if k<3:
        for x0,y0,x2,y2 in((170,752,268,862),(696,752,794,862),(128,540,182,648)):
            z=(X>x0)&(X<x2)&(Y>y0)&(Y<y2);r,gg,bb=[p[...,i] for i in range(3)];o=z&(r>150)&(r-bb>70)&(r-gg>28)&(p[...,3]>120);o=nd.binary_closing(o,iterations=7);o=nd.binary_opening(o,iterations=3);o=nd.binary_fill_holes(o);keep|=nd.binary_dilation(o,iterations=4)
    else:
        q0=np.zeros((H,W));q0[:y1-oy,:x1-ox]=m[oy:y1,ox:x1];r,gg,bb=[p[...,i] for i in range(3)];t=nd.binary_opening((q0>4)|(r-bb>16),iterations=2);keep|=nd.binary_opening((p[...,3]>200)&~t,iterations=3);keep=nd.binary_dilation(nd.binary_fill_holes(nd.binary_closing(keep,iterations=9)),iterations=2)
    f=nd.gaussian_filter(keep.astype(float),1.2);s=p.copy();s[...,3]*=f;S.append(Image.fromarray(s.astype('uint8')));P.append(Image.fromarray(p.astype('uint8')))
z=460;o=Image.new('RGBA',(z*4,z));q=Image.new('RGBA',(z*3,z))
for i,s in enumerate(S):o.paste(s.resize((z,z),Image.LANCZOS),(i*z,0))
for i,s in enumerate(P[:3]):
    t=np.asarray(s).copy();e=np.asarray(S[i])[...,3];t[nd.binary_erosion(e>250,iterations=5)]=0;q.paste(Image.fromarray(t).resize((z,z),Image.LANCZOS),(i*z,0))
o.save('u_santo.webp',quality=86,method=6);q.save('u_pasto.webp',quality=82,method=6)
v=Image.new('RGBA',(z*4,z*2),(214,180,120,255));v.alpha_composite(o);v.paste((110,150,80,255),(0,z,z*4,z*2));v.alpha_composite(q,(0,z));v.alpha_composite(o,(0,z));v.save('i_h.png')
