# Corta las tres láminas de medallones de Efrain -> med.json (mj_GRUPO+nivel en webp base64)
import numpy as np,json,base64,io
from PIL import Image
from scipy import ndimage as nd
A='/home/user/med/';O={};T=0;hoja=Image.new('RGB',(1000,340),(60,40,25))
for f,ks in(('fmhc','flecha canon hongo cristal'),('cha','cuartel hielo arbol'),('pbh','poderes bosque heroe')):
    a=np.asarray(Image.open(A+f+'.jpg').convert('RGB')).astype(float);fg=(np.minimum(a[...,0],a[...,2])-a[...,1])<110;fg=nd.binary_opening(fg,iterations=3)
    L,n=nd.label(fg);ob=[(o,s) for o,s in zip(nd.find_objects(L),nd.sum(fg,L,range(1,n+1))) if s>40000];ks=ks.split();assert len(ob)==3*len(ks),len(ob)
    ob=[o for o,_ in ob];ob.sort(key=lambda o:o[0].start);
    for r in range(3):
        fila=sorted(ob[r*len(ks):(r+1)*len(ks)],key=lambda o:o[1].start)
        for k,o in zip(ks,fila):
            y0,y1,x0,x1=o[0].start,o[0].stop,o[1].start,o[1].stop;cx,cy,R=(x0+x1)/2,(y0+y1)/2,max(x1-x0,y1-y0)/2+4
            im=Image.fromarray(a[round(cy-R):round(cy+R),round(cx-R):round(cx+R)].astype('uint8'));p=np.asarray(im).astype(float);m=np.minimum(p[...,0],p[...,2])-p[...,1]
            al=1-np.clip((m-28)/172,0,1);Y,X=np.mgrid[:p.shape[0],:p.shape[1]];d=np.hypot(X-p.shape[1]/2,Y-p.shape[0]/2)/R;al=np.where(d<.88,1,al)
            c=np.clip((p-(1-al[...,None])*np.array([255,0,255]))/np.maximum(al,.05)[...,None],0,255);ex=np.where(d>.88,np.maximum(np.minimum(c[...,0],c[...,2])-c[...,1]-6,0),0);c[...,0]-=ex;c[...,2]-=ex
            im=Image.fromarray(np.dstack([c,al*255]).astype('uint8')).resize((224,224),Image.LANCZOS);b=io.BytesIO();im.save(b,'WEBP',quality=82,method=6);T+=len(b.getvalue());O['mj_'+k+str(r)]=base64.b64encode(b.getvalue()).decode()
            i=len(O)-1;v=im.resize((100,100),Image.LANCZOS);hoja.paste(v,(i%10*100,i//10*110),v)
json.dump(O,open('med.json','w'));hoja.save('i_h.png');print(len(O),T//1024,'KB')
