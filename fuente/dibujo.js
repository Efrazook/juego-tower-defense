// Dibujo del mapa, torres, enemigos y efectos. Lee el estado de la partida, nunca lo cambia.
const el=(x,y,a,b,f,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fillStyle=f;c.fill()},seg=(x,y,X,Y,w,s)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=s;c.lineCap='round';c.stroke()};
const rect=(x,y,w,h,f,r=0)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()},poly=(p,f)=>{c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.closePath();c.fillStyle=f;c.fill()},lg=(x,y,X,Y,...s)=>{const g=c.createLinearGradient(x,y,X,Y);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g},sh=(x,y,a,b)=>el(x+a*.35,y+.03,a*1.15,b,'rgba(20,25,40,.28)');
function semilla(s){el(.15*s,.08*s,.85*s,.36*s,'rgba(20,25,40,.3)');el(0,0,.8*s,.38*s,'#6f7565');el(0,-.08*s,.8*s,.38*s,'#a9b09a');el(0,-.12*s,.6*s,.27*s,'#5a4232');el(0,-.14*s,.5*s,.2*s,'#7a5a42');const g=c.createRadialGradient(0,-.65*s,0,0,-.65*s,1.2*s);g.addColorStop(0,'rgba(255,240,140,.85)');g.addColorStop(1,'rgba(255,240,140,0)');el(0,-.65*s,1.2*s,1.2*s,g);c.beginPath();c.moveTo(0,-.12*s);c.quadraticCurveTo(-.05*s,-.5*s,0,-.75*s);c.lineWidth=.09*s;c.strokeStyle='#4d9a45';c.stroke();for(const k of[-1,1]){c.beginPath();c.moveTo(0,-.72*s);c.quadraticCurveTo(k*.12*s,-1.2*s,k*.6*s,-1.12*s);c.quadraticCurveTo(k*.5*s,-.72*s,0,-.72*s);c.fillStyle=k<0?'#a4e26a':'#5cb84c';c.fill()}}
// Hoja de árboles y objetos, 4x4: [columna, fila, centro x, pie y, alto en casillas] en celdas de 483
const OBJ={roble:[0,0,245,452,2.2],pino:[1,0,242,452,2.3],abedul:[2,0,242,452,2.2],viejo:[3,0,242,452,2.2],arbusto:[0,1,245,404,.95],helecho:[1,1,242,370,.8],bayas:[2,1,242,404,1],pasto:[3,1,242,400,.8],
 roca:[0,2,240,385,.95],piedras:[1,2,240,360,.95],tronco:[2,2,240,370,.95],tocon:[3,2,240,380,1],blancas:[0,3,245,380,.7],amarillas:[1,3,240,380,.7],juncos:[2,3,242,395,1],nenufar:[3,3,242,265,.8]};
