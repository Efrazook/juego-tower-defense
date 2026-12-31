// Reglas del juego: torres, enemigos, oleadas y dinero. No dibuja nada.
// Distancias en casillas, tiempos en segundos. Para equilibrar, cambia las tablas de arriba.

// Cada torre: niveles 1, 2 y 3, y dos especialidades de nivel 4 (posiciones 3 y 4). Desde el nivel 3 cada una gana un efecto (n3) que conserva en el 4:
// sexta = cada sexta flecha pega doble, charco = segundos que queda la miel en el suelo, venT = duración del veneno, corta = segundos sin poder curarse.
// abejas = las que suelta cada explosión, contagia = el veneno pasa a los de al lado si el envenenado muere.
const TORRES = {
  flecha: { name: 'Flechas', info: 'Rápida. Alcanza a los voladores.', n3: 'cada sexta flecha pega doble', air: true, lv: [
    { cost: 70, range: 2.7, dmg: 15, wait: .1 },
    { cost: 45, range: 2.85, dmg: 21, wait: .08 },
    { cost: 70, range: 3, dmg: 28, wait: .05, sexta: true },
    { cost: 130, range: 3.2, dmg: 39, wait: .04, sexta: true, multi: 2, name: 'Doble tiro', info: 'dos enemigos a la vez' },
    { cost: 140, range: 3.6, dmg: 110, wait: .6, sexta: true, pierce: true, name: 'Flecha pesada', info: 'más lejos, rompe armaduras' }] },
  canon: { name: 'Miel', info: 'Golpea a varios y los deja lentos. No alcanza a los voladores.', n3: 'deja un charco pegajoso en el camino', lv: [
    { cost: 100, range: 2.7, dmg: 26, wait: .45, area: .85, slow: .57, slowT: 1.3 },
    { cost: 65, range: 2.85, dmg: 37, wait: .43, area: .9, slow: .56, slowT: 1.4 },
    { cost: 95, range: 3, dmg: 52, wait: .4, area: 1, slow: .55, slowT: 1.6, charco: 5, pega: .72 },
    { cost: 170, range: 3.3, dmg: 100, wait: .4, area: 1.35, slow: .55, slowT: 1.5, charco: 5, pega: .72, abejas: 2, picada: 26, name: 'Gran panal', info: 'explosión enorme, y suelta abejas que persiguen enemigos' },
    { cost: 150, range: 3.1, dmg: 62, wait: .3, area: 1.15, slow: .3, slowT: 2.6, charco: 6, pega: .5, name: 'Miel espesa', info: 'casi los detiene' }] },
  hongo: { name: 'Hongo', info: 'Envenena y frena a todos los cercanos. El veneno ignora armaduras.', n3: 'el veneno dura más', lv: [
    { cost: 90, range: 2, dmg: 11, wait: 1.1, slow: .7 },
    { cost: 60, range: 2.1, dmg: 16, wait: 1.05, slow: .69 },
    { cost: 85, range: 2.25, dmg: 23, wait: 1, slow: .67, venT: 4.5 },
    { cost: 160, range: 2.4, dmg: 48, wait: .9, slow: .65, venT: 4.5, contagia: true, name: 'Esporas letales', info: 'veneno mucho más fuerte, que se contagia a los de al lado si el envenenado muere' },
    { cost: 150, range: 2.45, dmg: 29, wait: .9, slow: .6, venT: 4.5, root: .9, name: 'Raíces', info: 'los deja quietos un momento' }] },
  cristal: { name: 'Cristal', info: 'Rayo mágico que atraviesa armaduras.', n3: 'el rayo impide curarse por unos segundos', air: true, lv: [
    { cost: 140, range: 2.9, dmg: 62, wait: .5 },
    { cost: 85, range: 3, dmg: 88, wait: .45 },
    { cost: 125, range: 3.15, dmg: 122, wait: .4, corta: 4 },
    { cost: 220, range: 3.35, dmg: 260, wait: .3, corta: 4, name: 'Rayo solar', info: 'daño enorme a uno' },
    { cost: 210, range: 3.3, dmg: 108, wait: .3, corta: 4, multi: 3, name: 'Rayo en cadena', info: 'salta a tres enemigos' }] }
};

