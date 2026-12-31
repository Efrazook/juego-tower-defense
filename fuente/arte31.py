# Arte que mandó Efrain el 31 dic: hielo y árbol en 4 niveles, golpe del árbol, cañón recto, medallones. Uso: python arte31.py
import numpy as np,json
from PIL import Image
from scipy import ndimage as nd
A31='/home/user/arte31/'
exec(open('torres.py').read().split('K=2688/2000')[0].replace("U='/mnt/user-data/uploads/'","U=A31"))
exec('def med'+open('arte.py').read().split('def med')[1].split('\nraw=')[0])
exec('def cajas'+open('arte.py').read().split('def cajas')[1].split('def saca')[0])
P=json.load(open('pelea.json'));PX=205
def cuatro(f):
    im=key2(f,False);lb,B=cajas(im,4,d=9);B.sort(key=lambda b:b[0]);R=[]
    for b in B: q=np.array(im);q[lb!=b[4]]=0;R.append((Image.fromarray(q).crop(b[:4]),b))
    return R
# hielo
C=[(268,839),(732,612),(1217,358),(1716,231)];K=2688/2000;R=cuatro('hielo4.jpg');e=3.05*PX/R[3][0].height;P['hielo']=[]
for n,(q,b) in enumerate(R):
    t=small(q,(round(q.width*e),round(q.height*e)));t.save(f't_hielo{n}.webp',quality=86,method=6);P['hielo'].append([round(t.width/PX,3),round(t.height/PX,3),round((C[n][0]*K-b[0])*e/PX,3),round((b[3]-C[n][1]*K)*e/PX,3)])
# árbol: dibujo grande para el reposo y hoja 4x6 para el golpe, calzados por los pies y el alto
R=cuatro('arbol4.jpg');P['arbol']=[];AL=(1.15,1.75,2.4,3.1)
for n,(q,b) in enumerate(R):
    e=AL[n]*PX/q.height;t=small(q,(round(q.width*e),round(q.height*e)));t.save(f't_arbol{n}.webp',quality=86,method=6);P['arbol'].append([round(t.width/PX,3),AL[n],round(t.width/PX/2,3),0])
im=key2('arbolgolpe.jpg',False);a=np.array(im);s=416;Z=320;O=Image.new('RGBA',(6*Z,4*Z));G=[]
lb,m=nd.label(a[...,3]>60);sz=nd.sum(a[...,3]>60,lb,range(1,m+1));cen=nd.center_of_mass(a[...,3]>60,lb,range(1,m+1))
def cel(r,k):
    ok=[i+1 for i,(c,z) in enumerate(zip(cen,sz)) if z>30 and int(c[0]//s)==r and int(c[1]//s)==k];q=a.copy();q[~np.isin(lb,ok)]=0;x0,y0=k*s,r*s;ya=max(0,y0-60);yb=min(a.shape[0],y0+s+60);q=q[ya:yb,x0:x0+s];return q
for r in range(4):
    F=[cel(0 if r==1 and k in(2,3,4) else r,k) for k in range(6)];h=[np.where((f[...,3]>90).any(1))[0] for f in F];alto=h[0].max()-h[0].min()+1
    base=[np.where((f[...,3]>90)[max(0,g.max()-40):g.max()+1].any(0))[0] for f,g in zip(F,h)];z1=245/alto
    for k,(f,g,x) in enumerate(zip(F,h,base)):
        z=z1*(1.0 if not(r==1 and k in(2,3,4)) else (h[0].max()-h[0].min())/325*1.0);q=Image.fromarray(f);q=small(q,(round(q.width*z),round(q.height*z)));cx=(x.min()+x.max())/2*z;pie=g.max()*z
        W=Image.new('RGBA',(Z,Z));W.paste(q,(round(Z/2-cx),round(305-pie)));O.paste(W,(k*Z,r*Z))
    G.append(alto)
print('altos',G);O.save('arbolgolpe.webp',quality=82,method=6)
# cañón: filas 6 (recto abajo) y 7 (recto arriba)
im=key2('canon2.jpg',False);a=np.array(im);w=2986/6;v=Image.open('v11/canon_s.webp').convert('RGBA');N=Image.new('RGBA',(1152,192*8));N.paste(v.crop((0,0,1152,1152)),(0,0))
for r in range(2):
    for k in range(6):
        q=a[r*640:(r+1)*640,int(k*w):int((k+1)*w)];Y=np.where((q[...,3]>90).sum(1)>6)[0].max();X=np.where((q[...,3]>90)[Y-60:Y].any(0))[0];z=.314;t=small(Image.fromarray(q),(round(q.shape[1]*z),round(q.shape[0]*z)));W=Image.new('RGBA',(192,192));W.paste(t,(round(94.2-(X.min()+X.max())/2*z),round(176-Y*z)));N.paste(W,(k*192,(6+r)*192))
N.save('canon_s.webp',quality=86,method=6)
raw=np.array(Image.open(A31+'iconos.jpg').convert('RGB')).astype(float);im=key2('iconos.jpg',False);lb,B=cajas(im,6,d=5);B.sort(key=lambda b:(b[1]>700,b[0]))
for b,n in zip(B,('p_hielo3','p_hielo4','p_golpe','p_arbol3','p_arbol4','p_mover')): med(raw,(b[0]+b[2])//2,(b[1]+b[3])//2,(b[2]-b[0])//2,n,144)
json.dump(P,open('pelea.json','w'));print(json.dumps(P))
c=Image.new('RGBA',(1560,1500),(90,140,80,255));c.alpha_composite(O.resize((1152,768)),(0,0));c.alpha_composite(N.crop((0,1152,1152,1536)),(0,780))
x=0
for n in range(4): t=Image.open(f't_hielo{n}.webp').convert('RGBA');t=t.resize((t.width//2,t.height//2));c.alpha_composite(t,(x,1180));x+=t.width+10
for n in range(4): t=Image.open(f't_arbol{n}.webp').convert('RGBA');t=t.resize((t.width//2,t.height//2));c.alpha_composite(t,(x,1180));x+=t.width+10
for i,n in enumerate(('p_hielo3','p_hielo4','p_golpe','p_arbol3','p_arbol4','p_mover')): c.alpha_composite(Image.open(n+'.webp').convert('RGBA'),(1160+(i%2)*150,i//2*150))
c.convert('RGB').save('chk.png')