const obj=(k,x,y,s,w=0)=>{const[a,b,px,py,h]=OBJ[k],z=h*s*1.17;c.save();c.translate(x,y);if(w)c.transform(1,0,-w,1,0,0);c.drawImage(OB,a*256,b*256,256,256,-px/483*z,-py/483*z,z,z);c.restore()};
const VAR={tree:['roble','abedul','roble','viejo','abedul'],pine:['pino'],bush:['arbusto','bayas','helecho'],rock:['roca','piedras','tocon','tronco']};
const SEQ=[0,[1,2,3,4,5],[1,2,3,4,5],[1,2,3,4,5],[1,2,3,4,5],[1,3,3,4,5]];
const wind=(x,y)=>Math.sin(T*1.1-x*.55-y*.3)*.6+Math.sin(T*2.3-x*.9)*.25+.35*Math.max(0,Math.sin(T*.37-x*.2));
const RL=RIV.at(-1)[2],rivAt=d=>{let a=0,b=RIV.length-1;while(b-a>1){const m=(a+b)>>1;RIV[m][2]<d?a=m:b=m}const p=RIV[a],q=RIV[b],k=(d-p[2])/(q[2]-p[2]||1),l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,(q[0]-p[0])/l,(q[1]-p[1])/l]};
// tramos de río sin puente encima, calculados una vez
const OPEN=Array.from({length:Math.ceil(RL*8)+1},(_,i)=>{const p=rivAt(Math.min(RL,i/8));return ROADS.every(R=>near(R,p[0],p[1])>.72)});
const wet=d=>OPEN[Math.max(0,Math.min(OPEN.length-1,Math.round(d*8)))];
function water(){for(let i=0;i<46;i++){const sp=.55+rnd(i)*.5,d=(rnd(i+50)*RL+T*sp)%RL,o=(rnd(i+90)-.5)*.6,L=.16+rnd(i+130)*.3;if(!wet(d)||!wet(d+L)||!wet(d-.1))continue;
  c.beginPath();for(let k=0;k<=5;k++){const e=Math.min(RL,d+L*k/5),p=rivAt(e),w=o+Math.sin(e*5+T*2+i)*.03;c[k?'lineTo':'moveTo'](p[0]-p[3]*w,p[1]+p[2]*w)}
  c.lineWidth=.018+rnd(i+7)*.028;c.lineCap='round';c.strokeStyle=i%4?'rgba(214,246,250,.6)':'rgba(30,105,140,.4)';c.stroke()}
 for(let i=0;i<14;i++){const p=rivAt(rnd(i+300)*RL),a=Math.sin(T*2.2+i*1.9);if(a<.5||!wet(rnd(i+300)*RL))continue;const o=(rnd(i+320)-.5)*.6,x=p[0]-p[3]*o,y=p[1]+p[2]*o,s=(a-.5)*.13;seg(x-s,y,x+s,y,.018,'#fff');seg(x,y-s,x,y+s,.018,'#fff')}}
const TUFT=[];for(let i=0;TUFT.length<40&&i<900;i++){const x=rnd(i+500)*GW,y=rnd(i+1500)*GH;if(ROADS.every(R=>near(R,x,y)>.66)&&near(RIV,x,y)>.68)TUFT.push([x,y,.1+rnd(i+77)*.09,i%3])}
function grass(){for(let g=0;g<3;g++){c.beginPath();for(const[x,y,h,k]of TUFT){if(k!==g)continue;const w=wind(x,y)*h*.55;for(const o of[-.05,-.015,.02,.055]){c.moveTo(x+o,y);c.quadraticCurveTo(x+o*1.3,y-h*.6,x+o*2+w,y-h)}}c.lineWidth=.024;c.lineCap='round';c.strokeStyle=['#a9d873','#4a8a41','#7dbb55'][g];c.stroke()}}
// nube suave dibujada una vez y reutilizada
const CL=document.createElement('canvas');CL.width=CL.height=256;{const q=CL.getContext('2d');for(const[x,y,z]of[[90,128,80],[150,110,86],[180,150,66],[120,160,70]]){const g=q.createRadialGradient(x,y,0,x,y,z);g.addColorStop(0,'rgba(18,40,46,.5)');g.addColorStop(1,'rgba(18,40,46,0)');q.fillStyle=g;q.fillRect(0,0,256,256)}}
const RAY=document.createElement('canvas');RAY.width=64;RAY.height=256;{const q=RAY.getContext('2d');let g=q.createLinearGradient(0,0,64,0);g.addColorStop(0,'rgba(255,240,180,0)');g.addColorStop(.5,'rgba(255,240,180,1)');g.addColorStop(1,'rgba(255,240,180,0)');q.fillStyle=g;q.fillRect(0,0,64,256);q.globalCompositeOperation='destination-in';g=q.createLinearGradient(0,0,0,256);g.addColorStop(0,'#000');g.addColorStop(.35,'#000');g.addColorStop(1,'transparent');q.fillStyle=g;q.fillRect(0,0,64,256)}
// adornos que no estorban: juncos en la orilla, nenúfares en el agua y unas pocas flores
const DECO=[];for(let i=1;i<9;i++){const d=RL*(i/9)+rnd(i)*.5,p=rivAt(Math.min(RL,d));if(!wet(d)||!wet(d+.6)||!wet(d-.6))continue;const s=i%2?1:-1;if(i%3)DECO.push([p[1]-p[2]*-s*.62+.1,'juncos',p[0]-p[3]*s*.62,.75]);else DECO.push([-1,'nenufar',p[0]+p[3]*s*.16,.6,p[1]-p[2]*s*.16])}
for(let i=0,n=0;n<9&&i<200;i++){const x=rnd(i+2500)*GW,y=1+rnd(i+3500)*(GH-1.4);if(ROADS.every(R=>near(R,x,y)>.85)&&near(RIV,x,y)>.9&&D.props.every(p=>Math.hypot(p[1]-x,p[2]-y)>.9)){DECO.push([y,['blancas','amarillas','pasto'][n%3],x,.7]);n++}}
let light=true,ms=16; // si el equipo va lento se apagan nubes y rayos
function sky(){if(light){for(let i=0;i<3;i++){const w=6+i*1.5,x=((i*8.3+T*(.32+i*.05))%(GW+w*1.4))-w,y=(rnd(i+3)*.9-.12)*GH;c.globalAlpha=.55;c.drawImage(CL,x,y,w,w*.62)}c.globalAlpha=1;
 c.save();c.globalCompositeOperation='lighter';c.rotate(.62);for(let i=0;i<4;i++){const x=1.2+i*2.3+Math.sin(T*.12+i)*.3,w=.5+rnd(i+40)*.8,a=.05+.045*Math.sin(T*.45+i*1.7);c.globalAlpha=Math.max(0,a)*2;c.drawImage(RAY,x,-5,w*1.8,GH*.75+5)}c.restore();c.globalAlpha=1}
 for(let i=0;i<12;i++){const life=9+rnd(i)*5,k=((T+rnd(i+20)*life)%life)/life,n=Math.floor((T+rnd(i+20)*life)/life),x=rnd(i*7+n)*GW+k*2.2+Math.sin(T*1.3+i)*.3,y=rnd(i*3+n*5)*GH*.8+k*2.6;c.globalAlpha=Math.min(1,k*8,(1-k)*8)*.95;c.save();c.translate(x,y);c.rotate(T*.9+i+Math.sin(T*2+i));c.scale(1,.35+.65*Math.abs(Math.sin(T*2.1+i)));c.beginPath();c.moveTo(-.09,0);c.quadraticCurveTo(0,-.075,.1,0);c.quadraticCurveTo(0,.075,-.09,0);c.fillStyle=['#e0b23e','#8fbf4b','#cf7f34'][i%3];c.fill();c.restore()}c.globalAlpha=1}
