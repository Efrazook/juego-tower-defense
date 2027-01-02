// Interfaz: botones, toques, sonido, guardado y bucle principal.
const $ = i => document.getElementById(i), cv = $('c'), raw = false; let c = cv.getContext('2d');
const img = s => { const i = new Image(); i.src = s; return i; };
// Las imágenes van sueltas en arte/. Primero bajan las de la portada y las islas; las de la pelea bajan después, mientras se mira el mapa.
// Cada una se reintenta si falla o si se queda pegada, y lo que ya bajó queda guardado en el navegador.
const TARDE = [], tarde = s => { const i = new Image(); i.dataset.u = 'arte/' + s; TARDE.push(i); return i; }, ya = i => i.complete && i.naturalWidth > 0;
const baja1 = i => new Promise((ok, mal) => { let n = 0, w = 0; const u = i.dataset.u || i.getAttribute('src'), pide = () => { clearTimeout(w); w = setTimeout(otra, 25000); i.src = u + (n && !u.startsWith('data:') ? (u.includes('?') ? '&' : '?') + 'r=' + n : ''); }, otra = () => { clearTimeout(w); if (++n > (i.peso ? 5 : 2)) { i.onload = i.onerror = null; mal(new Error('No bajó ' + u)); } else w = setTimeout(pide, 400 * n * n); }; i.onload = () => { clearTimeout(w); i.onload = i.onerror = null; i.decode().catch(() => { }).then(() => ok(i)); }; i.onerror = otra; pide(); });
const dir = i => i.getAttribute('src') || i.dataset.u; // dirección de una imagen, aunque todavía no baje
const bajar = i => ya(i) ? Promise.resolve(i) : i.pide ||= baja1(i).finally(() => { i.pide = null; });
const enFila = async (L, n, f) => { const Q = L.slice(); await Promise.all(Array.from({ length: n }, async () => { while (Q.length) { await bajar(Q.shift()); f?.(); } })); };
let pelea = null; const bajaPelea = () => pelea ||= enFila(TARDE, 6).catch(e => { pelea = null; throw e; });
const GW = 26, FONDO = {}, fondoDe = k => FONDO[k] ||= img('arte/m_' + k + '.webp'); let GH = 13;
let mapaId = 'bosque', D = DATA.bosque, MAP = new Image();
const MAP1 = MAP, [CN, AR, HG, CR, OB0, HE, AB] = IMGS.map(tarde);
const HOJA = { soldado: tarde('e_soldado.webp'), heroe: tarde('e_heroe.webp') };
// Los mapas pintados y los monstruos de los capítulos nuevos van en la carpeta arte/ y se bajan al abrir su mapa.
const hojaDe = k => HOJA[k] ||= img('arte/e_' + k + '.webp'), CARGAS = {}, baja = (i, malo) => bajar(i).catch(e => { malo(); throw e; });
const falta1 = k => { const L = [...TARDE, fondoDe(k), ...[...new Set(MAPAS[k].olas.flat().map(w => w[0]))].map(hojaDe)]; return Math.floor(L.filter(ya).length / L.length * 100); };
const carga = k => CARGAS[k] ||= Promise.all([bajaPelea(), baja(fondoDe(k), () => delete FONDO[k]), ...[...new Set(MAPAS[k].olas.flat().map(w => w[0]).concat('rata'))].map(e => baja(hojaDe(e), () => delete HOJA[e]))]).catch(e => { delete CARGAS[k]; throw e; });
const MED = Object.fromEntries(Object.entries(MEDS).map(([k, s]) => [k, tarde(s)]));
const UI = Object.fromEntries(Object.entries(UIS).map(([k, s]) => [k, k in PRONTO ? Object.assign(new Image(), { peso: PRONTO[k] }) : tarde(s)]));
const BODY = Object.fromEntries(Object.entries(TDIB).map(([k, v]) => [k, v.map(tarde)]));
let OB = OB0, ROADS = D.roads.map(smooth), RIV = smooth(D.river), END = D.roads[0].at(-1), CAL = [1, 1];
// los mapas pintados tienen otros puntos: sus partidas van en una clave nueva (las estrellas no cambian)
const clave = k => 'torres-' + k + '-p';
function cargaMapa(k) { MAP = fondoDe(k); if (k !== mapaId) { mapaId = k; D = DATA[k]; for (const o in FONDO) if (o !== k && o !== 'bosque') { delete FONDO[o]; delete CARGAS[o]; } GH = D.gh || 13; ROADS = D.roads.map(smooth); RIV = smooth(D.river); END = D.roads[0].at(-1); OB = D.seco ? tinteHoja(...D.tinte) : OB0; preparaMapa(); } const P = new Partida(D, GW, GH); for (let d = .1; ; d += .1) { const p = P.at({ lane: 0, d }); if (P.dentro(p.x, p.y, .8) || d > 6) { CAL = [p.x, p.y]; break; } } }
let J = new Partida(D, GW, GH), T = 0, en = [], TS = [], shots = [], fx = [], ghost = null, sel = null, kind = null, spot = null, pick = null, poder = null, mando = null, diff = 1, speed = 1, pause = false, playing = false, saved = null, mute = false;
const sync = () => { T = J.T; en = J.en; TS = J.TS; shots = J.shots; fx = J.fx; };
// ---- pantalla: siempre horizontal. Con el teléfono parado, todo el juego se gira un cuarto de vuelta.
let VW = 800, VH = 400, girado = false;
const cam = { x: 0, y: 0, z: 50, min: 30, cerca: 50, max: 90, a: null, vx: 0, vy: 0 };
function talla() {
  const w = innerWidth, h = innerHeight, cx = cam.x + VW / cam.z / 2, cy = cam.y + VH / cam.z / 2; girado = h > w && w <= 820; VW = girado ? h : w; VH = girado ? w : h;
  const a = $('app'); a.style.width = VW + 'px'; a.style.height = VH + 'px'; a.style.transform = girado ? 'translateX(' + VH + 'px) rotate(90deg)' : 'none'; a.classList.toggle('girado', girado); a.classList.toggle('bajo', VH < 520);
  cam.min = Math.max(VW / GW, VH / GH); cam.cerca = Math.max(cam.min, Math.min(VW / 13.5, VH / 6.2, 92)); cam.max = Math.max(cam.cerca * 1.5, 100); cam.z = Math.max(cam.min, Math.min(cam.max, cam.lista ? cam.z : cam.cerca)); cam.lista = true; cam.x = cx - VW / cam.z / 2; cam.y = cy - VH / cam.z / 2; topa();
}
// el mapa se puede arrastrar un poco más allá del borde de arriba y de abajo, para sacar los puntos de debajo de los botones
const aire = () => [Math.min(80, VH * .2), Math.min(130, VH * .32)];
const topaY = (y, z) => { const [a, b] = aire(); return Math.max(-a / z, Math.min(GH - (VH - b) / z, y)); };
const topa = () => { cam.x = Math.max(0, Math.min(GW - VW / cam.z, cam.x)); cam.y = topaY(cam.y, cam.z); };
const px = x => (x - cam.x) * cam.z, py = y => (y - cam.y) * cam.z, enPantalla = e => girado ? [e.clientY, VH - e.clientX] : [e.clientX, e.clientY], pos = e => { const [a, b] = enPantalla(e); return [a / cam.z + cam.x, b / cam.z + cam.y]; };
const zoomEn = (z, a, b) => { z = Math.max(cam.min, Math.min(cam.max, z)); cam.x += a / cam.z - a / z; cam.y += b / cam.z - b / z; cam.z = z; topa(); };
const mira = (x, y, z = cam.z) => { cam.a = { x, y, z }; cam.vx = cam.vy = 0; };
function mueveCam(dt) {
  if (cam.a) { const A = cam.a, k = 1 - Math.exp(-dt * 9), cx = cam.x + VW / cam.z / 2, cy = cam.y + VH / cam.z / 2, z = cam.z + (A.z - cam.z) * k, mx = VW / z / 2, my = VH / z / 2, tx = Math.max(mx, Math.min(GW - mx, A.x)), ty = topaY(A.y - my, z) + my, nx = cx + (tx - cx) * k, ny = cy + (ty - cy) * k; cam.z = z; cam.x = nx - mx; cam.y = ny - my; topa(); if (Math.hypot(tx - nx, ty - ny) < .02 && Math.abs(A.z - z) < .2) cam.a = null; }
  else if (Math.hypot(cam.vx, cam.vy) > .15 && !dedos.size) { cam.x += cam.vx * dt; cam.y += cam.vy * dt; const f = Math.exp(-dt * 5); cam.vx *= f; cam.vy *= f; topa(); }
}
const dedos = new Map(); let arrastre = null, corrio = false;
/*DIBUJO*/
// ---- sonido: tonos cortos hechos en el momento, sin archivos
let AC = null; const lastS = {};
function snd(k) {
  if (mute || !AC) return; const t = AC.currentTime; if (t - (lastS[k] || -9) < .07) return; lastS[k] = t;
  const tone = (f, g, d, v, type = 'sine', w = 0) => { const o = AC.createOscillator(), a = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + w); o.frequency.exponentialRampToValueAtTime(Math.max(20, g), t + w + d); a.gain.setValueAtTime(v, t + w); a.gain.exponentialRampToValueAtTime(.0008, t + w + d); o.connect(a).connect(AC.destination); o.start(t + w); o.stop(t + w + d); };
  const S = { arrow: () => tone(900, 320, .07, .035, 'triangle'), espada: () => tone(1500, 700, .05, .02, 'square'), hielo: () => tone(1300, 2100, .16, .03), golpe: () => tone(120, 40, .3, .14), caeu: () => tone(300, 110, .25, .05, 'triangle'), cannon: () => tone(170, 55, .2, .13), splat: () => tone(320, 90, .13, .06, 'triangle'), spore: () => tone(240, 480, .35, .04), beam: () => tone(620, 1250, .5, .03), pop: () => tone(520, 180, .1, .045, 'triangle'),
    build: () => { tone(260, 190, .1, .1, 'triangle'); tone(390, 390, .1, .06, 'sine', .07); }, up: () => [523, 659, 784].forEach((f, i) => tone(f, f, .14, .07, 'triangle', i * .07)), sell: () => tone(500, 260, .15, .07, 'triangle'),
    bellotas: () => [700, 560, 420].forEach((f, i) => tone(f, f * .4, .16, .05, 'triangle', i * .09)), zarza: () => tone(180, 420, .4, .06, 'triangle'), wave: () => [196, 262].forEach((f, i) => tone(f, f, .28, .08, 'sawtooth', i * .16)), clear: () => [523, 784].forEach((f, i) => tone(f, f, .2, .06, 'triangle', i * .1)), leak: () => tone(200, 70, .35, .15, 'sawtooth'), boss: () => tone(160, 40, .8, .18, 'sawtooth'),
    won: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .32, .09, 'triangle', i * .14)), lost: () => [330, 262, 196].forEach((f, i) => tone(f, f * .9, .4, .1, 'triangle', i * .22)) };
  S[k]?.();
}
// ---- guardado: solo entre oleadas, en este navegador
const store = v => { try { v ? localStorage.setItem(clave(mapaId), JSON.stringify(v)) : localStorage.removeItem(clave(mapaId)); } catch { } };
const load = (k = mapaId) => { try { return JSON.parse(localStorage.getItem(clave(k))); } catch { return null; } };
const keep = () => { if (playing && J.clear && !J.over) { saved = J.save(); store(saved); } };
// ---- interfaz
let sayT = 0; const say = m => { $('say').textContent = m; $('say').className = 'on'; sayT = 2.6; };
const names = w => w.map(([k, n]) => n === 1 ? ENEMIGOS[k].name : n + ' ' + ENEMIGOS[k].name).join(', ');
const sv = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>', ALT = '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>', ICO = { play: sv('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'), pause: sv('<path d="M8 5v14M16 5v14" stroke-width="4"/>'), on: sv(ALT + '<path d="M17 9c1.5 2 1.5 4 0 6M20 6c3 4 3 8 0 12"/>'), off: sv(ALT + '<path d="M17 9l5 6M22 9l-5 6"/>'), menos: sv('<path d="M9 3H3v6M15 21h6v-6M3 3l7 7M21 21l-7-7"/>'), mas: sv('<path d="M4 10h6V4M20 14h-6v6M10 10L3 3M14 14l7 7"/>') };
let sinSalir = false; // en pausa, "Volver al mapa" se cierra al tocar el mapa
let lastUI = '';
function ui() {
  const E = J.early(), falta = k => Math.ceil(Math.max(0, J.pcd[k] || 0) / (PODERES[k] || HEROE.golpe).wait * 40);
  const key = [J.gold, J.lives, J.wave, J.clear, J.canCall, E, kind, poder, mando && (mando.x || 1), Math.ceil(J.heroe.hp / J.heroe.max * 20), Math.ceil(J.heroe.muerto || 0), J.heroe.nivel, falta('golpe'), falta('bellotas'), falta('zarza'), sel && sel.lv, sel && J.value(sel), sel && TS.indexOf(sel), spot && spot.x + ',' + spot.y, pick, speed, pause, sinSalir, mute, playing, cam.z < cam.cerca * .8, nuevos.length, tuto].join(); if (key === lastUI) return; lastUI = key;
  $('gold').textContent = J.gold; $('gold').className = J.gold > 9999 ? 'largo' : ''; $('lives').textContent = J.lives; $('wave').textContent = J.wave + '/' + J.olas.length;
  for (const k in TORRES) { const b = $(k); b.ariaPressed = kind === k; b.classList.toggle('poor', J.gold < TORRES[k].lv[0].cost); }
  for (const k in PODERES) { const b = $(k); b.style.setProperty('--r', falta(k) / 40); b.ariaPressed = poder === k; b.disabled = !playing || falta(k) > 0; }
  { const h = J.heroe, m = h.hp <= 0, b = $('heroe'), g = $('golpe'); b.disabled = !playing || m; b.ariaPressed = mando === 'heroe'; b.style.setProperty('--r', m ? h.muerto / HEROE.vuelve : 0); b.style.setProperty('--v', Math.max(0, h.hp / h.max)); b.lastElementChild.textContent = h.nivel; g.disabled = !playing || m || falta('golpe') > 0; g.style.setProperty('--r', m ? 1 : falta('golpe') / 40); }
  $('speed').textContent = 'x' + speed; $('speed').ariaLabel = 'Velocidad ' + speed; $('pause').ariaLabel = pause ? 'Seguir' : 'Pausar'; $('pause').innerHTML = pause ? ICO.play : ICO.pause; $('mute').ariaLabel = mute ? 'Activar sonido' : 'Silenciar'; $('mute').innerHTML = mute ? ICO.off : ICO.on;
  const nx = J.olas[J.wave], b = $('next'), premio = E + (J.clear ? 0 : J.bonus()); b.disabled = !J.canCall || !playing;
  $('nt').textContent = J.canCall ? (J.clear ? 'Empezar oleada ' + (J.wave + 1) : 'Adelantar') + (premio ? ', +' + premio : '') : J.wave === J.olas.length ? 'Última oleada' : 'Oleada ' + J.wave + ' en camino';
  $('nt').className = $('nt').textContent.length > 19 ? 'largo' : ''; $('ni').textContent = nx ? 'Vienen ' + names(nx) : 'Resiste hasta el final';
  const cal = $('calavera'); cal.hidden = !J.canCall || !playing; cal.style.setProperty('--p', J.wave ? E / 25 : 1); cal.lastElementChild.textContent = premio ? '+' + premio : '';
  $('aviso').hidden = !nuevos.length || !playing; if (nuevos.length) retrato($('aviso').firstElementChild, nuevos[0]);
  $('salir').hidden = !(playing && pause && !sinSalir && $('over').hidden); const lejos = cam.z < cam.cerca * .8; $('lupa').innerHTML = lejos ? ICO.mas : ICO.menos; $('lupa').ariaLabel = lejos ? 'Acercar' : 'Ver todo el mapa'; aro(); globo();
}
// ---- menú circular: el primer toque muestra qué hace, el segundo confirma
let aroKey = '';
function aro() {
  const box = $('aro'), tip = $('tip'), on = playing && (sel || spot);
  const key = on ? [sel ? TS.indexOf(sel) + '/' + sel.lv + '/' + J.value(sel) : 's' + spot.x + ',' + spot.y, pick, J.gold].join() : ''; if (key === aroKey) return; const nuevo = key.split(',')[0] !== aroKey.split(',')[0]; aroKey = key;
  $('app').classList.toggle('menu', !!on); box.hidden = !on; tip.hidden = true; if (!on) return;
  const Y = ponAro()[1];
  if (nuevo) { box.style.animation = 'none'; box.offsetWidth; box.style.animation = ''; }
  const its = [];
  if (sel) { const Q = TORRES[sel.k], o = J.options(sel);
    o.forEach((to, i) => { const N = Q.lv[to]; its.push({ id: 'up' + i, v: to, x: o.length === 1 ? 0 : i ? 52 : -52, y: o.length === 1 ? -64 : -46, ic: to < 3 ? sv('<path d="M12 21V5M5 11l7-7 7 7" stroke="#a6ea6f" stroke-width="4"/>') : '<img alt="" src="' + dir(MED[sel.k + to]) + '">', med: to > 2, n: N.cost, poor: J.gold < N.cost, t: N.name || Q.name + ' nivel ' + (to + 1), d: (q => q ? q[0].toUpperCase() + q.slice(1) + '. ' : '')(to === 2 ? Q.n3 : N.info) + sube(sel, to) }); });
    its.push({ id: 'sell', v: 'sell', x: 0, y: 64, ic: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#c98a1e"/><circle cx="11" cy="11" r="8.5" fill="#ffd04d"/></svg>', n: '+' + J.value(sel), t: sel.fresh ? 'Deshacer' : 'Vender', d: sel.fresh ? 'Te devuelve todas las monedas.' : 'Te devuelve ' + J.value(sel) + ' monedas.' });
    if (sel.k === 'cuartel') its.push({ id: 'reunion', v: 'reunion', x: 66, y: 34, ic: '<img alt="" src="' + dir(UI.mover) + '">', med: true, n: 'Mover', t: 'Mover soldados', d: 'Elige en qué parte del camino se paran.' });
    if (pick == null) { const L = J.st(sel); tip.innerHTML = '<b></b><span></span>'; tip.firstChild.textContent = Q.name + (L.name ? ': ' + L.name : ', nivel ' + (sel.lv + 1)); tip.lastChild.textContent = o.length ? 'Toca una opción para ver qué hace.' : 'Ya está en su mejora máxima.'; tip.hidden = false; }
  } else J.mazo.forEach((k, i, L) => { const Q = TORRES[k], n = Q.lv[0].cost; its.push({ id: 'c_' + k, v: k, x: Math.round(Math.sin(i * 6.2832 / L.length) * 86), y: Math.round(-Math.cos(i * 6.2832 / L.length) * 86), ic: '<img alt="" src="' + $(k).firstElementChild.src + '">', n, poor: J.gold < n, t: Q.name, d: Q.info }); });
  box.classList.toggle('siete', !sel);
  const foco = box.contains(document.activeElement) && document.activeElement.id;
  box.replaceChildren(...its.map(q => { const b = document.createElement('button'), ya = pick === q.v; b.id = q.id; b.style.left = q.x + 'px'; b.style.top = q.y + 'px'; b.innerHTML = (q.med ? q.ic + (ya && !q.poor ? '<i>' + sv('<path d="M4 13l5 6L20 5" stroke-width="5"/>') + '</i>' : '') : ya && !q.poor ? sv('<path d="M4 13l5 6L20 5" stroke-width="4"/>') : q.ic) + '<span class="cost">' + q.n + '</span>'; b.className = (q.med ? 'med ' : '') + (q.poor ? 'poor ' : '') + (ya && !q.poor ? 'si' : ''); b.ariaLabel = q.t + ', ' + q.n + '. ' + q.d + (ya ? ' Toca otra vez para confirmar.' : ''); b.onclick = () => elegir(q.v); return b; }));
  if (foco) $(foco)?.focus({ preventScroll: true });
  const q = its.find(q => q.v === pick); if (q) { tip.innerHTML = '<b></b><span></span>'; tip.firstChild.textContent = q.t; tip.lastChild.textContent = q.d + (q.poor ? ' Te faltan ' + (q.n - J.gold) + ' monedas.' : ' Toca otra vez para confirmar.'); tip.hidden = false; }
  tip.className = Y > VH * .5 ? '' : 'aba'; if (Y > VH * .5) { tip.style.top = '10px'; tip.style.bottom = 'auto'; } else { tip.style.bottom = '10px'; tip.style.top = 'auto'; }
}
// los botones que van pegados al mapa siguen a la cámara; la calavera y el aviso del brote se quedan en el borde si su lugar no se ve
const lugarAro = () => { const o = sel || spot; const m = sel ? 98 : 122; return [Math.max(m, Math.min(VW - m, px(o.x))), Math.max(m, Math.min(VH - m, py(o.y - (sel ? alto(sel) * .4 : 0))))]; };
// la zona libre queda entre los contadores de arriba y los poderes de abajo
function ponAro() { const o = sel || spot; if (!o) return; const a = px(o.x), b = py(o.y), [X, Y] = lugarAro(); if (a < -60 || b < -20 || a > VW + 60 || b > VH + 150) { cerrar(); return [X, Y]; } $('aro').style.left = X + 'px'; $('aro').style.top = Y + 'px'; return [X, Y]; }
// si lo elegido queda pegado al borde, la cámara se corre lo justo para que el menú se vea completo
function asoma() { const o = sel || spot; if (!o) return; const m = Math.min(160, VW * .2), a = px(o.x), b = py(o.y - (sel ? alto(sel) * .4 : 0)), dx = a < m ? a - m : a > VW - m ? a - VW + m : 0, r = sel ? 98 : 122, qa = Math.min(r + 52, VH * .46), qb = Math.min(r + 68, VH * .5), dy = b < qa ? b - qa : b > VH - qb ? b - VH + qb : 0; if (dx || dy) mira(cam.x + (VW / 2 + dx) / cam.z, cam.y + (VH / 2 + dy) / cam.z); }
function borde(e, x, y, m) { const a = px(x), b = py(y), X = Math.max(m, Math.min(VW - m, a)), Y = Math.max(Math.min(130, VH * .3), Math.min(VH - 130, b)), f = Math.hypot(a - X, b - Y) > 34; e.style.left = X + 'px'; e.style.top = Y + 'px'; e.classList.toggle('fuera', f); if (f) e.style.setProperty('--g', Math.atan2(b - Y, a - X) + 'rad'); return f; }
let camAntes = '';
function pega() {
  const p = $('peligro'), en = playing && J.en.some(e => J.left(e) < 6); let v = false; if (en) { p.hidden = false; v = borde(p, END[0], END[1] - .8, 54); } p.hidden = !v;
  const k = [cam.x.toFixed(3), cam.y.toFixed(3), cam.z.toFixed(2), VW, VH].join(); if (k === camAntes) return; camAntes = k; borde($('calavera'), CAL[0], CAL[1], 40); if (sel || spot) { ponAro(); if (!sel && !spot) ui(); } if (tuto >= 0) globo();
}
// cuánto mejora de verdad, con las mejoras de estrellas incluidas
function sube(t, to) { const a = J.st(t), b = J.tab[t.k][to], p = (x, y) => Math.round((y / x - 1) * 100), d = p(a.dmg, b.dmg), l = p(a.range, b.range), v = a.vida ? p(a.vida, b.vida) : 0; return [v > 0 && 'Vida +' + v + '%', d > 0 && 'Daño +' + d + '%', l > 0 && 'Alcance +' + l + '%'].filter(Boolean).join(', ') + '.'; }
function elegir(v) {
  if (v === 'reunion') { const t = sel; cerrar(); mando = t; say('Toca el camino cerca del cuartel.'); ui(); return; }
  if (pick !== v) { pick = v; ui(); return; }
  if (v === 'sell') { J.sell(sel); cerrar(); keep(); }
  else if (sel) { const N = TORRES[sel.k].lv[v]; if (J.upgrade(sel, v)) { pick = null; keep(); } else say('Te faltan ' + (N.cost - J.gold) + ' monedas.'); }
  else if (J.gold < TORRES[v].lv[0].cost) say('Te faltan ' + (TORRES[v].lv[0].cost - J.gold) + ' monedas.');
  else { J.build(v, spot.x, spot.y); cerrar(); keep(); }
  sync(); ui();
}
const cerrar = () => { sel = spot = pick = mando = null; };
// ---- enemigos nuevos: aviso en la esquina, ficha al tocarlo
const CLAVE2 = 'torres-vistos', lee = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } }, guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
let vistos = lee(CLAVE2), nuevos = [];
// torres elegidas para la próxima partida; se guardan en el navegador. Con las teclas 1, 2, 3... salen en este orden
const CLAVE5 = 'torres-mazo', limpiaMazo = L => [...new Set(Array.isArray(L) ? L : [])].filter(k => TORRES[k]).slice(0, LLEVA); let mazo = limpiaMazo(lee(CLAVE5)); if (!mazo.length) mazo = ['flecha', 'canon', 'hongo', 'cristal', 'cuartel'].slice(0, LLEVA);
const FICHA = {
  rata: ['Goblin rata', 'Corre más que nadie, pero aguanta poco. Las flechas lo alcanzan bien.'], jabali: ['Orco jabalí', 'Cada cierto rato embiste y avanza el doble. Frénalo con miel o zarzas.'],
  escarabajo: ['Orco escarabajo', 'Su caparazón para casi todas las flechas y la miel. Usa cristal u hongo.'], ciervo: ['Elfo ciervo', 'Cura a los que caminan cerca de él. Bótalo primero.'],
  cuervo: ['Elfa cuervo', 'Vuela en línea recta y no sigue el camino. La miel, el hongo y las zarzas no la tocan.'], sapo: ['Goblin sapo', 'Al caer revienta y suelta tres goblins rata.'],
  oso: ['Ogro oso', 'Lento, con muchísima vida, y te quita tres vidas si llega.'], rey: ['Rey Astado', 'El jefe de la horda. Su corteza lo protege y te quita diez vidas si llega.'],
  zorro: ['Goblin zorro', 'Corre y esquiva un disparo de flecha o miel con una voltereta. Usa cristal, hielo u hongo.'], puerco: ['Orco puercoespín', 'Sus púas paran más de la mitad de cada flecha, y al verse mal se hace bola. La miel y el árbol lo golpean bien.'],
  avispa: ['Elfa avispa', 'Vuela más rápido que la elfa cuervo. Ten flechas, cristal o hielo cerca de su paso.'], lobo: ['Gran Lobo de Corteza', 'El jefe del bosque seco. Cuando aúlla, los que están cerca corren más. Te quita diez vidas si llega.'],
  termita: ['Goblin termita', 'Es débil, pero llega en grupos enormes. La miel y el hongo golpean a muchos de una vez.'], murcielago: ['Elfo murciélago', 'Vuela en zigzag y se sale del alcance de las torres. Pon varias que apunten al cielo.'],
  topo: ['Ogro topo', 'Se mete bajo tierra y ahí nada lo toca. Reparte tus torres por todo el camino.'], talador: ['El Talador', 'Cortó todo el bosque. Su hachazo hiere a los soldados y deja quieta a la torre más cercana por un momento.'],
  lagarto: ['Goblin lagarto', 'El más rápido de todos. La primera vez que lo frenan abre su collar y se escapa corriendo.'], escorpion: ['Orco escorpión', 'Su coraza para más de la mitad de las flechas y la miel, y su aguijón hiere fuerte a los soldados. Usa cristal, hongo o hielo.'],
  buitre: ['Elfo buitre', 'Vuela y cura a los heridos que pasan cerca. Bótalo primero con flechas, cristal o hielo.'], cobra: ['Reina Cobra', 'La jefa del desierto. Al abrir su capucha duerme a los soldados y al héroe, y los demás pasan de largo.'],
  mosquito: ['Goblin mosquito', 'Débil y veloz. Llega volando en grupos grandes, así que cuida el cielo.'], cocodrilo: ['Orco cocodrilo', 'Muchísima vida, armadura y escudo. El cristal, el hongo y el árbol lo gastan.'],
  garza: ['Elfa garza', 'Cubre con un escudo a los que caminan cerca. Bótala antes de que lo repita.'], hipopotamo: ['Gran Hipopótamo del Fango', 'El jefe del oasis. Su pisotón hiere a los soldados y deja quietas a dos torres por un momento.'],
  hormiga: ['Goblin hormiga', 'Marcha en filas largas y su escudo para parte de cada flecha. La miel y el hongo golpean a la fila entera.'], armadillo: ['Orco armadillo', 'Se hace bola y rueda: avanza al doble, casi no recibe daño y nadie lo frena. Guarda torres cerca del final.'],
  langosta: ['Elfa langosta', 'Vuela y con su guadaña deja quieta por un momento a la torre más cercana. No juntes todas tus torres.'], coloso: ['Coloso de Sal', 'El jefe del desierto total. Cuando golpea el suelo deja quietas a tres torres y hiere a toda la tropa.'],
  mapache: ['Goblin mapache', 'Corre con su saco lleno. Si llega te quita una vida y te roba 25 monedas.'], rinoceronte: ['Orco rinoceronte', 'Guardia con coraza que embiste con su escudo. Frénalo con hielo y gástalo con cristal, hongo o árbol.'],
  gargola: ['Gárgola búho', 'Vuela y cada cierto rato se cierra como estatua: mientras dura, casi nada la daña.'], sediento: ['El Rey Sediento', 'Se guardó toda el agua del mundo. Golpea con su tridente, deja quietas a tres torres y, cuando se ve mal, bebe y recupera vida.'] };
