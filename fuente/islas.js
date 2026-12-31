// ---- mapa del mundo: islas sobre el mar. Se arrastra, con olas, espuma, nubes y banderas en movimiento.
// Cada isla es un capítulo de cinco mapas. mapas = nombres de los que ya se pueden jugar.
const LUGARES = [
  { id: 'bosque', n: 'El bosque', col: [98, 150, 62], tierra: [168, 116, 70], mapas: ['La entrada del bosque', 'Primeras hojas amarillas', 'Mitad verde, mitad dorado', 'Casi todo dorado', 'Claro del Rey Astado'] },
  { id: 'seco', n: 'Bosque seco', col: [178, 148, 70], tierra: [160, 106, 62], mapas: ['Donde termina el verde', 'Las hojas se caen', 'Primeros troncos cortados', 'Humo y ceniza', 'Guarida del Gran Lobo'] }, { id: 'nada', n: 'Bosque sin nada', col: [142, 124, 102], tierra: [112, 88, 72], mapas: ['El bosque caído', 'Viento y polvo', 'La primera arena', 'Dunas entre troncos', 'Campamento de El Talador'] }, { id: 'desierto', n: 'El desierto', col: [230, 196, 124], tierra: [204, 150, 84], mapas: ['Entre las dunas', 'Ruinas hundidas', 'El primer brote', 'Palmeras a la vista', 'Templo de la Reina Cobra'] },
  { id: 'humedo', n: 'Desierto húmedo', col: [170, 186, 104], tierra: [190, 142, 86], mapas: ['El oasis', 'El agua retrocede', 'Barro agrietado', 'Palmeras secas', 'La última poza'] }, { id: 'total', n: 'Desierto total', col: [220, 146, 84], tierra: [178, 96, 56], mapas: ['El salar', 'Grietas de fuego', 'Tubos en la arena', 'Camino a la muralla', 'Puerta del Coloso'] }, { id: 'ciudad', n: 'La ciudad', col: [134, 142, 150], tierra: [112, 112, 122], mapas: ['Calles de piedra', 'Barrio de los canales', 'Fábrica de agua', 'Jardines del palacio', 'Palacio de El Rey Sediento'] }].map((L, i) => ({ ...L, x: .8 + i * 1.34, y: i % 2 ? .47 : .53 }));