// ---- enemigos: lámina 4x2, celdas de 500x562. [columna, fila, centro x, pie y, alto en casillas, hacia dónde mira]
const BIC={rata:[0,0,270,520,.95,1],jabali:[1,0,250,523,1.15,1],escarabajo:[2,0,262,526,1.2,1],ciervo:[3,0,262,533,1.25,1],cuervo:[0,1,255,523,1.25,1],sapo:[1,1,262,518,1.15,1],oso:[2,1,240,518,1.6,1],rey:[3,1,265,533,2.25,-1]};
// versiones teñidas para golpe, veneno y miel, hechas una sola vez
const TINTE={};const teñir=()=>{for(const[n,q]of[['hit','rgba(255,255,255,.8)'],['ven','rgba(170,80,220,.42)'],['goo','rgba(255,170,30,.42)']]){const o=document.createElement('canvas');o.width=1280;o.height=720;const x=o.getContext('2d');x.drawImage(EN,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=q;x.fillRect(0,0,1280,720);TINTE[n]=o}};
function enemigo(e){const E=ENEMIGOS[e.k],[a,b,px,py,h,mira]=BIC[e.k],p=J.at(e),q=J.at(e,e.d+.15),dir=q.x-p.x,still=e.root>0;if(Math.abs(dir)>.02)e.look=dir>0?1:-1;
 const f=(e.look||1)*mira,z=h/480,paso=e.d*(E.fly?5:7/h),w=still?0:Math.sin(paso),up=E.fly?.6+Math.sin(T*4+e.id)*.06:0,boss=E.boss;
 el(p.x+.05,p.y+.16,h*.27,h*.085,'rgba(20,20,30,.34)');
 c.save();c.translate(p.x,p.y+.18-up-Math.abs(w)*.05*h);c.rotate(w*(E.fly?.03:.07)+(e.run?.2*(e.look||1):0));const s=1+(E.fly?Math.sin(T*9+e.id)*.05:Math.cos(paso*2)*.025);c.scale(f*(2-s),s);
 const im=e.hit>0?TINTE.hit:e.ven>0?TINTE.ven:e.goo>0?TINTE.goo:EN;c.drawImage(im,a*320,b*360,320,360,-px*z,-py*z,500*z,562.5*z);
 c.restore();
 if(still)for(const m of[-1,1]){c.beginPath();c.moveTo(p.x+m*h*.3,p.y+.2);c.quadraticCurveTo(p.x+m*h*.34,p.y-h*.25,p.x+m*h*.05,p.y-h*.22);c.lineWidth=.06;c.strokeStyle='#5d4024';c.stroke()}
 if(e.hp<e.max){const W=boss?1.2:.5,y=p.y-up-h*.98-.02;rect(p.x-W/2-.02,y-.02,W+.04,.11,'#2c211b',.04);rect(p.x-W/2,y,W*Math.max(0,e.hp/e.max),.07,e.hp/e.max>.4?'#8ee04e':'#ffb03a',.03)}}
const text=(s,x,y,z,q)=>{c.save();c.translate(x,y);c.scale(z/40,z/40);c.font='400 40px Lilita,system-ui,sans-serif';c.textAlign='center';c.lineWidth=9;c.lineJoin='round';c.strokeStyle='#2b2016';c.strokeText(s,0,0);c.fillStyle=q;c.fillText(s,0,0);c.restore()};
function cell(t,r,k,f,ox=0,oy=0,sy=1){const z=322*CS;c.save();c.translate(t.x+ox,by0(t)+oy);c.scale(f,sy);c.drawImage(CN,k*192,r*192,192,192,-158*CS,-294*CS,z,z);c.restore()}
function flash(x,y,a,k){c.save();c.translate(x,y);c.rotate(a);const g=c.createRadialGradient(.1,0,0,.1,0,.6);g.addColorStop(0,`rgba(255,225,120,${.8*(1-k)})`);g.addColorStop(1,'rgba(255,190,50,0)');el(.1,0,.6,.6,g);c.globalAlpha=1-k*k;
 for(const[L,W,q]of[[.72,.24,'#f59a1c'],[.55,.17,'#ffd347'],[.36,.1,'#fffbe0']]){c.beginPath();c.moveTo(-.05,0);for(let i=0;i<=6;i++){const b=(i/6-.5)*2.2,l=(i%2?.5:1)*L*(1-Math.abs(b)*.35)*(.6+.5*Math.sqrt(k));c.lineTo(Math.cos(b)*l,Math.sin(b)*l*(W/.17)*.8)}c.closePath();c.fillStyle=q;c.fill()}c.restore()}
function archer(t){const{row,flip,face,fire,poseT}=t;let k=0,q=row,ox=0,oy=0,sy=1+Math.sin(T*2.6+t.x)*.012;
 if(fire<0){if(raw&&row===1){q=0;k=Math.floor(T*6)%6}}else if(raw)k=Math.min(5,Math.floor(fire/.087));
 else{k=SEQ[row][fire<.08?0:fire<.16?1:fire<.3?2:fire<.44?3:4];if(fire>=.3){const r=Math.exp(-(fire-.3)*16);ox=-face*.05*r*(row===3||row===5?0:1);oy=(row===5?.04:row===3?-.03:0)*r}else if(fire>.16)sy*=.985}
 if(poseT<.08&&!raw)sy*=.95;const f=Math.abs(flip)<.35?.35*(flip<0?-1:1):flip,z=322*AS;
 el(t.x+.03,ay(t,[160,300]),.2,.065,'rgba(30,20,15,.35)');c.save();c.translate(t.x+ox,ay(t,[160,303])+oy);c.scale(f,sy);c.drawImage(AR,k*192,q*192,192,192,-160*AS,-303*AS,z,z);c.restore()}
// cuadro de una hoja 6x6 apoyado en (px,py) de la celda
const fr=(im,q,k,x,y,S,px,py,sx=1,sy=1,rot=0)=>{const z=322*S;c.save();c.translate(x,y);c.rotate(rot);c.scale(sx,sy);c.drawImage(im,Math.min(5,k)*192,q*192,192,192,-px*S,-py*S,z,z);c.restore()};
function hongo(t){const f=t.fire,a=T-t.born,S=1.7*u,y=t.y+.14-1147*u;let q=0,k=[0,0,1,2,1,3,4,5][Math.floor(T*4+t.x)%8],b=1+Math.sin(T*3+t.x)*.015;
 if(a<.6){q=5;k=Math.floor(a*10)}else if(f>=0){if(f<.5){q=1;k=Math.floor(f*12);b=1}else if(f<1.05){q=2;k=Math.floor((f-.5)*11)}else{q=3;k=Math.floor((f-1.05)*11)}}
 el(t.x,y-.01,.24,.08,'rgba(40,25,15,.35)');fr(HG,q,k,t.x,y,S,160,300,2-b,b,wind(t.x,t.y)*.02)}
function cristal(t){const f=t.fire,a=T-t.born,S=1.35*u,y=t.y+.14-1310*u+Math.sin(T*1.8+t.x)*.03;let q=0,k=Math.floor(T*5)%6,g=.25;
 if(a<.6){q=5;k=Math.floor(a*10)}else if(f>=0){if(f<.5){q=1;k=Math.floor(f*12);g=.25+f}else if(f<1.6){q=2;k=1+Math.floor(T*10)%5;g=.9}else{q=3;k=Math.floor((f-1.6)*12);g=.9-(f-1.6)*1.3}}
 const m=CRY(t),R=c.createRadialGradient(m.x,m.y,0,m.x,m.y,.62);R.addColorStop(0,`rgba(120,225,255,${g*.75})`);R.addColorStop(1,'rgba(120,225,255,0)');el(t.x,t.y+.14-1290*u,.16,.05,`rgba(90,210,255,${.25+g*.4})`);el(m.x,m.y,.62,.62,R);fr(CR,q,k,t.x,y,S,160,279)}
function beam(m,b,z){const L=Math.hypot(b.x-m.x,b.y-m.y),nx=-(b.y-m.y)/L,ny=(b.x-m.x)/L,w=z*(1+Math.sin(T*40)*.2);
 for(const[W,q]of[[.2,'rgba(70,190,255,.28)'],[.1,'rgba(120,225,255,.75)'],[.04,'#f4feff']])seg(m.x,m.y,b.x,b.y,W*w,q);
 c.beginPath();for(let i=0;i<=8;i++){const k=i/8,o=(i%8?1:0)*(rnd(i+Math.floor(T*24)*9)-.5)*.32;c[i?'lineTo':'moveTo'](m.x+(b.x-m.x)*k+nx*o,m.y+(b.y-m.y)*k+ny*o)}c.lineWidth=.028;c.strokeStyle='#bff3ff';c.stroke();el(b.x,b.y,.2*w,.2*w,'rgba(190,245,255,.6)');el(b.x,b.y,.09,.09,'#fff')}
// nube de esporas: bolas suaves que salen de la torre y se quedan a ras del suelo
const PF=document.createElement('canvas');PF.width=PF.height=64;{const q=PF.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(196,140,232,.75)');g.addColorStop(.6,'rgba(160,96,204,.38)');g.addColorStop(1,'rgba(140,80,190,0)');q.fillStyle=g;q.fillRect(0,0,64,64)}
function cloud(f){const k=f.t/f.l,o=1-Math.pow(1-Math.min(1,k*2.2),3);for(let i=0;i<30;i++){const a=i*2.4+f.s,d=Math.sqrt((i+.5)/30)*f.r*o,z=(.55+rnd(i)*.5)*(.5+.6*o);c.globalAlpha=Math.min(1,(1-k)*1.7)*.72;c.drawImage(PF,f.x+Math.cos(a)*d-z/2,f.y+Math.sin(a)*d*.92-z/2-(1-o)*1.3-k*.12,z,z)}c.globalAlpha=1}
function gun(t){if(t.k==='flecha')return archer(t);if(t.k==='hongo')return hongo(t);if(t.k==='cristal')return cristal(t);const{row,flip,fire,face,poseT}=t,BX=t.x,BY=by0(t);if(raw){const i=fire<0?(row===1?Math.floor(T*6)%6:0):Math.min(5,Math.floor(fire/.1));cell(t,fire<0&&row===1?0:row,i,face);return}
 const m=MUZ[row],a=Math.atan2(m[1]-PV[1],m[0]-PV[0]);let ox=0,oy=0,k=fire<0?0:fire<.14?1:fire<.24?0:fire<.42?4:5,sy=1+Math.sin(T*3+BX)*.008;
 if(fire>=0){const r=fire<.14?-.02*Math.sin(fire/.14*1.57):Math.exp(-(fire-.14)*9)*Math.cos((fire-.14)*13);const q=fire<.14?-r*2.5:r;ox=-Math.cos(a)*flip*.13*(fire<.14?q*.8:q);oy=-Math.sin(a)*.09*q;if(fire<.14)sy=1-.05*Math.sin(fire/.14*1.57)}
 // el apoyo queda fijo; solo retrocede la parte de arriba
 const f=Math.abs(flip)<.3?.3*(flip<0?-1:1):flip;if(poseT<.09)sy*=.96;
 const z=322*CS,cut=row===5?240:222;c.save();c.beginPath();c.rect(BX-2,BY-(294-cut)*CS,4,1);c.clip();cell(t,row,k,f);c.restore();
 c.save();c.beginPath();c.rect(BX-2,BY-3,4,3-(294-cut-1)*CS);c.clip();cell(t,row,k,f,ox,oy,sy);c.restore();
 if(fire>=.14&&fire<.3)flash(wx(t,m,flip)+ox,wy(t,m)+oy,flip<0?Math.PI-a:a,(fire-.14)/.16)}
const star=(x,y,r,q)=>{c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-1.57,l=i%2?r*.45:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*l,y+Math.sin(a)*l)}c.closePath();c.lineWidth=.05;c.strokeStyle='#4a3010';c.stroke();c.fillStyle=q;c.fill()};
function draw(){const w=cv.clientWidth,d=Math.min(2,devicePixelRatio||1),W=Math.round(w*d);if(cv.width!==W){cv.width=W;cv.height=Math.round(W*GH/GW)}const S=W/GW;c.setTransform(S,0,0,S,0,0);c.imageSmoothingQuality='high';
 c.drawImage(MAP,0,0,GW,GH);water();grass();for(const f of fx)if(f.k==='dust'){const k=f.t/f.l;el(f.x,f.y,.06+.13*k,.04+.08*k,`rgba(240,215,170,${.5*(1-k)})`)}
 const ring=(x,y,g,f,s)=>{el(x,y,g,g,f);c.lineWidth=.045;c.strokeStyle=s;c.stroke()};
 if(ghost&&!sel&&(!ghost.t||T<ghost.t)){const bad=J.why(ghost.x,ghost.y)||J.gold<TORRES[kind].lv[0].cost;ring(ghost.x,ghost.y,TORRES[kind].lv[0].range,bad?'rgba(220,50,40,.13)':'rgba(255,245,190,.22)',bad?'#e2503f':'#fff3c0')}
 if(sel)ring(sel.x,sel.y,J.st(sel).range,'rgba(255,245,190,.22)','#ffe08a');
 for(const q of DECO)if(q[0]===-1)obj(q[1],q[2],q[4],q[3],Math.sin(T+q[2])*.03);
 for(const f of fx)if(f.k==='goo'){c.globalAlpha=Math.min(1,(f.l-f.t)*1.5)*.85;const s=Math.min(1,f.t*9)*f.z;el(f.x,f.y,.36*s,.15*s,'#c97a14');el(f.x-.02,f.y-.02,.3*s,.11*s,'#ffb52e');el(f.x-.1,f.y-.05,.08*s,.025*s,'#ffe9a8');c.globalAlpha=1}
 const by=en.map(e=>[J.at(e).y,()=>enemigo(e)]);
 D.props.forEach(([k,x,y,z],i)=>by.push([y,()=>{const big=k==='tree'||k==='pine',V=VAR[k];el(x+.12,y-.01,(big?.5:.36)*z,(big?.17:.12)*z,'rgba(20,30,30,.28)');obj(V[i%V.length],x,y,big?z:z*1.25,k==='rock'?0:wind(x,y)*(big?.035:.05))}]));
 for(const q of DECO)if(q[0]>=0)by.push([q[0],()=>obj(q[1],q[2],q[0],q[3],wind(q[2],q[0])*.09)]);
 by.push([END[1],()=>{c.save();c.translate(END[0],END[1]);semilla(.85);c.restore()}]);
 const tower=t=>{const q=raw?1:Math.min(1,(T-t.born)*6),b=q<1?.6+.4*q:1;c.save();c.translate(t.x,t.y);c.scale(2-b,b);c.translate(-t.x,-t.y);el(t.x+.23,t.y-.05,.68,.21,'rgba(20,25,40,.3)');{const[im,w]=BODY[t.k];c.drawImage(im,t.x-w/2*u,t.y+.14-1422*u,w*u,1422*u)}gun(t);c.restore();for(let i=0;i<Math.min(2,t.lv||0);i++)star(t.x-(Math.min(2,t.lv)-1)*.14+i*.28,t.y+.2,.13,t.lv===3?'#8fe3ff':'#ffd347');if(t.upT&&T-t.upT<.6){const k=(T-t.upT)/.6;c.lineWidth=.08*(1-k);c.beginPath();c.ellipse(t.x,t.y-.1,.4+k*.9,.15+k*.35,0,0,7);c.strokeStyle='#ffe58a';c.stroke()}};
 for(const t of TS)by.push([t.y,()=>tower(t)]);
 if(ghost&&!sel&&!ghost.t&&!J.over&&J.gold>=TORRES[kind].lv[0].cost&&!J.why(ghost.x,ghost.y))by.push([ghost.y,()=>{c.globalAlpha=.6;tower({k:kind,x:ghost.x,y:ghost.y,row:1,flip:1,face:1,fire:-1,poseT:9,born:-9});c.globalAlpha=1}]);
 by.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
 for(const f of fx)if(f.k==='cloud')cloud(f);for(const t of TS)if(t.beams)for(let i=1;i<t.beams.length;i++)beam(t.beams[i-1],t.beams[i],(t.lv===2?1.7:1)*(i>1?.7:1));
 for(const s of shots)if(s.bow){const a=Math.atan2(s.ty-s.sy,s.tx-s.sx);c.save();c.translate(s.x,s.y);c.rotate(a);seg(-.42,0,0,0,.035,'#8a5a35');seg(-.42,-.05,-.32,0,.03,'#e9dcc6');seg(-.42,.05,-.32,0,.03,'#e9dcc6');poly([[.1,0],[-.03,-.05],[-.03,.05]],'#dfe6ea');c.restore()}else{el(s.x,s.y,.13,.13,'#b8690f');el(s.x-.01,s.y-.015,.11,.11,'#ffb52e');el(s.x-.045,s.y-.05,.035,.03,'#fff3c4')}
 for(const f of fx)if(f.k==='gold')text('+'+f.n,f.x,f.y,.32,'#ffd95e');else if(f.k==='heart')text('-'+f.n,f.x,f.y,.6,'#ff6a57');else if(f.k==='heal'){const k=f.t/f.l;c.beginPath();c.ellipse(f.x,f.y,1.6*k,1.4*k,0,0,7);c.lineWidth=.07*(1-k);c.strokeStyle='#9dffb0';c.stroke()}else if(f.k==='spore')el(f.x,f.y,.045*(1-f.t/f.l)+.01,.045*(1-f.t/f.l)+.01,'#d9a5f2');else if(f.k==='spark')seg(f.x,f.y,f.x-f.vx*.05,f.y-f.vy*.05,.025,'#c8f6ff');else if(f.k==='chip')el(f.x,f.y,.03,.03,'#fff0cf');else if(f.k==='d')el(f.x,f.y,.05*(1-f.t/f.l)+.015,.05*(1-f.t/f.l)+.015,'#ffb52e');else if(f.k==='puff')el(f.x,f.y,.17*(1-f.t/f.l),.17*(1-f.t/f.l),'rgba(255,246,220,.9)');sky()}
