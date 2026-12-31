// Dibujo del mapa, torres, enemigos y efectos. Lee el estado de la partida, nunca lo cambia.
const el=(x,y,a,b,f,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fillStyle=f;c.fill()},seg=(x,y,X,Y,w,s)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=s;c.lineCap='round';c.stroke()};
const rect=(x,y,w,h,f,r=0)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()},poly=(p,f)=>{c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.closePath();c.fillStyle=f;c.fill()},lg=(x,y,X,Y,...s)=>{const g=c.createLinearGradient(x,y,X,Y);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g},sh=(x,y,a,b)=>el(x+a*.35,y+.03,a*1.15,b,'rgba(20,25,40,.28)');
// santuario de la última semilla: cuatro estados según las vidas; quieto, salvo una sacudida corta al perder vidas
// corrimiento en casillas donde un punto de construcción quedaba delante o encima
const SANTO={bosque:[.3,-.1],bosque3:[.4,0],seco2:[-.7,-.5],seco3:[.85,-.1],nada4:[-.4,0],desierto:[-.4,0],desierto4:[.5,.2],humedo:[-.7,-.5],humedo5:[-.8,-.3],total2:[.3,0],total3:[-.45,-.5],ciudad:[-.3,-.2]},lugarSanto=()=>SANTO[mapaId]||[0,0];
let vidasDe=null,vidasAntes=0,golpeT=-9;
const estadoSanto=()=>J.lives<=0?3:J.lives>J.max*.66?0:J.lives>J.max*.33?1:2;
function santuario(){if(vidasDe!==J){vidasDe=J;vidasAntes=J.lives;golpeT=-9}if(J.lives<vidasAntes)golpeT=T;vidasAntes=J.lives;const n=estadoSanto(),k=n>2?0:Math.max(0,1-(T-golpeT)/.45),q=lugarSanto(),S=2.75,x=END[0]+q[0]+Math.sin(T*55)*.06*k,y=END[1]+q[1];
 el(x+.08*S,y+.09*S,.39*S,.2*S,'rgba(20,25,40,.28)');if(n<3&&/^(bosque|seco|humedo)/.test(mapaId))c.drawImage(UI.pasto,n*460,0,460,460,x-.512*S,y-.72*S,S,S);
 c.drawImage(UI.santo,n*460,0,460,460,x-.512*S,y-.72*S,S,S);if(n<3){const g=c.createRadialGradient(x,y-.37*S,.05*S,x,y-.37*S,.34*S);g.addColorStop(0,'rgba(255,225,110,'+[.5,.28,.14][n]+')');g.addColorStop(1,'rgba(255,225,110,0)');el(x,y-.37*S,.34*S,.34*S,g)}
 if(k){const g=c.createRadialGradient(x,y-.3*S,0,x,y-.3*S,.5*S);g.addColorStop(0,`rgba(255,60,40,${.6*k})`);g.addColorStop(1,'rgba(255,60,40,0)');el(x,y-.3*S,.5*S,.5*S,g)}}
// Hoja de árboles y objetos, 4x4: [columna, fila, centro x, pie y, alto en casillas] en celdas de 483
const OBJ={roble:[0,0,245,452,2.2],pino:[1,0,242,452,2.3],abedul:[2,0,242,452,2.2],viejo:[3,0,242,452,2.2],arbusto:[0,1,245,404,.95],helecho:[1,1,242,370,.8],bayas:[2,1,242,404,1],pasto:[3,1,242,400,.8],
 roca:[0,2,240,385,.95],piedras:[1,2,240,360,.95],tronco:[2,2,240,370,.95],tocon:[3,2,240,380,1],blancas:[0,3,245,380,.7],amarillas:[1,3,240,380,.7],juncos:[2,3,242,395,1],nenufar:[3,3,242,265,.8]};
const obj=(k,x,y,s,w=0)=>{const[a,b,px,py,h]=OBJ[k],z=h*s*1.17;c.save();c.translate(x,y);if(w)c.transform(1,0,-w,1,0,0);c.drawImage(OB,a*256,b*256,256,256,-px/483*z,-py/483*z,z,z);c.restore()};
const GRANDE={roble:1,pino:1,abedul:1,viejo:1},FIJO={roca:1,piedras:1,tocon:1,tronco:1};
const SEQ=[0,[1,2,3,4,5],[1,2,3,4,5],[1,2,3,4,5],[1,2,3,4,5],[1,3,3,4,5]];
// sin viento (pedido de Efrain, para no calentar el teléfono): todo lo quieto se pinta una vez en TERRENO
const ladeo=(x,y)=>Math.sin(x*3.1+y*5.3)*.5;
let RL=RIV.at(-1)[2];const rivAt=d=>{let a=0,b=RIV.length-1;while(b-a>1){const m=(a+b)>>1;RIV[m][2]<d?a=m:b=m}const p=RIV[a],q=RIV[b],k=(d-p[2])/(q[2]-p[2]||1),l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,(q[0]-p[0])/l,(q[1]-p[1])/l]};
// tramos de río sin puente encima, calculados una vez
let OPEN=[];const calcOpen=()=>Array.from({length:Math.ceil(RL*8)+1},(_,i)=>{const p=rivAt(Math.min(RL,i/8));return ROADS.every(R=>near(R,p[0],p[1])>.72)});
const wet=d=>OPEN[Math.max(0,Math.min(OPEN.length-1,Math.round(d*8)))];
function water(){if((D.seco||0)>.6)return;for(let i=0;i<46;i++){const sp=.55+rnd(i)*.5,d=(rnd(i+50)*RL+T*sp)%RL,o=(rnd(i+90)-.5)*.6,L=.16+rnd(i+130)*.3;if(!wet(d)||!wet(d+L)||!wet(d-.1))continue;
  c.beginPath();for(let k=0;k<=5;k++){const e=Math.min(RL,d+L*k/5),p=rivAt(e),w=o+Math.sin(e*5+T*2+i)*.03;c[k?'lineTo':'moveTo'](p[0]-p[3]*w,p[1]+p[2]*w)}
  c.lineWidth=.018+rnd(i+7)*.028;c.lineCap='round';c.strokeStyle=i%4?'rgba(214,246,250,.6)':'rgba(30,105,140,.4)';c.stroke()}
 for(let i=0;i<14;i++){const p=rivAt(rnd(i+300)*RL),a=Math.sin(T*2.2+i*1.9);if(a<.5||!wet(rnd(i+300)*RL))continue;const o=(rnd(i+320)-.5)*.6,x=p[0]-p[3]*o,y=p[1]+p[2]*o,s=(a-.5)*.13;seg(x-s,y,x+s,y,.018,'#fff');seg(x,y-s,x,y+s,.018,'#fff')}}