function retrato(cn, k) { if (!HOJA[k]?.naturalWidth) { bajar(hojaDe(k)).then(() => retrato(cn, k)).catch(() => { }); return; } const H = HOJAS[k], q = cn.getContext('2d'), S = cn.width, z = S / H.h * (ENEMIGOS[k].fly ? .95 : 1.05), n = H.m; q.clearRect(0, 0, S, S); q.drawImage(HOJA[k], n % 9 * H.w, (n / 9 | 0) * H.h, H.w, H.h, S / 2 - H.cx[1] * z, S * .04, H.w * z, H.h * z); }
function ficha() {
  const k = nuevos.shift(), antes = pause; if (!k) return; pause = true; cerrar(); $('stars').replaceChildren(); retrato($('foto'), k); 
  show(FICHA[k][0], FICHA[k][1], [['Entendido', () => { $('over').hidden = true; $('foto').hidden = true; pause = antes; ui(); cv.focus({ preventScroll: true }); }, 'main']]); $('foto').hidden = false; ui();
}
const cartel = t => { const e = $('cartel'); e.textContent = t; e.className = ''; e.offsetWidth; e.className = 'on'; };
// ---- tutorial: globos cortos, una sola vez
const CLAVE3 = 'torres-tutorial'; let tuto = -1, tutoP = null;
const finTuto = () => { tuto = -1; guarda(CLAVE3, [1]); $('globo').hidden = true; };
function buenSitio() { const P = []; for (const l of [0, 1]) for (let d = 1; d < 14; d += .3) P.push(J.at({ lane: l, d })); let b = null, bs = -1; for (const [x, y] of D.sitios) { if (x > VW / cam.cerca - 1.5) continue; const n = P.filter(p => Math.hypot(p.x - x, p.y - y) < 2.7).length
    + (py(y - .95) > 118 && py(y) < VH - 110 && px(x) > 60 && px(x) < VW - 80 ? 1000 : 0); // mejor uno que se vea entero, con lugar para el globo encima
    if (n > bs) { bs = n; b = { x, y }; } } return b || { x: D.sitios[0][0], y: D.sitios[0][1] }; }
