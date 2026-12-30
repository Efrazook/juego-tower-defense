// Interfaz: botones, toques, sonido, guardado y bucle principal.
const $ = i => document.getElementById(i), cv = $('c'), c = cv.getContext('2d'), raw = false;
const TITULO = 'Defensa del bosque', CLAVE = 'torres-bosque-1';
const img = s => { const i = new Image(); i.src = s; return i; };
const port = matchMedia('(max-width:600px)').matches, D = DATA[+port], GW = port ? 9 : 16, GH = port ? 16 : 9;
const MAP = img('data:image/webp;base64,' + D.img), [TW, TW2, TW3, TW4, CN, AR, HG, CR, OB] = IMGS.map(s => img('data:image/webp;base64,' + s));
const HOJA = Object.fromEntries(Object.entries(HOJAS).map(([k, h]) => [k, img('data:image/webp;base64,' + h.img)]));
const BODY = { flecha: [TW2, 772], canon: [TW, 660], hongo: [TW3, 772], cristal: [TW4, 772] };
const ROADS = D.roads.map(smooth), RIV = smooth(D.river), END = D.roads[0].at(-1);
let J = new Partida(D, GW, GH), T = 0, en = [], TS = [], shots = [], fx = [], ghost = null, sel = null, kind = 'flecha', diff = 1, speed = 1, pause = false, playing = false, saved = null, mute = false;
const sync = () => { T = J.T; en = J.en; TS = J.TS; shots = J.shots; fx = J.fx; };
/*DIBUJO*/
// ---- sonido: tonos cortos hechos en el momento, sin archivos
let AC = null; const lastS = {};
function snd(k) {
  if (mute || !AC) return; const t = AC.currentTime; if (t - (lastS[k] || -9) < .07) return; lastS[k] = t;
  const tone = (f, g, d, v, type = 'sine', w = 0) => { const o = AC.createOscillator(), a = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + w); o.frequency.exponentialRampToValueAtTime(Math.max(20, g), t + w + d); a.gain.setValueAtTime(v, t + w); a.gain.exponentialRampToValueAtTime(.0008, t + w + d); o.connect(a).connect(AC.destination); o.start(t + w); o.stop(t + w + d); };
  const S = { arrow: () => tone(900, 320, .07, .035, 'triangle'), cannon: () => tone(170, 55, .2, .13), splat: () => tone(320, 90, .13, .06, 'triangle'), spore: () => tone(240, 480, .35, .04), beam: () => tone(620, 1250, .5, .03), pop: () => tone(520, 180, .1, .045, 'triangle'),
    build: () => { tone(260, 190, .1, .1, 'triangle'); tone(390, 390, .1, .06, 'sine', .07); }, up: () => [523, 659, 784].forEach((f, i) => tone(f, f, .14, .07, 'triangle', i * .07)), sell: () => tone(500, 260, .15, .07, 'triangle'),
    wave: () => [196, 262].forEach((f, i) => tone(f, f, .28, .08, 'sawtooth', i * .16)), clear: () => [523, 784].forEach((f, i) => tone(f, f, .2, .06, 'triangle', i * .1)), leak: () => tone(200, 70, .35, .15, 'sawtooth'), boss: () => tone(160, 40, .8, .18, 'sawtooth'),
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
  const key = [J.gold, J.lives, J.wave, J.clear, J.canCall, kind, sel && sel.lv, sel && J.value(sel), sel && TS.indexOf(sel), speed, pause, mute, playing].join(); if (key === lastUI) return; lastUI = key;
  $('gold').textContent = J.gold; $('lives').textContent = J.lives; $('wave').textContent = J.wave + '/' + OLEADAS.length;
  for (const k in TORRES) { const b = $(k); b.ariaPressed = !sel && kind === k; b.classList.toggle('poor', J.gold < TORRES[k].lv[0].cost); }
  $('speed').textContent = 'x' + speed; $('speed').ariaLabel = 'Velocidad ' + speed; $('pause').ariaLabel = pause ? 'Seguir' : 'Pausar'; $('pause').innerHTML = pause ? ICO.play : ICO.pause; $('mute').ariaLabel = mute ? 'Activar sonido' : 'Silenciar'; $('mute').innerHTML = mute ? ICO.off : ICO.on;
  $('shop').hidden = !!sel; $('panel').hidden = !sel;
  if (sel) { const Q = TORRES[sel.k], L = J.st(sel), o = J.options(sel);
    $('pname').textContent = Q.name + (L.name ? ': ' + L.name : ', nivel ' + (sel.lv + 1));
    for (const i of [0, 1]) { const b = $('up' + i), N = Q.lv[o[i]]; b.hidden = !N; if (N) { b.firstElementChild.textContent = N.name || 'Mejorar a nivel 2'; b.children[1].textContent = N.info || 'más daño y alcance'; b.lastElementChild.textContent = N.cost; b.classList.toggle('poor', J.gold < N.cost); } }
    $('max').hidden = !!o.length; $('sell').textContent = (sel.fresh ? 'Deshacer +' : 'Vender +') + J.value(sel); }
  const nx = OLEADAS[J.wave], b = $('next'); b.disabled = !J.canCall || !playing;
  $('nt').textContent = J.canCall ? (J.clear ? 'Empezar oleada ' + (J.wave + 1) : 'Adelantar oleada, +' + (J.bonus() + J.early())) : J.wave === OLEADAS.length ? 'Última oleada' : 'Oleada ' + J.wave + ' en camino';
  $('ni').textContent = nx ? 'Vienen ' + names(nx) : 'Resiste hasta el final';
}
function show(h, p, btns) { $('ot').textContent = h; $('op').textContent = p; $('ob').replaceChildren(...btns.map(([t, f, cl]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; if (cl) b.className = cl; return b; })); $('over').hidden = false; $('ob').querySelector('.main')?.focus({ preventScroll: true }); }
function begin(s) { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch { } J = new Partida(D, GW, GH, diff, s); sync(); sel = ghost = null; playing = true; pause = false; $('over').hidden = true; $('stars').replaceChildren(); $('dif').hidden = true; keep(); ui(); say(s ? 'Seguimos donde quedaste.' : 'Pon tus torres y empieza la oleada 1.'); }
function menu() {
  playing = false; sel = null; const v = saved?.port === port && saved.wave < OLEADAS.length ? saved : null; $('dif').hidden = false; $('stars').replaceChildren();
  show(TITULO, 'Pon torres en el pasto para que nadie llegue al brote. Resiste ' + OLEADAS.length + ' oleadas.', [...(v ? [['Seguir en la oleada ' + (v.wave + 1), () => begin(v), 'main']] : []), ['Partida nueva', () => begin(), v ? '' : 'main']]); lastUI = ''; ui();
}
function finish(won) {
  playing = false; saved = null; store(null); sel = null; if (won) $('stars').replaceChildren(...[0, 1, 2].map(i => { const s = document.createElement('i'); if (i < J.stars) s.className = 'y'; return s; }));
  show(won ? '¡Salvaste el bosque!' : 'Llegaron al brote', won ? `Te quedaron ${J.lives} de ${VIDAS} vidas y derrotaste a ${J.kills} enemigos.` : `Llegaste a la oleada ${J.wave} de ${OLEADAS.length}. Prueba mezclar torres y mejorarlas.`, [['Jugar otra vez', () => begin(), 'main'], ['Cambiar dificultad', menu]]);
}
const pickT = (x, y) => TS.filter(t => Math.abs(t.x - x) < .5 && y < t.y + .25 && y > t.y - 2.5).sort((a, b) => b.y - a.y)[0];
function tap(x, y) {
  if (!playing) return; const bad = J.why(x, y), t = TS.find(t => Math.hypot(t.x - x, t.y - y) < .6) || (bad ? pickT(x, y) : null);
  if (t) { sel = t === sel ? null : t; ghost = null; } else if (sel) sel = null;
  else if (bad) { say(bad); ghost = { x, y, t: T + 1 }; } else if (J.gold < TORRES[kind].lv[0].cost) say('Te faltan ' + (TORRES[kind].lv[0].cost - J.gold) + ' monedas.');
  else { J.build(kind, x, y); ghost = null; keep(); }
  sync(); ui();
}
for (const k in TORRES) $(k).onclick = () => { kind = k; say(TORRES[k].info); ui(); };
for (const i of [0, 1]) $('up' + i).onclick = () => { const to = J.options(sel)[i], N = TORRES[sel.k].lv[to]; if (!J.upgrade(sel, to)) say('Te faltan ' + (N.cost - J.gold) + ' monedas.'); else keep(); ui(); };
$('sell').onclick = () => { J.sell(sel); sel = null; keep(); sync(); ui(); }; $('close').onclick = () => { sel = null; ui(); };
$('next').onclick = () => { if (playing) { J.call(); pause = false; ui(); } };
$('speed').onclick = () => { speed = speed % 3 + 1; ui(); }; $('pause').onclick = () => { pause = !pause; ui(); }; $('mute').onclick = () => { mute = !mute; ui(); };
DIFICULTAD.forEach((q, i) => { const b = document.createElement('button'); b.textContent = q.name; b.id = 'd' + i; b.onclick = () => { diff = i; DIFICULTAD.forEach((_, j) => $('d' + j).ariaPressed = j === diff); }; b.ariaPressed = i === diff; $('dif').append(b); });
const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * GW, (e.clientY - b.top) / b.height * GH]; };
cv.onpointermove = e => { if (e.pointerType === 'mouse' && playing) { const [x, y] = pos(e); ghost = { x, y }; } }; cv.onpointerleave = () => { if (ghost && !ghost.t) ghost = null; };
cv.onclick = e => tap(...pos(e));
cv.onkeydown = e => { const m = { ArrowLeft: [-.25, 0], ArrowRight: [.25, 0], ArrowUp: [0, -.25], ArrowDown: [0, .25] }[e.key]; if (m) { e.preventDefault(); const g = ghost || { x: GW / 2, y: GH / 2 }; ghost = { x: Math.max(0, Math.min(GW, g.x + m[0])), y: Math.max(0, Math.min(GH, g.y + m[1])) }; } else if (e.key === 'Enter' && ghost) { e.preventDefault(); tap(ghost.x, ghost.y); } };
addEventListener('keydown', e => { if (!playing || e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return; const k = Object.keys(TORRES)['1234'.indexOf(e.key)]; if (k && '1234'.includes(e.key)) { sel = null; $(k).click(); } else if (e.key === 'n') $('next').click(); else if (e.key === 'p') $('pause').click(); else if (e.key === 'Escape') { sel = null; ui(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && playing && !J.clear) { pause = true; ui(); } });
function step(dt) { J.step(dt); if (sel && !J.TS.includes(sel)) sel = null; sync(); const ev = J.ev.splice(0); for (const k of ev) { snd(k); if (k === 'clear') { say('¡Oleada superada! Ganaste ' + J.bonus() + ' monedas.'); keep(); } if (k === 'won' || k === 'lost') setTimeout(() => finish(k === 'won'), k === 'won' ? 2100 : 900); } }
let last = 0, uiT = 0;
function loop(t) {
  const dt = Math.min(.05, (t - last) / 1000); if (t - last < 200) ms += (t - last - ms) * .02; if (ms > 30) light = false; last = t;
  if (!pause) for (let i = 0; i < (playing ? speed : 1); i++) step(dt);
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').className = '';
  if ((uiT -= dt) < 0) { uiT = .1; ui(); } draw(); if (!window.__stop) requestAnimationFrame(loop);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ saved, diff }));
const start = d => { saved = d?.saved || load(); if (d?.diff != null) $('d' + d.diff).click(); menu(); };
window.__t = { ENEMIGOS, HOJAS, get J() { return J; }, step, draw, tap, begin, menu, GW, GH, set sel(t) { sel = t; ui(); } };
Promise.all([MAP, TW, TW2, TW3, TW4, CN, AR, HG, CR, OB, ...Object.values(HOJA)].map(i => i.decode()).concat(document.fonts?.load('20px Lilita').catch(() => 0))).then(() => { hot?.ready ? hot.ready(start) : start(); requestAnimationFrame(t => { last = t; loop(t); }); });
