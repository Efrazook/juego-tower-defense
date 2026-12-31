# Bandera roja sin la base de piedra, para marcar dónde se juntan los soldados o va el héroe: python sena.py
from PIL import Image
import numpy as np
q=np.array(Image.open('u_bandera.webp').convert('RGBA'))[:,600:900].copy();y,x=np.mgrid[:320,:300];R,G=q[...,0].astype(int),q[...,1].astype(int)
ok=(y<166)|((x>=119)&(x<=140)&(y<240))|((x>207)&(y<181)&((R-G>45)|(R+G<110)))
q[~ok]=0;im=Image.fromarray(q);b=im.getbbox();im=im.crop(b);print(b,im.size,'pie x',130-b[0]);im.resize((im.width*2//3,im.height*2//3),Image.LANCZOS).save('u_sena.webp',quality=88)
