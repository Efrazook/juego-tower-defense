// Juega partidas simuladas con distintas estrategias. Uso: node equilibrio.js [dificultad 0-2]
const F=require('./reglas.js');const D=require('./mapa.json'),GW=26,GH=13;
const S={mixta:'f f c h +f +c x ++f +h c +x ++c x +f ++x ++h +c +x ++f ++c',flechas:'f f f +f +f f +f ++f ++f f +f ++f ++f',canones:'f c c +c c +c +f ++c +c ++c ++f',magia:'f h x +x h +h x ++x +x ++h ++x +f',novato:'f f c h f c f h f c f x f c h f f',sinmejorar:'f f f f f f f f f f'};
const K={f:'flecha',c:'canon',h:'hongo',x:'cristal'};
function jugar(plan,diff){const J=new F.Partida(D,GW,GH,diff,null,globalThis.MEJ||{});plan=plan.split(' ');let n=0;const spots=D.sitios;
 const cov=(x,y,r)=>{let c=0;for(const R of J.roads)for(let i=0;i<R.length;i+=4)if(Math.hypot(R[i][0]-x,R[i][1]-y)<r)c++;return c};
 const gasta=()=>{for(let g=0;g<40;g++){const a=n<plan.length?plan[n]:plan[Math.floor(plan.length/2)+(n-plan.length)%Math.ceil(plan.length/2)],k=K[a.at(-1)],up=a.length-1;
  if(up){const t=J.TS.filter(t=>t.k===k&&(up===1?t.lv===0:t.lv<3)).sort((a,b)=>b.lv-a.lv)[0];if(!t){n++;continue}const o=J.options(t),to=o[J.TS.indexOf(t)%o.length];if(!J.upgrade(t,to))return;if(up===1||t.lv>2)n++}
  else{if(J.TS.length>19){n++;continue}if(J.gold<F.TORRES[k].lv[0].cost)return;let b,v=-1;for(const[x,y]of spots){if(J.why(x,y))continue;const q=cov(x,y,F.TORRES[k].lv[0].range);if(q>v){v=q;b=[x,y]}}if(!b){n++;continue}J.build(k,...b);n++}}};
 const L=[];while(!J.over&&J.T<1500){gasta();if(J.clear){L.push(J.lives);J.call()}for(let i=0;i<30&&!J.over;i++){J.step(1/40);J.ev.length=0}}return`${J.over} oleada ${J.wave} vidas ${J.lives} ${J.T|0}s torres ${J.TS.length} oro ${J.gold} | ${L.join(' ')}`}
for(const d of process.argv[2]?[+process.argv[2]]:[1])for(const s in S)console.log('dif',d,s.padEnd(10),jugar(S[s],d));
