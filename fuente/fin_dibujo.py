d=open('dibujo_base.js').read()
sem=open('/tmp/semline').read().strip(); assert sem.endswith('}};'); sem=sem[:-2]
d=d.replace('@SEM@','function '+sem+"""
// Hoja de árboles y objetos, 4x4: [columna, fila, centro x, pie y, alto en casillas] en celdas de 483
const OBJ={roble:[0,0,245,452,2.2],pino:[1,0,242,452,2.3],abedul:[2,0,242,452,2.2],viejo:[3,0,242,452,2.2],arbusto:[0,1,245,404,.95],helecho:[1,1,242,370,.8],bayas:[2,1,242,404,1],pasto:[3,1,242,400,.8],
 roca:[0,2,240,385,.95],piedras:[1,2,240,360,.95],tronco:[2,2,240,370,.95],tocon:[3,2,240,380,1],blancas:[0,3,245,380,.7],amarillas:[1,3,240,380,.7],juncos:[2,3,242,395,1],nenufar:[3,3,242,265,.8]};
const obj=(k,x,y,s,w=0)=>{const[a,b,px,py,h]=OBJ[k],z=h*s*1.17;c.save();c.translate(x,y);if(w)c.transform(1,0,-w,1,0,0);c.drawImage(OB,a*256,b*256,256,256,-px/483*z,-py/483*z,z,z);c.restore()};
const VAR={tree:['roble','abedul','roble','viejo','abedul'],pine:['pino'],bush:['arbusto','bayas','helecho'],rock:['roca','piedras','tocon','tronco']};""")
d=d.replace("TUFT.length<(110)","TUFT.length<40")
i=d.index("let light=true"); 
d=d[:i]+"""// adornos que no estorban: juncos en la orilla, nenúfares en el agua y unas pocas flores
const DECO=[];for(let i=1;i<9;i++){const d=RL*(i/9)+rnd(i)*.5,p=rivAt(Math.min(RL,d));if(!wet(d)||!wet(d+.6)||!wet(d-.6))continue;const s=i%2?1:-1;if(i%3)DECO.push([p[1]-p[2]*-s*.62+.1,'juncos',p[0]-p[3]*s*.62,.75]);else DECO.push([-1,'nenufar',p[0]+p[3]*s*.16,.6,p[1]-p[2]*s*.16])}
for(let i=0,n=0;n<9&&i<200;i++){const x=rnd(i+2500)*GW,y=1+rnd(i+3500)*(GH-1.4);if(ROADS.every(R=>near(R,x,y)>.85)&&near(RIV,x,y)>.9&&D.props.every(p=>Math.hypot(p[1]-x,p[2]-y)>.9)){DECO.push([y,['blancas','amarillas','pasto'][n%3],x,.7]);n++}}
"""+d[i:]
d=d.replace('@BUG@',"""// ---- enemigos (dibujos provisorios). Para poner los definitivos basta cambiar esta función.
const PIEL={rata:['#93a35c','#6d7a42','#7a4a3a'],jabali:['#6f9a4a','#4e7233','#5b4030'],escarabajo:['#5f8a58','#42663f','#39466e'],ciervo:['#e2b98c','#bb8c60','#3f7a55'],cuervo:['#cfc3d8','#a393b3','#3a3450'],sapo:['#7fae4c','#587f33','#8a6a3a'],oso:['#9a7252','#6f4e36','#5a3b2a'],rey:['#7d8a55','#59643a','#6b2436']};
function enemigo(e){const E=ENEMIGOS[e.k],p=J.at(e),q=J.at(e,e.d+.15),dir=q.x-p.x,s=E.size*.82,still=e.root>0;if(Math.abs(dir)>.02)e.look=dir>0?1:-1;const f=e.look||1,w=still?0:Math.sin(e.d*(E.fly?9:15/s)),up=E.fly?.62+Math.sin(T*4+e.id)*.05:0;
 let[a,b,ro]=PIEL[e.k];if(e.hit>0){a=b='#fff'}else if(e.ven>0){a='#b98ad6';b='#8455a8'}else if(e.goo>0){a='#f0b04a';b='#c27c22'}
 c.save();c.translate(p.x,p.y+.16);el(.04,.01,.25*s,.085*s,'rgba(20,25,40,.3)');c.translate(0,-up-Math.abs(w)*.035*s);c.scale(f*s,s);if(e.run)c.rotate(.22);
 const O='#2b2320';
 if(E.fly){const k=Math.sin(T*13+e.id)*.5;for(const m of[-1,1]){c.save();c.translate(0,-.42);c.scale(m,1);c.rotate(-.25-k*.6);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.3,-.32,.62,-.12);c.lineTo(.5,-.03);c.lineTo(.46,.08);c.lineTo(.34,.04);c.lineTo(.26,.15);c.lineTo(.12,.08);c.closePath();c.fillStyle=e.hit>0?'#fff':'#322c48';c.fill();c.restore()}}
 if(e.k==='rata'){c.beginPath();c.moveTo(-.1,-.12);c.quadraticCurveTo(-.38,-.02,-.42,-.24-w*.04);c.lineWidth=.04;c.strokeStyle='#c98a86';c.stroke()}
 const wide=e.k==='oso'||e.k==='rey'||e.k==='sapo'?.25:e.k==='ciervo'||e.k==='cuervo'?.145:.19;
 for(const m of[-1,1]){const l=E.fly?0:w*m*.09;seg(m*wide*.5,-.16,m*wide*.5+l,0,.1,O);seg(m*wide*.5,-.16,m*wide*.5+l,-.01,.07,b)}
 if(e.k==='escarabajo'){el(-.06,-.34,.27,.27,O);el(-.06,-.34,.25,.25,'#39466e');el(-.12,-.42,.1,.07,'#7f93d0',-.5);seg(-.07,-.58,-.07,-.12,.02,'#232c4a')}
 el(0,-.3,wide+.025,.215,O);el(0,-.3,wide,.19,ro);el(-.03,-.35,wide*.65,.09,'rgba(255,255,255,.13)');rect(-wide*.9,-.23,wide*1.8,.05,'#c9a04a',.02);
 for(const m of[-1,1]){const l=-w*m*.08;seg(m*wide*.95,-.38,m*wide*1.15+l,-.2,.09,O);seg(m*wide*.95,-.38,m*wide*1.15+l,-.2,.06,a)}
 if(e.k!=='rata'&&e.k!=='ciervo'&&!E.fly){seg(wide*1.15-w*.08,-.16,wide*1.15-w*.08+.12,-.5,.045,'#6b4a2e');if(e.k==='rey'||e.k==='jabali')poly([[wide+.1,-.52],[wide+.28,-.6],[wide+.25,-.4]],'#c5ced3');else el(wide+.15,-.52,.07,.09,'#8b949b')}
 const hy=e.k==='sapo'?-.5:-.56,hr=e.k==='sapo'?.22:e.k==='oso'?.2:.165;
 if(e.k==='rata')for(const m of[-1,1]){el(m*.19,hy-.06,.12,.1,O,m*-.5);el(m*.19,hy-.06,.1,.08,a,m*-.5);el(m*.19,hy-.06,.055,.045,'#d79a94',m*-.5)}
 else if(e.k==='oso')for(const m of[-1,1]){el(m*.15,hy-.15,.075,.075,O);el(m*.15,hy-.15,.055,.055,b)}
 else if(e.k!=='sapo')for(const m of[-1,1])poly([[m*.12,hy-.05],[m*.32,hy-.12],[m*.13,hy+.05]],b);
 if(e.k==='ciervo'||e.k==='rey')for(const m of[-1,1]){const g=e.k==='rey'?1.35:1,h='#8a6238';for(const[x,y,X,Y]of[[.06,.12,.15,.34],[.15,.34,.12,.5],[.13,.27,.27,.36],[.15,.34,.26,.5]])seg(m*x*g,hy-y*g,m*X*g,hy-Y*g,.04,h)}
 el(0,hy,hr+.022,hr*.95+.022,O);el(0,hy,hr,hr*.95,a);el(-.04,hy-.06,hr*.6,hr*.4,'rgba(255,255,255,.18)');
 if(e.k==='jabali'){c.beginPath();c.arc(0,hy,hr,Math.PI*1.12,Math.PI*1.75);c.lineWidth=.07;c.strokeStyle='#4a3021';c.stroke()}
 if(e.k==='ciervo'||E.fly){c.beginPath();c.arc(0,hy-.015,hr*.98,Math.PI*1,Math.PI*1.95);c.closePath();c.fillStyle=E.fly?'#241f36':'#d8b04e';c.fill()}
 if(e.k==='jabali'||e.k==='rata'||e.k==='oso'){el(.09,hy+.05,.09,.065,b);el(.14,hy+.035,.028,.024,O)}
 for(const m of e.k==='sapo'?[[-.1,-.17],[.12,-.17]]:[[-.03,-.02],[.09,-.02]]){el(m[0],hy+m[1],e.k==='sapo'?.075:.045,e.k==='sapo'?.075:.05,'#fff6c9');el(m[0]+.015,hy+m[1]+.005,.024,.03,e.k==='rey'?'#d5281f':'#22160f')}
 if(e.k==='sapo'){seg(-.13,hy+.07,.15,hy+.07,.025,O);el(-.24,-.34,.15,.17,'#8a6a3a');seg(-.32,-.46,-.16,-.48,.03,'#5d4424')}
 if(['jabali','escarabajo','rey'].includes(e.k))for(const x of[.02,.15])poly([[x-.02,hy+.1],[x+.025,hy+.1],[x+.01,hy+.015]],'#fff3d6');
 if(e.k==='escarabajo'){c.beginPath();c.moveTo(.02,hy-.13);c.quadraticCurveTo(.1,hy-.36,.26,hy-.32);c.quadraticCurveTo(.15,hy-.24,.12,hy-.1);c.fillStyle='#39466e';c.fill()}
 if(e.k==='rey')poly([[-.17,hy-.1],[-.19,hy-.28],[-.08,hy-.19],[0,hy-.32],[.08,hy-.19],[.19,hy-.28],[.17,hy-.1]],'#ffcf45');
 if(e.k==='ciervo'){seg(.2,-.02,.24,-.72,.035,'#7a5430');el(.24,-.76,.06,.06,'#9dffb0')}
 if(still)for(const m of[-1,1]){c.beginPath();c.moveTo(m*.26,.03);c.quadraticCurveTo(m*.3,-.24,m*.05,-.2);c.lineWidth=.05;c.strokeStyle='#6b4a2a';c.stroke()}
 c.restore();
 if(e.hp<e.max){const W=E.boss?1.1:.5,y=p.y-up-(E.boss?1.75:.98*s+.1);rect(p.x-W/2-.02,y-.02,W+.04,.11,'#2c211b',.04);rect(p.x-W/2,y,W*Math.max(0,e.hp/e.max),.07,e.hp/e.max>.4?'#8ee04e':'#ffb03a',.03)}}
const text=(s,x,y,z,q)=>{c.save();c.translate(x,y);c.scale(z/40,z/40);c.font='400 40px Lilita,system-ui,sans-serif';c.textAlign='center';c.lineWidth=9;c.lineJoin='round';c.strokeStyle='#2b2016';c.strokeText(s,0,0);c.fillStyle=q;c.fillText(s,0,0);c.restore()};""")
d=d.replace("function beam(t){const m=CRY(t),b=t.beam,L=","function beam(m,b,z){const L=").replace("w=1+Math.sin(T*40)*.2;","w=z*(1+Math.sin(T*40)*.2);")
import re
t=open('/home/user/prueba/tpl5.html').read().split('\n')[137:150]
D='\n'.join(t)
def r(a,b):
    global D
    assert a in D,a[:70]; D=D.replace(a,b,1)
