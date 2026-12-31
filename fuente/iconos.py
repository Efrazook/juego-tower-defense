# Recorta los 8 medallones de poderes finales en círculo. Uso: python iconos.py
import numpy as np
from PIL import Image
a=np.array(Image.open('/mnt/user-data/uploads/b1e58412-Gemini_Generated_Image_797449dc623f6309.jpeg').convert('RGB')).astype(float)
C=[(349,404),(1012,404),(1676,404),(2339,404),(349,1110),(1012,1110),(1676,1110),(2339,1110)];N=['flecha3','flecha4','canon3','canon4','hongo3','hongo4','cristal3','cristal4'];R=301
yy,xx=np.mgrid[-R:R,-R:R]+.5;d=np.hypot(xx,yy);chk=Image.new('RGBA',(1160,150),(60,110,70,255))
for i,((x,y),n) in enumerate(zip(C,N)):
    q=a[y-R:y+R,x-R:x+R].copy();m=np.minimum(q[...,0],q[...,2])-q[...,1];al=np.where(d>262,1-np.clip((m-22)/200,0,1),1)*np.clip(300-d,0,1)
    k=(d>262)&(al<.98);q=np.where(k[...,None],np.clip((q-(1-al[...,None])*np.array([255,0,255.]))/np.maximum(al[...,None],.1),0,255),q);q[...,0]=np.where(k,np.minimum(q[...,0],q[...,1]*1.6+20),q[...,0]);q[...,2]=np.where(k,np.minimum(q[...,2],q[...,1]+8),q[...,2])
    im=Image.fromarray(np.dstack([q,al*255]).astype('uint8'),'RGBA').convert('RGBa').resize((144,144),Image.LANCZOS).convert('RGBA');im.save(f'p_{n}.webp',quality=88);chk.alpha_composite(im,(i*145,3))
chk.convert('RGB').save('chk.png')