let TERRENO=null,VIVOS=[],TUFT=[];const calcTuft=()=>{TUFT=[];for(let i=0;TUFT.length<90&&i<2500;i++){const x=rnd(i+500)*GW,y=rnd(i+1500)*GH;if(ROADS.every(R=>near(R,x,y)>.66)&&ROADS.some(R=>near(R,x,y)<1.25)&&near(RIV,x,y)>.68&&D.sitios.every(s=>Math.hypot(s[0]-x,s[1]-y)>.9))TUFT.push([x,y,.1+rnd(i+77)*.09,i%3])}};
const PASTO=[['#a9d873','#4a8a41','#7dbb55'],['#c3cf6c','#7d8c3e','#a5b04f'],['#d8c46a','#97823c','#bfa550'],['#dcc07a','#a5823f','#c49f56'],['#e0c78c','#a98a52','#c9a868']];
function grass(){for(let g=0;g<3;g++){c.beginPath();for(const[x,y,h,k]of TUFT){if(k!==g)continue;const w=ladeo(x,y)*h*.55;for(const o of[-.05,-.015,.02,.055]){c.moveTo(x+o,y);c.quadraticCurveTo(x+o*1.3,y-h*.6,x+o*2+w,y-h)}}c.lineWidth=.024;c.lineCap='round';c.strokeStyle=(PASTO[Math.round((D.seco||0)*4)]||PASTO[0])[g];c.stroke()}}
// nube suave dibujada una vez y reutilizada
const CL=document.createElement('canvas');CL.width=CL.height=256;{const q=CL.getContext('2d');for(const[x,y,z]of[[90,128,80],[150,110,86],[180,150,66],[120,160,70]]){const g=q.createRadialGradient(x,y,0,x,y,z);g.addColorStop(0,'rgba(18,40,46,.5)');g.addColorStop(1,'rgba(18,40,46,0)');q.fillStyle=g;q.fillRect(0,0,256,256)}}
const RAY=document.createElement('canvas');RAY.width=64;RAY.height=256;{const q=RAY.getContext('2d');let g=q.createLinearGradient(0,0,64,0);g.addColorStop(0,'rgba(255,240,180,0)');g.addColorStop(.5,'rgba(255,240,180,1)');g.addColorStop(1,'rgba(255,240,180,0)');q.fillStyle=g;q.fillRect(0,0,64,256);q.globalCompositeOperation='destination-in';g=q.createLinearGradient(0,0,0,256);g.addColorStop(0,'#000');g.addColorStop(.35,'#000');g.addColorStop(1,'transparent');q.fillStyle=g;q.fillRect(0,0,64,256)}
// adornos que no estorban: juncos en la orilla, nenúfares en el agua y unas pocas flores
let DECO=[];const calcDeco=()=>{DECO=[];for(let i=1;i<9;i++){const d=RL*(i/9)+rnd(i)*.5,p=rivAt(Math.min(RL,d));if(!wet(d)||!wet(d+.6)||!wet(d-.6))continue;const s=i%2?1:-1;if(i%3)DECO.push([p[1]-p[2]*-s*.62+.1,'juncos',p[0]-p[3]*s*.62,.75]);else DECO.push([-1,'nenufar',p[0]+p[3]*s*.16,.6,p[1]-p[2]*s*.16])}
for(let i=0,n=0;n<14&&i<500;i++){const x=rnd(i+2500)*GW,y=1+rnd(i+3500)*(GH-1.4);if(ROADS.every(R=>near(R,x,y)>.85)&&ROADS.some(R=>near(R,x,y)<1.4)&&near(RIV,x,y)>.9&&D.props.every(p=>Math.hypot(p[1]-x,p[2]-y)>.9)&&D.sitios.every(s=>Math.hypot(s[0]-x,s[1]-y)>1.2)){DECO.push([y,['blancas','amarillas','pasto'][n%3],x,.7]);n++}}};
const preparaMapa=()=>{if(D.pinta){DECO=[];TUFT=[];VIVOS=[];if(TERRENO){TERRENO.width=TERRENO.height=1;TERRENO.k=''}return}RL=RIV.at(-1)[2];OPEN=calcOpen();calcTuft();calcDeco()};preparaMapa();
// lo quieto de cada mapa en una sola imagen: fondo, agua, pasto, luz y los árboles que no tapan a nadie.
// Los que quedan delante de un camino o de una torre van en VIVOS, para ordenarlos con los personajes.
const ZS=110;
const planta=q=>{if(q.sombra){const big=GRANDE[q.k];el(q.x+.12,q.y-.01,(big?.5:.36)*q.s,(big?.17:.12)*q.s,'rgba(20,30,30,.28)')}obj(q.k,q.x,q.y,q.s,q.w)};
function pintaSuelo(){if(!MAP.complete||!MAP.naturalWidth)return false;
 const caja=(x,y,a,h,b)=>[x-a,x+a,y-h,y+b,y],toca=(a,b)=>a[0]<b[1]&&b[0]<a[1]&&a[2]<b[3]&&b[2]<a[3],Z=[caja(END[0],END[1],1.1,1.6,.5)],[ix,iy]=D.roads[0][0];
 for(const R of ROADS)for(let i=0;i<R.length;i+=3)Z.push(caja(R[i][0],R[i][1],1.1,2.5,.5));for(let i=0;i<=40;i++)Z.push(caja(ix+(END[0]-ix)*i/40,iy+(END[1]-iy)*i/40,1.2,3.2,.5));for(const[x,y]of D.sitios)Z.push(caja(x,y,1.3,4,.8));
 const L=[...D.props.map(([k,x,y,s])=>({k,x,y,s,sombra:1,w:0})),...DECO.filter(q=>q[0]>=0).map(q=>({k:q[1],x:q[2],y:q[0],s:q[3],w:0}))].sort((a,b)=>a.y-b.y);
 for(const q of L){const z=OBJ[q.k][4]*q.s*1.17;q.c=caja(q.x,q.y,z*.5,z*.95,z*.12);q.v=Z.some(b=>q.y>b[4]-.3&&toca(q.c,b))}
 L.forEach((q,i)=>{if(!q.v)q.v=L.slice(0,i).some(p=>p.v&&toca(p.c,q.c))});VIVOS=L.filter(q=>q.v);
 TERRENO||=document.createElement('canvas');TERRENO.width=GW*ZS;TERRENO.height=GH*ZS;TERRENO.k=mapaId;const c0=c,T0=T;c=TERRENO.getContext('2d');T=2;c.setTransform(ZS,0,0,ZS,0,0);c.imageSmoothingQuality='high';
 c.drawImage(MAP,0,0,GW,GH);water();grass();for(const q of DECO)if(q[0]===-1)obj(q[1],q[2],q[4],q[3]);for(const q of L)if(!q.v)planta(q);
 c.save();c.globalCompositeOperation='lighter';c.rotate(.62);for(let i=0;i<7;i++){c.globalAlpha=.1;c.drawImage(RAY,1.2+i*4.1,-14,(.5+rnd(i+40)*.8)*1.8,GH*.75+14)}c.restore();c=c0;T=T0;return true}