// hurt = vidas que quita, arm = resiste flechas y miel, fly = vuela directo a la meta,
// carry = ratas que suelta al morir, rush = embiste cada tantos segundos, heal = parte de la vida que cura a su alrededor
const ENEMIGOS = {
  rata: { name: 'goblins rata', hp: 38, speed: 1.8, gold: 4, hurt: 1, size: .72 },
  jabali: { name: 'orcos jabalí', hp: 62, speed: .98, gold: 5, hurt: 1, size: .95, rush: 4 },
  escarabajo: { name: 'orcos escarabajo', hp: 80, speed: .95, gold: 8, hurt: 1, size: 1, arm: .35 },
  ciervo: { name: 'elfos ciervo', hp: 95, speed: .85, gold: 10, hurt: 1, size: 1, heal: .1 },
  cuervo: { name: 'elfas cuervo', hp: 55, speed: .95, gold: 7, hurt: 1, size: .9, fly: true },
  sapo: { name: 'goblins sapo', hp: 170, speed: .7, gold: 9, hurt: 2, size: 1.15, carry: 3 },
  oso: { name: 'ogros oso', hp: 340, speed: .6, gold: 16, hurt: 3, size: 1.5 },
  rey: { name: 'Rey Astado', hp: 1900, speed: .42, gold: 100, hurt: 10, size: 2.1, arm: .5, boss: true }
};

// Oleadas del bosque: [enemigo, cantidad, separación, espera]
const OLEADAS = [
  [['jabali', 8, 1.2, 0]],
  [['jabali', 14, .85, 0]],
  [['jabali', 8, .9, 0], ['rata', 8, .6, 5]],
  [['escarabajo', 6, 1.4, 0], ['jabali', 10, .8, 3]],
  [['cuervo', 7, 1.1, 0], ['jabali', 12, .7, 2]],
  [['sapo', 4, 2.4, 0], ['escarabajo', 8, 1, 4]],
  [['oso', 3, 3.5, 0], ['rata', 18, .45, 3]],
  [['cuervo', 12, .75, 0], ['escarabajo', 11, .8, 3], ['ciervo', 3, 3, 2]],
  [['sapo', 7, 1.6, 0], ['jabali', 20, .45, 2]],
  [['oso', 6, 2.2, 0], ['ciervo', 4, 2.6, 1], ['cuervo', 10, .7, 6]],
  [['escarabajo', 22, .55, 0], ['rata', 26, .35, 6], ['sapo', 5, 2, 3]],
  [['rey', 1, 1, 0], ['oso', 5, 2.4, 4], ['cuervo', 14, .8, 8], ['jabali', 20, .6, 6]]
];
const DIFICULTAD = [{ name: 'Tranquila', hp: .84 }, { name: 'Normal', hp: 1.22 }, { name: 'Experta', hp: 1.35 }];
const VIDAS = 20, ORO = 230;

const smooth = P => { const R = []; let len = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], d = P[i + 1], e = P[i + 2] || d;
  for (let k = 0; k < 30; k++) { const t = k / 30, u = t * t, v = u * t, q = [0, 1].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * v)); if (R.length) len += Math.hypot(q[0] - R.at(-1)[0], q[1] - R.at(-1)[1]); R.push([...q, len]); } } return R; };
const near = (R, x, y) => { let m = 99; for (const p of R) m = Math.min(m, Math.hypot(p[0] - x, p[1] - y)); return m; };
const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

// Geometría de los dibujos, porque los disparos salen de la boca del cañón o de la punta de la flecha
const u = 2.5 / 1422, CS = 1.7 * u, PV = [130, 165], AS = 1.85 * u;
const MUZ = [null, [262, 118], [258, 198], [228, 214], [255, 92], [235, 75]], TIP = [null, [289, 130], [282, 192], [170, 284], [289, 98], [160, 10]];
// La torre crece con el nivel. CUERPO viene de torres.py: ancho, alto, centro y altura de la plataforma del dibujo, en casillas. FIG: tamaño del personaje de arriba. SUELO: cuánto baja la base desde el centro del punto.
const CUERPO = {"flecha": [[1.151, 1.112, 0.566, 0.748], [1.21, 1.727, 0.605, 1.379], [1.439, 2.615, 0.724, 2.254], [1.688, 3.049, 0.85, 2.594]], "hongo": [[0.941, 1.166, 0.475, 0.865], [1.137, 1.756, 0.571, 1.434], [1.424, 2.634, 0.712, 2.284], [1.629, 3.049, 0.822, 2.64]], "cristal": [[1.293, 1.005, 0.648, 0.675], [1.293, 1.663, 0.645, 1.311], [1.322, 2.6, 0.661, 2.244], [1.624, 3.049, 0.812, 2.596]], "canon": [[0.956, 0.927, 0.477, 0.637], [1.088, 1.541, 0.546, 1.261], [1.068, 2.263, 0.533, 1.959], [1.859, 3.049, 0.931, 2.606]]};
const FIG = [.74, .9, 1.08, 1.3], SUELO = [.2, .26, .32, .34];
const nv = t => Math.min(3, t.lv || 0), alto = t => CUERPO[t.k][nv(t)][1], fg = t => FIG[nv(t)], piso = t => t.y + SUELO[nv(t)] - CUERPO[t.k][nv(t)][3];
const ax = (t, p, f) => t.x + (p[0] - 160) * AS * fg(t) * f, ay = (t, p) => piso(t) + (p[1] - 303) * AS * fg(t);
const wx = (t, p, f) => t.x + (p[0] - 158) * CS * fg(t) * f, by0 = piso, wy = (t, p) => by0(t) + (p[1] - 294) * CS * fg(t);
const CRY = t => ({ x: t.x, y: piso(t) - 180 * u * fg(t) });
const rowFor = (a, cur, k) => { const lim = k === 'flecha' ? [[-99, -62, 5], [-62, -20, 4], [-20, 18, 1], [18, 60, 2], [60, 99, 3]] : [[-99, -42, 5], [-42, -20, 4], [-20, 10, 1], [10, 38, 2], [38, 99, 3]];
  const now = lim.find(l => l[2] === cur); if (now && a > now[0] - 4 && a < now[1] + 4) return cur; return lim.find(l => a >= l[0] && a < l[1])[2]; };

