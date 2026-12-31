import sys
from PIL import Image
# junta fotos en una hoja: python hoja.py ancho a b c
w=int(sys.argv[1]);ims=[Image.open(n+'.png').convert('RGB') for n in sys.argv[2:]];ims=[i.resize((w,i.height*w//i.width)) for i in ims];ys=[0,0]
P=[]
for n,i in enumerate(ims):c=n%2;P.append((c*w,ys[c]));ys[c]+=i.height+6
h=Image.new('RGB',(2*w,max(ys)))
for i,p in zip(ims,P):h.paste(i,p)
h.save('i_h.png')
