# Fondo quieto de los menús: python fondo.py imagen [desenfoque] [luz] -> fondo.webp
import sys,os
from PIL import Image,ImageFilter,ImageEnhance
p=sys.argv[1];d=float(sys.argv[2]) if len(sys.argv)>2 else 14;l=float(sys.argv[3]) if len(sys.argv)>3 else .42
im=Image.open(p).convert('RGB').resize((1600,900),Image.LANCZOS).filter(ImageFilter.GaussianBlur(d));im=ImageEnhance.Brightness(im).enhance(l)
im.save('fondo.webp',quality=80,method=6);print(os.path.getsize('fondo.webp')//1024,'KB')
