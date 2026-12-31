# Pasa a reglas.js las oleadas y el aguante que dejó afina.js en af_MAPA.json
import json,re,glob
s=open('reglas.js').read();f=lambda v:re.sub(r'\b0\.','.',('%g'%v))
for p in glob.glob('af_*.json'):
    k=p[3:-5];d=json.load(open(p));m=re.search(r"  %s: \{ dur: [\d.]+, oro: (\d+), olas: \[.*?\] \}(?=,?\n)"%k,s,re.S);assert m,k
    W=['['+', '.join("['%s', %d, %s, %s]"%(w[0],w[1],f(w[2]),f(w[3])) for w in o)+']' for o in d['olas']]
    s=s[:m.start()]+"  %s: { dur: %s, oro: %s, olas: [\n    %s] }"%(k,f(d['dur']),m[1],',\n    '.join(', '.join(W[i:i+4]) for i in range(0,len(W),4)))+s[m.end():]
open('reglas.js','w').write(s)
