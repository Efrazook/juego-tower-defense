// Fotos de la portada y del mapa de islas en varios tamaños: node verisla.js
const{chromium}=require('/opt/node-tools/node_modules/playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const[n,w,h,d]of[['pc',1440,810,1],['tel',844,390,2],['tab',1024,768,1],['ancho',1920,880,1]]){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:d});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/index.html');await p.waitForSelector('#comenzar:not([disabled])');await p.waitForTimeout(500);await p.screenshot({path:'i_'+n+'0.png'});
if(n==='tab'||n==='ancho'){await p.close();continue}
await p.evaluate(()=>{for(const k of['bosque','bosque2','bosque3','bosque4','bosque5','seco','seco2'])__t.prog.est[k]=[0,2,0]});await p.click('#comenzar');await p.waitForTimeout(2600);await p.screenshot({path:'i_'+n+'1.png'});
for(let i=0;i<(n==='pc'?6:0);i++){await p.mouse.move(700,700);await p.mouse.wheel(i?1250:-9000,0);await p.waitForTimeout(400);await p.screenshot({path:'i_'+n+(2+i)+'.png'})}await p.close()}await b.close()})()
