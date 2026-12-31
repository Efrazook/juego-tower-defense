// Ajusta oleada por oleada un mapa hasta que ganen cerca de META estrategias en Normal: MEJ='{}' node afina.js mapa meta -> af_mapa.json
const fs=require('fs'),mapa=process.argv[2],meta=+process.argv[3];process.argv[2]='1';process.argv[3]=mapa;
let src=fs.readFileSync(__dirname+'/equilibrio.js','utf8').split('\n').filter(l=>!l.startsWith('for(const d of')).join('\n');
eval(src+`;const O=F.MAPAS[mapa],B=Object.keys(S).filter(s=>s!=='sinmejorar'&&s!=='novato');O.dur=1;const Q0=JSON.parse(JSON.stringify(O.olas));let mejor=null;
for(let it=0;it<30;it++){const R=B.map(s=>jugar(S[s],1)),g=R.filter(r=>r.startsWith('won')).length,P=O.olas.map(()=>0);
 for(const r of R){const w=+r.match(/oleada (\\d+)/)[1],L=r.split('| ')[1].split(' ').map(Number);for(let i=1;i<L.length;i++)P[i-1]+=L[i-1]-L[i];if(!r.startsWith('won'))P[w-1]+=L.at(-1)+6}
 const o=Math.abs(g-meta);if(!mejor||o<mejor.o)mejor={o,g,it,dur:O.dur,olas:JSON.parse(JSON.stringify(O.olas))};mejor.o===o&&(mejor.dur??=O.dur);if(o<=(meta>5?1:0))break;
 const esc=(i,k)=>{for(const w of O.olas[i])if(!F.ENEMIGOS[w[0]].boss){const n=w[1]*k;w[1]=Math.max(1,k<1?Math.max(Math.ceil((F.ENEMIGOS[w[0]].fly?.4:.55)*Q0[i].find(q=>q[0]===w[0])[1]),Math.min(w[1]-1,Math.round(n))):Math.max(w[1]+(Math.random()<.5),Math.round(n)));w[1]=Math.max(1,w[1]);if(k<1)w[2]=+(w[2]*1.03).toFixed(2)}};
 if(g<meta){if(g<meta-2)O.dur=+(O.dur-(g<meta-3?.04:.02)).toFixed(2);else if(it%2)O.dur=+(O.dur-.015).toFixed(3);const I=P.map((p,i)=>[p,i]).sort((a,b)=>b[0]-a[0]);esc(I[0][1],.87);if(I[1][0]>I[0][0]*.5)esc(I[1][1],.92)}else{O.dur=+(O.dur+(g>meta+2?.07:.03)).toFixed(2)}}
fs.writeFileSync('af_'+mapa+'.json',JSON.stringify(mejor));console.log(mapa,'ganan',mejor.g,'vuelta',mejor.it,'dur',mejor.dur)`);
