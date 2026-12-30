s=open('/home/user/concepto/d.html').read()
i=s.index("Promise.all([document.fonts"); s=s[:i]
def r(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
r("c.lineWidth=5;c.strokeStyle='#f3e7c6';c.stroke();","")
r("c.roundRect(X,Y,w,h,18);c.clip()","c.rect(X,Y,w,h);c.clip()")
r("l.pts=(l.city?straight:spline)(l.path);","l.all=l.paths.map(p=>spline(p));l.pts=l.all.flat();")
a=s.index(" const pt=l.pts;"); b=s.index(" const O=[]") if " const O=[]" in s else s.index(" const EN=[],O=[]")
s=s[:a]+""" const pt=l.pts,A=l.all,each=(w,q,o)=>A.forEach(p=>line(p,w,q,o));each(1.12,'#6f9c4a',[.05,.09]);each(1.08,l.p[0]);each(.92,l.p[1]);each(.6,l.p[2]);
 for(let i=0;i<pt.length;i+=2){const p=pt[i];el(p[0]+rr(-.4,.4),p[1]+rr(-.4,.4),rr(.025,.06),rr(.02,.04),pk([l.p[0],l.p[1],'#efdcb6']))}
 for(const P of A){let last=-99;const b=P.map(p=>dist(l.riv,p[0],p[1]));for(let i=1;i<P.length-1;i++)if(b[i]<.13&&b[i]<=b[i-1]&&b[i]<=b[i+1]&&i-last>12){last=i;const p=P[i],q=P[i+1],a=Math.atan2(q[1]-p[1],q[0]-p[0]),n=l.rw/2+.35;c.save();c.translate(p[0],p[1]);c.rotate(a);rect(-n,-.55,n*2,1.16,'rgba(20,25,40,.3)',.05);for(let x=-n;x<n-.05;x+=.17)rect(x,-.52,.15,1.04,pk(['#b57d4b','#a56f40','#c28c58']),.03);seg(-n,-.52,n,-.52,.1,'#7a4c2b');seg(-n,.52,n,.52,.1,'#7a4c2b');c.restore()}}
"""+s[b:]
# props: se exportan en vez de dibujarse
r("O.push([t=='dune'?y-.6:y,()=>{seed=z;P[t](s,q)},x,y])","O.push([y,0,x,y,[t,s,q]])")
a=s.index(" for(let i=0;i<(cols>12?11:5)"); b=s.index(" const v=c.createRadialGradient(cols*.42")
s=s[:a]+" window.OUT=O.filter(o=>o[4]).map(o=>[o[4][0],+o[2].toFixed(2),+o[3].toFixed(2),+o[4][1].toFixed(2),G.indexOf(o[4][2])]);\n"+s[b:]
s+="""
const TR=[[-1.4,1.8],[2.1,1.5],[4,2.8]],B=[...TR,[2.7,4.7],[3.3,6.9],[5.6,7.6],[7.5,6.2],[9.3,4.6],[10.9,3],[12.7,2],[14.2,3.4],[13.2,5.8],[14.2,7.4]],A=[...TR,[6,2.8],[7.4,1.3],[9,2.1],[9.3,4.6],[9.2,6.7],[10.7,7.7],[12.4,6.8],[13.2,5.8],[14.2,7.4]],RV=[[11.6,-1],[11.8,1],[11.3,3],[11.8,5],[11.2,7.4],[11.6,10]];
const sw=p=>p.map(q=>[q[1],q[0]]);window.PATHS=[A,B];
const go=(port)=>{const co=port?9:16,ro=port?16:9,f=port?sw:q=>q;cv.width=co*120;cv.height=ro*120;c.setTransform(1,0,0,1,0,0);
 const l={g:L[0].g,bl:L[0].bl,p:L[0].p,fl:L[0].fl,rw:.85,rc:L[0].rc,paths:[f(A),f(B)],path:f(A),river:f(RV),tw:[],en:'x',set:[['tree',10,.7,1,G],['pine',8,.7,1,G],['bush',7,.45,.7,G],['rock',4,.4,.6]]};
 scene(l,0,0,co*120,co,ro,port?9:5);return[cv.toDataURL('image/webp',.86).split(',')[1],OUT,l.river,l.paths]};
window.RES=[go(0),go(1)];document.title='ok';
</script>"""
s=s.replace("rows*.4,cols/2,rows/2,cols*.68","Math.min(cols,rows)*.4,cols/2,rows/2,Math.max(cols,rows)*.7")
open('mapa.html','w').write(s)
