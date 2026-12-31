# Hoja 6x6 de un enemigo (fondo magenta) -> atlas webp parejo + medidas. Uso: python hojas.py nombre archivo casillas_de_alto
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
n,f,alto=sys.argv[1],sys.argv[2],float(sys.argv[3])
# orden de cuadros por fila: alterna las patas y salta los cuadros con fallas
N=[0,1,2,3,4,5]
ORD=dict(rata=[[0,5,2,3,5,2],[2,3,4,1,5,0],[0,3,2,1,5,4]],oso=[[0,1,2,3,4,2],[0,3,4,1,2,1],[3,1,4,5,4,1]],sapo=[N,[3,1,0,2,4,5],[0,3,4,1,2,1]],ciervo=[N,[0,4,3,1,5,2],[0,3,5,2,1,4],[0,1,2,2,1,5]],
 escarabajo=[[0,2,3,5,4,1],[0,4,3,1,5,2],[0,1,4,2,5,3]],jabali=[[0,4,3,2,3,4],[0,2,4,1,3,5],[0]*6],puerco=[[0,2,1,4,3,2],N,N,N,[0,1,2,3,3,0]],lobo=[[0,2,3,4,5,3],N,[0,1,5,2,3,4]],termita=[N,N,[0,2,3,5,3,2]],avispa=[N,N,[0,3,4,5,4,3]],mapache=[N,[1,2,3,4,5,3],[1,2,3,4,1,3]],sediento=[N,N,N,[0,1,2,3,4,0],[0,1,2,3,4,4]],cobra=[N,N,N,N,[0,1,1,3,4,5]],buitre=[N,N,[0,3,1,3,4,5]],cocodrilo=[N,N,N,N,[0,1,1,3,4,5]],hipopotamo=[N,[0]*6,N,N,[0,1,1,3,4,5]],hormiga=[[0,1,4,3,4,1],N,[0,1,3,4,3,1]],langosta=[N,N,N,[0,1,2,3,5,5],[0,1,1,3,4,5]],
 rey=[[0,1,4,5,3,2],[0,5,2,3,4,3],[0,3,2,4,1,4]]).get(n,[N]*3)
ORD+= [N]*(6-len(ORD))
a=np.array(Image.open(f).convert('RGB')).astype(float);H=a.shape[0];s=H/6
R,G,B=a[...,0],a[...,1],a[...,2];m=np.minimum(R,B);ex=m-G
# cuanto magenta hay mezclado (el color real cumple mas o menos min(R,B)=.8G)
w=np.where(ex>6,np.clip((m-.8*G)/255,0,1),0)*np.clip((ex-6)/14,0,1);al=1-w
c=np.clip((a-(1-al[...,None])*np.array([255,0,255.]))/np.maximum(al[...,None],.1),0,255)
t=np.clip(np.minimum(c[...,0],c[...,2])-c[...,1],0,None)*(al<.97);c[...,0]-=t;c[...,2]-=t
if n in('puerco','lobo'): # patas de atrás moradas: al café del cuerpo
    p=(c[...,2]>c[...,1]-1)&(c[...,0]<150);g=c.mean(-1);c=np.where(p[...,None],g[...,None]*np.array([1.16,1.0,.78]),c)
if n in('escorpion','coloso','cocodrilo','rinoceronte'): # solo las piernas de la fila de lado
    yf=np.arange(H)[:,None]/s;p=(c[...,2]>c[...,1]-1)&(c[...,0]<165)&(yf<1)&(yf>.6);g=c.mean(-1);c=np.where(p[...,None],g[...,None]*np.array(dict(escorpion=[1.12,1,.8],rinoceronte=[1.04,1,.94],coloso=[1.35,.92,.75],cocodrilo=[.95,1.08,.75])[n]),c)
if n=='escorpion': # pierna y base de la cola moradas y transparentes de la fila de lado
    yf=np.arange(H)[:,None]/s;xf=(np.arange(H)[None,:]/s)%1;z=(yf<1)&(xf<.5);p=z&(c[...,2]>c[...,0]*.8)&(al>.2);g=c.mean(-1);c=np.where(p[...,None],g[...,None]*np.array([1.25,.92,.83]),c);al=np.where(z&(al>.3),1,al)
