# Deja la versión probada en la carpeta compartida, con las imágenes de arte/ que cambiaron: bash publica.sh
S=/mnt/project-files/sitio;mkdir -p $S/arte $S/fuente/arte
L="";for f in arte/*;do /home/user/concepto/v/bin/python iguales.py $f 2>/dev/null | grep -q " igual" || L="$L $f";done;echo "cambian: $L"
cp index.html $S/index.html;[ -n "$L" ] && cp $L $S/arte/
cp reglas.js dibujo.js principal.js mundo.js islas.js base.html *.py barre.sh capitulo.sh afina.sh afina.js especiales.js verisla.js tuto.js menus.js fondo.webp isl.json med.json historias.js cuaderno.js iphone.js lenta.js mazo.js cargador.js santos.js santob.js hoja.py publica.sh jugar.js carga.js cerca.js port.js verpint.js enci.js escena.js escena2.js nuevos_prueba.js durs.sh escenas.js pelea_prueba.js poderes.js vista.js niveles.js probar.js foto.js equilibrio.js medir.js mapa_ver.js mapa*.json pelea.json torres.json e_*.json $(ls e_*.webp) t_*.webp p_*.webp u_*.webp ic_*.webp fila_*.webp canon_s.webp arbolgolpe.webp $S/fuente/
sleep 11;cmp index.html $S/index.html;/home/user/concepto/v/bin/python iguales.py $L;sha256sum $S/index.html;ls -la $S/arte
