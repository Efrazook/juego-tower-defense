// Secuencia de cuadros seguidos del paso, para ver si avanza parejo.
const{chromium}=require('/opt/node-tools/node_modules/playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/index.html#mapa');await p.waitForSelector('#l_bosque');await p.click('#l_bosque');await p.click('#jugar');
const u=await p.evaluate(()=>{window.__stop=1;const J=__t.J,o=document.createElement('canvas');o.width=1200;o.height=1040;const q=o.getContext('2d');let y=0;J.wave=1;J.clear=false;
for(const[k,d]of[['jabali',3],['jabali',8.5],['sapo',11],['rata',14],['ciervo',2.5]])  {J.en=[];J.fx=[];const e=J.spawn(k,1,d);for(let i=0;i<8;i++){for(let j=0;j<4;j++)__t.step(1/60);__t.draw();const cv=document.getElementById('c'),s=cv.width/__t.GW,a=J.at(e);q.drawImage(cv,a.x*s-75-(0),a.y*s-150,150,200,i*150,y,150,200)}y+=205}
return o.toDataURL()});require('fs').writeFileSync('t.png',Buffer.from(u.split(',')[1],'base64'));await b.close()})()
