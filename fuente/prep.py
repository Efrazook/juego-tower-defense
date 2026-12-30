from PIL import Image
import numpy as np
U='/mnt/user-data/uploads/'
def key(f):
    a=np.array(Image.open(U+f).convert('RGB')).astype(float)
    m=np.clip((np.minimum(a[...,0],a[...,2])-a[...,1])/250,0,1)   # cuanto magenta hay en cada pixel
    al=1-m; al=np.where(al<.07,0,np.clip(al*1.04,0,1))
    M=np.array([255,0,255.]); c=(a-(1-al[...,None])*M)/np.maximum(al[...,None],.05)
    c=np.clip(c,0,255); c[...,2]=np.minimum(c[...,2],np.maximum(c[...,1],c[...,0]*.9))
    c[al==0]=0
    return Image.fromarray(np.dstack([c,al*255]).astype('uint8'),'RGBA')
def small(im,s):  # reducir con alfa premultiplicado, sin borde oscuro
    return im.convert('RGBa').resize(s,Image.LANCZOS).convert('RGBA')
t=key('eebceaa7-Gemini_Generated_Image_084d815f20229bca.jpeg');k=2048/1932
t=t.crop([int(v*k) for v in (636,370,1296,1792)]);print(t.size)
small(t,(330,711)).save('torre.webp',quality=92)
c=key('32b88d78-Gemini_Generated_Image_084d815f20229bca__1_.jpeg');small(c,(1152,1152)).save('canon.webp',quality=92)
g=Image.new('RGBA',(1500,720),(80,150,70,255));g.alpha_composite(small(t,(330,711)),(0,5));q=small(c,(1152,1152)).crop((0,192,1152,912));g.alpha_composite(q,(340,0));g.convert('RGB').save('chk.png')
t=key('974552c6-Gemini_Generated_Image_f4ee2bdf404297d7.jpeg').crop([int(v*k) for v in (580,370,1352,1792)])
small(t,(386,711)).save('torre2.webp',quality=92)
small(key('306237ab-Gemini_Generated_Image_f4ee2bdf404297d7__1_.jpeg'),(1152,1152)).save('arquero.webp',quality=92)
for n,f in(('i1','torre.webp'),('i2','torre2.webp')):
    i=Image.open(f).convert('RGBA');i.resize((i.width*88//i.height,88),Image.LANCZOS).save(n+'.webp',quality=90)
