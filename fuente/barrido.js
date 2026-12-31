// Prueba varias vidas de enemigos: node barrido.js oro
const F=require('./reglas.js'),fs=require('fs');const src=fs.readFileSync('equilibrio.js','utf8').split('for(const d of process')[0].replace("require('./reglas.js')","F0").replace('const F=','const F=').replace("'20 '",'');
const mk=new Function('F0','require',src.replace("const L=[];","const L=[];")+';return{jugar,S}');const{jugar,S}=mk(F,require);
for(const h of process.argv.slice(2).map(Number)){F.DIFICULTAD[1].hp=h;console.log(h,['mixta','magia','flechas','novato','canones'].map(s=>{const r=jugar(S[s],1).split(' ');return s+':'+(r[0]==='won'?'G'+r[4]:'p'+r[2])}).join('  '))}
