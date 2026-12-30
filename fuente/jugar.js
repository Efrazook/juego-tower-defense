// Prueba con toques reales: colocar, vender, mejorar, guardar y seguir, ganar, perder, dificultades, fluidez.
const{chromium}=require('/opt/node-tools/node_modules/playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});let bad=0;
const ok=(n,q,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'MAL ',n,q,x)};
await Promise.all([[1280,800,'d'],[390,844,'m']].map(async([w,h,n])=>{const cx=await b.newContext({viewport:{width:w,height:h},hasTouch:n=='m',deviceScaleFactor:n=='m'?2:1}),p=await cx.newPage();p.on('pageerror',e=>ok(n,'error '+e.message,0));
const go=async()=>{await p.goto('file:///home/user/juego/index.html');await p.waitForSelector('#ob .main')};
const ev=(f,a)=>p.evaluate(f,a),txt=s=>p.textContent(s);
const spot=()=>ev(()=>{const J=__t.J;for(let y=__t.GH*.5;y<__t.GH-1;y+=.2)for(let x=1.5;x<__t.GW-1;x+=.2)if(!J.why(x,y)){const r=c.getBoundingClientRect();return[r.left+x/__t.GW*r.width,r.top+y/__t.GH*r.height]}});
await go();ok(n,'cabe a lo ancho',await ev(()=>document.documentElement.scrollWidth<=innerWidth));ok(n,'cabe a lo alto',await ev(()=>document.documentElement.scrollHeight<=innerHeight),await ev(()=>document.documentElement.scrollHeight));
await p.click('#d2');await p.click('#ob .main');ok(n,'experta',await ev(()=>__t.J.diff===2||__t.J.D?.name==='Experta'||JSON.stringify(__t.J.save()).includes('"diff":2')));
let s=await spot();await p.mouse.click(...s);ok(n,'coloca y cobra',await ev(()=>__t.J.TS.length===1&&__t.J.gold===160));
await p.mouse.click(...s);ok(n,'abre panel',await p.isVisible('#panel'));await p.click('#sell');ok(n,'deshacer devuelve todo',await ev(()=>__t.J.TS.length===0&&__t.J.gold===230));
await p.click('#canon');await p.mouse.click(...await spot());ok(n,'segunda torre',await ev(()=>__t.J.TS[0]?.k==='canon'));
await p.click('#next');await p.waitForTimeout(1500);ok(n,'salen enemigos',await ev(()=>__t.J.en.length>0));await p.click('#pause');const d=await ev(()=>__t.J.T);await p.waitForTimeout(300);ok(n,'pausa',d===await ev(()=>__t.J.T));await p.click('#pause');
await ev(()=>{__t.J.gold=9999;for(let i=0;i<60*90&&!__t.J.clear;i++){__t.J.en.forEach(e=>e.hp=Math.min(e.hp,1));__t.step(1/60)}});const w0=await ev(()=>[__t.J.wave,__t.J.gold,__t.J.TS.length,__t.J.lives]);
await go();ok(n,'ofrece seguir',(await txt('#ob')).includes('Seguir en la oleada 2'),await txt('#ob'));await p.click('#ob .main');ok(n,'sigue igual',JSON.stringify(w0)===JSON.stringify(await ev(()=>[__t.J.wave,__t.J.gold,__t.J.TS.length,__t.J.lives])),w0);
await ev(()=>{const J=__t.J;J.lives=1;J.TS.length=0;J.call();for(let i=0;i<60*120&&!J.over;i++)__t.step(1/60)});await p.waitForTimeout(1300);ok(n,'pierde',(await txt('#ot')).includes('Llegaron'),await txt('#op'));await p.screenshot({path:n+'2.png'});
await p.click('#ob .main');ok(n,'de nuevo',await ev(()=>__t.J.lives===20&&__t.J.wave===0));
await ev(()=>{const J=__t.J;J.wave=11;J.call();for(let i=0;i<60*200&&!J.over;i++){J.en.forEach(e=>{if(e.d>2)e.hp=0.01,e.arm=0});J.TS.length||(J.gold=9999);if(!J.TS.length)for(let y=3;y<__t.GH-1&&J.TS.length<14;y+=.4)for(let x=1;x<__t.GW-1&&J.TS.length<14;x+=.4)if(!J.why(x,y))J.build(['flecha','cristal'][J.TS.length%2],x,y);__t.step(1/60)}});await p.waitForTimeout(1300);ok(n,'gana',(await txt('#ot')).includes('Salvaste'),await txt('#op'));await p.screenshot({path:n+'3.png'});
await p.click('#ob .main');const f=await ev(()=>new Promise(r=>{const J=__t.J;J.wave=8;J.call();let k=0,t0=performance.now();const g=()=>{k++;performance.now()-t0<4000?requestAnimationFrame(g):r([Math.round(k/4),J.en.length])};g()}));console.log('info',n,'cuadros/s y enemigos',f);
await cx.close()}));await b.close();console.log(bad?bad+' FALLAS':'TODO BIEN')})()
