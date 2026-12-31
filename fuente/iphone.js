// Teléfono parado de Efrain (402x675, escala 3): construir en pausa, puntos de abajo, menú entero, "Volver al mapa": node iphone.js
const{chromium}=require('/opt/node-tools/node_modules/playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});let mal=0;const ok=(n,v,x='')=>{if(!v)mal++;console.log(v?'ok  ':'MAL ',n,x)};
const p=await b.newPage({viewport:{width:402,height:675},deviceScaleFactor:3,hasTouch:true,isMobile:true});p.on('pageerror',e=>ok('error',0,e.message));await p.goto('file://'+__dirname+'/index.html#mapa');await p.waitForSelector('#l_bosque');await p.evaluate(()=>localStorage.setItem('torres-tutorial','[1]'));
const S=ms=>p.waitForTimeout(ms),toca=async(x,y)=>{const q=await p.evaluate(([x,y])=>__t.pant(x,y),[x,y]);await p.touchscreen.tap(...q)};
await p.evaluate(async()=>{await __t.carga('bosque');__t.begin(null,'bosque');__t.J.gold=5000});await S(400);
await p.tap('#calavera');await S(1500);await p.tap('#pause');await S(400);ok('volver al mapa visible en pausa',await p.isVisible('#salir'));
const sit=await p.evaluate(()=>__t.D.sitios);
await p.touchscreen.tap(130,560);await S(300);ok('sigue en la partida',await p.evaluate(()=>document.querySelector('#mundo').hidden));ok('se cierra al tocar fuera',!await p.isVisible('#salir'));
for(const [w,h] of [[402,675],[402,600],[402,760],[675,402],[402,675]]){await p.setViewportSize({width:w,height:h});await S(300);const r=await p.evaluate(()=>{const c=document.querySelector('#c'),V=[c.clientWidth,c.clientHeight];return[c.width/V[0],c.height/V[1]]});ok('lienzo sin estirar '+w+'x'+h,Math.abs(r[0]-r[1])<.01,r.map(q=>q.toFixed(3)))}
// construir en pausa: la torre debe terminar de aparecer
await p.evaluate(()=>{const J=__t.J;J.build('canon',9.06,10.58);J.build('flecha',9,8.12)});await S(1500);
const q=await p.evaluate(()=>__t.J.TS.map(t=>+(__t.J.T-t.born).toFixed(2)));ok('en pausa la torre queda de tamaño normal',q.every(v=>v>.2),q);await p.screenshot({path:'ip_1.png'});
// cada punto del mapa: el menú debe abrir entero en la zona libre
for(const k of['bosque','total4','seco4']){await p.evaluate(async k=>{await __t.carga(k);__t.begin(null,k)},k);await S(300);let peor=[],n=0;for(const s of await p.evaluate(()=>__t.D.sitios)){await p.evaluate(s=>{__t.sel=null;__t.tap(1e3,1e3);const c=__t.cam;c.a=null;c.x=s[0]-9;c.y=s[1]-5;__t.tap(s[0],s[1])},s);await S(900);
const r=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),B=[...document.querySelectorAll('#aro button')].map(R),O=['heroe','golpe','bellotas','zarza','next'].map(i=>document.getElementById(i)).filter(e=>e&&e.offsetParent).map(R);let t=0,f=0;for(const a of B){if(a.left<-1||a.top<-1||a.right>innerWidth+1||a.bottom>innerHeight+1)f++;for(const o of O)if(Math.min(a.right,o.right)-Math.max(a.left,o.left)>6&&Math.min(a.bottom,o.bottom)-Math.max(a.top,o.top)>6)t++}return[B.length,f,t]});n++;if(!r[0]||r[1]||r[2])peor.push([s,r]);if(k==='bosque'&&s[1]===12)await p.screenshot({path:'ip_2.png'})}
ok('menú entero en '+n+' puntos de '+k,!peor.length,JSON.stringify(peor))}
console.log(mal?mal+' FALLAS':'IPHONE BIEN');await b.close()})()