const MW = 9.64; // largo del mar, en altos de pantalla
// Las islas de Efrain comparten recuadro (570 x 386) y el claro redondo cae en CLARO. PASO = una de esas unidades, en altos de pantalla
const CLARO = [285, 192], PASO = 1.16 / 547, CAMINO = [[-227, 1], [-122, -25], [0, 0], [113, 22], [223, -5]];
// dónde va la bandera de cada mapa, medido desde el claro; la ciudad tiene sus propias calles
const PUNTOS = LUGARES.map(L => L.id === 'ciudad' ? [[-145, 52], [-121, -57], [0, 0], [158, 45], [103, -62]] : CAMINO);
const claveMapa = (c, n) => LUGARES[c].id + (n ? n + 1 : ''), capDe = k => LUGARES.findIndex(L => k.replace(/\d+$/, '') === L.id), ganado = k => (prog.est[k] || []).some(Boolean);
const TODOS = LUGARES.flatMap((L, c) => [0, 1, 2, 3, 4].map(n => claveMapa(c, n))), abierto = k => { const i = TODOS.indexOf(k); return !!MAPAS[k] && (i === 0 || ganado(k) || ganado(TODOS[i - 1])); }, siguiente = k => { const s = TODOS[TODOS.indexOf(k) + 1]; return s && abierto(s) ? s : null; };
// Deja la isla lista al tamaño de la pantalla: achicarla una sola vez se ve más nítido que hacerlo en cada cuadro
function pintaIsla(k, A, d) {
  const I = UI['isla_' + LUGARES[k].id], W = 570 * PASO * A, V = 386 * PASO * A, cn = document.createElement('canvas'); cn.width = Math.min(I.width, Math.ceil(W * d)); cn.height = Math.min(I.height, Math.ceil(V * d));
  const q = cn.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(I, 0, 0, cn.width, cn.height); return { cn, cx: CLARO[0] * PASO * A, cy: CLARO[1] * PASO * A, W, V };
}
// banderas: roja la que toca jugar, verde la ganada, gris la cerrada. Se tiñen una vez a partir de la hoja de Efrain
const BAN = {}; const bandera = t => BAN[t] ||= (() => { const I = UI.bandera, o = document.createElement('canvas'); o.width = I.width; o.height = I.height; const q = o.getContext('2d'); q.drawImage(I, 0, 0); if (t === 'roja') return o; const D2 = q.getImageData(0, 0, o.width, o.height), p = D2.data; for (let i = 0; i < p.length; i += 4) { const r = p[i], g = p[i + 1], b = p[i + 2]; if (t === 'gris') { const l = r * .4 + g * .45 + b * .15; p[i] = l * .95; p[i + 1] = l * .98; p[i + 2] = l; } else if (r > g * 1.7 && r > b * 1.6) { p[i] = g * 1.1; p[i + 1] = r * .74; p[i + 2] = b * 1.1; } } q.putImageData(D2, 0, 0); return o; })();
const mar = { x: 0, y: 0, vx: 0, vy: 0, A: 1, w: 0, h: 0, t: 0, isl: [], cn: null, caja: null, a: null, visto: false, dedo: null, arr: false };
const topaMar = () => { mar.x = Math.max(0, Math.min(Math.max(0, MW * mar.A - mar.w), mar.x)); mar.y = 0; };
const estrellasDe = k => Math.max(0, ...(prog.est[k] || []).filter(Boolean)), puntoDe = (c, n) => [(LUGARES[c].x + PUNTOS[c][n][0] * PASO) * mar.A, (LUGARES[c].y + PUNTOS[c][n][1] * PASO) * mar.A];
function vMapa(m) {
  const w = m.clientWidth, h = m.clientHeight, d = Math.min(2, devicePixelRatio || 1), A = Math.max(330, h); antesW = w + 'x' + h; const rehace = mar.A !== A || !mar.isl.length;
  const cn = nodo('canvas'), caja = nodo('div', 'mar'); cn.width = w * d; cn.height = h * d; Object.assign(mar, { w, h, d, cn, caja, px: null, vx: 0, vy: 0, dedo: null });
  if (rehace) { mar.isl = LUGARES.map((_, k) => pintaIsla(k, A, d)); mar.A = A; }
  LUGARES.forEach((L, c) => { const t = nodo('div', 'isla' + (abierto(L.id) ? '' : ' cerrado'), '<b>' + (c + 1) + '. ' + L.n + '</b>'); t.style.left = L.x * A + 'px'; t.style.top = .175 * A + 'px'; caja.append(t);
    for (let n = 0; n < 5; n++) { const k = claveMapa(c, n), ab = abierto(k), [x, y] = puntoDe(c, n), b = nodo('button', 'lugar' + (ab ? '' : ' cerrado'), '<b>' + (n + 1) + '</b>' + (ab ? filaE(estrellasDe(k)) : '')); b.id = 'l_' + k; b.style.left = x + 'px'; b.style.top = y + 'px'; b.ariaLabel = L.n + ', mapa ' + (n + 1) + (ab ? '' : ', cerrado'); b.onclick = () => { if (mar.arr) return; lugar = k; ficha2(); }; b.onfocus = () => { if (b.matches(':focus-visible')) miraMar(c); }; caja.append(b); } });
  const abajo = nodo('div', 'redondos'); for (const [k, n, s] of [['mejoras', 'Mejoras', UI.construir.src], ['heroes', 'Héroe', $('heroe').firstElementChild.toDataURL()], ['enciclopedia', 'Enciclopedia', UI.libro.src]]) { const b = nodo('button', 'red' + (k === 'heroes' ? ' cara' : ''), '<img alt="" src="' + s + '"><span>' + n + '</span>'); b.id = 'r_' + k; b.onclick = () => { vista = k; mundo(); }; if (k !== 'enciclopedia' && libres() > 0 && (k === 'mejoras' ? Object.keys(MEJORAS).some(q => q !== 'heroe' && (prog.mej[q] || 0) < 3 && libres() > (prog.mej[q] || 0)) : (prog.mej.heroe || 0) < 3 && libres() > (prog.mej.heroe || 0))) b.append(nodo('i', '', '!')); abajo.append(b); }
  const arriba = nodo('div', 'arriba', '<span class="tot">' + EST.replace('"e"', '"e y"') + '<b>' + ganadas() + '</b><small>de ' + Object.keys(MAPAS).length * 9 + '</small></span>'), casa = nodo('button', 'boton', sv('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="currentColor" stroke-width="1.500"/>')), son = nodo('button', 'boton', mute ? ICO.off : ICO.on); casa.id = 'inicio'; casa.ariaLabel = 'Volver a la portada'; casa.onclick = portada; son.ariaLabel = 'Sonido'; son.onclick = () => { mute = !mute; son.innerHTML = mute ? ICO.off : ICO.on; }; arriba.append(son, casa);
  m.append(cn, caja, arriba, abajo); const p = LUGARES[capDe(lugarActual())]; if (!mar.visto) { mar.visto = true; mar.x = Math.min(MW * A - w, 3.4 * A); miraMar(capDe(lugarActual()), 1.7); } else if (rehace) { mar.x = p.x * A - w * .42; } topaMar(); pintaMar(0);
  // arrastrar mueve el mar; un toque corto abre el lugar
  m.onpointerdown = e => { mar.arr = false; if (e.target.closest('.hoja,.redondos,.arriba')) return; mar.dedo = [...enPantalla(e), performance.now(), e.pointerId]; mar.a = null; mar.vx = mar.vy = 0; };
  m.onpointermove = e => { const g = mar.dedo; if (!g || g[3] !== e.pointerId) return; const [x, y] = enPantalla(e), dx = g[0] - x, dy = g[1] - y; if (!mar.arr && Math.hypot(dx, dy) < 8) return; if (!mar.arr) { mar.arr = true; try { m.setPointerCapture(e.pointerId); } catch { } } const n = performance.now(), dt = Math.max(.004, (n - g[2]) / 1000); mar.x += dx; mar.vx = mar.vx * .6 + dx / dt * .4; mar.vy = mar.vy * .6 + dy / dt * .4; topaMar(); mar.dedo = [x, y, n, e.pointerId]; };
  m.onpointerup = m.onpointercancel = () => { if (mar.dedo && performance.now() - mar.dedo[2] > 90) mar.vx = mar.vy = 0; mar.dedo = null; setTimeout(() => { mar.arr = false; }); };
  m.onwheel = e => { if (vista !== 'mapa' || $('hoja')) return; mar.a = null; mar.x += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; topaMar(); };
}
// el primer mapa abierto que falta ganar; si no hay, el último abierto
const lugarActual = () => { const L = TODOS.filter(abierto); return L.find(k => !ganado(k)) || L.at(-1); };
const miraMar = (i, s = .5) => { const L = LUGARES[i]; mar.a = { x0: mar.x, y0: mar.y, x: L.x * mar.A - mar.w * .42, y: 0, t: 0, s }; mar.vx = mar.vy = 0; };
function pintaMar(dt) {
  const { cn, w, h, d, A } = mar; if (!cn) return false; const t = 2, q = cn.getContext('2d'); // t fijo: mar, banderas y nubes quietos
  if (mar.a) { const a = mar.a, k = Math.min(1, (a.t += dt) / a.s), e = k * k * (3 - 2 * k); mar.x = a.x0 + (a.x - a.x0) * e; mar.y = a.y0 + (a.y - a.y0) * e; topaMar(); if (k === 1) mar.a = null; }
  else if (!mar.dedo && Math.hypot(mar.vx, mar.vy) > 8) { mar.x += mar.vx * dt; mar.y += mar.vy * dt; const f = Math.exp(-dt * 4); mar.vx *= f; mar.vy *= f; topaMar(); }
  if (mar.px === mar.x) return false; mar.px = mar.x; // solo se pinta si el mar se movió
  mar.caja.style.transform = 'translate(' + -mar.x + 'px,' + -mar.y + 'px)'; q.setTransform(d, 0, 0, d, 0, 0);
  const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5fb3c4'); g.addColorStop(1, '#3f94ad'); q.fillStyle = g; q.fillRect(0, 0, w, h); q.imageSmoothingQuality = 'high'; q.translate(-mar.x, -mar.y); q.lineCap = 'round';
  // olas sueltas
  for (let i = 0; i < 170; i++) { const x = rnd(i + 11) * MW * A + Math.sin(t * .35 + i) * A * .03, y = rnd(i + 211) * A, f = .5 + .5 * Math.sin(t * .9 + i * 2.1), l = A * (.03 + rnd(i + 411) * .03); if (x < mar.x - 60 || x > mar.x + w + 60 || y < mar.y - 20 || y > mar.y + h + 20 || f < .08) continue; q.beginPath(); q.moveTo(x - l, y); q.quadraticCurveTo(x - l * .5, y - l * .3, x, y); q.quadraticCurveTo(x + l * .5, y + l * .3, x + l, y); q.lineWidth = A * .006; q.strokeStyle = `rgba(226,250,252,${.55 * f})`; q.stroke(); }
  const pon = (I, x, y, W, m = 1) => { const V = W * I.height / I.width; if (x + W < mar.x || x - W > mar.x + w) return; q.save(); q.translate(x * 1, y); q.scale(m, 1); q.drawImage(I, -W / 2, -V / 2, W, V); q.restore(); };
  // puente de una isla a la que sigue; se da vuelta cuando la siguiente está más abajo
  const puente = i => { const a = LUGARES[i], b = LUGARES[i + 1]; pon(UI.puente, (a.x + b.x) / 2 * A, ((a.y + b.y) / 2 - .012) * A, A * .3, b.y < a.y ? 1 : -1); };
  // rocas y barcos en el agua, entre isla e isla
  for (let i = 0; i < 7; i++) { const x = (.8 + (i + .5) * 1.34) * A, y = (i % 2 ? .13 : .86) * A; if (i < 6) pon(UI.rocas, x + (i % 3 - 1) * .07 * A, y, A * (.12 + rnd(i) * .05), i % 2 ? 1 : -1); if (i % 2 === 0 && i < 6) pon(UI.barco, x - .02 * A, .2 * A, A * .17, i % 4 ? 1 : -1); }
  LUGARES.forEach((L, i) => { const I = mar.isl[i], X = L.x * A, Y = L.y * A; if (X + I.W < mar.x || X - I.W > mar.x + w) return;
    q.drawImage(I.cn, X - I.cx, Y - I.cy, I.W, I.V); });
  for (let i = 0; i < LUGARES.length - 1; i++) puente(i);
  LUGARES.forEach((L, i) => { const X = L.x * A, Y = L.y * A; if (X < mar.x - A || X > mar.x + w + A) return; const ya = lugarActual(); [0, 1, 2, 3, 4].sort((a, b) => puntoDe(i, a)[1] - puntoDe(i, b)[1]).forEach(n => { const k = claveMapa(i, n), ab = abierto(k), [x, y0] = puntoDe(i, n), W = A * (n === 4 ? .2 : .165), V = W * 640 / 600; if (k === ya) { const r = .5 + .5 * Math.sin(t * 3); q.beginPath(); q.ellipse(x, y0, W * (.5 + r * .1), W * (.29 + r * .06), 0, 0, 7); q.lineWidth = A * .011; q.strokeStyle = `rgba(255,232,130,${1 - r * .5})`; q.stroke(); } q.drawImage(bandera(!ab ? 'gris' : ganado(k) ? 'verde' : 'roja'), ORDEN[(n + i) % 4] * 300, 0, 300, 320, x - W * 260 / 600, y0 + W * .25 - V, W, V); if (n === 4) q.drawImage(UI.calavera, x + W * .16, y0 - W * .06, W * .34, W * .34); }); });
  for (let i = 0; i < 7; i++) pon(UI.nube, (.8 + (i - .5) * 1.34 + .2) * A, (i % 2 ? .04 : .965) * A, A * .3);
  return true;
}
// ---- portada
function pintaPortada() {
  const cn = $('pfondo'), d = Math.min(2, devicePixelRatio || 1), w = VW, h = VH, q = cn.getContext('2d'); cn.width = w * d; cn.height = h * d; q.setTransform(d, 0, 0, d, 0, 0); q.imageSmoothingQuality = 'high';
  const cubre = (I, fx, fy, z0 = 1) => { const z = Math.max(w / I.width, h / I.height) * z0, a = I.width * z, b = I.height * z; q.drawImage(I, (w - a) * fx, (h - b) * fy, a, b); };
  // el dibujo llena la pantalla sin cortar al héroe (izquierda) ni el cielo; título y botón van centrados en lo que queda libre a su derecha
  const I = UI.portada, z = Math.max(w / I.width, h / I.height), a = I.width * z, b = I.height * z, x = Math.min(0, Math.max(w - a, -a * .09)), y = (h - b) * .3; q.drawImage(I, x, y, a, b);
  const libre = Math.max(x + a * .44, w * .38); $('portada').style.setProperty('--x', (libre + w) / 2 + 'px'); $('portada').style.setProperty('--w', (w - libre) * .94 + 'px');
}
const portada = () => { pintaPortada(); $('portada').hidden = false; $('portada').className = ''; };
$('comenzar').onclick = () => { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch { } snd('up'); completa(); const p = $('portada'); mar.visto = false; mapa(); p.className = 'sale'; setTimeout(() => { p.hidden = true; }, 450); };