// ---- enemigos: una hoja por cada uno. Caminatas de 12 cuadros (derecha, abajo, arriba; la izquierda es el espejo) y luego especial, golpe y derrota de 6.
// HOJAS trae las medidas de cada celda y las calcula hojas.py. Los teñidos se hacen al vuelo y se guardan unos pocos.
const TINTAS={hit:'rgba(255,236,205,.3)',ven:'rgba(170,80,220,.26)',goo:'rgba(255,170,30,.2)',frio:'rgba(90,190,255,.32)',furia:'rgba(255,80,10,.24)'},CACHE=new Map();
function celda(k,f,r,t,x,y,s){window.__cel?.(k,f,r);const H=HOJAS[k],w=H.w,h=H.h;const n=r<3?r*H.m+f:3*H.m+(r-3)*6+f;let im=HOJA[k];if(!im?.naturalWidth)return;let sx=n%9*w,sy=(n/9|0)*h;
 if(t){const id=k+f+r+t;let o=CACHE.get(id);if(o)CACHE.delete(id);else{if(CACHE.size>110){const v=CACHE.keys().next().value;o=CACHE.get(v);CACHE.delete(v)}else o=document.createElement('canvas');o.width=w;o.height=h;const q=o.getContext('2d');q.drawImage(im,sx,sy,w,h,0,0,w,h);q.globalCompositeOperation='source-atop';q.fillStyle=TINTAS[t];q.fillRect(0,0,w,h)}CACHE.set(id,o);im=o;sx=sy=0}
 c.drawImage(im,sx,sy,w,h,x-H.cx[r]*s,y-H.pie*s,w*s,h*s)}
// lo especial de los monstruos de los capítulos 2 y 3: [fila, cuadro] de su hoja, o nada
function gesto(e){let q;if((q=T-e.rol)<.5)return[3,Math.min(5,Math.floor(q*12))];if(e.bo2>T){q=1.6-(e.bo2-T);return[3,q<.15?1:q<.3?2:q<1.3?3:q<1.45?2:1]}
 if(e.tun!=null){q=T-e.tun;return[3,e.bajo?2+Math.floor(T*2.5)%2:q<.3?0:q<.7?1:4]}if((q=T-e.au)<1.2)return[3,Math.min(5,Math.floor(q*5))];if((q=T-e.ha)<1.1)return[3,q<.2?1:q<.6?2:q<.7?3:q<.98?4:5];if((q=T-e.hi)<1.2||(q=(T-e.es)*1.5)<1.2||(q=(T-e.co)*1.5)<1.2)return[3,Math.min(5,Math.floor(q*5))];if(e.est>T){q=e.est-T;return[3,q>1.35?1:q<.15?4:2]}if((q=T-e.beb)<2)return[3,q<.2?1:q<1.8?3:4];if((q=T-e.zf)<.55)return[3,Math.min(4,1+Math.floor(q*6))];if(e.rod>T){q=T-e.rd;return[3,q<.12?0:q<.24||e.rod-T<.12?1:2]}return null}
const FIN=.75; // antes de llegar al brote atacan
function enemigo(e){const E=ENEMIGOS[e.k],H=HOJAS[e.k],h=H.alto,z=h/H.px,p=J.at(e),q=J.at(e,e.d+.15),dx=q.x-p.x,dy=q.y-p.y,still=e.root>0,boss=E.boss;
 if(Math.abs(dx)>.02)e.look=dx>0?1:-1;const lado=Math.abs(dx)*(e.fila?.85:1.2)>Math.abs(dy);e.fila=lado?0:dy>0?1:2;
 let r=e.fila,paso=E.fly?T*1.6+e.id*.37:e.d/(h*.8)+e.id*.37,f=Math.floor(paso%1*H.m),giro=0,bola=false;const G=gesto(e),sinG=E.heal||E.esquiva||E.puas||E.aulla||E.cava||E.zafa||E.escudo||E.rueda||e.k==='escarabajo',izq=J.left(e)-.8;let emb=0;
 // golpe fuerte (miel): trastabilla; especial: embestida, curación, bola o ataque final
 if(e.goo>(e.g0||0)+.2&&T>(e.g1||0)){e.gt=T;e.g1=T+1.6}e.g0=Math.max(0,e.goo);
 if(e.k==='escarabajo'&&!e.bo&&e.hp<e.max*.6)e.bo=T;
 if(G){[r,f]=G;if(e.rod>T&&f===2){bola=true;giro=(e.d-(e.b0??=e.d))/(h*.42)}else if(!(e.rod>T))e.b0=null}
 else if(e.para){const g=T-(e.gp||-9);if(e.blq)e.look=e.blq.x>p.x?1:-1;r=0;f=Math.floor(H.m*.5);if(g>=0&&g<.5){emb=Math.sin(g/.5*3.14)*.13;if(!sinG){r=3;f=Math.min(5,Math.floor(g/.5*6))}}}
 else if(izq<FIN&&!sinG){r=3;f=Math.min(5,Math.floor((1-izq/FIN)*6))}
 else if(e.run&&lado&&e.rt<=E.rush){r=3;f=Math.min(4,Math.floor((E.rush-e.rt)/.7*5))}
 else if(E.heal&&e.fila<2&&e.ht!=null&&(e.ht<.45||e.ht>1.65)){r=3;f=Math.min(5,Math.floor((e.ht>1.65?.45+2-e.ht:.45-e.ht)/.8*6))}
 else if(e.bo&&T-e.bo<1.5){const b=T-e.bo;r=3;if(b<.15)f=1;else if(b<1.35){f=2;bola=true;giro=(e.d-(e.b0??=e.d))/(h*.36)}else f=1}
 else if(e.gt!=null&&lado&&T-e.gt<.45){r=4;f=Math.min(5,Math.floor((T-e.gt)/.45*6))}
 const m=r===1||r===2?1:e.look||1,up=E.fly?.6+Math.sin(T*4+e.id)*.06:r<3&&!still?Math.abs(Math.sin(paso*Math.PI*2))*.022*h:0,t=e.hit>0?'hit':e.ven>0?'ven':e.goo>0?'goo':e.frio>0?'frio':e.furia>T?'furia':'';
 if(!e.bajo)el(p.x+.05,p.y+.14,h*.27,h*.085,'rgba(20,20,30,.34)');
 c.save();c.translate(p.x+emb*m,p.y+.18-up);c.scale(m,1);if(bola){const b=E.rueda?.47:.36;c.translate(0,-h*b);c.rotate(giro);c.translate(0,h*b)}celda(e.k,f,r,t,0,0,z);c.restore();
 if(e.esc>0&&e.escT>T){c.beginPath();c.ellipse(p.x,p.y+.18-up-h*.47,h*.4,h*.55,0,0,7);c.fillStyle='rgba(110,230,240,.16)';c.fill();c.lineWidth=.045;c.strokeStyle='rgba(170,250,255,.75)';c.stroke()}
 if(still&&e.hielo>T){c.globalAlpha=Math.min(.75,(e.hielo-T)*4);const g=lg(p.x,p.y-h*.8,p.x,p.y+.25,'#e8fbff','#7fcdf5','#4f9fd8');for(const[x,w,a]of[[-.3,.2,.5],[.26,.22,.6],[-.02,.3,.82]])poly([[p.x+(x-w)*h,p.y+.24],[p.x+(x-w*.7)*h,p.y+.1-h*a*.55],[p.x+x*h,p.y+.16-h*a],[p.x+(x+w*.75)*h,p.y+.1-h*a*.5],[p.x+(x+w)*h,p.y+.24]],g);c.globalAlpha=1}
 else if(still)for(const m of[-1,1]){c.beginPath();c.moveTo(p.x+m*h*.3,p.y+.2);c.quadraticCurveTo(p.x+m*h*.34,p.y-h*.25,p.x+m*h*.05,p.y-h*.22);c.lineWidth=.06;c.strokeStyle='#5d4024';c.stroke()}
 if(e.hp<e.max&&!e.bajo){const W=boss?1.2:.5,y=p.y-up-h*.98-.02;if(e.nocura>0){const x=p.x-W/2-.13,v=y+.035;poly([[x,v-.1],[x+.07,v],[x,v+.1],[x-.07,v]],'#14384c');poly([[x,v-.07],[x+.045,v],[x,v+.07],[x-.045,v]],'#7fe0ff')}rect(p.x-W/2-.02,y-.02,W+.04,.11,'#2c211b',.04);rect(p.x-W/2,y,W*Math.max(0,e.hp/e.max),.07,e.hp/e.max>.4?'#8ee04e':'#ffb03a',.03)}}
