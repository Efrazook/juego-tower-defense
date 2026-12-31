# afina todos los mapas de los capítulos dados con las mejoras que se tendrían: bash afina.sh 4 5 6 7
for c in "$@";do L=(x x x x desierto humedo total ciudad);L=${L[$c]};[ $c = 4 ] && M='{"bosque":3,"flecha":3,"canon":3,"cristal":3,"hielo":3,"heroe":3,"cuartel":3,"hongo":3,"arbol":2,"poderes":1}' || M='{"bosque":3,"flecha":3,"canon":3,"cristal":3,"hielo":3,"heroe":3,"cuartel":3,"hongo":3,"arbol":3,"poderes":3}'
i=1;for t in 6 5 5 5 4;do k=$L$([ $i = 1 ]||echo $i);[ -f af_$k.json ]||printf "MEJ='%s' node afina.js %s %s\n" "$M" $k $t;i=$((i+1));done;done | xargs -P4 -d '\n' -I{} bash -c '{}'
