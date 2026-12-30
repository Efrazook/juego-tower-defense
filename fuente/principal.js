// Interfaz: botones, toques, sonido, guardado y bucle principal.
const $ = i => document.getElementById(i), cv = $('c'), c = cv.getContext('2d'), raw = false;
const TITULO = 'Defensa del bosque', CLAVE = 'torres-bosque-1';
const img = s => { const i = new Image(); i.src = s; return i; };
const port = matchMedia('(max-width:600px)').matches, D = DATA[+port], GW = port ? 9 : 16, GH = port ? 16 : 9;
const MAP = img('data:image/webp;base64,' + D.img), [TW, TW2, TW3, TW4, CN, AR, HG, CR, OB] = IMGS.map(s => img('data:image/webp;base64,' + s));
const HOJA = Object.fromEntries(Object.entries(HOJAS).map(([k, h]) => [k, img('data:image/webp;base64,' + h.img)]));
const BODY = { flecha: [TW2, 772], canon: [TW, 660], hongo: [TW3, 772], cristal: [TW4, 772] };
const ROADS = D.roads.map(smooth), RIV = smooth(D.river), END = D.roads[0].at(-1);
let J = new Partida(D, GW, GH), T = 0, en = [], TS = [], shots = [], fx = [], ghost = null, sel = null, kind = null, spot = null, pick = null, poder = null, diff = 1, speed = 1, pause = false, playing = false, saved = null, mute = false;
const sync = () => { T = J.T; en = J.en; TS = J.TS; shots = J.shots; fx = J.fx; };
/*DIBUJO*/
// ---- sonido: tonos cortos hechos en el momento, sin archivos
let AC = null; const lastS = {};
function snd(k) {
  if (mute || !AC) return; const t = AC.currentTime; if (t - (lastS[k] || -9) < .07) return; lastS[k] = t;
  const tone = (f, g, d, v, type = 'sine', w = 0) => { const o = AC.createOscillator(), a = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + w); o.frequency.exponentialRampToValueAtTime(Math.max(20, g), t + w + d); a.gain.setValueAtTime(v, t + w); a.gain.exponentialRampToValueAtTime(.0008, t + w + d); o.connect(a).connect(AC.destination); o.start(t + w); o.stop(t + w + d); };
  const S = { arrow: () => tone(900, 320, .07, .035, 'triangle'), cannon: () => tone(170, 55, .2, .13), splat: () => tone(320, 90, .13, .06, 'triangle'), spore: () => tone(240, 480, .35, .04), beam: () => tone(620, 1250, .5, .03), pop: () => tone(520, 180, .1, .045, 'triangle'),
    build: () => { tone(260, 190, .1, .1, 'triangle'); tone(390, 390, .1, .06, 'sine', .07); }, up: () => [523, 659, 784].forEach((f, i) => tone(f, f, .14, .07, 'triangle', i * .07)), sell: () => tone(500, 260, .15, .07, 'triangle'),
    bellotas: () => [700, 560, 420].forEach((f, i) => tone(f, f * .4, .16, .05, 'triangle', i * .09)), zarza: () => tone(180, 420, .4, .06, 'triangle'), wave: () => [196, 262].forEach((f, i) => tone(f, f, .28, .08, 'sawtooth', i * .16)), clear: () => [523, 784].forEach((f, i) => tone(f, f, .2, .06, 'triangle', i * .1)), leak: () => tone(200, 70, .35, .15, 'sawtooth'), boss: () => tone(160, 40, .8, .18, 'sawtooth'),
    won: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .32, .09, 'triangle', i * .14)), lost: () => [330, 262, 196].forEach((f, i) => tone(f, f * .9, .4, .1, 'triangle', i * .22)) };
  S[k]?.();
}
// ---- guardado: solo entre oleadas, en este navegador
const store = v => { try { v ? localStorage.setItem(CLAVE, JSON.stringify(v)) : localStorage.removeItem(CLAVE); } catch { } };
const load = () => { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch { return null; } };
const keep = () => { if (playing && J.clear && !J.over) { saved = { port, ...J.save() }; store(saved); } };
// ---- interfaz
let sayT = 0; const say = m => { $('say').textContent = m; $('say').className = 'on'; sayT = 2.6; };
const names = w => w.map(([k, n]) => n === 1 ? ENEMIGOS[k].name : n + ' ' + ENEMIGOS[k].name).join(', ');
const sv = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>', ALT = '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>', ICO = { play: sv('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'), pause: sv('<path d="M8 5v14M16 5v14" stroke-width="4"/>'), on: sv(ALT + '<path d="M17 9c1.5 2 1.5 4 0 6M20 6c3 4 3 8 0 12"/>'), off: sv(ALT + '<path d="M17 9l5 6M22 9l-5 6"/>') };
let lastUI = '';
function ui() {
  const E = J.early(), falta = k => Math.ceil(Math.max(0, J.pcd[k] || 0) / PODERES[k].wait * 40);
  const key = [J.gold, J.lives, J.wave, J.clear, J.canCall, E, kind, poder, falta('bellotas'), falta('zarza'), sel && sel.lv, sel && J.value(sel), sel && TS.indexOf(sel), spot && spot.x + ',' + spot.y, pick, speed, pause, mute, playing, nuevos.length, tuto].join(); if (key === lastUI) return; lastUI = key;
  $('gold').textContent = J.gold; $('lives').textContent = J.lives; $('wave').textContent = J.wave + '/' + OLEADAS.length;
  for (const k in TORRES) { const b = $(k); b.ariaPressed = kind === k; b.classList.toggle('poor', J.gold < TORRES[k].lv[0].cost); }
  for (const k in PODERES) { const b = $(k); b.style.setProperty('--r', falta(k) / 40); b.ariaPressed = poder === k; b.disabled = !playing || falta(k) > 0; }
  $('speed').textContent = 'x' + speed; $('speed').ariaLabel = 'Velocidad ' + speed; $('pause').ariaLabel = pause ? 'Seguir' : 'Pausar'; $('pause').innerHTML = pause ? ICO.play : ICO.pause; $('mute').ariaLabel = mute ? 'Activar sonido' : 'Silenciar'; $('mute').innerHTML = mute ? ICO.off : ICO.on;
  const nx = OLEADAS[J.wave], b = $('next'), premio = E + (J.clear ? 0 : J.bonus()); b.disabled = !J.canCall || !playing;
  $('nt').textContent = J.canCall ? (J.clear ? 'Empezar oleada ' + (J.wave + 1) : 'Adelantar oleada') + (premio ? ', +' + premio : '') : J.wave === OLEADAS.length ? 'Última oleada' : 'Oleada ' + J.wave + ' en camino';
  $('ni').textContent = nx ? 'Vienen ' + names(nx) : 'Resiste hasta el final';
  const cal = $('calavera'); cal.hidden = !J.canCall || !playing; cal.style.setProperty('--p', J.wave ? E / 25 : 1); cal.lastElementChild.textContent = premio ? '+' + premio : '';
  $('aviso').hidden = !nuevos.length || !playing; if (nuevos.length) retrato($('aviso').firstElementChild, nuevos[0]);
  $('salir').hidden = !(playing && pause && $('over').hidden); aro(); globo();
}
// ---- menú circular: el primer toque muestra qué hace, el segundo confirma
let aroKey = '';
function aro() {
  const box = $('aro'), tip = $('tip'), on = playing && (sel || spot), W = $('box').clientWidth, H = $('box').clientHeight;
  const key = on ? [sel ? TS.indexOf(sel) + '/' + sel.lv + '/' + J.value(sel) : 's' + spot.x + ',' + spot.y, pick, J.gold, W].join() : ''; if (key === aroKey) return; const nuevo = key.split(',')[0] !== aroKey.split(',')[0]; aroKey = key;
  box.hidden = !on; tip.hidden = true; if (!on) return;
  const u = W / GW, px = (sel || spot).x * u, py = ((sel || spot).y - (sel ? 1 : 0)) * u, X = Math.max(96, Math.min(W - 96, px)), Y = Math.max(98, Math.min(H - 106, py)); box.style.left = X + 'px'; box.style.top = Y + 'px';
  if (nuevo) { box.style.animation = 'none'; box.offsetWidth; box.style.animation = ''; }
  const star = q => sv('<path d="M12 2l3 7 7 .5-5.5 4.5 2 7-6.5-4-6.5 4 2-7L2 9.5 9 9z" fill="' + q + '" stroke="none"/>'), its = [];
  if (sel) { const Q = TORRES[sel.k], o = J.options(sel);
    o.forEach((to, i) => { const N = Q.lv[to]; its.push({ id: 'up' + i, v: to, x: o.length === 1 ? 0 : i ? 50 : -50, y: o.length === 1 ? -64 : -44, ic: to === 1 ? sv('<path d="M12 21V5M5 11l7-7 7 7" stroke="#a6ea6f" stroke-width="4"/>') : star(to === 3 ? '#8fe3ff' : '#ffd347'), n: N.cost, poor: J.gold < N.cost, t: N.name || Q.name + ' nivel 2', d: N.info ? N.info[0].toUpperCase() + N.info.slice(1) + '.' : 'Más daño y alcance.' }); });
    its.push({ id: 'sell', v: 'sell', x: 0, y: 64, ic: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#c98a1e"/><circle cx="11" cy="11" r="8.5" fill="#ffd04d"/></svg>', n: '+' + J.value(sel), t: sel.fresh ? 'Deshacer' : 'Vender', d: sel.fresh ? 'Te devuelve todas las monedas.' : 'Te devuelve ' + J.value(sel) + ' monedas.' });
    if (pick == null) { const L = J.st(sel); tip.innerHTML = '<b></b><span></span>'; tip.firstChild.textContent = Q.name + (L.name ? ': ' + L.name : ', nivel ' + (sel.lv + 1)); tip.lastChild.textContent = o.length ? 'Toca una opción para ver qué hace.' : 'Ya está en su mejora máxima.'; tip.hidden = false; }
  } else Object.keys(TORRES).forEach((k, i) => { const Q = TORRES[k], n = Q.lv[0].cost; its.push({ id: 'c_' + k, v: k, x: i % 2 ? 50 : -50, y: i < 2 ? -46 : 46, ic: '<img alt="" src="' + $(k).firstElementChild.src + '">', n, poor: J.gold < n, t: Q.name, d: Q.info }); });
  const foco = box.contains(document.activeElement) && document.activeElement.id;
  box.replaceChildren(...its.map(q => { const b = document.createElement('button'), ya = pick === q.v; b.id = q.id; b.style.left = q.x + 'px'; b.style.top = q.y + 'px'; b.innerHTML = (ya && !q.poor ? sv('<path d="M4 13l5 6L20 5" stroke-width="4"/>') : q.ic) + '<span class="cost">' + q.n + '</span>'; b.className = (q.poor ? 'poor ' : '') + (ya && !q.poor ? 'si' : ''); b.ariaLabel = q.t + ', ' + q.n + '. ' + q.d + (ya ? ' Toca otra vez para confirmar.' : ''); b.onclick = () => elegir(q.v); return b; }));
  if (foco) $(foco)?.focus({ preventScroll: true });
  const q = its.find(q => q.v === pick); if (q) { tip.innerHTML = '<b></b><span></span>'; tip.firstChild.textContent = q.t; tip.lastChild.textContent = q.d + (q.poor ? ' Te faltan ' + (q.n - J.gold) + ' monedas.' : ' Toca otra vez para confirmar.'); tip.hidden = false; }
  if (Y > H * .5) { tip.style.top = '10px'; tip.style.bottom = 'auto'; } else { tip.style.bottom = '10px'; tip.style.top = 'auto'; }
}
function elegir(v) {
  if (pick !== v) { pick = v; ui(); return; }
  if (v === 'sell') { J.sell(sel); cerrar(); keep(); }
  else if (sel) { const N = TORRES[sel.k].lv[v]; if (J.upgrade(sel, v)) { pick = null; keep(); } else say('Te faltan ' + (N.cost - J.gold) + ' monedas.'); }
  else if (J.gold < TORRES[v].lv[0].cost) say('Te faltan ' + (TORRES[v].lv[0].cost - J.gold) + ' monedas.');
  else { J.build(v, spot.x, spot.y); cerrar(); keep(); }
  sync(); ui();
}
const cerrar = () => { sel = spot = pick = null; };
// ---- enemigos nuevos: aviso en la esquina, ficha al tocarlo
const CLAVE2 = 'torres-vistos', lee = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } }, guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
let vistos = lee(CLAVE2), nuevos = [];
const FICHA = {
  rata: ['Goblin rata', 'Corre más que nadie, pero aguanta poco. Las flechas lo alcanzan bien.'], jabali: ['Orco jabalí', 'Cada cierto rato embiste y avanza el doble. Frénalo con miel o zarzas.'],
  escarabajo: ['Orco escarabajo', 'Su caparazón para casi todas las flechas y la miel. Usa cristal u hongo.'], ciervo: ['Elfo ciervo', 'Cura a los que caminan cerca de él. Bótalo primero.'],
  cuervo: ['Elfa cuervo', 'Vuela en línea recta y no sigue el camino. La miel, el hongo y las zarzas no la tocan.'], sapo: ['Goblin sapo', 'Al caer revienta y suelta tres goblins rata.'],
  oso: ['Ogro oso', 'Lento, con muchísima vida, y te quita tres vidas si llega.'], rey: ['Rey Astado', 'El jefe de la horda. Su corteza lo protege y te quita diez vidas si llega.'] };
