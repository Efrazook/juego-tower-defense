# Prueba varios aguantes para un mapa: bash durs.sh mapa '{"mejoras"}' dif valores... Muestra qué estrategias ganan
m=$1;j=$2;d=$3;shift 3;for v in "$@";do (echo "$m dif$d dur$v $(DUR=$v MEJ="$j" node equilibrio.js $d $m | awk '{printf "%s:%s%s ",$3,($4=="won"?"G":"p"),($4=="won"?$8:$6)}')")& done;wait