function globo() {
  const g = $('globo'); if (tuto < 0 || !playing || !$('over').hidden) { g.hidden = true; return; }
  if (tuto === 0 && TS.length) tuto = 1; if (tuto === 1 && J.wave) tuto = 2; if (tuto === 3 && (TS.some(t => t.lv) || J.wave > 2)) tuto = 4; if (tuto === 4 && (Object.keys(J.pcd).length || J.wave > 3)) tuto = 5; if (tuto === 5 && (J.movio || J.wave > 4)) return finTuto();
  if (tuto === 2 && J.clear) tuto = 3;
  let t = '', x = 0, y = 0, lado = false;
  if (tuto === 0) { tutoP ||= buenSitio(); x = px(tutoP.x); y = py(tutoP.y - .95); t = 'Toca un punto con banderín para poner tu primera torre'; if (spot) { [x, y] = lugarAro(); lado = 134; t = 'Elige una torre y tócala otra vez para confirmar'; } if (sel || pick) t = ''; }
  else if (tuto === 1) { x = parseFloat($('calavera').style.left); y = parseFloat($('calavera').style.top); lado = 44; t = 'Toca la calavera y empieza la oleada'; }
  else if (tuto === 2 && !corrio && !sel && !spot) { x = VW - 135; y = VH - 6; t = 'Arrastra el mapa para ver el resto del camino'; }
  else if (tuto === 3 && TS[0] && !sel && J.gold >= TORRES[TS[0].k].lv[1].cost) { x = px(TS[0].x); y = py(TS[0].y - alto(TS[0]) - .3); t = 'Toca tu torre para mejorarla'; if (x < 0 || x > VW) t = ''; }
  else if (tuto === 4 && !J.clear) { x = 190; y = VH - 84; t = 'Usa un poder: tócalo aquí abajo y después toca el camino'; }
  else if (tuto === 5 && !sel && !spot) { x = 45; y = VH - 84; t = mando ? 'Ahora toca el camino' : 'Este es tu héroe: tócalo para moverlo'; }
  g.hidden = !t; if (!t) return; g.firstElementChild.textContent = t; g.lastElementChild.hidden = false;
  // el globo va al costado de la calavera y del menú de torres, para no tapar botones
  if (lado) { const w = g.offsetWidth, h = g.offsetHeight, izq = x - lado - w; g.className = ''; g.style.left = (izq >= 6 ? izq : Math.min(VW - w - 6, x + lado)) + 'px'; g.style.top = Math.max(6, Math.min(VH - h - 6, y - h / 2)) + 'px'; return; }
  const w = g.offsetWidth, h = g.offsetHeight, abajo = y - h - 16 < 0, l = Math.max(6, Math.min(VW - w - 6, x - w / 2)); g.className = tuto === 2 ? '' : abajo ? 'ab' : 'ar'; g.style.left = l + 'px'; g.style.top = (abajo ? Math.min(VH - h - 6, y + 14) : y - h - 12) + 'px'; g.style.setProperty('--x', Math.max(16, Math.min(w - 16, x - l)) + 'px');
}
function show(h, p, btns) { $('mundo').hidden = true; $('ot').textContent = h; $('op').textContent = p; $('ob').replaceChildren(...btns.map(([t, f, cl]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; if (cl) b.className = cl; return b; })); $('over').hidden = false; $('ob').querySelector('.main')?.focus({ preventScroll: true }); }
const despierta = () => { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch { } };
function begin(s, k = mapaId) { cargaMapa(k); mar.a = null; mar.vx = 0; mar.x = LUGARES[capDe(k)].x * mar.A - mar.w * .42; topaMar();  despierta(); if (s) diff = s.diff; J = new Partida(D, GW, GH, diff, s, { ...prog.mej }); J.mazo = s ? s.mazo ? limpiaMazo(s.mazo) : Object.keys(TORRES) : [...mazo]; sync(); cerrar(); ghost = kind = poder = tutoP = null; nuevos = []; tuto = !s && !lee(CLAVE3).length ? 0 : -1; corrio = false; cam.lista = false; talla(); cam.x = CAL[0] - (CAL[0] < 2 ? 2 : CAL[0] > GW - 2 ? VW / cam.z - 2 : VW / cam.z / 2); cam.y = CAL[1] - VH / cam.z / 2; cam.a = null; cam.vx = cam.vy = 0; topa(); camAntes = ''; playing = true; pause = false; $('mundo').hidden = true; $('over').hidden = true; $('stars').replaceChildren(); keep(); ui(); draw(); if (s) say('Seguimos donde quedaste.'); }
/*MUNDO*/
function finish(won) {
  playing = false; saved = null; store(null); cerrar(); if (won) $('stars').replaceChildren(...[0, 1, 2].map(i => { const s = document.createElement('i'); if (i < J.stars) s.className = 'y'; return s; }));
  let extra = ''; if (won) { const e = prog.est[mapaId] ||= [0, 0, 0], g = Math.max(0, J.stars - (e[J.diff] || 0)); if (g) { e[J.diff] = J.stars; guardaProg(); extra = g === 1 ? ' Ganaste una estrella para mejoras.' : ` Ganaste ${g} estrellas para mejoras.`; } }
  show(won ? (mapaId === 'ciudad5' ? '¡Ganaste la aventura!' : mapaId.endsWith('5') ? '¡Ganaste el capítulo ' + (capDe(mapaId) + 1) + '!' : mapaId.startsWith('bosque') ? '¡Salvaste el bosque!' : '¡Salvaste la semilla!') : 'Se perdió la semilla', won ? `${mapaId === 'ciudad5' ? 'El agua vuelve a correr por el mundo. ' : ''}Te quedaron ${J.lives} de ${J.max} vidas y derrotaste a ${J.kills} enemigos.${extra}` : `Llegaste a la oleada ${J.wave} de ${J.olas.length}. Prueba mezclar torres y mejorarlas.`, won && siguiente(mapaId) ? [['Siguiente mapa', () => { const k = siguiente(mapaId); mapa(); abreMapa(k); }, 'main'], ...(extra ? [['Gastar estrellas', () => mapa('mejoras')]] : []), ['Volver al mapa', () => mapa()]] : [extra ? ['Gastar estrellas', () => mapa('mejoras'), 'main'] : ['Jugar otra vez', () => begin(), 'main'], ['Volver al mapa', () => mapa()]]);
}
const pickT = (x, y) => TS.filter(t => Math.abs(t.x - x) < .5 && y < t.y + .25 && y > t.y - alto(t) - .4).sort((a, b) => b.y - a.y)[0];
function tap(x, y) {
  if (!playing) return;
  if (poder) { const k = poder; poder = null; ghost = null; J.power(k, x, y); sync(); ui(); return; }
  if (mando) { const m = mando; if (m === 'heroe') { if (J.mueve(x, y)) mando = null; else say('El héroe camina por el sendero. Toca el camino.'); } else if (J.reune(m, x, y)) { mando = null; keep(); } else say('Toca el camino, dentro del círculo.'); if (!mando && J.clear) keep(); sync(); ui(); return; }
  const H = J.heroe; if (H.hp > 0 && !kind && Math.abs(H.x - x) < .4 && y < H.y + .2 && y > H.y - 1.1 && !(sel || spot)) { mando = 'heroe'; say('Toca el camino para moverlo.'); ui(); return; }
  const s = J.sitio(x, y), t = s && J.torre(s) || (s ? null : pickT(x, y));
  if (t) { const mismo = t === sel; cerrar(); if (!mismo) { sel = t; asoma(); } }
  else if (s && kind) { if (J.gold < TORRES[kind].lv[0].cost) say('Te faltan ' + (TORRES[kind].lv[0].cost - J.gold) + ' monedas.'); else { J.build(kind, x, y); keep(); } }
  else if (s) { const mismo = spot && spot.x === s[0] && spot.y === s[1]; cerrar(); if (!mismo) { spot = { x: s[0], y: s[1] }; asoma(); } }
  else if (sel || spot) cerrar();
  else if (kind) say('Las torres van en los puntos con banderín.');
  sync(); ui();
}
$('heroe').onclick = () => { const v = mando === 'heroe'; cerrar(); kind = poder = null; if (!v) { mando = 'heroe'; const h = J.heroe, a = px(h.x), b = py(h.y); if (a < 40 || a > VW - 40 || b < 60 || b > VH - 40) mira(h.x, h.y); say('Toca el camino para mover a tu héroe.'); } ui(); }; $('golpe').onclick = () => { if (!J.golpe()) return; sync(); ui(); };
// con las teclas 1 a 7 se ponen varias torres seguidas; la misma tecla la suelta
for (const k in TORRES) $(k).onclick = () => { if (!playing) return; cerrar(); poder = null; kind = kind === k ? null : k; if (kind) say(TORRES[k].info); ui(); };
for (const k in PODERES) $(k).onclick = () => { cerrar(); kind = null; poder = poder === k ? null : k; if (poder) say(PODERES[k].info); ui(); };
const llamar = () => { if (playing && J.canCall) { const w = J.olas[J.wave]; J.call(); pause = false; for (const [k] of w) if (!vistos.includes(k)) { nuevos.push(k); vistos.push(k); } guarda(CLAVE2, vistos); if (J.wave === J.olas.length) cartel('¡Última oleada!'); sync(); ui(); } };
$('next').onclick = $('calavera').onclick = llamar; $('aviso').onclick = ficha; $('globo').lastElementChild.onclick = () => { finTuto(); ui(); };
$('peligro').onclick = () => mira(END[0], END[1]);
$('lupa').onclick = () => { if (cam.z < cam.cerca * .8) mira(cam.x + VW / cam.z / 2, cam.y + VH / cam.z / 2, cam.cerca); else mira(GW / 2, GH / 2, cam.min); };
$('speed').onclick = () => { speed = speed % 3 + 1; ui(); }; $('pause').onclick = () => { pause = !pause; sinSalir = false; ui(); }; $('mute').onclick = () => { mute = !mute; ui(); };
for (const k of ['mapa', 'mejoras', 'torres', 'heroes', 'enciclopedia']) $('v_' + k).onclick = () => { vista = k; torDe = null; mundo(); };
$('salir').onclick = () => mapa(); addEventListener('resize', () => { talla(); aroKey = lastUI = camAntes = ''; if (!$('portada').hidden) pintaPortada(); const m = $('mcuerpo'); if (!$('mundo').hidden && vista === 'mapa' && antesW !== m.clientWidth + 'x' + m.clientHeight) { const l = $('hoja') ? lugar : null; mundo(); if (l != null) { lugar = l; ficha2(); } } });
// un toque corto elige, arrastrar mueve el mapa, dos dedos o la rueda acercan
const medio = () => { const [a, b] = [...dedos.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1]) || 1]; };
cv.onpointerdown = e => { if (pause && !sinSalir) { sinSalir = true; ui(); } cv.setPointerCapture?.(e.pointerId); dedos.set(e.pointerId, enPantalla(e)); cam.a = null; cam.vx = cam.vy = 0; if (dedos.size === 1) arrastre = { p: enPantalla(e), m: false, t: performance.now() }; else if (dedos.size === 2) { arrastre.m = true; arrastre.d = medio(); } };
cv.onpointermove = e => {
  const q = enPantalla(e), v = dedos.get(e.pointerId); if (e.pointerType === 'mouse' && !v && playing && !spot && !sel) { const [x, y] = pos(e); ghost = { x, y }; }
  if (!v || !arrastre) return; dedos.set(e.pointerId, q);
  if (dedos.size === 2) { const [a, b, d] = medio(), [A, B, L] = arrastre.d; cam.x -= (a - A) / cam.z; cam.y -= (b - B) / cam.z; zoomEn(cam.z * d / L, a, b); arrastre.d = [a, b, d]; corrio = true; return; }
  if (!arrastre.m && Math.hypot(q[0] - arrastre.p[0], q[1] - arrastre.p[1]) < (e.pointerType === 'mouse' ? 5 : 10)) return; if (!arrastre.m) { arrastre.m = true; arrastre.t = performance.now(); arrastre.p = q; return; }
  const n = performance.now(), dt = Math.max(.004, (n - arrastre.t) / 1000), dx = (v[0] - q[0]) / cam.z, dy = (v[1] - q[1]) / cam.z; arrastre.t = n; cam.x += dx; cam.y += dy; cam.vx = cam.vx * .6 + dx / dt * .4; cam.vy = cam.vy * .6 + dy / dt * .4; topa(); corrio = true;
};
cv.onpointerup = e => { const h = dedos.has(e.pointerId); dedos.delete(e.pointerId); if (!h || !arrastre) return; if (performance.now() - arrastre.t > 90) cam.vx = cam.vy = 0; if (!dedos.size) { const m = arrastre.m; arrastre = null; if (!m && e.button === 0) tap(...pos(e)); } };
cv.onpointercancel = e => { dedos.delete(e.pointerId); if (!dedos.size) arrastre = null; };
cv.onpointerleave = () => { ghost = null; };
cv.addEventListener('wheel', e => { e.preventDefault(); cam.a = null; const [a, b] = enPantalla(e); zoomEn(cam.z * Math.exp(-e.deltaY * .0015), a, b); corrio = true; }, { passive: false });
for (const k of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(k, e => e.preventDefault());
// teclado: las flechas saltan al punto más cercano en esa dirección y Enter lo abre
cv.onkeydown = e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); const g = ghost || { x: cam.x + VW / cam.z / 2, y: cam.y + VH / cam.z / 2 }; let b = null, bs = 1e9; for (const [x, y] of D.sitios) { const a = (x - g.x) * m[0] + (y - g.y) * m[1], l = Math.abs((x - g.x) * m[1]) + Math.abs((y - g.y) * m[0]); if (a > .3 && a + l * 2 < bs) { bs = a + l * 2; b = { x, y }; } } if (b) { cerrar(); ghost = b; mira(b.x, b.y); } } else if (e.key === 'Enter' && ghost) { e.preventDefault(); tap(ghost.x, ghost.y); } };
addEventListener('keydown', e => { if (!playing || e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return; const k = J.mazo[e.key - 1]; if (k) { $(k).click(); } else if (e.key === 'n') $('next').click(); else if (e.key === 'p') $('pause').click(); else if (e.key === 'q') $('bellotas').click(); else if (e.key === 'w') $('zarza').click(); else if (e.key === 'e') $('golpe').click(); else if (e.key === 'h') $('heroe').click(); else if (e.key === 'Escape' && $('over').hidden) { cerrar(); kind = poder = null; ui(); } });
document.addEventListener('visibilitychange', () => { otraVez(); if (document.hidden && playing && !J.clear) { pause = true; ui(); } });
// en pausa el juego no avanza, pero lo recién construido o mejorado termina de aparecer
function asienta(dt) { let hay = false; for (const t of TS) { if (T - t.born < 1.5) { t.born -= dt; hay = true; } if (t.upT != null && T - t.upT < .7) { t.upT -= dt; hay = true; } } for (const f of fx) if (f.k === 'puff') { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; hay = true; } if (hay) { for (let i = fx.length; i--;) if (fx[i].k === 'puff' && fx[i].t >= fx[i].l) fx.splice(i, 1); dibujado = ''; } return hay; }
function step(dt) { J.step(dt); if (sel && !J.TS.includes(sel)) cerrar(); sync(); const ev = J.ev.splice(0); for (const k of ev) { snd(k); if (k === 'clear') { say('¡Oleada superada! Ganaste ' + J.bonus() + ' monedas.'); keep(); } if (k === 'won' || k === 'lost') setTimeout(() => finish(k === 'won'), k === 'won' ? 2100 : 900); } }
// El teléfono no debe calentarse: 30 cuadros por segundo con pelea, 20 en espera, 60 solo mientras se mueve el mapa,
// y ninguno si no cambia nada (pausa, portada, islas quietas, fichas).
let last = 0, uiT = 0, dibujado = '', toque = 0;
const otraVez = () => { dibujado = ''; mar.px = null; };
addEventListener('pointerdown', () => { toque = performance.now(); }, true);
function loop(t) {
  const enMapa = $('mundo').hidden, corre = playing && !pause, camara = cam.a || dedos.size || Math.hypot(cam.vx, cam.vy) > .15, isla = !enMapa && vista === 'mapa' && (mar.a || mar.dedo || Math.hypot(mar.vx, mar.vy) > 8);
  const pelea = J.en.length || J.shots.length || J.fx.length || J.heroe.ruta.length || t - toque < 1500, max = camara || isla ? 60 : corre && !pelea ? 20 : 30, pide = f => { if (!window.__stop) requestAnimationFrame(f); };
  if (t - last < 1000 / max - 4) return pide(loop);
  const dt = Math.min(.1, (t - last) / 1000); last = t; let hizo = false;
  if (corre) { const n = Math.ceil(dt / .034); for (let i = 0; i < n * speed; i++) step(dt / n); hizo = true; } else if (enMapa && playing && pause && asienta(dt)) hizo = true;
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').className = '';
  if (enMapa) {
    mueveCam(dt); if (playing) pega(); if ((uiT -= dt) < 0) { uiT = .1; ui(); }
    const k = [T, cam.x, cam.y, cam.z, VW, VH, ghost && ghost.x + ',' + ghost.y, sel && TS.indexOf(sel), spot && spot.x + ',' + spot.y, pick, kind, poder, mando && (mando.x || 1), J.gold, TS.length, TS.reduce((a, t) => a + t.lv, 0), fx.length, J.heroe.hx, J.heroe.ruta.length, mapaId].join();
    if (k !== dibujado) { dibujado = k; draw(); hizo = true; }
  } else if (vista === 'mapa' && ($('portada').hidden || $('portada').className)) hizo = pintaMar(dt);
  if (hizo || camara || isla) pide(loop); else setTimeout(() => pide(loop), 70);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ v: 3, saved, diff }));