// derrota: cae, se deshace en hojas y se desvanece. El sapo se infla y revienta.
function caido(q){const E=ENEMIGOS[q.e]||{},H=HOJAS[q.e],k=q.t/q.l,S=q.e==='sapo';let r=5,f=Math.min(5,Math.floor(k*7));if(S){r=k<.3?3:5;f=k<.3?1+Math.floor(k*10):Math.min(5,3+Math.floor((k-.3)*4.5))}
 const up=E.fly?.6*Math.max(0,1-k*3.5)**.5:0;c.save();c.globalAlpha=Math.min(1,(1-k)*4);c.translate(q.x,q.y+.18-up);c.scale(q.look,1);celda(q.e,f,r,k<.06?'hit':'',0,0,H.alto/H.px*(q.z||1));c.restore()}
// ---- soldados y héroe: caminan, pelean, se cubren y lanzan su golpe especial
function unidad(q){const H=HOJAS[q.k],h=H.alto*(q.t?TALLA[nv(q.t)]:1),z=h/H.px,yo=q===J.heroe;if(q.hp<=0)return;let r=3,f=0,b=1,m=q.look,up=0;
 if(q.esp>=0){r=4;f=Math.min(5,Math.floor(q.esp*6))}else if(q.at<.5){r=3;f=Math.min(5,Math.floor(q.at*12))}else if(q.mov){r=q.fila;f=Math.floor(q.paso/(h*.8)%1*H.m);if(r)m=1;up=Math.abs(Math.sin(q.paso/(h*.8)*6.283))*.02}else if(q.golp>0&&!yo){r=4;f=2}else b=1+Math.sin(T*2.6+q.n)*.012;
 if(yo&&mando==='heroe'){c.beginPath();c.ellipse(q.x,q.y+.12,.42+Math.sin(T*5)*.03,.2,0,0,7);c.fillStyle='rgba(255,215,80,.35)';c.fill();c.lineWidth=.05;c.strokeStyle='#ffe58a';c.stroke()}
 el(q.x+.04,q.y+.13,h*.27,h*.085,'rgba(20,20,30,.34)');c.save();c.translate(q.x,q.y+.17-up);c.scale(m,b);celda(q.k,f,r,q.golp>.12?'hit':'',0,0,z);c.restore();if(q.dorm>T)for(let i=0;i<2;i++){const k=(T*.7+i*.5)%1;text('Z',q.x+.18+k*.25,q.y-h*.85-k*.4,.2+k*.14,'#ffe58a')}
 if(q.hp<q.max||yo&&mando==='heroe'){const W=yo?.66:.44,y=q.y-h*.98;rect(q.x-W/2-.025,y-.025,W+.05,.11,'#1b2a3a',.04);rect(q.x-W/2,y,W*Math.max(0,q.hp/q.max),.06,yo?'#ffd347':'#6fd0ff',.03)}}
// banderita del lugar elegido para el héroe o los soldados
const seña=(x,y)=>{const W=.62,A=W*158/149;el(x+.05,y+.02,.15,.06,'rgba(20,20,20,.35)');c.drawImage(UI.sena,x-W*63/224,y-A,W,A)};
function hielo(t){const f=t.fire,a=T-t.born,S=1.75*u*fg(t),y=piso(t);let q=0,k=Math.floor(T*4+t.x)%6,b=1+Math.sin(T*2.4+t.x)*.01;if(a<.6){q=5;k=Math.floor(a*10)}else if(f>=0){if(f<.32){q=1;k=Math.floor(f*12)}else if(f<.66){q=2;k=1+Math.floor((f-.32)*12)}else{q=3;k=Math.floor((f-.66)*18)}}
 el(t.x,y,.2,.065,'rgba(20,40,60,.35)');const w=Math.abs(t.flip)<.35?.35*(t.flip<0?-1:1):t.flip||1;c.save();c.translate(t.x,y);c.scale(w,b);c.drawImage(HE,Math.min(5,k)*192,q*192,192,192,-150*S,-308*S,322*S,322*S);c.restore();if(f>=.2&&f<.6){const m=VARA(t),g=c.createRadialGradient(m.x,m.y,0,m.x,m.y,.4);g.addColorStop(0,`rgba(190,240,255,${.9*Math.sin((f-.2)/.4*3.14)})`);g.addColorStop(1,'rgba(120,210,255,0)');el(m.x,m.y,.4,.4,g)}}
function arbol(t){const f=t.fire,a=T-t.born,n=nv(t),[w,h,cx]=CUERPO.arbol[n],y=t.y+SUELO[n],m=(t.flip||1)<0?-1:1;
 // nace creciendo; en reposo es el dibujo grande y para el golpe usa la fila de su nivel (6 cuadros de 320)
 const e=a<.7?1-(1-Math.max(.05,a/.7))**3:1;c.save();c.translate(t.x,y);c.scale(m*e,e*(f<0?1+Math.sin(T*1.8+t.x)*.008:1));
 if(f>=0&&AB.naturalWidth){const k=f<.22?1:f<.6?2:f<.7?3:f<1.02?4:5,S=h*320/245;c.drawImage(AB,k*320,n*320,320,320,-S/2,-S*305/320,S,S)}else c.drawImage(BODY.arbol[n],-cx,-h,w,h);c.restore()}