const PODERES = {
  bellotas: { name: 'Lluvia de bellotas', info: 'Golpea a todos en la zona. Toca el camino.', r: 1.4, dmg: 75, wait: 32 },
  zarza: { name: 'Zarzas', info: 'Atrapa a los que caminan por 3 segundos. Toca el camino.', r: 1.5, time: 3, wait: 42 } };
// Mejoras permanentes: cada rama se compra en orden y cuesta 1, 2 y 3 estrellas. f cambia los números de la torre o de la partida.
const MEJORAS = {
  flecha: { n: 'Flechas', t: [['Puntas afiladas', 'Las flechas hacen 8% más daño.', L => L.dmg *= 1.08], ['Cuerda tensa', 'Las torres de flechas alcanzan 6% más lejos.', L => L.range *= 1.06], ['Ojo de halcón', 'Las flechas hacen otro 12% más daño.', L => L.dmg *= 1.12]] },
  canon: { n: 'Miel', t: [['Tarros grandes', 'La miel salpica una zona 10% más ancha.', L => L.area *= 1.1], ['Miel de invierno', 'La lentitud dura 25% más.', L => L.slowT *= 1.25], ['Panal pesado', 'La miel hace 15% más daño.', L => L.dmg *= 1.15]] },
  hongo: { n: 'Hongo', t: [['Esporas frescas', 'El veneno hace 10% más daño.', L => L.dmg *= 1.1], ['Viento a favor', 'La nube llega 8% más lejos.', L => L.range *= 1.08], ['Tierra negra', 'El hongo lanza su nube más seguido.', L => L.wait *= .6]] },
  cristal: { n: 'Cristal', t: [['Pulido', 'El rayo hace 8% más daño.', L => L.dmg *= 1.08], ['Lente larga', 'El rayo alcanza 6% más lejos.', L => L.range *= 1.06], ['Corazón de luz', 'El rayo hace otro 12% más daño.', L => L.dmg *= 1.12]] },
  poderes: { n: 'Poderes', t: [['Bolsa rápida', 'Los poderes se recargan 12% más rápido.'], ['Bellotas de roble', 'Las bellotas golpean 25% más fuerte.'], ['Zarzas viejas', 'Las zarzas atrapan un segundo más.']] },
  bosque: { n: 'Bosque', t: [['Ahorros', 'Empiezas con 25 monedas más.'], ['Buen trato', 'Al vender una torre recuperas 80% en vez de 70%.'], ['Raíz fuerte', 'Empiezas con 3 vidas más.']] } };