const start = d => { talla(); saved = d?.v === 3 && d.saved || load(); try { localStorage.removeItem('torres-bosque-1'); localStorage.removeItem('torres-bosque-2'); } catch { } if (d?.diff != null) diff = d.diff; mapa(); if (location.hash !== '#mapa') portada(); else $('portada').hidden = true; };
window.__t = { get vivos() { return [VIVOS.length, D.props.length + DECO.length]; }, ENEMIGOS, HOJAS, get J() { return J; }, step, draw, tap, begin, mapa, prog, mundo, GW, get GH() { return GH; }, carga, cam, get D() { return D; }, pant: (x, y) => { const a = px(x), b = py(y); return girado ? [VH - b, a] : [a, b]; }, talla, set sel(t) { cerrar(); sel = t; ui(); }, get mando() { return mando; }, mar, LUGARES, siguiente, get mapaId() { return mapaId; }, get tuto() { return tuto; } };
window.arranco = true;
{
  const P = Object.keys(PRONTO).map(k => { UI[k].dataset.u = (UIS[k].startsWith('data:') ? '' : 'arte/') + UIS[k]; return UI[k]; }), todo = P.reduce((a, i) => a + i.peso, 0), pinta = () => avance(.45 + .55 * P.reduce((a, i) => a + (ya(i) ? i.peso : 0), 0) / todo);
  const parte = () => { pinta(); enFila([...P, $('pimg')], 6, pinta).then(() => Promise.race([document.fonts?.load('20px Lilita').catch(() => 0), new Promise(r => setTimeout(r, 3000))])).then(empieza, () => reintenta(parte)); };
  const empieza = () => { { const q = $('heroe').firstElementChild.getContext('2d'), i = UI.heroe, z = i.width * .62; q.drawImage(i, i.width * .2, 0, z, z, 4, 8, 112, 112); } hot?.ready ? hot.ready(start) : start(); $('comenzar').disabled = false; $('pc').textContent = 'Comenzar partida'; requestAnimationFrame(t => { last = t - 40; loop(t); }); setTimeout(() => bajaPelea().then(() => Object.keys(prog.est).length || carga('bosque')).catch(() => { }), 250); };
  parte();
}
