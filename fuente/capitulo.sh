# Simula los mapas en una dificultad, con las estrellas que se tendrían al llegar: bash capitulo.sh dif capítulo(1-3)
f(){ MEJ="$2" node equilibrio.js $D $1 | awk -v m=$1 'BEGIN{printf m" "}{printf "%s:%s%s ",$3,($4=="won"?"G":"p"),($4=="won"?$8:$6)}END{print ""}';}
D=${1:-1};case ${2:-1} in
1) f bosque '{}'& f bosque2 '{"bosque":1,"flecha":1,"canon":1}'& f bosque3 '{"bosque":1,"flecha":2,"canon":1,"cristal":1}'& f bosque4 '{"bosque":1,"flecha":2,"canon":2,"cristal":1,"hielo":1}'& f bosque5 '{"bosque":2,"flecha":2,"canon":2,"cristal":1,"hielo":1,"heroe":1,"cuartel":1}'& ;;
2) M='{"bosque":2,"flecha":2,"canon":2,"cristal":2,"hielo":1,"heroe":1,"cuartel":1,"hongo":1}';for m in seco seco2 seco3;do f $m "$M"& done;wait;M='{"bosque":2,"flecha":3,"canon":2,"cristal":3,"hielo":2,"heroe":1,"cuartel":1,"hongo":1}';for m in seco4 seco5;do f $m "$M"& done;;
3) M='{"bosque":3,"flecha":3,"canon":3,"cristal":3,"hielo":2,"heroe":2,"cuartel":2,"hongo":2,"arbol":1}';for m in nada nada2 nada3;do f $m "$M"& done;wait;for m in nada4 nada5;do f $m "$M"& done;;esac;wait
