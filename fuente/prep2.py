exec(open('prep.py').read().split("t=key('eebceaa7")[0])
k=2048/1932
def key2(f,green):
    a=np.array(Image.open(U+f).convert('RGB')).astype(float);R,G,B=a[...,0],a[...,1],a[...,2]
    d=(G-np.maximum(R,B)) if green else (np.minimum(R,B)-G)
    al=1-np.clip((d-22)/218,0,1); al=np.where(al<.08,0,al)
    K=np.array([0,255,0.]) if green else np.array([255,0,255.])
    c=np.clip((a-(1-al[...,None])*K)/np.maximum(al[...,None],.08),0,255)
    e=al<.98  # quitar el tinte del fondo solo en bordes y zonas translucidas
    if green: c[...,1]=np.where(e,np.minimum(c[...,1],np.maximum(c[...,0],c[...,2])),c[...,1])
    else: c[...,0]=np.where(e,np.minimum(c[...,0],c[...,1]+8),c[...,0])
    c[al==0]=0
    return Image.fromarray(np.dstack([c,al*255]).astype('uint8'),'RGBA')
Q=84
crop=[int(v*k) for v in (580,370,1352,1792)]
def tower(im,o): small(im.crop(crop),(386,711)).save(o,quality=Q)
tower(key2('8af4354a-Gemini_Generated_Image_fb1c7ec22a2a9a49.jpeg',True),'torre3.webp')
tower(key2('ecea8619-Gemini_Generated_Image_fb1c7ec22a2a9a49__2_.jpeg',False),'torre4.webp')
small(key2('75859c02-Gemini_Generated_Image_fb1c7ec22a2a9a49__1_.jpeg',True),(1152,1152)).save('hongo.webp',quality=Q)
small(key2('4fe59989-Gemini_Generated_Image_fb1c7ec22a2a9a49__3_.jpeg',False),(1152,1152)).save('cristal.webp',quality=Q)
for f in('torre','torre2','canon','arquero'): Image.open(f+'.webp').save(f+'_s.webp',quality=Q)
# iconos: torre con su figura encima. (torre, ancho, hoja, celda, escala, pie en celda, pie en torre)
for n,(T,w,S,sc,px,py,ty) in dict(i1=('torre',660,'canon',1.7,158,294,645),i2=('torre2',772,'arquero',1.85,160,303,620),i3=('torre3',772,'hongo',1.7,160,300,645),i4=('torre4',772,'cristal',1.35,160,279,482)).items():
    o=Image.new('RGBA',(800,1720));t=Image.open(T+'.webp').convert('RGBA').resize((w,1422));o.alpha_composite(t,(400-w//2,290))
    q=Image.open(S+'.webp').convert('RGBA').crop((0,0,192,192)).resize((int(322*sc),)*2);o.alpha_composite(q,(max(0,int(400-px*sc)),max(0,int(290+ty-370-py*sc))))
    small(o,(45,96)).save(n+'.webp',quality=90)
g=Image.new('RGBA',(1930,1160),(95,155,80,255))
for i,f in enumerate(('hongo','cristal')): g.alpha_composite(Image.open(f+'.webp').convert('RGBA').resize((960,960)),(i*965,0))
for i in range(1,5): g.alpha_composite(Image.open(f'i{i}.webp').convert('RGBA').resize((90,192)),(i*110,962))
for i,f in enumerate(('torre3','torre4')): g.alpha_composite(Image.open(f+'.webp').convert('RGBA').resize((108,199)),(700+i*150,960))
g.convert('RGB').save('chk.png')
