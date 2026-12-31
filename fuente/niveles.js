// Muestra los cuatro niveles de cada torre y comprueba que una partida de 3 niveles se abre bien
const{chromium}=require('/opt/node-tools/node_modules/playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'}),p=await b.newPage({viewport:{width:1280,height:700}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/index.html');
await p.evaluate(()=>localStorage.setItem('torres-tutorial','[1]'));
await p.evaluate(()=>localStorage.setItem('torres-bosque-2',JSON.stringify({diff:1,gold:50,lives:20,max:20,wave:3,kills:9,towers:[['flecha',2.95,4.8,0,70],['canon',6.1,5.25,1,190],['hongo',8.8,4.05,2,330],['cristal',10.9,5.25,3,470]]})));await p.reload();await p.click('#l_bosque');await p.click('#seguir');
console.log('partida vieja, niveles',await p.evaluate(()=>__t.J.TS.map(t=>t.lv+':'+t.spent).join(' ')),'(esperado 0 1 3 4)');
for(const[i,k]of['flecha','canon','hongo','cristal'].entries()){await p.evaluate(k=>{const J=__t.J;J.TS.length=0;J.lives=999;J.gold=9999;[[2.95,4.8],[6.1,5.25],[8.8,4.05],[10.9,5.25]].forEach(([x,y],n)=>{const t=J.make(k,x,y,n,70);t.born=-9});__t.cam.y=0;if(J.clear)J.call();for(let i=0;i<60*6.2;i++){__t.step(1/60);J.en.forEach(e=>e.hp=Math.max(e.hp,60))}},k);await p.waitForTimeout(350);await p.screenshot({path:'n'+i+'.png',clip:{x:0,y:0,width:1280,height:640}})}
await b.close()})()
