// Juega partidas simuladas con distintas estrategias. Uso: node equilibrio.js [dificultad 0-2]
const F=require('./reglas.js'),M=require('./maps.json');const rd=x=>({props:x[1],river:x[2],roads:x[3]});
const S={mixta:'f f c h +f +c x ++f +h c +x ++c x +f ++x ++h +c +x ++f ++c',flechas:'f f f +f +f f +f ++f ++f f +f ++f ++f',canones:'f c c +c c +c +f ++c +c ++c ++f',magia:'f h x +x h +h x ++x +x ++h ++x +f',novato:'f f c h f c f h f c f x f c h f f',sinmejorar:'f f f f f f f f f f'};
const K={f:'flecha',c:'canon',h:'hongo',x:'cristal'};
function jugar(m,plan,diff){const D=rd(M[m]),GW=m?9:16,GH=m?16:9,J=new F.Partida(D,GW,GH,diff);plan=plan.split(' ');let n=0;const spots=[];for(let x=.7;x<GW-.6;x+=.25)for(let y=2.8;y<GH-.35;y+=.25)if(!J.why(x,y))spots.push([x,y]);
 const cov=(x,y,r)=>{let c=0;for(const R of J.roads)for(let i=0;i<R.length;i+=4)if(Math.hypot(R[i][0]-x,R[i][1]-y)<r)c++;return c};
 const gasta=()=>{for(let g=0;g<40;g++){const a=n<plan.length?plan[n]:plan[Math.floor(plan.length/2)+(n-plan.length)%Math.ceil(plan.length/2)],k=K[a.at(-1)],up=a.length-1;
  if(up){const t=J.TS.filter(t=>t.k===k&&(up===1?t.lv===0:t.lv<2))[0];if(!t){n++;continue}const o=J.options(t),to=o[J.TS.indexOf(t)%o.length];if(!J.upgrade(t,to))return;n++}
  else{if(J.gold<F.TORRES[k].lv[0].cost)return;let b,v=-1;for(const[x,y]of spots){if(J.TS.some(t=>Math.hypot(t.x-x,(t.y-y)*1.1)<1.05))continue;const q=cov(x,y,F.TORRES[k].lv[0].range);if(q>v){v=q;b=[x,y]}}if(!b){n++;continue}J.build(k,...b);n++}}};
 const L=[];while(!J.over&&J.T<1500){gasta();if(J.clear){L.push(J.lives);J.call()}for(let i=0;i<30&&!J.over;i++){J.step(1/40);J.ev.length=0}}return`${J.over} oleada ${J.wave} vidas ${J.lives} ${J.T|0}s torres ${J.TS.length} oro ${J.gold} | ${L.join(' ')}`}
for(const d of process.argv[2]?[+process.argv[2]]:[1])for(const m of[0,1])for(const s in S)console.log('dif',d,m?'vertical':'horizontal',s.padEnd(10),jugar(m,S[s],d));
