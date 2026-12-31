import cv2,numpy as np,json,glob
S=1300/2720;out={}
rd=lambda k:cv2.resize(cv2.imread(k+'.jpg'),(1300,731),interpolation=cv2.INTER_AREA)
b=rd('m_bosque2');cx,cy=int(308*1.3065),int(124*1.3065);w,h=54,34;tp=b[cy-h:cy+h,cx-w:cx+w]
Y,X=np.mgrid[-h:h,-w:w];mk=((X/53.)**2+(Y/33.)**2<1).astype('float32');g=lambda i:cv2.GaussianBlur(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY),(0,0),1).astype('float32')
M=['bosque2','bosque3','bosque4','bosque5','seco','seco2','seco3','seco4','seco5','nada','nada2','nada3','nada4','nada5']
for k in M:
    i=rd('m_'+k);r=cv2.matchTemplate(g(i),g(tp),cv2.TM_CCOEFF_NORMED,mask=mk);r[~np.isfinite(r)]=0;P=[]
    while len(P)<30:
        y,x=np.unravel_index(r.argmax(),r.shape);v=r[y,x]
        if v<.5:break
        P.append((x+w,y+h,round(float(v),2)));r[max(0,y-40):y+40,max(0,x-70):x+70]=0
    out[k]=[(round(x/50,2),round(y/50,2)) for x,y,_ in P];print(k,len(P),[p[2] for p in P])
    for c in range(0,27,2):cv2.line(i,(c*50,0),(c*50,731),(255,255,255),1);cv2.putText(i,str(c),(c*50+2,12),0,.45,(255,255,255),2);cv2.putText(i,str(c),(c*50+2,12),0,.45,(0,0,200),1)
    for c in range(0,15,2):cv2.line(i,(0,c*50),(1300,c*50),(255,255,255),1);cv2.putText(i,str(c),(2,c*50+14),0,.45,(0,0,200),1)
    for x,y,v in P:cv2.ellipse(i,(x,y),(50,31),0,0,360,(255,0,255),2);cv2.putText(i,str(v),(x-14,y+5),0,.45,(255,0,0),1)
    cv2.imwrite('g_'+k+'.png',i)
json.dump(out,open('sitios.json','w'))
for a in range(0,14,2):cv2.imwrite(f'gg{a//2}.png',np.vstack([cv2.imread(f'g_{k}.png') for k in M[a:a+2]]))
