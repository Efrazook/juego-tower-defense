import sys,numpy as np
from PIL import Image
S='/mnt/project-files/sitio/'
for f in sys.argv[1:]:
    a,b=[np.array(Image.open(p).convert('RGBA')) for p in(f,S+f)];print(f,'igual' if a.shape==b.shape and (a==b).all() else 'DISTINTO')