class Partida {
  constructor(D, GW, GH, diff = 1, saved, mej = {}) {
    Object.assign(this, { D, GW, GH, diff, gold: ORO + (mej.bosque > 0 ? 25 : 0), lives: VIDAS + (mej.bosque > 2 ? 3 : 0), mej, wave: 0, clear: true, over: null, T: 0, en: [], TS: [], shots: [], fx: [], queue: [], ev: [], charcos: [], abejas: [], kills: 0, n: 0, pcd: {}, caen: [], esp: 0 });
    this.roads = D.roads.map(smooth); this.riv = smooth(D.river); this.end = D.roads[0].at(-1);
    const a = D.roads[0][0], b = this.end, L = Math.hypot(b[0] - a[0], b[1] - a[1]); this.lanes = [...this.roads, [[a[0], a[1], 0], [b[0], b[1], L]]];
    this.max = this.lives; this.tab = {}; for (const k in TORRES) this.tab[k] = TORRES[k].lv.map(L => { L = { ...L }; MEJORAS[k].t.slice(0, mej[k] || 0).forEach(m => m[2](L)); return L; });
    if (saved) { Object.assign(this, { diff: saved.diff, gold: saved.gold, lives: saved.lives, max: saved.max || VIDAS, wave: saved.wave, kills: saved.kills }); for (const [k, x, y, lv, spent] of saved.towers.map(q => saved.v === 4 || q[3] < 2 ? q : [q[0], q[1], q[2], q[3] + 1, q[4]])) if (TORRES[k] && this.sitio(x, y, .1)) this.make(k, x, y, lv, spent); }
  }
  save() { return { v: 4, diff: this.diff, gold: this.gold, lives: this.lives, max: this.max, wave: this.wave, kills: this.kills, towers: this.TS.map(t => [t.k, t.x, t.y, t.lv, t.spent]) }; }
  make(k, x, y, lv = 0, spent = 0) { const t = { k, x, y, lv, spent, cd: .4, row: 1, face: 1, flip: 1, fire: -1, tgt: null, shot: false, poseT: 9, born: this.T, fresh: false }; this.TS.push(t); return t; }
  st(t) { return this.tab[t.k][t.lv]; }
  at(e, d = e.d) { const R = this.lanes[e.lane]; let lo = 0, hi = R.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; R[m][2] < d ? lo = m : hi = m; } const a = R[lo], b = R[hi], k = Math.min(1, (d - a[2]) / (b[2] - a[2] || 1)); return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k }; }
  body(e) { const p = this.at(e); p.y -= ENEMIGOS[e.k].fly ? .75 : .1; return p; }   // punto al que se apunta
  left(e) { return this.lanes[e.lane].at(-1)[2] - e.d; }
  // Las torres van solo en los puntos del mapa. Devuelve el motivo o ''.
  sitio(x, y, r = .75) { let b = null, m = r; for (const s of this.D.sitios) { const l = Math.hypot(s[0] - x, (s[1] - y) * 1.2); if (l < m) { m = l; b = s; } } return b; }
  torre(s) { return this.TS.find(t => t.x === s[0] && t.y === s[1]); }
  why(x, y) { const s = this.sitio(x, y); return !s ? 'Las torres van en los puntos con banderín.' : this.torre(s) ? 'Ese punto ya tiene una torre.' : ''; }
  build(k, x, y) { const c = TORRES[k].lv[0].cost; if (this.over || this.gold < c || this.why(x, y)) return null; this.gold -= c; const s = this.sitio(x, y), t = this.make(k, s[0], s[1], 0, c); t.fresh = this.clear; this.dust(t); this.ev.push('build'); return t; }
  options(t) { return t.lv < 2 ? [t.lv + 1] : t.lv === 2 ? [3, 4] : []; }
  upgrade(t, to) { const L = TORRES[t.k].lv[to]; if (this.over || !this.options(t).includes(to) || this.gold < L.cost) return false; this.gold -= L.cost; t.spent += L.cost; t.lv = to; t.upT = this.T; this.ev.push('up'); return true; }
  // Recién puesta y sin oleada en curso se devuelve todo: sirve para deshacer.
  value(t) { return t.fresh ? t.spent : Math.floor(t.spent * (this.mej.bosque > 1 ? .8 : .7) + 1e-6); }
  sell(t) { this.gold += this.value(t); this.TS.splice(this.TS.indexOf(t), 1); this.dust(t); this.ev.push('sell'); }
  dust(t) { for (let i = 0; i < 10; i++) this.fx.push({ k: 'puff', x: t.x, y: t.y, vx: Math.cos(i * .63) * 1.2, vy: Math.sin(i * .63) * .5, t: 0, l: .45 }); }
  get canCall() { return !this.over && this.wave < OLEADAS.length && !this.queue.length; }
  bonus() { return 22 + this.wave * 5; }
  // premio por llamar antes: baja de 25 a 0 en 20 segundos desde que se puede llamar
  early() { return this.wave && this.canCall ? Math.round(25 * Math.max(0, 1 - (this.esp || 0) / 20)) : 0; }
  // poderes: se apuntan al mapa y despues se recargan
  power(k, x, y) {
    const Q = PODERES[k]; if (this.over || (this.pcd[k] || 0) > 0) return false; this.pcd[k] = Q.wait * (this.mej.poderes > 0 ? .88 : 1); this.ev.push(k);
    if (k === 'bellotas') { for (let i = 0; i < 14; i++) { const a = i * 2.4, r = Q.r * Math.sqrt((i + .5) / 14); this.fx.push({ k: 'bell', x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .8, t: -i * .07, l: .75 }); } for (let i = 0; i < 4; i++) this.caen.push({ x, y, at: this.T + .45 + i * .25, d: Q.dmg * (this.mej.poderes > 1 ? 1.25 : 1) / 4 * (1 + this.wave * .13) }); }
    else { this.fx.push({ k: 'zarza', x, y, r: Q.r, t: 0, l: Q.time + (this.mej.poderes > 2 ? 1 : 0) }); for (const e of this.en) { if (ENEMIGOS[e.k].fly) continue; const p = this.at(e); if (Math.hypot(p.x - x, p.y - y) < Q.r) { e.root = ENEMIGOS[e.k].boss ? 1 : Q.time + (this.mej.poderes > 2 ? 1 : 0); e.imm = 2.5; } } }
    return true;
  }
  call() {
    if (!this.canCall) return false;
    this.gold += this.early() + (this.clear ? 0 : this.bonus()); this.esp = 0;
    const w = OLEADAS[this.wave++]; this.clear = false; for (const t of this.TS) t.fresh = false;
    for (const [k, n, gap, wait] of w) for (let i = 0; i < n; i++) this.queue.push({ k, at: this.T + wait + i * gap });
    this.queue.sort((a, b) => a.at - b.at); this.ev.push('wave'); return true;
  }
  spawn(k, lane, d = .3) { const E = ENEMIGOS[k], w = this.wave - 1, hp = E.hp * DIFICULTAD[this.diff].hp * (1 + w * .09 + w * w * .013); const e = { id: this.uid = (this.uid || 0) + 1, k, lane, d: Math.max(.1, d), hp, max: hp, goo: 0, gooF: 1, hit: 0, ven: 0, vd: 0, vf: 1, root: 0, imm: 0 }; this.en.push(e); return e; }
  hurt(e, d, magic) { const a = ENEMIGOS[e.k].arm; e.hp -= a && !magic ? d * a : d; }
  best(t, g, skip = []) { const air = TORRES[t.k].air; let b = null; for (const e of this.en) { if (e.hp <= 0 || skip.includes(e) || (ENEMIGOS[e.k].fly && !air)) continue; const p = this.at(e); if (p.x < 0 || p.y < 0) continue; if (Math.hypot(p.x - t.x, p.y - t.y) < g && (!b || this.left(e) < this.left(b))) b = e; } return b; }
  aimHongo(t, dt) {
    const L = this.st(t); t.cd -= dt; if (t.fire < 0) { if (t.cd <= 0 && this.best(t, L.range - .1)) { t.fire = 0; t.shot = false; } return; }
    t.fire += dt;
    if (!t.shot && t.fire > .72) { t.shot = true; this.ev.push('spore'); this.fx.push({ k: 'cloud', x: t.x, y: t.y, r: L.range, t: 0, l: 1.7, s: this.T });
      for (const e of this.en) { if (ENEMIGOS[e.k].fly) continue; const p = this.at(e); if (Math.hypot(p.x - t.x, p.y - t.y) < L.range + .15) { const boss = ENEMIGOS[e.k].boss; e.vd = e.ven > 0 ? Math.max(e.vd, L.dmg) : L.dmg; e.vf = boss ? .85 : L.slow; e.ven = L.venT || 3; e.con = L.contagia ? L.dmg : 0; e.hit = .07; if (L.root && e.imm <= 0) { e.root = boss ? .25 : L.root; e.imm = 2.5; } } } }
    if (t.fire > 1.6) { t.fire = -1; t.cd = L.wait; }
  }
  aimCristal(t, dt) {
    const L = this.st(t); t.cd -= dt; t.beams = null; if (t.fire < 0) { if (t.cd <= 0 && this.best(t, L.range)) t.fire = 0; return; }
    t.fire += dt;
    if (t.fire > .5 && t.fire < 1.6) {
      if (!t.humm) { t.humm = true; this.ev.push('beam'); }
      const g = t.tgt && this.at(t.tgt); if (!t.tgt || t.tgt.hp <= 0 || t.tgt.gone || Math.hypot(g.x - t.x, g.y - t.y) > L.range + .3) t.tgt = this.best(t, L.range);
      if (t.tgt) { const hit = [t.tgt]; let c = t.tgt;
        for (let i = 1; i < (L.multi || 1); i++) { const p = this.at(c); let b = null, bd = 1.9; for (const e of this.en) if (e.hp > 0 && !hit.includes(e)) { const q = this.at(e), l = Math.hypot(q.x - p.x, q.y - p.y); if (l < bd) { bd = l; b = e; } } if (!b) break; hit.push(b); c = b; }
        t.beams = [CRY(t), ...hit.map(e => this.body(e))]; for (const e of hit) { this.hurt(e, L.dmg * dt, 1); if (L.corta) e.nocura = L.corta; }
        const p = t.beams[1]; if (rnd(this.T * 31) < dt * 22) this.fx.push({ k: 'spark', x: p.x, y: p.y, vx: (rnd(this.T * 13) - .5) * 2, vy: -rnd(this.T * 17) * 1.4, t: 0, l: .3 });
      } else t.fire = Math.max(t.fire, 1.6);
    }
    if (t.fire > 2.1) { t.fire = -1; t.tgt = null; t.humm = false; t.cd = L.wait; }
  }
  // punto del camino bajo el enemigo golpeado; si ya no está, bajo la explosión
  suelo(e, s) { if (e.hp > -1e9 && !e.gone) { const p = this.at(e); if (Math.hypot(p.x - s.tx, p.y - s.ty) < 1) return p; } return { x: s.tx, y: s.ty + .1 }; }
  // charcos de miel: frenan a los que caminan encima
  pegajoso(dt) {
    for (const c of this.charcos) { c.t += dt; for (const e of this.en) { const E = ENEMIGOS[e.k]; if (E.fly) continue; const p = this.at(e); if (Math.hypot(p.x - c.x, (p.y - c.y) * 1.3) > c.r) continue; const f = E.boss ? .88 : c.f; if (e.goo > .13) e.gooF = Math.min(e.gooF, f); else { e.goo = .13; e.gooF = f; } } }
    this.charcos = this.charcos.filter(c => c.t < c.l);
  }
  // abejas: buscan al más cercano, lo siguen y lo pican
  enjambre(dt) {
    for (const a of this.abejas) { a.t += dt; if (!a.e || a.e.hp <= 0 || a.e.gone) { let m = 3.2; a.e = null; for (const e of this.en) { const p = this.body(e), n = this.abejas.filter(b => b !== a && b.e === e).length, l = Math.hypot(p.x - a.x, p.y - a.y) + n * .5; if (l < m) { m = l; a.e = e; } } }
      const w = this.T * 7 + a.a, p = a.e && this.body(a.e), X = p ? p.x + Math.cos(w) * .3 : a.x + Math.cos(w * .4), Y = p ? p.y - .25 + Math.sin(w * 1.3) * .22 : a.y + Math.sin(w * .5) * .6, dx = X - a.x, dy = Y - a.y, l = Math.hypot(dx, dy) || 1, v = Math.min(l, 4.2 * dt); a.x += dx / l * v; a.y += dy / l * v; if (Math.abs(dx) > .02) a.m = dx > 0 ? 1 : -1;
      if (p && Math.hypot(p.x - a.x, p.y - a.y) < .65) this.hurt(a.e, a.d * dt, 1); }
    this.abejas = this.abejas.filter(a => a.t < a.l);
  }
  // esporas letales: el veneno salta a los de al lado, un poco más débil cada vez
  contagia(e) {
    const p = this.at(e); let n = 0; for (const o of this.en) { if (o === e || o.hp <= 0 || ENEMIGOS[o.k].fly) continue; const q = this.at(o); if (Math.hypot(q.x - p.x, q.y - p.y) > 1.4) continue; o.vf = o.ven > 0 ? o.vf : ENEMIGOS[o.k].boss ? .88 : .75; o.vd = Math.max(o.ven > 0 ? o.vd : 0, e.con * .7); o.con = Math.max(o.con || 0, e.con * .7); o.ven = Math.max(o.ven, 3); n++; }
    if (n) this.fx.push({ k: 'cloud', x: p.x, y: p.y, r: 1.1, t: 0, l: .9, s: this.T, n: 12 });
  }
  aim(t, dt) {
    if (t.k === 'hongo') return this.aimHongo(t, dt); if (t.k === 'cristal') return this.aimCristal(t, dt);
    const L = this.st(t), bow = t.k === 'flecha', PY = bow ? ay(t, [160, 170]) : wy(t, PV); t.poseT += dt; t.cd -= dt;
    if (t.fire < 0) t.tgt = this.best(t, L.range);
    if (t.tgt) { const p = this.body(t.tgt), dx = p.x - t.x, dy = p.y - PY;
      if (t.fire < .1) { if (Math.abs(dx) > .25) t.face = dx > 0 ? 1 : -1; const r = rowFor(Math.atan2(dy, Math.abs(dx)) * 57.3, t.row, t.k); if (r !== t.row) { t.row = r; t.poseT = 0; } }
      if (t.fire < 0 && t.cd <= 0 && Math.abs(t.flip - t.face) < .05) { t.fire = 0; t.shot = false; } }
    t.flip += Math.sign(t.face - t.flip) * Math.min(Math.abs(t.face - t.flip), dt * 13);
    if (t.fire < 0) return; t.fire += dt;
    if (!t.shot && t.fire >= (bow ? .3 : .14)) { t.shot = true; const x2 = L.sexta && (t.nf = (t.nf || 0) + 1) % 6 === 0;
      if (t.tgt && (t.tgt.hp <= 0 || t.tgt.gone)) t.tgt = this.best(t, L.range);
      if (t.tgt) { const m = (bow ? TIP : MUZ)[t.row], x = (bow ? ax : wx)(t, m, t.face), y = (bow ? ay : wy)(t, m), go = e => { const p = this.body(e); this.shots.push({ bow, x, y, sx: x, sy: y, tx: p.x, ty: p.y, t: 0, e, L, x2, k: t }); };
        go(t.tgt); if (L.multi) { const b = this.best(t, L.range, [t.tgt]); if (b) go(b); } this.ev.push(bow ? 'arrow' : 'cannon'); } }
    if (t.fire > (bow ? .52 : .6)) { t.fire = -1; t.cd = L.wait; }
  }
  step(dt) {
    this.T += dt; const T = this.T, fx = this.fx;
    this.esp = this.canCall ? (this.esp || 0) + dt : 0; for (const k in this.pcd) this.pcd[k] -= dt;
    this.caen = this.caen.filter(b => { if (b.at > T) return true; this.ev.push('splat'); for (const e of this.en) { const p = this.at(e); if (Math.hypot(p.x - b.x, p.y - b.y) < PODERES.bellotas.r + .2) { this.hurt(e, b.d); e.hit = .08; } } return false; });
    while (this.queue.length && this.queue[0].at <= T) { const q = this.queue.shift(); this.spawn(q.k, ENEMIGOS[q.k].fly ? 2 : this.n++ % 2); }
    for (const e of this.en) { const E = ENEMIGOS[e.k]; e.goo -= dt; e.hit -= dt; e.ven -= dt; e.imm -= dt; e.root -= dt; e.nocura = (e.nocura || 0) - dt;
      if (e.ven > 0) { this.hurt(e, e.vd * dt, 1); if ((e.bu = (e.bu || 0) - dt) < 0) { e.bu = .22; const p = this.at(e); fx.push({ k: 'spore', x: p.x + (rnd(T * 7) - .5) * .4, y: p.y - .25, vx: (rnd(T * 3) - .5) * .2, vy: -.45, t: 0, l: .6 }); } }
      if (E.rush) { e.rt = (e.rt ?? 2 + rnd(e.id) * E.rush) - dt; if (e.rt < 0) e.rt = E.rush; e.run = e.rt > E.rush - .7; }
      if (E.heal && (e.ht = (e.ht ?? 1.5) - dt) < 0) { e.ht = 2; const p = this.at(e); fx.push({ k: 'heal', x: p.x, y: p.y, t: 0, l: .6 }); for (const o of this.en) if (o !== e && !ENEMIGOS[o.k].boss && !(o.nocura > 0)) { const q = this.at(o); if (Math.hypot(q.x - p.x, q.y - p.y) < 1.6) o.hp = Math.min(o.max, o.hp + o.max * E.heal); } }
      if (e.root <= 0) e.d += (e.run ? 2 : 1) * E.speed * (e.goo > 0 ? e.gooF : 1) * (e.ven > 0 ? e.vf : 1) * dt;
      if (!E.fly && e.root <= 0 && (e.st = (e.st || 0) - dt) < 0) { e.st = .17; const p = this.at(e); fx.push({ k: 'dust', x: p.x + (rnd(T * 9) - .5) * .3, y: p.y + .16, vx: (rnd(T * 5) - .5) * .25, vy: -.16, t: 0, l: .65 }); } }
    this.pegajoso(dt); this.enjambre(dt);
    if (!this.over) for (const t of this.TS) this.aim(t, dt);
    for (const s of this.shots) { s.t += dt / (s.bow ? .18 : .4); const k = Math.min(1, s.t); if (s.e.hp > 0 && !s.e.gone) { const p = this.body(s.e); s.tx = p.x; s.ty = p.y; } s.x = s.sx + (s.tx - s.sx) * k; s.y = s.sy + (s.ty - s.sy) * k - (s.bow ? 0 : Math.sin(k * Math.PI) * .45);
      if (k < 1) continue;
      if (s.bow) { if (s.e.hp > 0) { this.hurt(s.e, s.L.dmg * (s.x2 ? 2 : 1), s.L.pierce); s.e.hit = .07; } if (s.x2) fx.push({ k: 'doble', x: s.tx, y: s.ty, t: 0, l: .35 }); for (let i = 0; i < 4; i++) fx.push({ k: 'chip', x: s.tx, y: s.ty, vx: Math.cos(i * 1.6) * 1.1, vy: -1 + Math.sin(i * 2.1) * .6, t: 0, l: .25 }); }
      else { this.ev.push('splat'); for (const o of this.en) { if (ENEMIGOS[o.k].fly) continue; const q = this.body(o), l = Math.hypot(q.x - s.tx, q.y - s.ty); if (l < s.L.area) { this.hurt(o, s.L.dmg * (o === s.e ? 1 : .7)); o.goo = s.L.slowT; o.gooF = ENEMIGOS[o.k].boss ? .8 : s.L.slow; o.hit = .09; } }
        if (s.L.charco) { const g = this.suelo(s.e, s), r = s.L.area * .75, c = this.charcos.find(c => Math.hypot(c.x - g.x, c.y - g.y) < .45); if (c) Object.assign(c, { t: Math.min(c.t, .3), l: s.L.charco, r: Math.max(c.r, r), f: Math.min(c.f, s.L.pega) }); else this.charcos.push({ x: g.x, y: g.y, r, f: s.L.pega, t: 0, l: s.L.charco }); }
        if (s.L.abejas) for (let i = 0; i < s.L.abejas && this.abejas.filter(a => a.k === s.k).length < 5; i++) this.abejas.push({ k: s.k, x: s.tx, y: s.ty - .2, t: 0, l: 5, d: s.L.picada, a: i * 2.6 + T, e: null });
        fx.push({ k: 'goo', x: s.tx, y: s.ty + .15, t: 0, l: 1.6, z: s.L.area / .85 }); for (let i = 0; i < 9; i++) fx.push({ k: 'd', x: s.tx, y: s.ty, vx: Math.cos(i * .7) * 1.3, vy: -1.4 + Math.sin(i * 2.1), t: 0, l: .45 }); } }
    for (const e of this.en.slice()) { const E = ENEMIGOS[e.k], p = this.body(e);
      if (e.hp <= 0) { if (e.ven > 0 && e.con) this.contagia(e); this.gold += E.gold; this.kills++; this.ev.push(E.boss ? 'boss' : 'pop'); fx.push({ k: 'cae', x: this.at(e).x, y: this.at(e).y, e: e.k, look: e.look || 1, t: 0, l: E.boss ? 2 : 1.15 }); fx.push({ k: 'gold', x: p.x, y: p.y - .3, vx: 0, vy: -.7, t: 0, l: .8, n: E.gold });
        for (let i = 0; i < 8; i++) fx.push({ k: 'puff', x: p.x, y: p.y, vx: Math.cos(i * .79) * .9 * E.size, vy: Math.sin(i * .79) * .7 - .3, t: 0, l: .5 }); for (let i = 0; i < (E.carry || 0); i++) this.spawn('rata', e.lane, e.d - .35 + i * .3); }
      else if (this.left(e) < .8) { e.gone = true; this.lives = Math.max(0, this.lives - E.hurt); this.ev.push('leak'); fx.push({ k: 'heart', x: this.end[0], y: this.end[1] - 1.2, vx: 0, vy: -.6, t: 0, l: 1, n: E.hurt }); if (!this.lives && !this.over) { this.over = 'lost'; this.ev.push('lost'); } } }
    this.en = this.en.filter(e => e.hp > 0 && !e.gone); this.shots = this.shots.filter(s => s.t < 1);
    for (const f of fx) { f.t += dt; if (f.vx != null) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.k === 'd') f.vy += 6 * dt; } } this.fx = fx.filter(f => f.t < f.l);
    if (!this.clear && !this.over && !this.queue.length && !this.en.length) { this.clear = true; if (this.wave === OLEADAS.length) { this.over = 'won'; this.ev.push('won'); } else { this.gold += this.bonus(); this.ev.push('clear'); } }
  }
  get stars() { const p = this.max - this.lives; return p <= 2 ? 3 : p <= 10 ? 2 : 1; }
}
if (typeof module !== 'undefined') module.exports = { TORRES, ENEMIGOS, OLEADAS, DIFICULTAD, PODERES, MEJORAS, Partida, near };