i=D.index("if(ghost&&(!ghost.t||T<ghost.t))");j=D.index("\n",i)
D=D[:i]+"""
 const ring=(x,y,g,f,s)=>{el(x,y,g,g,f);c.lineWidth=.045;c.strokeStyle=s;c.stroke()};
 if(ghost&&!sel&&(!ghost.t||T<ghost.t)){const bad=J.why(ghost.x,ghost.y)||J.gold<TORRES[kind].lv[0].cost;ring(ghost.x,ghost.y,TORRES[kind].lv[0].range,bad?'rgba(220,50,40,.13)':'rgba(255,245,190,.22)',bad?'#e2503f':'#fff3c0')}
 if(sel)ring(sel.x,sel.y,J.st(sel).range,'rgba(255,245,190,.22)','#ffe08a');
 for(const q of DECO)if(q[0]===-1)obj(q[1],q[2],q[4],q[3],Math.sin(T+q[2])*.03);"""+D[j:]
r("const s=Math.min(1,f.t*9);","const s=Math.min(1,f.t*9)*f.z;")
r("()=>bug(e)","()=>enemigo(e)"); r("at(e).y","J.at(e).y")
i=D.index(" for(const[k,x,y,z,g]of D.props)");j=D.index("\n",i)
D=D[:i]+""" D.props.forEach(([k,x,y,z],i)=>by.push([y,()=>{const big=k==='tree'||k==='pine',V=VAR[k];el(x+.12,y-.01,(big?.5:.36)*z,(big?.17:.12)*z,'rgba(20,30,30,.28)');obj(V[i%V.length],x,y,big?z:z*1.25,k==='rock'?0:wind(x,y)*(big?.035:.05))}]));
 for(const q of DECO)if(q[0]>=0)by.push([q[0],()=>obj(q[1],q[2],q[0],q[3],wind(q[2],q[0])*.09)]);"""+D[j:]
