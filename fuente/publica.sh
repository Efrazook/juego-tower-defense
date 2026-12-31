# Deja la versión probada en la carpeta compartida: bash publica.sh "mapas" "monstruos nuevos"
S=/mnt/project-files/sitio;mkdir -p $S/arte $S/fuente/arte
L="";for m in $1;do L="$L arte/m_$m.webp";done;for e in $2;do L="$L arte/e_$e.webp";done
cp index.html $S/index.html;cp $L $S/arte/
cp reglas.js dibujo.js principal.js mundo.js islas.js base.html *.py barre.sh capitulo.sh afina.sh afina.js especiales.js verisla.js tuto.js menus.js fondo.webp isl.json med.json historias.js cuaderno.js iphone.js santos.js santob.js hoja.py publica.sh jugar.js carga.js cerca.js port.js verpint.js enci.js escena.js escena2.js nuevos_prueba.js durs.sh escenas.js pelea_prueba.js poderes.js vista.js niveles.js probar.js foto.js equilibrio.js medir.js mapa_ver.js mapa*.json pelea.json torres.json e_*.json $(ls e_*.webp) t_*.webp p_*.webp u_*.webp ic_*.webp fila_*.webp canon_s.webp arbolgolpe.webp $S/fuente/
sleep 11;cmp index.html $S/index.html;/home/user/concepto/v/bin/python iguales.py $L;sha256sum $S/index.html;ls -la $S/arte