function retrato(cn, k) { const H = HOJAS[k], q = cn.getContext('2d'), S = cn.width, z = S / H.h * (k === 'cuervo' ? .95 : 1.05), n = H.m; q.clearRect(0, 0, S, S); q.drawImage(HOJA[k], n % 9 * H.w, (n / 9 | 0) * H.h, H.w, H.h, S / 2 - H.cx[1] * z, S * .04, H.w * z, H.h * z); }
function ficha() {
  const k = nuevos.shift(), antes = pause; if (!k) return; pause = true; cerrar(); $('stars').replaceChildren(); retrato($('foto'), k); 
  show(FICHA[k][0], FICHA[k][1], [['Entendido', () => { $('over').hidden = true; $('foto').hidden = true; pause = antes; ui(); cv.focus({ preventScroll: true }); }, 'main']]); $('foto').hidden = false; ui();
}
const cartel = t => { const e = $('cartel'); e.textContent = t; e.className = ''; e.offsetWidth; e.className = 'on'; };
// ---- tutorial: globos cortos, una sola vez
const CLAVE3 = 'torres-tutorial'; let tuto = -1, tutoP = null;
const finTuto = () => { tuto = -1; guarda(CLAVE3, [1]); $('globo').hidden = true; };
function buenSitio() { let b = null, bs = 0; const P = []; for (const l of [0, 1]) for (let d = 1; d < J.lanes[l].at(-1)[2]; d += .3) P.push(J.at({ lane: l, d })); for (let y = 3.2; y < GH - 1.5; y += .4) for (let x = GW * .25; x < GW - 1.6; x += .4) if (!J.why(x, y)) { const n = P.filter(p => Math.hypot(p.x - x, p.y - y) < 2.2).length - Math.abs(y - GH * .5) * .8 - Math.abs(x - GW * .4) * .8 - D.props.filter(q => Math.hypot(q[1] - x, q[2] - y) < 1).length * 4; if (n > bs) { bs = n; b = { x, y }; } } return b; }
function globo() {
  const g = $('globo'); if (tuto < 0 || !playing || !$('over').hidden) { g.hidden = true; return; }
  if (tuto === 0 && TS.length) tuto = 1; if (tuto === 1 && J.wave) tuto = 2; if (tuto === 3 && (TS.some(t => t.lv) || J.wave > 2)) tuto = 4; if (tuto === 4 && (Object.keys(J.pcd).length || J.wave > 3)) return finTuto();
  if (tuto === 2 && J.clear) tuto = 3;
  const u = $('box').clientWidth / GW, H = $('box').clientHeight; let t = '', x = 0, y = 0;
  if (tuto === 0) { tutoP ||= buenSitio(); x = tutoP.x; y = tutoP.y - .3; t = 'Toca aquí para poner tu primera torre'; if (spot) { x = Math.max(96 / u, Math.min(GW - 96 / u, spot.x)); y = Math.max(98 / u, Math.min(GH - 106 / u, spot.y)) - 1 / u * 82; t = 'Elige una torre y tócala otra vez para confirmar'; } if (sel || pick) t = ''; }
  else if (tuto === 1) { x = CAL[0]; y = CAL[1] + 50 / u; t = 'Toca la calavera y empieza la oleada'; }
  else if (tuto === 3 && TS[0] && !sel && J.gold >= TORRES[TS[0].k].lv[1].cost) { x = TS[0].x; y = TS[0].y - 2.3; t = 'Toca tu torre para mejorarla'; }
  else if (tuto === 4 && !J.clear) { x = port ? 1.5 : GW * .6; y = GH - .1; t = 'Usa un poder: tócalo aquí abajo y después toca el camino'; }
  g.hidden = !t; if (!t) return; g.firstElementChild.textContent = t; g.lastElementChild.hidden = false;
  const w = g.offsetWidth, h = g.offsetHeight, W = $('box').clientWidth, abajo = tuto === 1 || y * u - h - 16 < 0, l = Math.max(6, Math.min(W - w - 6, x * u - w / 2)); g.className = abajo ? 'ab' : 'ar'; g.style.left = l + 'px'; g.style.top = (abajo ? Math.min(H - h - 6, y * u + 14) : y * u - h - 12) + 'px'; g.style.setProperty('--x', Math.max(16, Math.min(w - 16, x * u - l)) + 'px');
}
function show(h, p, btns) { $('mundo').hidden = true; $('ot').textContent = h; $('op').textContent = p; $('ob').replaceChildren(...btns.map(([t, f, cl]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; if (cl) b.className = cl; return b; })); $('over').hidden = false; $('ob').querySelector('.main')?.focus({ preventScroll: true }); }
function begin(s) { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch { } if (s) diff = s.diff; J = new Partida(D, GW, GH, diff, s, { ...prog.mej }); sync(); cerrar(); ghost = kind = poder = tutoP = null; nuevos = []; tuto = !s && !lee(CLAVE3).length ? 0 : -1; playing = true; pause = false; $('mundo').hidden = true; $('over').hidden = true; $('stars').replaceChildren(); keep(); ui(); if (s) say('Seguimos donde quedaste.'); }
/*MUNDO*/
function finish(won) {
  playing = false; saved = null; store(null); cerrar(); if (won) $('stars').replaceChildren(...[0, 1, 2].map(i => { const s = document.createElement('i'); if (i < J.stars) s.className = 'y'; return s; }));
  let extra = ''; if (won) { const e = prog.est.bosque ||= [0, 0, 0], g = Math.max(0, J.stars - (e[J.diff] || 0)); if (g) { e[J.diff] = J.stars; guardaProg(); extra = g === 1 ? ' Ganaste una estrella para mejoras.' : ` Ganaste ${g} estrellas para mejoras.`; } }
  show(won ? '¡Salvaste el bosque!' : 'Llegaron al brote', won ? `Te quedaron ${J.lives} de ${J.max} vidas y derrotaste a ${J.kills} enemigos.${extra}` : `Llegaste a la oleada ${J.wave} de ${OLEADAS.length}. Prueba mezclar torres y mejorarlas.`, [extra ? ['Gastar estrellas', () => mapa('mejoras'), 'main'] : ['Jugar otra vez', () => begin(), 'main'], ['Volver al mapa', () => mapa()]]);
}
const pickT = (x, y) => TS.filter(t => Math.abs(t.x - x) < .5 && y < t.y + .25 && y > t.y - 2.5).sort((a, b) => b.y - a.y)[0];
function tap(x, y) {
  if (!playing) return;
  if (poder) { const k = poder; poder = null; ghost = null; J.power(k, x, y); sync(); ui(); return; }
  const bad = J.why(x, y), abierto = sel || spot, t = TS.find(t => Math.hypot(t.x - x, t.y - y) < .6) || (bad ? pickT(x, y) : null);
  if (t) { const mismo = t === sel; cerrar(); if (!mismo) sel = t; ghost = null; }
  else if (abierto) cerrar();
  else if (bad) { say(bad); ghost = { x, y, t: T + 1 }; }
  else if (!kind) { spot = { x, y }; ghost = null; }
  else if (J.gold < TORRES[kind].lv[0].cost) say('Te faltan ' + (TORRES[kind].lv[0].cost - J.gold) + ' monedas.');
  else { J.build(kind, x, y); ghost = null; keep(); }
  sync(); ui();
}
// elegir una torre abajo permite poner varias seguidas; tocarla de nuevo la suelta
for (const k in TORRES) $(k).onclick = () => { if (!playing) return; cerrar(); poder = null; kind = kind === k ? null : k; if (kind) say(TORRES[k].info); ui(); };
for (const k in PODERES) $(k).onclick = () => { cerrar(); kind = null; poder = poder === k ? null : k; if (poder) say(PODERES[k].info); ui(); };
const llamar = () => { if (playing && J.canCall) { const w = OLEADAS[J.wave]; J.call(); pause = false; for (const [k] of w) if (!vistos.includes(k)) { nuevos.push(k); vistos.push(k); } guarda(CLAVE2, vistos); if (J.wave === OLEADAS.length) cartel('¡Última oleada!'); sync(); ui(); } };
$('next').onclick = $('calavera').onclick = llamar; $('aviso').onclick = ficha; $('globo').lastElementChild.onclick = () => { finTuto(); ui(); };
const CAL = (() => { for (let d = .1; ; d += .1) { const p = J.at({ lane: 0, d }); if (p.x >= .6 && p.y >= .6 || d > 5) return [p.x, p.y]; } })(); $('calavera').style.left = 'max(32px,' + CAL[0] / GW * 100 + '%)'; $('calavera').style.top = 'max(32px,' + CAL[1] / GH * 100 + '%)';
$('speed').onclick = () => { speed = speed % 3 + 1; ui(); }; $('pause').onclick = () => { pause = !pause; ui(); }; $('mute').onclick = () => { mute = !mute; ui(); };
for (const k of ['mapa', 'mejoras', 'enciclopedia']) $('v_' + k).onclick = () => { vista = k; mundo(); };
$('salir').onclick = () => mapa(); addEventListener('resize', () => { aroKey = lastUI = ''; const m = $('mcuerpo'); if (!$('mundo').hidden && vista === 'mapa' && antesW !== m.clientWidth + 'x' + m.clientHeight && !$('hoja')) mundo(); });
const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * GW, (e.clientY - b.top) / b.height * GH]; };
cv.onpointermove = e => { if (e.pointerType === 'mouse' && playing && !spot && !sel) { const [x, y] = pos(e); ghost = { x, y }; } }; cv.onpointerleave = () => { if (ghost && !ghost.t) ghost = null; };
cv.onclick = e => tap(...pos(e));
cv.onkeydown = e => { const m = { ArrowLeft: [-.25, 0], ArrowRight: [.25, 0], ArrowUp: [0, -.25], ArrowDown: [0, .25] }[e.key]; if (m) { e.preventDefault(); const g = ghost || { x: GW / 2, y: GH / 2 }; ghost = { x: Math.max(0, Math.min(GW, g.x + m[0])), y: Math.max(0, Math.min(GH, g.y + m[1])) }; } else if (e.key === 'Enter' && ghost) { e.preventDefault(); tap(ghost.x, ghost.y); } };
addEventListener('keydown', e => { if (!playing || e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return; const k = Object.keys(TORRES)['1234'.indexOf(e.key)]; if (k && '1234'.includes(e.key)) { $(k).click(); } else if (e.key === 'n') $('next').click(); else if (e.key === 'p') $('pause').click(); else if (e.key === 'q') $('bellotas').click(); else if (e.key === 'w') $('zarza').click(); else if (e.key === 'Escape' && $('over').hidden) { cerrar(); kind = poder = null; ui(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && playing && !J.clear) { pause = true; ui(); } });
function step(dt) { J.step(dt); if (sel && !J.TS.includes(sel)) cerrar(); sync(); const ev = J.ev.splice(0); for (const k of ev) { snd(k); if (k === 'clear') { say('¡Oleada superada! Ganaste ' + J.bonus() + ' monedas.'); keep(); } if (k === 'won' || k === 'lost') setTimeout(() => finish(k === 'won'), k === 'won' ? 2100 : 900); } }
let last = 0, uiT = 0;
function loop(t) {
  const dt = Math.min(.05, (t - last) / 1000); if (t - last < 200) ms += (t - last - ms) * .02; if (ms > 30) light = false; last = t;
  if (!pause) for (let i = 0; i < (playing ? speed : 1); i++) step(dt);
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').className = '';
  if ((uiT -= dt) < 0) { uiT = .1; ui(); } if ($('mundo').hidden) draw(); if (!window.__stop) requestAnimationFrame(loop);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ saved, diff }));
const start = d => { saved = d?.saved || load(); if (d?.diff != null) diff = d.diff; mapa(); };
window.__t = { ENEMIGOS, HOJAS, get J() { return J; }, step, draw, tap, begin, mapa, prog, mundo, GW, GH, set sel(t) { cerrar(); sel = t; ui(); }, get tuto() { return tuto; } };
Promise.all([MAP, TW, TW2, TW3, TW4, CN, AR, HG, CR, OB, ...Object.values(HOJA)].map(i => i.decode()).concat(document.fonts?.load('20px Lilita').catch(() => 0))).then(() => { hot?.ready ? hot.ready(start) : start(); requestAnimationFrame(t => { last = t; loop(t); }); });
