s=open('equilibrio.js').read()
i=s.index("const rd=");j=s.index("\n",i);s=s[:i]+"const D=require('./mapa.json'),GW=26,GH=13;"+s[j:]
s=s.replace("function jugar(m,plan,diff){const D=rd(M[m]),GW=m?9:16,GH=m?16:9,J=","function jugar(plan,diff){const J=").replace(",M=require('./maps.json')","")
i=s.index("const spots=[]");j=s.index("\n",i);s=s[:i]+"const spots=D.sitios;"+s[j:]
s=s.replace("if(J.TS.some(t=>Math.hypot(t.x-x,(t.y-y)*1.1)<1.05))continue;","if(J.why(x,y))continue;").replace("for(const m of[0,1])for(const s in S)console.log('dif',d,m?'vertical':'horizontal',s.padEnd(10),jugar(m,S[s],d))","for(const s in S)console.log('dif',d,s.padEnd(10),jugar(S[s],d))")
open('equilibrio.js','w').write(s)
p=open('probar.js').read()
i=p.index("await Promise.all([[");j=p.index("const r=await",i)
p=p[:i]+"""await Promise.all([[1280,800,'d'],[844,390,'m'],[390,844,'v'],[667,375,'s']].map(async([w,h,n])=>{const cx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:n=='d'?1:2,hasTouch:n!='d',isMobile:n!='d'}),p=await cx.newPage();p.on('pageerror',e=>console.log('ERR',n,e.message,e.stack?.split('\\n')[1].slice(-80)));p.on('console',m=>m.type()=='error'&&console.log('CON',m.text().slice(0,200)));
await p.goto('file:///home/user/juego/index.html');await p.waitForSelector('#l_bosque');await p.waitForTimeout(500);await p.screenshot({path:n+'0.png'});await p.click('#l_bosque');await p.screenshot({path:n+'h.png'});await p.click('#jugar');await p.waitForTimeout(400);await p.screenshot({path:n+'2.png'});
"""+p[j:]
i=p.index("const S=[];");j=p.index("J.upgrade(J.TS[0],1)",i);p=p[:i]+"for(const[i,[x,y]]of[...__t.D.sitios].filter(s=>s[0]<13).entries())if(i%4!=3)J.build(k[i%4],x,y);"+p[j:]
p=p.replace("J.upgrade(J.TS[3],1);J.upgrade(J.TS[3],3);","J.upgrade(J.TS[2],1);J.upgrade(J.TS[2],3);J.gold=300;").replace("J.gold+=90;J.upgrade(J.TS[1],1);__t.sel=J.TS[1];document.getElementById('up1').click();","J.gold+=90;J.upgrade(J.TS[1],1);")
p=p.replace("await p.screenshot({path:n+'1.png'});","await p.screenshot({path:n+'1.png'});await p.evaluate(()=>{__t.sel=__t.J.TS[1];document.getElementById('up1').click()});await p.waitForTimeout(250);await p.screenshot({path:n+'3.png'});await p.click('#lupa');await p.waitForTimeout(900);await p.screenshot({path:n+'4.png'});")
open('probar.js','w').write(p)