yy=np.arange(H)[:,None]/s;xx=np.arange(H)[None,:]/s;viva=yy<5
# partes lejanas semitransparentes: opacas, con el color del cuerpo; el metal queda gris
L=c.mean(-1);cu=(al==1)&(L>40)&(L<150);hue=np.median(c[cu],0);hue/=hue.mean()
tr=(al<.88)&(al>.2)&viva&~(c[...,0]>2.2*c[...,2]+20);frio=c[...,0]<c[...,1]-4
c=np.where((tr&~frio)[...,None],L[...,None]*hue*.92,np.where((tr&frio)[...,None],L[...,None],c))
sol=np.clip((al-.18)/.3,0,1);al=np.where(viva,sol,np.where(al<.12,0,al))
if n=='escarabajo': # canilla negra casi transparente
    o=(1-w)>.1
    for k in(2,4):
        z=nd.binary_closing(nd.binary_opening(o&(xx>k+.2)&(xx<k+.55)&(yy>.62)&(yy<.9),iterations=2),iterations=2)&(al<1)
        c[z]=np.minimum(c[z],70)*.5+np.array([30,24,26]);al[z]=1
lab,k=nd.label(al>.15);rg=range(1,k+1);big=nd.sum(np.ones_like(al),lab,rg);cen=nd.center_of_mass(al>.15,lab,rg)
cell=np.zeros(k+1,int)-1
for i,(q,z) in enumerate(zip(cen,big)):
    if z>=(40 if q[0]<5*s else 12): cell[i+1]=min(5,int(q[0]/s))*6+min(5,int(q[1]/s))
own=np.where(lab==0,-2,cell[lab]);near=nd.maximum_filter(own,5);im=np.dstack([c,al*255]);P=int(s*1.2)
def corte(i):
    r,k=divmod(i,6);x0=int((k+.5)*s-P/2);y0=int((r+.5)*s-P/2);q=np.zeros((P,P,4));mk=(own==i)|((own==-2)&(near==i))
    ya,yb,xa,xb=max(0,y0),min(H,y0+P),max(0,x0),min(H,x0+P);q[ya-y0:yb-y0,xa-x0:xb-x0]=im[ya:yb,xa:xb]*mk[ya:yb,xa:xb,None];return q
C=[[corte(r*6+k) for k in ORD[r]] for r in range(6)]
if n in('jabali','hipopotamo'): # los seis cuadros de espalda son iguales: levanta una pata y luego la otra
    YX=(300,197) if n=='jabali' else (int(P*.75),int(P*.5));F=2 if n=='jabali' else 1
    def paso(q,iz,de):
        o=np.zeros_like(q);Y,X=YX
        for xa,xb,d in((0,X,iz),(X,P,de)):
            l=q[Y-20:,xa:xb];o[Y-20-d:P-d,xa:xb]=l
        up=q.copy();up[Y:]=0;A=up[...,3:]/255;o[...,:3]=np.where(A>.5,up[...,:3],o[...,:3]);o[...,3:]=np.maximum(up[...,3:],o[...,3:]);return o
    C[F]=[paso(q,*d) for q,d in zip(C[F],((0,0),(9,0),(15,0),(0,0),(0,9),(0,15)))]
