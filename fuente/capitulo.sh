# Simula los cinco mapas en una dificultad, con las estrellas que se tendrían al llegar: bash capitulo.sh 1
f(){ MEJ="$2" node equilibrio.js $D $1 | awk -v m=$1 'BEGIN{printf m" "}{printf "%s:%s%s ",$3,($4=="won"?"G":"p"),($4=="won"?$8:$6)}END{print ""}';}
D=${1:-1};f bosque '{}'& f bosque2 '{"bosque":1,"flecha":1,"canon":1}'& f bosque3 '{"bosque":1,"flecha":2,"canon":1,"cristal":1}'& f bosque4 '{"bosque":1,"flecha":2,"canon":2,"cristal":1,"hielo":1}'& f bosque5 '{"bosque":2,"flecha":2,"canon":2,"cristal":1,"hielo":1,"heroe":1,"cuartel":1}'& wait