const text=(s,x,y,z,q)=>{c.save();c.translate(x,y);c.scale(z/40,z/40);c.font='400 40px Lilita,system-ui,sans-serif';c.textAlign='center';c.lineWidth=9;c.lineJoin='round';c.strokeStyle='#2b2016';c.strokeText(s,0,0);c.fillStyle=q;c.fillText(s,0,0);c.restore()};
function cell(t,r,k,f,ox=0,oy=0,sy=1){const C=CS*fg(t),z=322*C;c.save();c.translate(t.x+ox,by0(t)+oy);c.scale(f,sy);c.drawImage(CN,k*192,r*192,192,192,-158*C,-294*C,z,z);c.restore()}
function flash(x,y,a,k){c.save();c.translate(x,y);c.rotate(a);const g=c.createRadialGradient(.1,0,0,.1,0,.6);g.addColorStop(0,`rgba(255,225,120,${.8*(1-k)})`);g.addColorStop(1,'rgba(255,190,50,0)');el(.1,0,.6,.6,g);c.globalAlpha=1-k*k;
 for(const[L,W,q]of[[.72,.24,'#f59a1c'],[.55,.17,'#ffd347'],[.36,.1,'#fffbe0']]){c.beginPath();c.moveTo(-.05,0);for(let i=0;i<=6;i++){const b=(i/6-.5)*2.2,l=(i%2?.5:1)*L*(1-Math.abs(b)*.35)*(.6+.5*Math.sqrt(k));c.lineTo(Math.cos(b)*l,Math.sin(b)*l*(W/.17)*.8)}c.closePath();c.fillStyle=q;c.fill()}c.restore()}
function archer(t){const{row,flip,face,fire,poseT}=t;let k=0,q=row,ox=0,oy=0,sy=1+Math.sin(T*2.6+t.x)*.012;
 if(fire<0){if(raw&&row===1){q=0;k=Math.floor(T*6)%6}}else if(raw)k=Math.min(5,Math.floor(fire/.087));
 else{k=SEQ[row][fire<.08?0:fire<.16?1:fire<.3?2:fire<.44?3:4];if(fire>=.3){const r=Math.exp(-(fire-.3)*16);ox=-face*.05*r*(row===3||row===5?0:1);oy=(row===5?.04:row===3?-.03:0)*r}else if(fire>.16)sy*=.985}
 if(poseT<.08&&!raw)sy*=.95;const f=Math.abs(flip)<.35?.35*(flip<0?-1:1):flip,G=AS*fg(t),z=322*G;
 el(t.x+.03,ay(t,[160,300]),.2,.065,'rgba(30,20,15,.35)');c.save();c.translate(t.x+ox,ay(t,[160,303])+oy);c.scale(f,sy);c.drawImage(AR,k*192,q*192,192,192,-160*G,-303*G,z,z);c.restore()}
// cuadro de una hoja 6x6 apoyado en (px,py) de la celda
const fr=(im,q,k,x,y,S,px,py,sx=1,sy=1,rot=0)=>{const z=322*S;c.save();c.translate(x,y);c.rotate(rot);c.scale(sx,sy);c.drawImage(im,Math.min(5,k)*192,q*192,192,192,-px*S,-py*S,z,z);c.restore()};
function hongo(t){const f=t.fire,a=T-t.born,S=1.7*u*fg(t),y=piso(t);let q=0,k=[0,0,1,2,1,3,4,5][Math.floor(T*4+t.x)%8],b=1+Math.sin(T*3+t.x)*.015;
 if(a<.6){q=5;k=Math.floor(a*10)}else if(f>=0){if(f<.5){q=1;k=Math.floor(f*12);b=1}else if(f<1.05){q=2;k=Math.floor((f-.5)*11)}else{q=3;k=Math.floor((f-1.05)*11)}}
 el(t.x,y-.01,.24,.08,'rgba(40,25,15,.35)');fr(HG,q,k,t.x,y,S,160,300,2-b,b)}
function cristal(t){const f=t.fire,a=T-t.born,S=1.35*u*fg(t),y=piso(t)-20*u+Math.sin(T*1.8+t.x)*.03;let q=0,k=Math.floor(T*5)%6,g=.25;
 if(a<.6){q=5;k=Math.floor(a*10)}else if(f>=0){if(f<.5){q=1;k=Math.floor(f*12);g=.25+f}else if(f<1.6){q=2;k=1+Math.floor(T*10)%5;g=.9}else{q=3;k=Math.floor((f-1.6)*12);g=.9-(f-1.6)*1.3}}
 const m=CRY(t),R=c.createRadialGradient(m.x,m.y,0,m.x,m.y,.62);R.addColorStop(0,`rgba(120,225,255,${g*.75})`);R.addColorStop(1,'rgba(120,225,255,0)');el(t.x,piso(t),.16*fg(t),.05*fg(t),`rgba(90,210,255,${.25+g*.4})`);el(m.x,m.y,.62*fg(t),.62*fg(t),R);fr(CR,q,k,t.x,y,S,160,279)}
function beam(m,b,z){const L=Math.hypot(b.x-m.x,b.y-m.y),nx=-(b.y-m.y)/L,ny=(b.x-m.x)/L,w=z*(1+Math.sin(T*40)*.2);
 for(const[W,q]of[[.2,'rgba(70,190,255,.28)'],[.1,'rgba(120,225,255,.75)'],[.04,'#f4feff']])seg(m.x,m.y,b.x,b.y,W*w,q);
 c.beginPath();for(let i=0;i<=8;i++){const k=i/8,o=(i%8?1:0)*(rnd(i+Math.floor(T*24)*9)-.5)*.32;c[i?'lineTo':'moveTo'](m.x+(b.x-m.x)*k+nx*o,m.y+(b.y-m.y)*k+ny*o)}c.lineWidth=.028;c.strokeStyle='#bff3ff';c.stroke();el(b.x,b.y,.2*w,.2*w,'rgba(190,245,255,.6)');el(b.x,b.y,.09,.09,'#fff')}