import cv2
# caminatas: se alinea el torso de los seis cuadros (sin tiritones) y se crea un cuadro intermedio entre cada par
def pre(q): o=q.astype('float32').copy();o[...,:3]*=o[...,3:]/255;return o
def mover(q,dx): return cv2.warpAffine(q.astype('float32'),np.float32([[1,0,dx],[0,1,0]]),(P,P))
def gris(q): return np.clip(q[...,:3].mean(-1)+(255-q[...,3])*.55,0,255).astype('uint8')
def medio(a,b,t):
    F=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);F.setFinestScale(0);ga,gb=gris(a),gris(b);f=F.calc(ga,gb,None);g=F.calc(gb,ga,None)
    Y,X=np.mgrid[0:P,0:P].astype('float32');w=lambda im,fl,k:cv2.remap(im,X-fl[...,0]*k,Y-fl[...,1]*k,cv2.INTER_LINEAR)
    f,g=[cv2.GaussianBlur(v,(0,0),5) for v in(f,g)];A,B=w(a,f,t),w(b,g,1-t)
    # donde los dos cuadros no calzan (patas que se cruzan) se usa uno solo, asi no quedan patas fantasma
    E=cv2.GaussianBlur(np.abs(A-B).mean(-1),(0,0),9);E=cv2.GaussianBlur((E>14).astype('float32'),(0,0),4)[...,None];o=(A*(1-t)+B*t)*(1-E)+A*E
    # el alfa a medias deja fantasmas: se vuelve a endurecer
    al=o[...,3:];d=np.clip((al/255-.3)/.4,0,1)*255;o[...,:3]*=d/np.maximum(al,1);o[...,3:]=d;return o
M=2 if n!='rata' else 2
for r in range(3):
    Q=[pre(q) for q in C[r]];Y1=int(P*.12);Y2=int(P*.5);ref=Q[0][Y1:Y2,...,3]
    for k in range(1,6):
        best=min(range(-26,27),key=lambda d:np.abs(mover(Q[k],d)[Y1:Y2,...,:3]-Q[0][Y1:Y2,...,:3]).mean());Q[k]=mover(Q[k],best)
    R_=[]
    for k in range(6):
        R_.append(Q[k])
        for j in range(1,M): R_.append(Q[k] if n in('murcielago','mosquito') or n=='coloso' and r==0 or n=='cuervo' and r==0 and k==4 else medio(Q[k],Q[(k+1)%6],j/M))
    C[r]=R_
for r in range(3,6): C[r]=[pre(q) for q in C[r]]
AL=[[q[...,3]>100 for q in r] for r in C];U=np.any([q for r in AL for q in r],0)
ys=np.where(U.any(1))[0];xs=np.where(U.any(0))[0]
x0,x1,y0,y1=max(0,xs.min()-4),min(P,xs.max()+5),max(0,ys.min()-4),min(P,ys.max()+5)
pie=float(np.median([np.where(q.any(1))[0].max() for r in AL[:3] for q in r]));top=float(np.median([np.where(q.any(1))[0].min() for q in AL[0]]))
e=alto*(96 if n in('rey','lobo','talador','cobra','hipopotamo','coloso','sediento') else 104)/(pie-top);W,Hh=round((x1-x0)*e),round((y1-y0)*e)
# celdas en orden: tres caminatas de 6*M y luego especial, golpe y derrota de 6; 9 por fila
todo=[q for r in C for q in r];COL=9;O=Image.new('RGBA',(COL*W,-(-len(todo)//COL)*Hh))
for i,q in enumerate(todo):
    q=q[y0:y1,x0:x1]
    p=np.dstack([np.array(Image.fromarray(q[...,j].astype('float32')).resize((W,Hh),Image.LANCZOS)) for j in range(4)]).clip(0,255);p[...,:3]=np.minimum(p[...,:3]*255/np.maximum(p[...,3:],1),255)
    O.paste(Image.fromarray(p.astype('uint8'),'RGBA'),(i%COL*W,i//COL*Hh))
O.save('../juego/e_'+n+'.webp',quality=70,method=6)
cx=[round((float(np.mean([np.where(q[:int(P*.6)])[1].mean() if r<5 and q[:int(P*.6)].sum()>400 else np.where(q)[1].mean() for q in AL[r]]))-x0)*e,1) for r in range(6)]
json.dump(dict(w=W,h=Hh,pie=round((pie-y0)*e,1),cx=cx,alto=alto,px=round((pie-top)*e,1),m=6*M),open('../juego/e_'+n+'.json','w'))
v=Image.new('RGBA',O.size,(110,160,80,255));v.alpha_composite(O);v.convert('RGB').save(n+'_v.png')