r("P.semilla(.85)","semilla(.85)")
r("gun(t);c.restore()};","gun(t);c.restore();for(let i=0;i<Math.min(2,t.lv||0);i++)star(t.x-(Math.min(2,t.lv)-1)*.14+i*.28,t.y+.2,.13,t.lv===3?'#8fe3ff':'#ffd347');if(t.upT&&T-t.upT<.6){const k=(T-t.upT)/.6;c.lineWidth=.08*(1-k);c.beginPath();c.ellipse(t.x,t.y-.1,.4+k*.9,.15+k*.35,0,0,7);c.strokeStyle='#ffe58a';c.stroke()}};")
r("if(ghost&&!ghost.t&&!why(ghost.x,ghost.y))","if(ghost&&!sel&&!ghost.t&&!J.over&&J.gold>=TORRES[kind].lv[0].cost&&!J.why(ghost.x,ghost.y))")
r("for(const t of TS)if(t.beam)beam(t);","for(const t of TS)if(t.beams)for(let i=1;i<t.beams.length;i++)beam(t.beams[i-1],t.beams[i],(t.lv===2?1.7:1)*(i>1?.7:1));")
r("if(f.k==='spore')el(","if(f.k==='gold')text('+'+f.n,f.x,f.y,.32,'#ffd95e');else if(f.k==='heart')text('-'+f.n,f.x,f.y,.6,'#ff6a57');else if(f.k==='heal'){const k=f.t/f.l;c.beginPath();c.ellipse(f.x,f.y,1.6*k,1.4*k,0,0,7);c.lineWidth=.07*(1-k);c.strokeStyle='#9dffb0';c.stroke()}else if(f.k==='spore')el(")
r("function draw(){","const star=(x,y,r,q)=>{c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-1.57,l=i%2?r*.45:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*l,y+Math.sin(a)*l)}c.closePath();c.lineWidth=.05;c.strokeStyle='#4a3010';c.stroke();c.fillStyle=q;c.fill()};\nfunction draw(){")
d=d.replace('@DRAW@',D).replace("by0(t);if(raw)","by0(t);if(raw)")
open('dibujo.js','w').write(d)