// nube de esporas: bolas suaves que salen de la torre y se quedan a ras del suelo
const PF=document.createElement('canvas');PF.width=PF.height=64;{const q=PF.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(196,140,232,.75)');g.addColorStop(.6,'rgba(160,96,204,.38)');g.addColorStop(1,'rgba(140,80,190,0)');q.fillStyle=g;q.fillRect(0,0,64,64)}
function cloud(f){const k=f.t/f.l,o=1-Math.pow(1-Math.min(1,k*2.2),3),N=f.n||30;for(let i=0;i<N;i++){const a=i*2.4+f.s,d=Math.sqrt((i+.5)/N)*f.r*o,z=(.55+rnd(i)*.5)*(.5+.6*o);c.globalAlpha=Math.min(1,(1-k)*1.7)*.72;c.drawImage(PF,f.x+Math.cos(a)*d-z/2,f.y+Math.sin(a)*d*.92-z/2-(1-o)*1.3-k*.12,z,z)}c.globalAlpha=1}
function gun(t){if(t.k==='flecha')return archer(t);if(t.k==='hongo')return hongo(t);if(t.k==='cristal')return cristal(t);if(t.k==='hielo')return hielo(t);if(t.k==='arbol')return arbol(t);if(t.k==='cuartel')return;const{row,flip,fire,face,poseT}=t,BX=t.x,BY=by0(t);if(raw){const i=fire<0?(row===1?Math.floor(T*6)%6:0):Math.min(5,Math.floor(fire/.1));cell(t,fire<0&&row===1?0:row,i,face);return}
 const m=MUZ[row],a=row===6?1.571:row===7?-1.571:Math.atan2(m[1]-PV[1],m[0]-PV[0]);let ox=0,oy=0,k=fire<0?0:fire<.14?1:fire<.24?0:fire<.42?4:5,sy=1+Math.sin(T*3+BX)*.008;
 if(fire>=0){const r=fire<.14?-.02*Math.sin(fire/.14*1.57):Math.exp(-(fire-.14)*9)*Math.cos((fire-.14)*13);const q=fire<.14?-r*2.5:r;ox=-Math.cos(a)*flip*.13*fg(t)*(fire<.14?q*.8:q);oy=-Math.sin(a)*.09*q;if(fire<.14)sy=1-.05*Math.sin(fire/.14*1.57)}
 // el apoyo queda fijo; solo retrocede la parte de arriba
 const f=Math.abs(flip)<.3?.3*(flip<0?-1:1):flip;if(poseT<.09)sy*=.96;
 const CZ=CS*fg(t),cut=row===7?250:row===6?238:row===5?240:222;c.save();c.beginPath();c.rect(BX-2,BY-(294-cut)*CZ,4,1);c.clip();cell(t,row,k,f);c.restore();
 c.save();c.beginPath();c.rect(BX-2,BY-3,4,3-(294-cut-1)*CZ);c.clip();cell(t,row,k,f,ox,oy,sy);c.restore();
 if(fire>=.14&&fire<.3)flash(wx(t,m,flip)+ox,wy(t,m)+oy,flip<0?Math.PI-a:a,(fire-.14)/.16)}
const star=(x,y,r,q)=>{c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-1.57,l=i%2?r*.45:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*l,y+Math.sin(a)*l)}c.closePath();c.lineWidth=.05;c.strokeStyle='#4a3010';c.stroke();c.fillStyle=q;c.fill()};
// poderes
function bellota(f){const k=f.t/.42,y=f.y-(1-Math.min(1,k))*7;if(k<1){el(f.x,f.y,.16*k,.06*k,'rgba(20,20,30,.3)');c.save();c.translate(f.x,y);c.rotate(Math.sin(f.x*9)*.5);el(0,.05,.11,.15,'#b9752c');el(-.035,.03,.03,.08,'#e2a657');el(0,-.07,.135,.075,'#6b4423');seg(0,-.13,.02,-.2,.035,'#6b4423');c.restore()}
 else{const q=(f.t-.42)/(f.l-.42);c.lineWidth=.06*(1-q);c.beginPath();c.ellipse(f.x,f.y,.12+.35*q,.05+.15*q,0,0,7);c.strokeStyle='#f6dca6';c.stroke();for(let i=0;i<4;i++)el(f.x+Math.cos(i*1.6+f.x)*.4*q,f.y-Math.sin(q*3.14)*.3+Math.sin(i*2)*.1,.04*(1-q),.04*(1-q),'#8a5a2b')}}
function zarza(f){const g=Math.min(1,f.t*4)*Math.min(1,(f.l-f.t)*3);el(f.x,f.y,f.r*g,f.r*g,'rgba(60,110,40,.22)');for(let i=0;i<11;i++){const a=i*2.4,r=f.r*Math.sqrt((i+.5)/11)*.92,x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r,h=(.32+.14*Math.sin(i*5))*g,s=i%2?1:-1,w=Math.sin(T*3+i)*.03;c.lineWidth=.07*g;c.strokeStyle='#3f6b2a';c.lineCap='round';c.beginPath();c.moveTo(x-s*.18*g,y+.05);c.quadraticCurveTo(x-s*.1,y-h,x+s*.16*g+w,y-h*.75);c.stroke();el(x-s*.05,y-h*.62,.05*g,.03*g,'#7fc04e');el(x+s*.16*g+w,y-h*.75,.055*g,.035*g,'#9bdc5f')}}
// punto libre: el banderín de Efrain, quieto (cada punto usa uno de sus cuadros); el icono de construir sale si alcanza el dinero
const ORDEN=[0,3,1,2,1,3];
function punto(x,y){if(D.pinta)return;c.drawImage(UI.punto,x-.75,y-.45,1.5,.92)}
function banderin(x,y,i){const n=ORDEN[i%4],W=D.pinta?2.05:1.8,A=W*640/600;c.drawImage(UI.bandera,n*300,0,300,320,x-W*260/600,y+.45-A,W,A);if(J.gold>=70){const z=.53;c.drawImage(UI.construir,x+.62-z/2,y+.3-z/2,z,z)}}
// charco de miel: se extiende, burbujea y se seca. Los que se tocan se pintan por capas para que se vean como uno solo
function charcos(L){if(!L.length)return;const V=L.map(q=>{const g=Math.min(1,q.t*3.5),z=Math.min(1,(q.l-q.t)/1.2);return[q,q.r*(1-(1-g)**3)*(.35+.65*z),Math.min(1,z*2)]});
 for(const[e,col,dy]of[[1.07,'#5b3410',.035],[1,'#c0730f',0],[.88,'#eb9a18',-.015],[.62,'#ffbb3a',-.03]])for(const[q,r,o]of V){c.globalAlpha=o;c.beginPath();for(let i=0;i<=48;i++){const a=i/48*6.2832,m=r*e*(1+.1*Math.sin(a*3+q.x*5)+.05*Math.sin(a*5+q.y*7));c[i?'lineTo':'moveTo'](q.x+Math.cos(a)*m,q.y+.12+dy+Math.sin(a)*m*.5)}c.closePath();c.fillStyle=col;c.fill()}
 for(const[q,r,o]of V){c.globalAlpha=o;for(let i=0;i<4;i++){const a=i*2.4+q.x,m=r*.55*Math.sqrt((i+.4)/4),b=(T*.7+rnd(i+q.x))%1,s=.05*Math.sin(b*3.14);if(s>0){const x=q.x+Math.cos(a)*m,y=q.y+.1+Math.sin(a)*m*.5;el(x,y,s,s*.8,'#ffd368');el(x-s*.3,y-s*.3,s*.35,s*.25,'#fff6d6')}}el(q.x-r*.3,q.y+.03,r*.18,r*.045,'rgba(255,248,215,.75)',-.2)}c.globalAlpha=1}
