// Fotos de cada enemigo en cada estado: caminata, especial, golpe, derrota.
const{chromium}=require('/opt/node-tools/node_modules/playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/index.html#mapa');await p.waitForSelector('#l_bosque');await p.click('#l_bosque');await p.click('#jugar');
await p.evaluate(()=>{window.__stop=1;const J=__t.J;window.ks=['rata','jabali','escarabajo','ciervo','cuervo','sapo','oso','rey'];J.wave=5;J.queue=[];J.clear=false;ks.forEach((k,i)=>{const e=J.spawn(k,k=='cuervo'?2:i%2,1.5+i*1.9)});});
const st=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__t.step(1/60);__t.draw()},n);
await st(20);await p.screenshot({path:'e0.png',clip:{x:80,y:55,width:1120,height:635}});
await p.evaluate(()=>{for(const e of __t.J.en){e.goo=1.5;e.gooF=.6;if(e.k=='escarabajo')e.hp=e.max*.5}});await st(12);await p.screenshot({path:'e1.png',clip:{x:80,y:55,width:1120,height:635}});
await st(20);await p.evaluate(()=>{for(const e of __t.J.en){e.goo=0;e.hp=0}});await st(26);await p.screenshot({path:'e2.png',clip:{x:80,y:55,width:1120,height:635}});
await p.evaluate(()=>{const J=__t.J;J.en=[];J.fx=[];ks.forEach((k,i)=>{const l=k=='cuervo'?2:i%2,e=J.spawn(k,l,1);e.d=J.left(e)+e.d-1.2-(i%3)*.2;e.d-=Math.floor(i/2)*2});});await st(4);await p.screenshot({path:'e3.png',clip:{x:80,y:55,width:1120,height:635}});
await b.close()})()