function abeja(a){const s=Math.min(1,a.t*6,(a.l-a.t)*4),f=Math.sin(T*70+a.a);el(a.x,a.y+.45,.07*s,.025*s,'rgba(20,20,20,.25)');c.save();c.translate(a.x,a.y);c.scale(s*(a.m||1)*1.25,s*1.25);c.rotate(.12);for(const k of[0,1])el(-.02-k*.05,-.085,.045,.08*(.55+.45*Math.abs(f)),'rgba(225,244,255,.85)',-.5-k*.45);el(0,0,.115,.082,'#2b1a08');el(0,0,.1,.068,'#ffc531');for(const x of[-.045,.01])rect(x,-.062,.026,.124,'#3a230c',.01);el(.095,-.005,.045,.045,'#3a230c');el(.11,-.015,.012,.014,'#fff');c.restore()}
function draw(){const d=Math.min(2,devicePixelRatio||1),W=Math.round(VW*d),A=Math.round(VH*d);if(cv.width!==W||cv.height!==A){cv.width=W;cv.height=A}const S=cam.z*d;c.setTransform(S,0,0,S,-cam.x*S,-cam.y*S);const X0=cam.x-2.6,X1=cam.x+VW/cam.z+2.6,Y0=cam.y-1,Y1=cam.y+VH/cam.z+5,ve=(x,y)=>x>X0&&x<X1&&y>Y0&&y<Y1;c.imageSmoothingQuality='high';
 {const I=D.pinta?MAP.naturalWidth&&MAP:TERRENO?.k===mapaId||pintaSuelo()?TERRENO:0;if(!I){c.fillStyle='#6f7f4a';c.fillRect(-9,-9,GW+18,GH+18)}else{const z=(I.naturalWidth||I.width)/GW,w=Math.min(GW-cam.x,VW/cam.z),y0=Math.max(0,cam.y),y1=Math.min(GH,cam.y+VH/cam.z);c.drawImage(I,cam.x*z,y0*z,w*z,(y1-y0)*z,cam.x,y0,w,y1-y0);
 // más allá del borde, el mismo suelo reflejado
 const borde=(m,h)=>{c.save();c.translate(0,2*m);c.scale(1,-1);const v=m?m-h:0;c.drawImage(I,cam.x*z,v*z,w*z,h*z,cam.x,v,w,h);c.restore();const g=c.createLinearGradient(0,m,0,m?m+1.7:-1.7);g.addColorStop(0,'rgba(14,22,12,.12)');g.addColorStop(1,'rgba(14,22,12,.96)');c.fillStyle=g;c.fillRect(cam.x,m?m:-h,w,h)};if(cam.y<0)borde(0,-cam.y);if(cam.y+VH/cam.z>GH)borde(GH,cam.y+VH/cam.z-GH)}}for(const f of fx)if(f.k==='dust'){const k=f.t/f.l;el(f.x,f.y,.06+.13*k,.04+.08*k,`rgba(240,215,170,${.5*(1-k)})`)}
 const ring=(x,y,g,f,s)=>{el(x,y,g,g,f);c.lineWidth=.045;c.strokeStyle=s;c.stroke()};
 const g0=ghost&&!poder&&J.sitio(ghost.x,ghost.y),libre=g0&&!J.torre(g0)?g0:null,pre=spot&&pick?{x:spot.x,y:spot.y,k:pick}:!spot&&!sel&&libre&&kind?{x:libre[0],y:libre[1],k:kind}:null;
 if(pre){const L=J.tab[pre.k][0],bad=J.why(pre.x,pre.y)||J.gold<L.cost;ring(pre.x,pre.y,L.range,bad?'rgba(220,50,40,.13)':'rgba(255,245,190,.22)',bad?'#e2503f':'#fff3c0')}
 const oval=(x,y,r)=>{c.beginPath();c.ellipse(x,y,r,r*.52,0,0,7);c.fillStyle='rgba(255,240,150,.3)';c.fill();c.lineWidth=.06;c.strokeStyle='#fff3c0';c.stroke()};if(spot&&!pick)oval(spot.x,spot.y,.9+Math.sin(T*5)*.05);else if(libre&&!spot&&!sel)oval(libre[0],libre[1],.88);
 if(poder&&ghost)ring(ghost.x,ghost.y,PODERES[poder].r,poder==='zarza'?'rgba(120,220,110,.25)':'rgba(255,190,80,.25)','#fff3c0');
 if(sel){const N=typeof pick==='number'&&J.tab[sel.k][pick];if(N&&N.range>J.st(sel).range)ring(sel.x,sel.y,N.range,'rgba(160,240,130,.18)','#b9f58f');ring(sel.x,sel.y,J.st(sel).range,'rgba(255,245,190,.22)','#ffe08a')}
 for(const f of fx)if(f.k==='zarza')zarza(f);
 for(const t of TS)punto(t.x,t.y);charcos(J.charcos);
 for(const f of fx)if(f.k==='onda'){const k=f.t/f.l,r=f.r*(1-(1-k)**2);c.globalAlpha=1-k;c.beginPath();c.ellipse(f.x,f.y,r,r*.75,0,0,7);c.lineWidth=.16*(1-k)+.03;c.strokeStyle=f.c;c.stroke();for(let i=0;i<7;i++){const a=i*.9+f.x;c.beginPath();c.moveTo(f.x+Math.cos(a)*r*.2,f.y+Math.sin(a)*r*.15);c.lineTo(f.x+Math.cos(a+.15)*r*.55,f.y+Math.sin(a+.15)*r*.4);c.lineTo(f.x+Math.cos(a-.05)*r*.92,f.y+Math.sin(a-.05)*r*.68);c.lineWidth=.06;c.strokeStyle='#4a2e14';c.stroke()}c.globalAlpha=1}
 if(mando&&mando!=='heroe')ring(mando.x,mando.y,J.st(mando).range,'rgba(120,210,255,.16)','#a9e4ff');
 for(const f of fx)if(f.k==='goo'){c.globalAlpha=Math.min(1,(f.l-f.t)*1.5)*.85;const s=Math.min(1,f.t*9)*f.z;el(f.x,f.y,.36*s,.15*s,'#c97a14');el(f.x-.02,f.y-.02,.3*s,.11*s,'#ffb52e');el(f.x-.1,f.y-.05,.08*s,.025*s,'#ffe9a8');c.globalAlpha=1}
 const by=en.map(e=>[J.at(e).y,()=>enemigo(e)]);for(const q of J.tropa)by.push([q.y+.01,()=>unidad(q)]);if(mando==='heroe'||J.heroe.ruta.length)by.push([J.heroe.hy,()=>J.heroe.ruta.length&&seña(J.heroe.hx,J.heroe.hy)]);{const t=mando&&mando!=='heroe'?mando:sel&&sel.k==='cuartel'?sel:0;if(t)by.push([t.meta[1],()=>seña(t.meta[0],t.meta[1])])}for(const q of fx)if(q.k==='cae')by.push([q.y-.05,()=>caido(q)]);
 D.sitios.forEach((s,i)=>{if(ve(s[0],s[1])&&!J.torre(s)&&!(pre&&pre.x===s[0]&&pre.y===s[1]))by.push([s[1],()=>banderin(s[0],s[1],i)])});
 for(const q of VIVOS)if(ve(q.x,q.y))by.push([q.y,()=>planta(q)]);
 by.push([END[1]+(lugarSanto()[1]),santuario]);
 const tower=t=>{const q=raw?1:Math.min(1,(T-t.born)*6),b=q<1?.6+.4*q:1;c.save();c.translate(t.x,t.y);c.scale(2-b,b);c.translate(-t.x,-t.y);const N=nv(t),[w,A,cx]=CUERPO[t.k][N],by=t.y+SUELO[N],kk=T-(t.upT??-9)<.35?(T-t.upT)/.35:1,A0=t.upT!=null&&N?CUERPO[t.k][N-1][1]:A,e=1+(A0/A-1)*(1-kk)*(1-kk);if(e<1){c.translate(t.x,by);c.scale(e,e);c.translate(-t.x,-by)}el(t.x+.1,by-.16-.03*N,w*.53,.15+.05*N,'rgba(20,25,40,.36)');if(BODY[t.k]&&t.k!=='arbol')c.drawImage(BODY[t.k][N],t.x-cx,by-A,w,A);gun(t);c.restore();if(t.mudo>T)for(let i=0;i<3;i++){const a=T*4+i*2.1;star(t.x+Math.cos(a)*.42,t.y+SUELO[N]-A-.35+Math.sin(a)*.14,.11,'#ffe071')}if(t.lv>2){const y=t.y+SUELO[3]+.1;el(t.x,y+.03,.27,.27,'rgba(20,20,10,.45)');c.drawImage(MED[t.k+t.lv],t.x-.26,y-.26,.52,.52)}else for(let i=0;i<nv(t);i++)star(t.x-(nv(t)-1)*.14+i*.28,t.y+SUELO[nv(t)]+.1,.13,'#ffd347');if(t.upT&&T-t.upT<.6){const k=(T-t.upT)/.6;c.lineWidth=.08*(1-k);c.beginPath();c.ellipse(t.x,t.y,.5+k*1.1,.25+k*.5,0,0,7);c.strokeStyle='#ffe58a';c.stroke()}};
 for(const t of TS)by.push([t.y,()=>tower(t)]);
 if(pre&&!J.over&&J.gold>=TORRES[pre.k].lv[0].cost&&!J.why(pre.x,pre.y))by.push([pre.y,()=>{c.globalAlpha=.6;tower({k:pre.k,x:pre.x,y:pre.y,row:1,flip:1,face:1,fire:-1,poseT:9,born:-9});c.globalAlpha=1}]);
 by.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
 for(const f of fx)if(f.k==='cloud')cloud(f);for(const t of TS)if(t.beams)for(let i=1;i<t.beams.length;i++)beam(t.beams[i-1],t.beams[i],(t.lv===3?1.7:1)*(i>1?.7:1));
 for(const s of shots)if(s.hielo){const a=Math.atan2(s.ty-s.sy,s.tx-s.sx),L=s.L.pierce?2:1.15;c.save();c.translate(s.x,s.y);c.rotate(a);c.scale(L,L);seg(-.5,0,0,0,.14,'rgba(130,215,255,.35)');seg(-.32,0,0,0,.07,'rgba(215,246,255,.8)');poly([[.2,0],[0,-.08],[-.2,0],[0,.08]],'#2f78b8');poly([[.16,0],[0,-.05],[-.15,0],[0,.05]],s.x2?'#fff':'#c9f1ff');c.restore()}else if(s.bow){const a=Math.atan2(s.ty-s.sy,s.tx-s.sx);c.save();c.translate(s.x,s.y);c.rotate(a);if(s.x2){c.scale(1.45,1.45);seg(-.75,0,-.05,0,.13,'rgba(255,205,70,.35)');seg(-.6,0,0,0,.07,'rgba(255,235,150,.75)')}seg(-.42,0,0,0,.035,'#8a5a35');seg(-.42,-.05,-.32,0,.03,'#e9dcc6');seg(-.42,.05,-.32,0,.03,'#e9dcc6');poly([[.1,0],[-.03,-.05],[-.03,.05]],s.x2?'#ffe071':'#dfe6ea');c.restore()}else{el(s.x,s.y,.13,.13,'#b8690f');el(s.x-.01,s.y-.015,.11,.11,'#ffb52e');el(s.x-.045,s.y-.05,.035,.03,'#fff3c4')}
 for(const a of J.abejas)abeja(a);
 for(const f of fx)if(f.k==='bell'&&f.t>0)bellota(f);else if(f.k==='escarcha'){const k=f.t/f.l;c.globalAlpha=1-k;el(f.x,f.y,f.r*(.4+.6*k),f.r*(.3+.45*k),'rgba(170,230,255,.4)');for(let i=0;i<9;i++){const a=i*.698,A=f.r*(.25+.7*k);seg(f.x+Math.cos(a)*A*.75,f.y+Math.sin(a)*A*.6,f.x+Math.cos(a)*A,f.y+Math.sin(a)*A*.8,.05,'#eafaff')}c.globalAlpha=1}else if(f.k==='tajo'){const k=f.t/f.l;c.globalAlpha=1-k;c.beginPath();c.ellipse(f.x-f.m*.1,f.y,.3,.34,0,f.m>0?-1.2+k:4.34-k,f.m>0?.5+k:2.64-k,f.m<0);c.lineWidth=.1*(1-k);c.strokeStyle=f.c;c.lineCap='round';c.stroke();c.globalAlpha=1}else if(f.k==='doble'){const k=f.t/f.l;for(let i=0;i<8;i++){const a=i*.785,A=.12+.3*k,B=A+.2*(1-k);seg(f.x+Math.cos(a)*A,f.y+Math.sin(a)*A,f.x+Math.cos(a)*B,f.y+Math.sin(a)*B,.06*(1-k),'#ffe071')}}
 for(const f of fx)if(f.k==='gold')text('+'+f.n,f.x,f.y,.32,'#ffd95e');else if(f.k==='heart')text('-'+f.n,f.x,f.y,.6,'#ff6a57');else if(f.k==='heal'){const k=f.t/f.l;c.beginPath();c.ellipse(f.x,f.y,1.6*k,1.4*k,0,0,7);c.lineWidth=.07*(1-k);c.strokeStyle='#9dffb0';c.stroke()}else if(f.k==='cura'){const k=1-f.t/f.l;c.globalAlpha=k;seg(f.x-.09,f.y,f.x+.09,f.y,.06,'#b9ff8a');seg(f.x,f.y-.09,f.x,f.y+.09,.06,'#b9ff8a');c.globalAlpha=1}else if(f.k==='spore')el(f.x,f.y,.045*(1-f.t/f.l)+.01,.045*(1-f.t/f.l)+.01,'#d9a5f2');else if(f.k==='spark')seg(f.x,f.y,f.x-f.vx*.05,f.y-f.vy*.05,.025,'#c8f6ff');else if(f.k==='chip')el(f.x,f.y,.03,.03,'#fff0cf');else if(f.k==='d')el(f.x,f.y,.05*(1-f.t/f.l)+.015,.05*(1-f.t/f.l)+.015,'#ffb52e');else if(f.k==='puff')el(f.x,f.y,.1*(1-f.t/f.l),.08*(1-f.t/f.l),'rgba(255,246,220,.35)')}
