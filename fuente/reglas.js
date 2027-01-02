// Reglas del juego: torres, enemigos, oleadas y dinero. No dibuja nada.
// Distancias en casillas, tiempos en segundos. Para equilibrar, cambia las tablas de arriba.

// Cada torre: niveles 1, 2 y 3, y dos especialidades de nivel 4 (posiciones 3 y 4). Desde el nivel 3 cada una gana un efecto (n3) que conserva en el 4:
// sexta = cada sexta flecha pega doble, charco = segundos que queda la miel en el suelo, venT = duración del veneno, corta = segundos sin poder curarse.
// abejas = las que suelta cada explosión, contagia = el veneno pasa a los de al lado si el envenenado muere.
const LLEVA = 5; // cuántas torres distintas se llevan a una partida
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
    { cost: 210, range: 3.3, dmg: 108, wait: .3, corta: 4, multi: 3, name: 'Rayo en cadena', info: 'salta a tres enemigos' }] },
  // vuelve = segundos hasta que sale otro soldado, escudo = parte del golpe que recibe
  cuartel: { name: 'Cuartel', info: 'Tres soldados frenan a los enemigos en el camino. No frenan a los voladores.', n3: 'los soldados caídos vuelven antes', lv: [
    { cost: 70, range: 2.4, dmg: 9, wait: 1, vida: 60, vuelve: 10 },
    { cost: 50, range: 2.5, dmg: 15, wait: 1, vida: 100, vuelve: 10 },
    { cost: 80, range: 2.6, dmg: 24, wait: 1, vida: 155, vuelve: 7 },
    { cost: 140, range: 2.7, dmg: 32, wait: 1, vida: 280, vuelve: 7, escudo: .5, name: 'Escudos de roble', info: 'aguantan muchísimo más' },
    { cost: 150, range: 2.7, dmg: 56, wait: .7, vida: 210, vuelve: 7, name: 'Furia del bosque', info: 'pegan más fuerte y más rápido' }] },
  // Los poderes finales de hielo y árbol son propuestas: se cambian aquí
  hielo: { name: 'Hielo', info: 'Enfría al enemigo y lo deja lento. Alcanza a los voladores.', n3: 'cada cuarto hechizo congela', air: true, lv: [
    { cost: 100, range: 2.7, dmg: 36, wait: .35, slow: .62, slowT: 1.6 },
    { cost: 65, range: 2.85, dmg: 52, wait: .32, slow: .6, slowT: 1.7 },
    { cost: 95, range: 3, dmg: 74, wait: .3, slow: .57, slowT: 1.9, cuarto: true },
    { cost: 190, range: 3.2, dmg: 105, wait: .5, slow: .5, slowT: 2.2, area: 1.25, congela: 1, name: 'Ventisca', info: 'congela a un grupo entero' },
    { cost: 200, range: 3.5, dmg: 380, wait: .9, slow: .55, slowT: 2, cuarto: true, pierce: true, name: 'Lanza de hielo', info: 'un golpe muy fuerte a uno, rompe armaduras' }] },
  arbol: { name: 'Árbol guardián', info: 'Golpea el suelo y daña a todos los cercanos. No alcanza a los voladores.', n3: 'cada tercer golpe aturde', lv: [
    { cost: 110, range: 1.95, dmg: 44, wait: .9 },
    { cost: 75, range: 2.05, dmg: 66, wait: .88 },
    { cost: 105, range: 2.2, dmg: 98, wait: .85, tercer: true },
    { cost: 200, range: 2.45, dmg: 190, wait: .8, aturde: .6, name: 'Terremoto', info: 'golpea más lejos y aturde a los cercanos' },
    { cost: 180, range: 2.3, dmg: 142, wait: .7, tercer: true, cura: .18, name: 'Bosque vivo', info: 'cura a los soldados y al héroe cercanos' }] }
};

// hurt = vidas que quita, arm = resiste flechas y miel, fly = vuela directo a la meta,
// carry = ratas que suelta al morir, rush = embiste cada tantos segundos, heal = parte de la vida que cura a su alrededor
const ENEMIGOS = {
  rata: { name: 'goblins rata', pega: 5, hp: 38, speed: 1.8, gold: 4, hurt: 1, size: .72 },
  jabali: { name: 'orcos jabalí', pega: 8, hp: 62, speed: .98, gold: 5, hurt: 1, size: .95, rush: 4 },
  escarabajo: { name: 'orcos escarabajo', pega: 10, hp: 80, speed: .95, gold: 8, hurt: 1, size: 1, arm: .35 },
  ciervo: { name: 'elfos ciervo', pega: 6, hp: 95, speed: .85, gold: 10, hurt: 1, size: 1, heal: .1 },
  cuervo: { name: 'elfas cuervo', pega: 0, hp: 55, speed: .95, gold: 7, hurt: 1, size: .9, fly: true },
  sapo: { name: 'goblins sapo', pega: 13, hp: 170, speed: .7, gold: 9, hurt: 2, size: 1.15, carry: 3 },
  oso: { name: 'ogros oso', pega: 23, hp: 340, speed: .6, gold: 16, hurt: 3, size: 1.5 },
  rey: { name: 'Rey Astado', pega: 55, hp: 1900, speed: .42, gold: 100, hurt: 10, size: 2.1, arm: .5, boss: true },
  // capítulo 2. esquiva: segundos entre una voltereta y otra; puas: cuánto entra de una flecha; aulla: cada cuántos segundos
  zorro: { name: 'goblins zorro', pega: 6, hp: 58, speed: 1.45, gold: 6, hurt: 1, size: .8, esquiva: 4 },
  puerco: { name: 'orcos puercoespín', pega: 12, hp: 135, speed: .8, gold: 10, hurt: 1, size: 1.1, puas: .4 },
  avispa: { name: 'elfas avispa', pega: 0, hp: 64, speed: 1.05, gold: 8, hurt: 1, size: .9, fly: true },
  lobo: { name: 'Gran Lobo de Corteza', pega: 60, hp: 2300, speed: .44, gold: 120, hurt: 10, size: 2.1, arm: .55, boss: true, aulla: 9 },
  // capítulo 3. zig: vuela en zigzag; cava: segundos entre un túnel y otro; hacha: cada cuántos segundos la descarga
  termita: { name: 'goblins termita', pega: 4, hp: 34, speed: 1.4, gold: 3, hurt: 1, size: .7 },
  murcielago: { name: 'elfos murciélago', pega: 0, hp: 72, speed: 1, gold: 8, hurt: 1, size: .95, fly: true, zig: .85 },
  topo: { name: 'ogros topo', pega: 24, hp: 390, speed: .55, gold: 17, hurt: 3, size: 1.5, cava: 6 },
  talador: { name: 'El Talador', pega: 65, hp: 2900, speed: .4, gold: 140, hurt: 10, size: 2.2, arm: .5, boss: true, hacha: 8 },
  // capítulo 4. zafa: abre el collar y se suelta de quien lo frena; hipno: cada cuántos segundos duerme a la tropa
  lagarto: { name: 'goblins lagarto', pega: 7, hp: 64, speed: 1.9, gold: 6, hurt: 1, size: .85, zafa: true },
  escorpion: { name: 'orcos escorpión', pega: 30, hp: 300, speed: .62, gold: 15, hurt: 2, size: 1.4, arm: .4 },
  buitre: { name: 'elfos buitre', pega: 0, hp: 105, speed: .8, gold: 12, hurt: 1, size: 1, fly: true, heal: .08 },
  cobra: { name: 'Reina Cobra', pega: 70, hp: 3500, speed: .4, gold: 160, hurt: 10, size: 2.2, arm: .5, boss: true, hipno: 9 },
  // capítulo 5. escudo: cada cuántos segundos protege a los de alrededor
  mosquito: { name: 'goblins mosquito', pega: 0, hp: 44, speed: 1.3, gold: 4, hurt: 1, size: .75, fly: true },
  cocodrilo: { name: 'orcos cocodrilo', pega: 28, hp: 420, speed: .55, gold: 19, hurt: 3, size: 1.5, arm: .5 },
  garza: { name: 'elfas garza', pega: 8, hp: 160, speed: .8, gold: 14, hurt: 1, size: 1.2, escudo: 5 },
  hipopotamo: { name: 'Gran Hipopótamo del Fango', pega: 80, hp: 4600, speed: .36, gold: 180, hurt: 10, size: 2.3, arm: .6, boss: true, hacha: 8 },
  // capítulo 6. tapa: cuánto entra de una flecha por su escudo; rueda y corta: cada cuántos segundos rueda o deja quieta una torre
  hormiga: { name: 'goblins hormiga', pega: 9, hp: 76, speed: 1.2, gold: 5, hurt: 1, size: .8, tapa: .6 },
  armadillo: { name: 'orcos armadillo', pega: 26, hp: 440, speed: .6, gold: 19, hurt: 3, size: 1.45, rueda: 7 },
  langosta: { name: 'elfas langosta', pega: 0, hp: 115, speed: 1, gold: 11, hurt: 1, size: 1, fly: true, corta: 7 },
  coloso: { name: 'Coloso de Sal', pega: 90, hp: 5800, speed: .34, gold: 220, hurt: 10, size: 2.4, arm: .5, boss: true, hacha: 8 },
  // capítulo 7. roba: monedas que se lleva al llegar; piedra: cada cuántos segundos se cierra como estatua; bebe: parte de su vida que recupera una vez
  mapache: { name: 'goblins mapache', pega: 9, hp: 92, speed: 1.55, gold: 7, hurt: 1, size: .9, roba: 25 },
  rinoceronte: { name: 'orcos rinoceronte', pega: 34, hp: 560, speed: .55, gold: 24, hurt: 3, size: 1.6, arm: .55, rush: 5 },
  gargola: { name: 'gárgolas búho', pega: 0, hp: 135, speed: .9, gold: 13, hurt: 1, size: 1.1, fly: true, piedra: 6 },
  sediento: { name: 'El Rey Sediento', pega: 100, hp: 7200, speed: .33, gold: 300, hurt: 10, size: 2.5, arm: .5, boss: true, hacha: 8, bebe: .25 }
};
const AULLIDO = { r: 3.4, dura: 3.5, vel: 1.45 }, // el golpe al suelo de los jefes: r y dmg a la tropa; n torres a menos de torre casillas quedan quietas mudo segundos
  HACHA = { talador: { r: 2.1, dmg: 70, torre: 3, mudo: 3.2, n: 1, c: '#d9c7a4' }, hipopotamo: { r: 2.4, dmg: 85, torre: 3.2, mudo: 3.4, n: 2, c: '#a9825a' }, coloso: { r: 2.7, dmg: 110, torre: 3.4, mudo: 3.8, n: 3, c: '#fff3e6' }, sediento: { r: 2.8, dmg: 120, torre: 3.6, mudo: 3.8, n: 3, c: '#58c8ff' } },
  HIPNO = { r: 3, dura: 3 }, ESCUDO = { r: 1.9, parte: .3, dura: 7 }, RUEDA = { dura: 2.4, vel: 2.1, entra: .45 }, CORTE = { r: 2, mudo: 2.2 };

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
  [['oso', 8, 1.9, 0], ['ciervo', 3, 3, 3], ['cuervo', 14, .8, 8], ['jabali', 24, .5, 6]]
];
// Cada mapa: sus oleadas y dur, cuánto más aguantan los enemigos. El jefe sale en el quinto mapa de cada capítulo.
const MAPAS = {
  bosque: { olas: OLEADAS, dur: .8 },
  bosque2: { dur: 0.98, olas: [
    [['jabali', 10, 1, 0]], [['rata', 16, .6, 0]], [['jabali', 10, .8, 0], ['cuervo', 2, 1.8, 4]], [['escarabajo', 8, 1.2, 0], ['rata', 12, .5, 4]],
    [['sapo', 4, 2.4, 0], ['jabali', 12, .7, 3]], [['cuervo', 4, 1.5, 0], ['jabali', 8, .9, 3]], [['escarabajo', 9, 1, 0], ['ciervo', 2, 3, 3]], [['oso', 3, 3.2, 0], ['cuervo', 5, 1.3, 4]],
    [['rata', 34, .3, 0], ['sapo', 6, 1.7, 3]], [['escarabajo', 11, .85, 0], ['ciervo', 2, 3, 2], ['cuervo', 5, 1.3, 6]], [['oso', 5, 2.4, 0], ['jabali', 16, .65, 4], ['cuervo', 6, 1.2, 8]]] },
  bosque3: { dur: .95, olas: [
    [['jabali', 12, .9, 0]], [['escarabajo', 7, 1.2, 0]], [['rata', 20, .45, 0], ['jabali', 8, .9, 5]], [['cuervo', 9, 1, 0], ['escarabajo', 6, 1.2, 3]],
    [['sapo', 6, 1.9, 0], ['ciervo', 2, 3, 3]], [['oso', 3, 3, 0], ['jabali', 16, .6, 3]], [['cuervo', 9, 1, 0], ['rata', 18, .45, 4]], [['escarabajo', 18, .7, 0], ['ciervo', 4, 2.6, 2]],
    [['oso', 6, 2.2, 0], ['sapo', 6, 1.9, 4]], [['cuervo', 13, .8, 0], ['escarabajo', 14, .7, 4]], [['oso', 9, 1.8, 0], ['ciervo', 5, 2.4, 3], ['rata', 36, .3, 6]]] },
  bosque4: { dur: .92, olas: [
    [['rata', 18, .6, 0]], [['jabali', 14, .8, 0], ['escarabajo', 3, 2, 5]], [['cuervo', 5, 1.4, 0], ['rata', 10, .6, 3]], [['escarabajo', 12, .9, 0], ['ciervo', 2, 3, 3]],
    [['oso', 3, 3, 0], ['cuervo', 8, .9, 3]], [['sapo', 8, 1.6, 0], ['jabali', 14, .6, 3]], [['escarabajo', 18, .65, 0], ['cuervo', 7, 1, 5]], [['oso', 6, 2.2, 0], ['ciervo', 4, 2.6, 2]],
    [['rata', 44, .26, 0], ['cuervo', 10, .9, 4]], [['sapo', 10, 1.4, 0], ['escarabajo', 16, .7, 4]], [['oso', 8, 1.9, 0], ['cuervo', 12, .8, 4]], [['oso', 10, 1.6, 0], ['ciervo', 6, 2, 3], ['escarabajo', 20, .6, 6]]] },
  bosque5: { dur: 1, olas: [
    [['jabali', 14, .8, 0]], [['escarabajo', 9, 1, 0], ['rata', 10, .6, 3]], [['cuervo', 6, 1.3, 0], ['jabali', 10, .7, 3]], [['sapo', 6, 1.9, 0], ['ciervo', 2, 3, 3]],
    [['oso', 4, 2.6, 0], ['escarabajo', 8, 1, 3]], [['cuervo', 9, 1, 0], ['rata', 20, .4, 3]], [['escarabajo', 20, .6, 0], ['ciervo', 4, 2.6, 2]], [['oso', 7, 2, 0], ['cuervo', 9, 1, 4]],
    [['sapo', 11, 1.3, 0], ['jabali', 24, .45, 3]], [['oso', 8, 1.8, 0], ['escarabajo', 18, .6, 4], ['ciervo', 4, 2.6, 5]], [['cuervo', 15, .7, 0], ['rata', 40, .28, 3]],
    [['rey', 1, 1, 0], ['oso', 7, 2.1, 4], ['cuervo', 13, .8, 8], ['jabali', 24, .5, 6]]] },
  seco: { dur: 1.05, olas: [
    [['zorro', 10, 1, 0]], [['zorro', 14, .7, 0], ['jabali', 6, 1, 5]], [['puerco', 6, 1.6, 0], ['rata', 10, .6, 4]], [['avispa', 6, 1.2, 0], ['zorro', 10, .8, 3]],
    [['puerco', 9, 1.2, 0], ['ciervo', 2, 3, 3]], [['escarabajo', 12, .8, 0], ['zorro', 12, .6, 4]], [['avispa', 9, .9, 0], ['puerco', 8, 1.2, 4]], [['oso', 5, 2.4, 0], ['zorro', 16, .5, 4]],
    [['puerco', 14, .9, 0], ['ciervo', 3, 3, 2], ['avispa', 7, 1, 6]], [['sapo', 8, 1.5, 0], ['zorro', 22, .45, 4]], [['oso', 7, 2, 0], ['puerco', 12, .9, 4], ['avispa', 10, .9, 8]]] },
  seco2: { dur: 1.12, olas: [
    [['zorro', 12, .9, 0]], [['puerco', 7, 1.4, 0]], [['avispa', 5, 1.3, 0], ['zorro', 12, .7, 3]], [['jabali', 18, .6, 0], ['puerco', 6, 1.5, 4]],
    [['sapo', 6, 1.8, 0], ['zorro', 12, .6, 3]], [['avispa', 10, .9, 0], ['ciervo', 2, 3, 3]], [['puerco', 14, .9, 0], ['zorro', 14, .5, 5]], [['oso', 6, 2.2, 0], ['avispa', 7, 1, 5]],
    [['zorro', 34, .35, 0], ['ciervo', 4, 2.4, 3]], [['escarabajo', 16, .7, 0], ['puerco', 12, .9, 5]], [['oso', 8, 1.9, 0], ['zorro', 20, .5, 4], ['avispa', 12, .8, 8]]] },
  seco3: { dur: 0.88, olas: [
    [['puerco', 7, 1.5, 0]], [['zorro', 18, .6, 0]], [['avispa', 7, 1.2, 0], ['jabali', 10, .8, 3]], [['puerco', 11, 1.1, 0], ['ciervo', 2, 3, 3]],
    [['oso', 4, 2.6, 0], ['zorro', 14, .6, 3]], [['avispa', 11, .9, 0], ['puerco', 8, 1.2, 4]], [['escarabajo', 18, .65, 0], ['ciervo', 3, 3, 3]], [['sapo', 9, 1.4, 0], ['avispa', 8, 1, 4]],
    [['puerco', 18, .75, 0], ['zorro', 20, .45, 5]], [['oso', 8, 1.9, 0], ['ciervo', 4, 2.6, 3]], [['puerco', 20, .7, 0], ['oso', 6, 2.2, 5], ['avispa', 13, .8, 8]]] },
  seco4: { dur: 1, olas: [
    [['zorro', 16, .7, 0]], [['puerco', 9, 1.2, 0], ['rata', 12, .5, 4]], [['avispa', 8, 1.1, 0], ['zorro', 10, .7, 3]], [['oso', 4, 2.6, 0], ['puerco', 7, 1.3, 3]],
    [['zorro', 26, .42, 0], ['ciervo', 2, 3, 3]], [['avispa', 12, .8, 0], ['escarabajo', 10, .9, 4]], [['puerco', 18, .75, 0], ['ciervo', 3, 3, 3]], [['oso', 8, 1.9, 0], ['zorro', 18, .5, 4]],
    [['sapo', 11, 1.2, 0], ['avispa', 10, .9, 4]], [['puerco', 22, .65, 0], ['ciervo', 5, 2.2, 3]], [['oso', 8, 1.9, 0], ['avispa', 14, .75, 5], ['zorro', 30, .35, 6]], [['oso', 10, 1.6, 0], ['puerco', 18, .75, 4], ['avispa', 12, .9, 9]]] },
  seco5: { dur: 0.92, olas: [
    [['zorro', 18, .65, 0]], [['puerco', 10, 1.1, 0], ['zorro', 8, .8, 4]], [['avispa', 9, 1, 0], ['jabali', 12, .7, 3]], [['sapo', 7, 1.7, 0], ['puerco', 8, 1.2, 3]],
    [['oso', 5, 2.4, 0], ['ciervo', 2, 3, 3]], [['avispa', 13, .8, 0], ['zorro', 16, .5, 3]], [['puerco', 20, .65, 0], ['ciervo', 3, 3, 3]], [['oso', 8, 1.9, 0], ['avispa', 9, 1, 4]],
    [['zorro', 40, .3, 0], ['puerco', 10, 1, 4]], [['escarabajo', 20, .55, 0], ['oso', 6, 2.2, 4], ['ciervo', 4, 2.6, 5]], [['avispa', 17, .65, 0], ['puerco', 18, .7, 4]], [['lobo', 1, 1, 0], ['zorro', 24, .6, 3], ['oso', 6, 2.3, 6], ['avispa', 12, .9, 9]]] },
  nada: { dur: 1.03, olas: [
    [['termita', 16, .55, 0]], [['termita', 14, .5, 0], ['jabali', 10, .8, 4]], [['topo', 3, 3, 0], ['termita', 12, .5, 3]], [['murcielago', 7, 1.2, 0], ['puerco', 7, 1.3, 3]],
    [['termita', 36, .28, 0]], [['topo', 6, 2.2, 0], ['zorro', 14, .6, 4]], [['murcielago', 11, .9, 0], ['ciervo', 3, 3, 3]], [['puerco', 16, .8, 0], ['termita', 24, .35, 5]],
    [['topo', 8, 1.9, 0], ['murcielago', 8, 1, 5]], [['oso', 7, 2, 0], ['ciervo', 4, 2.6, 2], ['termita', 24, .35, 5]], [['topo', 10, 1.7, 0], ['puerco', 14, .8, 5], ['murcielago', 11, .9, 9]]] },
  nada2: { dur: 1.05, olas: [
    [['termita', 18, .5, 0]], [['murcielago', 5, 1.4, 0], ['termita', 14, .5, 3]], [['topo', 5, 2.4, 0], ['zorro', 10, .8, 3]], [['puerco', 12, 1, 0], ['ciervo', 2, 3, 3]],
    [['termita', 44, .25, 0], ['murcielago', 6, 1.2, 4]], [['topo', 7, 2, 0], ['avispa', 8, 1, 4]], [['escarabajo', 20, .6, 0], ['ciervo', 4, 2.6, 3]], [['murcielago', 13, .8, 0], ['termita', 26, .32, 4]],
    [['topo', 10, 1.7, 0], ['puerco', 12, .9, 4]], [['oso', 8, 1.9, 0], ['murcielago', 10, .9, 4], ['ciervo', 4, 2.6, 5]], [['topo', 12, 1.5, 0], ['termita', 40, .25, 5], ['avispa', 13, .8, 9]]] },
  nada3: { dur: 0.96, olas: [
    [['termita', 22, .45, 0]], [['topo', 4, 2.6, 0], ['termita', 10, .6, 3]], [['murcielago', 9, 1.1, 0], ['puerco', 7, 1.2, 3]], [['termita', 40, .25, 0], ['ciervo', 2, 3, 3]],
    [['topo', 7, 2, 0], ['zorro', 16, .5, 4]], [['murcielago', 12, .85, 0], ['escarabajo', 12, .8, 4]], [['puerco', 20, .65, 0], ['ciervo', 4, 2.6, 3]], [['topo', 10, 1.6, 0], ['termita', 26, .32, 4]],
    [['sapo', 12, 1.2, 0], ['murcielago', 11, .9, 4]], [['topo', 9, 1.8, 0], ['oso', 6, 2.2, 4], ['ciervo', 4, 2.6, 5]], [['murcielago', 17, .65, 0], ['termita', 50, .22, 4]], [['topo', 13, 1.4, 0], ['puerco', 18, .7, 4], ['murcielago', 13, .85, 9]]] },
  nada4: { dur: 0.95, olas: [
    [['termita', 24, .42, 0]], [['puerco', 10, 1.1, 0], ['termita', 14, .5, 4]], [['topo', 6, 2.2, 0], ['murcielago', 6, 1.2, 4]], [['zorro', 26, .42, 0], ['ciervo', 3, 3, 3]],
    [['termita', 50, .22, 0], ['topo', 4, 2.6, 4]], [['murcielago', 14, .75, 0], ['avispa', 7, 1.1, 5]], [['topo', 9, 1.8, 0], ['ciervo', 4, 2.6, 3]], [['puerco', 22, .62, 0], ['termita', 30, .3, 5]],
    [['oso', 9, 1.8, 0], ['murcielago', 12, .85, 4]], [['topo', 12, 1.5, 0], ['zorro', 24, .4, 4]], [['termita', 64, .18, 0], ['ciervo', 6, 2, 3], ['murcielago', 13, .85, 5]], [['topo', 14, 1.35, 0], ['oso', 7, 2.1, 5], ['murcielago', 15, .8, 9]]] },
  nada5: { dur: 0.95, olas: [
    [['termita', 26, .4, 0]], [['topo', 5, 2.4, 0], ['termita', 16, .45, 3]], [['murcielago', 10, 1, 0], ['puerco', 8, 1.2, 3]], [['topo', 7, 2, 0], ['ciervo', 3, 3, 3]],
    [['termita', 54, .2, 0], ['murcielago', 8, 1.1, 4]], [['puerco', 20, .65, 0], ['topo', 6, 2.2, 4]], [['murcielago', 16, .7, 0], ['zorro', 22, .42, 4]], [['oso', 9, 1.8, 0], ['ciervo', 5, 2.2, 3]],
    [['topo', 12, 1.5, 0], ['termita', 36, .28, 4]], [['escarabajo', 24, .5, 0], ['murcielago', 13, .85, 4], ['ciervo', 5, 2.2, 5]], [['topo', 13, 1.4, 0], ['avispa', 14, .8, 5], ['puerco', 16, .8, 6]], [['talador', 1, 1, 0], ['topo', 9, 2, 4], ['termita', 50, .3, 6], ['murcielago', 14, .85, 10]]] },
  desierto: { dur: 1, oro: 280, olas: [
    [['lagarto', 8, 1.28, 0]], [['lagarto', 9, .89, 0], ['jabali', 9, .89, 4]], [['escorpion', 3, 3, 0], ['termita', 14, .43, 3]], [['lagarto', 23, .43, 0], ['ciervo', 2, 3, 3]],
    [['buitre', 3, 2.67, 0], ['puerco', 6, 1.65, 3]], [['escorpion', 6, 2.2, 0], ['lagarto', 15, .56, 4]], [['cuervo', 14, .77, 0], ['buitre', 3, 2.6, 4]], [['topo', 6, 2.33, 0], ['lagarto', 15, .6, 5]],
    [['escorpion', 9, 1.8, 0], ['buitre', 5, 2, 5]], [['oso', 9, 1.69, 0], ['termita', 36, .28, 4]], [['escorpion', 11, 1.55, 0], ['lagarto', 30, .35, 5], ['buitre', 8, 1.4, 9]]] },
  desierto2: { dur: .91, oro: 280, olas: [
    [['lagarto', 10, 1.12, 0]], [['escorpion', 2, 4.16, 0], ['lagarto', 4, 1.12, 4]], [['buitre', 6, 1.75, 0], ['termita', 30, .39, 3]], [['puerco', 13, .97, 0], ['ciervo', 2, 3, 3]],
    [['lagarto', 25, .45, 0], ['avispa', 6, 1.28, 4]], [['escorpion', 8, 1.9, 0], ['zorro', 14, .6, 4]], [['buitre', 7, 1.52, 0], ['cuervo', 9, .96, 4]], [['escarabajo', 16, .76, 0], ['ciervo', 3, 3.47, 3]],
    [['escorpion', 13, 1.35, 0], ['lagarto', 21, .43, 5]], [['oso', 9, 1.8, 0], ['buitre', 8, 1.5, 5]], [['escorpion', 12, 1.5, 0], ['lagarto', 34, .32, 5], ['avispa', 14, .8, 9]]] },
  desierto3: { dur: 1, oro: 280, olas: [
    [['lagarto', 12, .9, 0]], [['escorpion', 4, 3, 0], ['termita', 13, .54, 3]], [['buitre', 6, 1.5, 0], ['zorro', 17, .58, 3]], [['lagarto', 21, .54, 0], ['ciervo', 2, 4.5, 3]],
    [['topo', 6, 2.33, 0], ['escorpion', 4, 2.4, 4]], [['buitre', 11, 1.15, 0], ['murcielago', 8, .96, 4]], [['escorpion', 8, 2.2, 0], ['ciervo', 3, 3.47, 3]], [['lagarto', 50, .22, 0], ['puerco', 15, .8, 5]],
    [['sapo', 12, 1.19, 0], ['buitre', 7, 1.71, 4]], [['escorpion', 14, 1.3, 0], ['termita', 42, .25, 5]], [['buitre', 8, 1.62, 0], ['avispa', 9, 1.07, 4], ['lagarto', 20, .52, 6]], [['escorpion', 15, 1.21, 0], ['oso', 8, 1.84, 5], ['buitre', 10, 1.26, 9]]] },
  desierto4: { dur: .78, oro: 280, olas: [
    [['lagarto', 13, .85, 0]], [['escorpion', 4, 3.3, 0], ['lagarto', 8, .9, 4]], [['buitre', 5, 1.48, 0], ['puerco', 7, 1.03, 3]], [['lagarto', 24, .48, 0], ['avispa', 5, 1.6, 4]],
    [['escorpion', 8, 2.02, 0], ['ciervo', 3, 3, 3]], [['murcielago', 7, 1.03, 0], ['buitre', 3, 2.39, 5]], [['topo', 8, 2.12, 0], ['lagarto', 18, .55, 5]], [['escorpion', 9, 2.02, 0], ['buitre', 5, 2.24, 5]],
    [['termita', 96, .14, 0], ['ciervo', 9, 1.6, 3]], [['oso', 14, 1.32, 0], ['buitre', 12, 1.15, 4]], [['lagarto', 30, .38, 0], ['escorpion', 6, 2.55, 4]], [['escorpion', 17, 1.1, 0], ['buitre', 11, 1.27, 6], ['zorro', 33, .33, 8]]] },
  desierto5: { dur: .76, oro: 280, olas: [
    [['lagarto', 14, .79, 0]], [['escorpion', 4, 2.34, 0], ['termita', 14, .5, 3]], [['buitre', 5, 1.64, 0], ['lagarto', 9, .71, 3]], [['escorpion', 5, 2.2, 0], ['ciervo', 2, 3.28, 3]],
    [['lagarto', 32, .35, 0], ['avispa', 7, 1.29, 4]], [['topo', 11, 1.55, 0], ['buitre', 7, 1.54, 4]], [['escorpion', 6, 2.24, 0], ['lagarto', 9, .8, 5]], [['buitre', 9, 1.11, 0], ['murcielago', 9, .82, 4]],
    [['oso', 18, 1.2, 0], ['ciervo', 8, 1.76, 3]], [['escorpion', 8, 2, 0], ['puerco', 10, 1.12, 5]], [['lagarto', 62, .19, 0], ['buitre', 12, 1.08, 4], ['escorpion', 9, 1.6, 6]], [['cobra', 1, 1, 0], ['escorpion', 7, 2.12, 4], ['lagarto', 25, .46, 6], ['buitre', 6, 1.79, 10]]] },
  humedo: { dur: .955, oro: 340, olas: [
    [['mosquito', 5, 1.44, 0], ['lagarto', 5, 1.28, 3]], [['lagarto', 19, .53, 0]], [['cocodrilo', 3, 3, 0], ['termita', 14, .5, 3]], [['mosquito', 26, .43, 0]],
    [['garza', 1, 6.4, 0], ['puerco', 8, 1.35, 1]], [['cocodrilo', 6, 2.2, 0], ['lagarto', 14, .6, 4]], [['mosquito', 21, .46, 0], ['buitre', 3, 2.67, 4]], [['escorpion', 8, 2, 0], ['garza', 2, 4.5, 2]],
    [['cocodrilo', 8, 1.9, 0], ['mosquito', 16, .6, 5]], [['lagarto', 49, .23, 0], ['garza', 5, 1.92, 3]], [['cocodrilo', 11, 1.46, 0], ['garza', 4, 2.14, 3], ['mosquito', 27, .38, 8]]] },
  humedo2: { dur: .85, oro: 340, olas: [
    [['lagarto', 9, .96, 0], ['mosquito', 3, 1.6, 4]], [['cocodrilo', 2, 4.16, 0], ['lagarto', 4, 1.12, 4]], [['mosquito', 22, .45, 0], ['zorro', 14, .74, 3]], [['garza', 3, 3, 0], ['escarabajo', 16, .7, 1]],
    [['cocodrilo', 4, 3.2, 0], ['mosquito', 7, 1.12, 4]], [['termita', 96, .18, 0], ['garza', 6, 2.4, 3]], [['escorpion', 7, 2.36, 0], ['buitre', 4, 2.7, 4]], [['mosquito', 17, .51, 0], ['cocodrilo', 3, 3.52, 4]],
    [['puerco', 25, .56, 0], ['garza', 5, 2.04, 2]], [['cocodrilo', 8, 2.2, 0], ['buitre', 5, 2.4, 5]], [['cocodrilo', 11, 1.54, 0], ['garza', 4, 2.27, 3], ['mosquito', 28, .39, 8]]] },
  humedo3: { dur: .77, oro: 340, olas: [
    [['mosquito', 4, 1.56, 0], ['lagarto', 7, 1.12, 3]], [['cocodrilo', 4, 3, 0], ['garza', 1, 1, 3]], [['lagarto', 27, .42, 0], ['mosquito', 5, 1.335, 4]], [['escorpion', 4, 2.72, 0], ['garza', 1, 4.8, 2]],
    [['mosquito', 15, .56, 0], ['avispa', 5, 1.67, 5]], [['cocodrilo', 5, 2.88, 0], ['ciervo', 2, 4.5, 3]], [['topo', 8, 2, 0], ['garza', 3, 3.47, 3]], [['lagarto', 56, .22, 0], ['buitre', 6, 1.75, 4]],
    [['cocodrilo', 8, 2.25, 0], ['mosquito', 8, 1.095, 5]], [['oso', 16, 1.28, 0], ['garza', 6, 1.86, 3]], [['mosquito', 12, .63, 0], ['escorpion', 7, 2.24, 4]], [['cocodrilo', 15, 1.26, 0], ['garza', 6, 1.76, 4], ['buitre', 6, 1.99, 8]]] },
  humedo4: { dur: .565, oro: 340, olas: [
    [['lagarto', 11, .72, 0], ['mosquito', 3, 1.92, 4]], [['cocodrilo', 4, 3.3, 0], ['mosquito', 3, 1.92, 4]], [['garza', 3, 2.62, 0], ['puerco', 15, .7, 1]], [['mosquito', 6, .65, 0], ['lagarto', 8, .79, 4]],
    [['cocodrilo', 7, 2.43, 0], ['garza', 2, 4.5, 3]], [['escorpion', 5, 2.08, 0], ['mosquito', 3, 1.32, 5]], [['buitre', 6, 2.06, 0], ['murcielago', 7, 1.33, 4]], [['termita', 106, .14, 0], ['garza', 8, 1.76, 3]],
    [['cocodrilo', 8, 2.32, 0], ['buitre', 3, 3.41333, 5]], [['lagarto', 89, .18, 0], ['mosquito', 22, .54, 4]], [['topo', 9, 2.02, 0], ['garza', 4, 3, 3]], [['cocodrilo', 16, 1.27, 0], ['garza', 6, 2, 4], ['mosquito', 21, .495, 8]]] },
  humedo5: { dur: .715, oro: 340, olas: [
    [['mosquito', 10, .8, 0], ['lagarto', 8, .96, 3]], [['cocodrilo', 5, 2.8, 0], ['termita', 15, .53, 3]], [['garza', 3, 3.47, 0], ['escarabajo', 16, .75, 1]], [['mosquito', 33, .4, 0], ['avispa', 8, 1.29, 5]],
    [['cocodrilo', 5, 2.56, 0], ['garza', 2, 4.16, 3]], [['lagarto', 73, .18, 0], ['buitre', 12, 1.2, 4]], [['escorpion', 7, 2, 0], ['garza', 2, 3.52, 3]], [['mosquito', 33, .32, 0], ['cocodrilo', 5, 2.8, 4]],
    [['oso', 18, 1.08, 0], ['buitre', 12, 1.12, 4]], [['cocodrilo', 9, 2.16, 0], ['garza', 4, 3, 3]], [['topo', 14, 1.3, 0], ['mosquito', 37, .33, 4], ['puerco', 22, .59, 6]], [['hipopotamo', 1, 1, 0], ['cocodrilo', 10, 1.87, 4], ['garza', 5, 2.64, 6], ['mosquito', 33, .44, 9]]] },
  total: { dur: .76, oro: 400, olas: [
    [['hormiga', 9, .96, 0]], [['hormiga', 10, .77, 0], ['lagarto', 9, .93, 4]], [['armadillo', 2, 3.57, 0], ['termita', 13, .53, 3]], [['langosta', 3, 2.4, 0], ['hormiga', 17, .47, 3]],
    [['hormiga', 20, .42, 0]], [['armadillo', 4, 2.38, 0], ['mosquito', 4, 1.14, 4]], [['langosta', 5, 2.025, 0], ['garza', 3, 3, 3]], [['escorpion', 7, 2.31, 0], ['hormiga', 13, .68, 4]],
    [['armadillo', 7, 2.08, 0], ['langosta', 2, 3.06, 5]], [['cocodrilo', 7, 2.27, 0], ['garza', 3, 2.83, 3]], [['armadillo', 9, 1.81, 0], ['hormiga', 26, .35, 5], ['langosta', 3, 2.33, 9]]] },
  total2: { dur: .865, oro: 400, olas: [
    [['hormiga', 10, .8, 0]], [['armadillo', 2, 3.84, 0], ['hormiga', 4, .96, 4]], [['langosta', 5, 1.91, 0], ['lagarto', 26, .5, 3]], [['hormiga', 29, .35, 0], ['garza', 2, 4, 2]],
    [['armadillo', 4, 2.88, 0], ['buitre', 2, 3.2, 4]], [['mosquito', 15, .43, 0], ['langosta', 3, 2.66, 4]], [['cocodrilo', 6, 2.72, 0], ['hormiga', 11, .72, 5]], [['langosta', 5, 2.265, 0], ['hormiga', 18, .53, 4]],
    [['armadillo', 12, 1.43, 0], ['garza', 3, 2.76, 3]], [['termita', 116, .12, 0], ['langosta', 8, 1.68, 4]], [['armadillo', 11, 1.84, 0], ['hormiga', 34, .34, 5], ['langosta', 5, 2.475, 9]]] },
  total3: { dur: .405, oro: 400, olas: [
    [['hormiga', 12, .67, 0]], [['armadillo', 4, 3.3, 0], ['mosquito', 5, 1.395, 4]], [['langosta', 5, 1.95, 0], ['hormiga', 16, .5, 3]], [['escorpion', 5, 2.24, 0], ['garza', 1, 4.8, 3]],
    [['hormiga', 43, .22, 0], ['langosta', 2, 2.39, 4]], [['armadillo', 5, 2.56, 0], ['lagarto', 11, .64, 5]], [['cocodrilo', 8, 2.25, 0], ['buitre', 4, 3, 4]], [['langosta', 8, 1.99, 0], ['mosquito', 12, .9, 4]],
    [['armadillo', 9, 2.16, 0], ['garza', 3, 3.52, 3]], [['hormiga', 82, .15, 0], ['langosta', 8, 1.56, 4]], [['topo', 6, 2.08, 0], ['armadillo', 4, 2.72, 5]], [['armadillo', 14, 1.49, 0], ['hormiga', 41, .28, 5], ['langosta', 8, 1.785, 9]]] },
  total4: { dur: .64, oro: 400, olas: [
    [['hormiga', 13, .64, 0]], [['armadillo', 4, 3.2, 0], ['hormiga', 8, .8, 4]], [['langosta', 6, 1.51, 0], ['puerco', 16, .68, 3]], [['cocodrilo', 4, 2.72, 0], ['hormiga', 7, .72, 5]],
    [['mosquito', 13, .4, 0], ['langosta', 3, 2.35, 4]], [['armadillo', 4, 2.32, 0], ['garza', 1, 4.16, 3]], [['hormiga', 57, .2, 0], ['buitre', 6, 2, 4]], [['langosta', 13, 1.08, 0], ['lagarto', 41, .29, 4]],
    [['armadillo', 9, 2.08, 0], ['ciervo', 3, 3.2, 3]], [['escorpion', 18, 1.1, 0], ['langosta', 6, 1.8, 5]], [['cocodrilo', 7, 2.16, 0], ['hormiga', 23, .35, 5]], [['armadillo', 13, 1.32, 0], ['langosta', 6, 1.64, 6], ['garza', 4, 2.41, 8]]] },
  total5: { dur: .47, oro: 400, olas: [
    [['hormiga', 14, .56, 0]], [['armadillo', 3, 3.32, 0], ['hormiga', 7, .87, 4]], [['langosta', 3, 1.97, 0], ['lagarto', 12, .62, 3]], [['hormiga', 27, .28, 0], ['garza', 2, 3.58, 2]],
    [['armadillo', 4, 2.39, 0], ['mosquito', 5, 1.11, 4]], [['langosta', 8, 1.29, 0], ['hormiga', 25, .38, 4]], [['cocodrilo', 6, 2.24, 0], ['garza', 2, 3.52, 3]], [['armadillo', 8, 2, 0], ['langosta', 3, 2.98667, 5]],
    [['hormiga', 46, .14, 0], ['buitre', 4, 1.82, 4]], [['escorpion', 12, 1.65, 0], ['langosta', 6, 2.16, 5]], [['armadillo', 11, 1.47, 0], ['garza', 4, 2.32, 3], ['mosquito', 12, .65, 7]], [['coloso', 1, 1, 0], ['armadillo', 5, 2.87, 4], ['hormiga', 23, .42, 6], ['langosta', 3, 2.69, 10]]] },
  ciudad: { dur: 1, oro: 460, olas: [
    [['mapache', 9, .96, 0]], [['mapache', 9, .93, 0], ['hormiga', 10, .8, 3]], [['rinoceronte', 2, 4.5, 0], ['mapache', 8, .88, 4]], [['gargola', 5, 1.6, 0], ['hormiga', 18, .5, 3]],
    [['mapache', 21, .51, 0]], [['rinoceronte', 6, 2.33, 0], ['mosquito', 14, .64, 4]], [['gargola', 7, 1.54, 0], ['garza', 2, 4.5, 3]], [['armadillo', 7, 2.51, 0], ['mapache', 12, .75, 4]],
    [['rinoceronte', 7, 2.43, 0], ['gargola', 4, 2.4, 5]], [['cocodrilo', 8, 2.02, 0], ['garza', 3, 2.83, 3]], [['rinoceronte', 8, 2.06, 0], ['mapache', 23, .41, 5], ['gargola', 6, 1.72, 9]]] },
  ciudad2: { dur: .94, oro: 460, olas: [
    [['mapache', 10, .8, 0]], [['rinoceronte', 1, 4.16, 0], ['mapache', 4, .96, 4]], [['gargola', 5, 1.32, 0], ['hormiga', 19, .39, 3]], [['mapache', 31, .34, 0], ['garza', 2, 4, 2]],
    [['rinoceronte', 3, 3.04, 0], ['buitre', 2, 3.2, 4]], [['hormiga', 42, .22, 0], ['gargola', 4, 1.59, 4]], [['armadillo', 6, 2.4, 0], ['mapache', 10, .72, 5]], [['gargola', 9, 1.33, 0], ['mosquito', 19, .51, 4]],
    [['rinoceronte', 7, 1.9, 0], ['garza', 3, 3.02, 3]], [['termita', 88, .12, 0], ['langosta', 10, 1.16, 4]], [['rinoceronte', 9, 2.18, 0], ['mapache', 27, .41, 5], ['gargola', 7, 1.89, 9]]] },
  ciudad3: { dur: .895, oro: 460, olas: [
    [['mapache', 13, .67, 0]], [['rinoceronte', 3, 3.84, 0], ['hormiga', 10, .8, 4]], [['gargola', 7, 1.49, 0], ['mapache', 14, .57, 3]], [['escorpion', 5, 2.24, 0], ['garza', 1, 4.8, 3]],
    [['mapache', 48, .23, 0], ['langosta', 5, 1.52, 4]], [['rinoceronte', 4, 2.72, 0], ['hormiga', 10, .64, 5]], [['cocodrilo', 8, 2.25, 0], ['buitre', 6, 2, 4]], [['gargola', 15, .84, 0], ['mosquito', 25, .4, 4]],
    [['rinoceronte', 7, 2.32, 0], ['garza', 3, 3.52, 3]], [['hormiga', 85, .15, 0], ['gargola', 13, 1.04, 4]], [['armadillo', 5, 2.24, 0], ['rinoceronte', 2, 3.52, 5]], [['rinoceronte', 12, 1.63, 0], ['mapache', 35, .32, 5], ['gargola', 11, 1.3, 9]]] },
  ciudad4: { dur: .715, oro: 460, olas: [
    [['mapache', 14, .64, 0]], [['rinoceronte', 3, 3.52, 0], ['mapache', 7, .8, 4]], [['gargola', 7, 1.39, 0], ['puerco', 16, .68, 3]], [['armadillo', 4, 2.72, 0], ['hormiga', 8, .72, 5]],
    [['mosquito', 14, .4, 0], ['gargola', 3, 2.15, 4]], [['rinoceronte', 3, 2.4, 0], ['garza', 1, 4.16, 3]], [['mapache', 50, .2, 0], ['langosta', 4, 1.91, 4]], [['gargola', 11, 1.04, 0], ['lagarto', 29, .32, 4]],
    [['rinoceronte', 7, 2.16, 0], ['ciervo', 3, 3.2, 3]], [['topo', 17, 1.07, 0], ['gargola', 9, 1.33333, 5]], [['armadillo', 8, 2.16, 0], ['mapache', 23, .42, 5]], [['rinoceronte', 9, 1.67, 0], ['gargola', 6, 1.71, 6], ['garza', 3, 2.88, 8]]] },
  ciudad5: { dur: .78, oro: 460, olas: [
    [['mapache', 15, .58, 0]], [['rinoceronte', 4, 3.2, 0], ['mapache', 9, .8, 4]], [['gargola', 8, 1.38, 0], ['hormiga', 16, .56, 3]], [['mapache', 43, .24, 0], ['garza', 2, 3.18, 2]],
    [['rinoceronte', 4, 2.4, 0], ['mosquito', 8, .72, 4]], [['gargola', 15, .78, 0], ['mapache', 26, .35, 4]], [['cocodrilo', 6, 2.24, 0], ['garza', 2, 3.52, 3]], [['rinoceronte', 6, 2.16, 0], ['langosta', 3, 2.24, 5]],
    [['hormiga', 64, .14, 0], ['gargola', 9, 1.14, 4]], [['armadillo', 10, 1.92, 0], ['gargola', 7, 1.76, 5]], [['rinoceronte', 11, 1.73, 0], ['garza', 3, 2.54, 3], ['mapache', 22, .49, 7]], [['sediento', 1, 1, 0], ['rinoceronte', 6, 2.95, 5], ['mapache', 31, .45, 7], ['gargola', 8, 1.64, 11]]] }
};
const DIFICULTAD = [{ name: 'Tranquila', hp: .88 }, { name: 'Normal', hp: 1.3 }, { name: 'Experta', hp: 1.44 }];
const VIDAS = 20, ORO = 230;

const smooth = P => { const R = []; let len = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], d = P[i + 1], e = P[i + 2] || d;
  for (let k = 0; k < 30; k++) { const t = k / 30, u = t * t, v = u * t, q = [0, 1].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * v)); if (R.length) len += Math.hypot(q[0] - R.at(-1)[0], q[1] - R.at(-1)[1]); R.push([...q, len]); } } return R; };
const near = (R, x, y) => { let m = 99; for (const p of R) m = Math.min(m, Math.hypot(p[0] - x, p[1] - y)); return m; };
const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

// Geometría de los dibujos, porque los disparos salen de la boca del cañón o de la punta de la flecha
const u = 2.5 / 1422, CS = 1.7 * u, PV = [130, 165], AS = 1.85 * u;
const MUZ = [null, [262, 118], [258, 198], [228, 214], [255, 92], [235, 75], [159, 206], [159, 42]], TIP = [null, [289, 130], [282, 192], [170, 284], [289, 98], [160, 10]];
// La torre crece con el nivel. CUERPO viene de torres.py: ancho, alto, centro y altura de la plataforma del dibujo, en casillas. FIG: tamaño del personaje de arriba. SUELO: cuánto baja la base desde el centro del punto.
const CUERPO = {"flecha": [[1.151, 1.112, 0.566, 0.748], [1.21, 1.727, 0.605, 1.379], [1.439, 2.615, 0.724, 2.254], [1.688, 3.049, 0.85, 2.594]], "hongo": [[0.941, 1.166, 0.475, 0.865], [1.137, 1.756, 0.571, 1.434], [1.424, 2.634, 0.712, 2.284], [1.629, 3.049, 0.822, 2.64]], "cristal": [[1.293, 1.005, 0.648, 0.675], [1.293, 1.663, 0.645, 1.311], [1.322, 2.6, 0.661, 2.244], [1.624, 3.049, 0.812, 2.596]], "canon": [[0.956, 0.927, 0.477, 0.637], [1.088, 1.541, 0.546, 1.261], [1.068, 2.263, 0.533, 1.959], [1.859, 3.049, 0.931, 2.606]], "cuartel": [[0.976, 0.961, 0.488, 0], [1.298, 1.38, 0.649, 0], [1.8, 1.815, 0.9, 0], [2.249, 2.346, 1.124, 0]], "hielo": [[1.4, 0.995, 0.71, 0.691], [1.449, 1.737, 0.711, 1.429], [1.454, 2.62, 0.733, 2.258], [1.615, 3.049, 0.805, 2.682]], "arbol": [[0.888, 1.15, 0.444, 0], [1.429, 1.75, 0.715, 0], [1.776, 2.4, 0.888, 0], [2.083, 3.1, 1.041, 0]]};
const FIG = [.74, .9, 1.08, 1.3], SUELO = [.2, .26, .32, .34];
const nv = t => Math.min(3, t.lv || 0), alto = t => CUERPO[t.k][nv(t)][1], fg = t => FIG[nv(t)], piso = t => t.y + SUELO[nv(t)] - CUERPO[t.k][nv(t)][3];
const ax = (t, p, f) => t.x + (p[0] - 160) * AS * fg(t) * f, ay = (t, p) => piso(t) + (p[1] - 303) * AS * fg(t);
const wx = (t, p, f) => t.x + (p[0] - 158) * CS * fg(t) * f, by0 = piso, wy = (t, p) => by0(t) + (p[1] - 294) * CS * fg(t);
const CRY = t => ({ x: t.x, y: piso(t) - 180 * u * fg(t) });
const rowFor = (a, cur, k) => { const lim = k === 'flecha' ? [[-99, -62, 5], [-62, -20, 4], [-20, 18, 1], [18, 60, 2], [60, 99, 3]] : [[-99, -72, 7], [-72, -42, 5], [-42, -20, 4], [-20, 10, 1], [10, 38, 2], [38, 72, 3], [72, 99, 6]];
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
  cuartel: { n: 'Cuartel', t: [['Cuero grueso', 'Los soldados tienen 12% más vida.', L => L.vida *= 1.12], ['Espadas nuevas', 'Los soldados pegan 15% más fuerte.', L => L.dmg *= 1.15], ['Tambor de guerra', 'Los soldados vuelven 25% antes.', L => L.vuelve *= .75]] },
  hielo: { n: 'Hielo', t: [['Escarcha', 'El hielo hace 10% más daño.', L => L.dmg *= 1.1], ['Aire helado', 'El frío dura 25% más.', L => L.slowT *= 1.25], ['Vara antigua', 'El hielo alcanza 8% más lejos.', L => L.range *= 1.08]] },
  arbol: { n: 'Árbol', t: [['Corteza dura', 'El árbol golpea 10% más fuerte.', L => L.dmg *= 1.1], ['Raíces largas', 'El árbol alcanza 8% más lejos.', L => L.range *= 1.08], ['Savia veloz', 'El árbol golpea más seguido.', L => L.wait *= .7]] },
  heroe: { n: 'Héroe', t: [['Coraza de cera', 'El héroe tiene 15% más vida.'], ['Mazo pesado', 'El héroe pega 15% más fuerte.'], ['Reina aliada', 'El Golpe de panal se recarga 20% más rápido.']] },
  poderes: { n: 'Poderes', t: [['Bolsa rápida', 'Los poderes se recargan 12% más rápido.'], ['Bellotas de roble', 'Las bellotas golpean 25% más fuerte.'], ['Zarzas viejas', 'Las zarzas atrapan un segundo más.']] },
  bosque: { n: 'Bosque', t: [['Ahorros', 'Empiezas con 25 monedas más.'], ['Buen trato', 'Al vender una torre recuperas 80% en vez de 70%.'], ['Raíz fuerte', 'Empiezas con 3 vidas más.']] } };

class Partida {
  constructor(D, GW, GH, diff = 1, saved, mej = {}) {
    this.reg = MAPAS[D.id] || MAPAS.bosque; this.olas = this.reg.olas; Object.assign(this, { D, GW, GH, diff, gold: (this.reg.oro || ORO) + (mej.bosque > 0 ? 25 : 0), lives: VIDAS + (mej.bosque > 2 ? 3 : 0), mej, wave: 0, clear: true, over: null, T: 0, en: [], TS: [], shots: [], fx: [], queue: [], ev: [], charcos: [], abejas: [], kills: 0, n: 0, pcd: {}, caen: [], esp: 0, tropa: [] });
    this.roads = D.roads.map(smooth); this.riv = smooth(D.river); this.end = D.roads[0].at(-1);
    const a = D.roads[0][0], b = this.end, L = Math.hypot(b[0] - a[0], b[1] - a[1]); this.lanes = [...this.roads, D.vuelo ? smooth(D.vuelo) : [[a[0], a[1], 0], [b[0], b[1], L]]];
    this.max = this.lives; this.tab = {}; for (const k in TORRES) this.tab[k] = TORRES[k].lv.map(L => { L = { ...L }; MEJORAS[k].t.slice(0, mej[k] || 0).forEach(m => m[2](L)); return L; });
    if (saved) { Object.assign(this, { diff: saved.diff, gold: saved.gold, lives: saved.lives, max: saved.max || VIDAS, wave: saved.wave, kills: saved.kills }); for (const [k, x, y, lv, spent, meta] of saved.towers.map(q => saved.v === 4 || q[3] < 2 ? q : [q[0], q[1], q[2], q[3] + 1, q[4]])) if (TORRES[k] && this.sitio(x, y, .1)) { const t = this.make(k, x, y, lv, spent); if (meta) t.meta = meta; } }
    this.iniciaHeroe(saved && saved.heroe);
  }
  save() { return { v: 4, diff: this.diff, gold: this.gold, lives: this.lives, max: this.max, wave: this.wave, kills: this.kills, towers: this.TS.map(t => [t.k, t.x, t.y, t.lv, t.spent, ...(t.meta ? [t.meta] : [])]), ...(this.mazo ? { mazo: this.mazo } : {}), heroe: [+this.heroe.hx.toFixed(2), +this.heroe.hy.toFixed(2)] }; }
  make(k, x, y, lv = 0, spent = 0) { const t = { k, x, y, lv, spent, cd: .4, row: 1, face: 1, flip: 1, fire: -1, tgt: null, shot: false, poseT: 9, born: this.T, fresh: false }; if (k === 'cuartel') { let m = 99; for (const R of this.roads) for (const p of R) { const l = Math.hypot(p[0] - x, p[1] - y) + (p[1] < y && Math.abs(p[0] - x) < 1.1 ? 1.3 : 0); if (l < m && this.dentro(p[0], p[1], .6)) { m = l; t.meta = [+p[0].toFixed(2), +p[1].toFixed(2)]; } } } this.TS.push(t); return t; }
  dentro(x, y, m = 0) { return x >= m && y >= m && x <= this.GW - m && y <= this.GH - m; }
  st(t) { return this.tab[t.k][t.lv]; }
  at(e, d = e.d) { const R = this.lanes[e.lane]; let lo = 0, hi = R.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; R[m][2] < d ? lo = m : hi = m; } const a = R[lo], b = R[hi], k = Math.min(1, (d - a[2]) / (b[2] - a[2] || 1)), z = e.k && ENEMIGOS[e.k].zig, p = { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k }; if (z) { const T = R.at(-1)[2], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = Math.sin(d * 1.15 + e.id * 1.7) * z * Math.max(0, Math.min(1, d / 2, (T - d - .8) / 2)); p.x -= (b[1] - a[1]) / l * w; p.y += (b[0] - a[0]) / l * w; } return p; }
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
  get canCall() { return !this.over && this.wave < this.olas.length && !this.queue.length; }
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
    const w = this.olas[this.wave++]; this.clear = false; for (const t of this.TS) t.fresh = false;
    for (const [k, n, gap, wait] of w) for (let i = 0; i < n; i++) this.queue.push({ k, at: this.T + wait + i * gap });
    this.queue.sort((a, b) => a.at - b.at); this.ev.push('wave'); return true;
  }
  spawn(k, lane, d = .3) { const E = ENEMIGOS[k], w = this.wave - 1, hp = E.hp * this.reg.dur * DIFICULTAD[this.diff].hp * (1 + w * .09 + w * w * .013); const e = { id: this.uid = (this.uid || 0) + 1, k, lane, d: Math.max(.1, d), hp, max: hp, goo: 0, gooF: 1, hit: 0, ven: 0, vd: 0, vf: 1, root: 0, imm: 0 }; this.en.push(e); return e; }
  hurt(e, d, magic) { if (e.bajo) return; const a = ENEMIGOS[e.k].arm; if (e.bo2 > this.T) d *= .35; if (e.rod > this.T) d *= RUEDA.entra; if (e.est > this.T) d *= .12; if (a && !magic) d *= a; if (e.esc > 0) { const k = e.escT > this.T ? Math.min(e.esc, d) : e.esc; e.esc -= k; if (e.escT > this.T) d -= k; } e.hp -= d; }
  best(t, g, skip = []) { const air = TORRES[t.k].air; let b = null; for (const e of this.en) { if (e.hp <= 0 || e.bajo || skip.includes(e) || (ENEMIGOS[e.k].fly && !air)) continue; const p = this.at(e); if (!this.dentro(p.x, p.y)) continue; if (Math.hypot(p.x - t.x, p.y - t.y) < g && (!b || this.left(e) < this.left(b))) b = e; } return b; }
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
    if (t.mudo > this.T) { t.beams = null; return; } if (t.k === 'cuartel') return; if (t.k === 'hielo') return this.aimHielo(t, dt); if (t.k === 'arbol') return this.aimArbol(t, dt); if (t.k === 'hongo') return this.aimHongo(t, dt); if (t.k === 'cristal') return this.aimCristal(t, dt);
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
    if (!this.over) this.patrulla(dt);
    for (const e of this.en) { const E = ENEMIGOS[e.k]; e.goo -= dt; e.frio = (e.frio || 0) - dt; e.hit -= dt; e.ven -= dt; e.imm -= dt; e.root -= dt; e.nocura = (e.nocura || 0) - dt;
      if (e.ven > 0) { this.hurt(e, e.vd * dt, 1); if ((e.bu = (e.bu || 0) - dt) < 0) { e.bu = .22; const p = this.at(e); fx.push({ k: 'spore', x: p.x + (rnd(T * 7) - .5) * .4, y: p.y - .25, vx: (rnd(T * 3) - .5) * .2, vy: -.45, t: 0, l: .6 }); } }
      if (E.rush) { e.rt = (e.rt ?? 2 + rnd(e.id) * E.rush) - dt; if (e.rt < 0) e.rt = E.rush; e.run = e.rt > E.rush - .7; }
      if (E.heal && (e.ht = (e.ht ?? 1.5) - dt) < 0) { e.ht = 2; const p = this.at(e); fx.push({ k: 'heal', x: p.x, y: p.y, t: 0, l: .6 }); for (const o of this.en) if (o !== e && !ENEMIGOS[o.k].boss && !(o.nocura > 0)) { const q = this.at(o); if (Math.hypot(q.x - p.x, q.y - p.y) < 1.6) o.hp = Math.min(o.max, o.hp + o.max * E.heal); } }
      if (this.especial(e, E, dt)) continue;
      if (!this.combate(e, dt) && e.root <= 0) e.d += (e.run ? 2 : 1) * (e.furia > T ? AULLIDO.vel : 1) * (e.rod > T ? RUEDA.vel : 1) * E.speed * Math.min(e.goo > 0 ? e.gooF : 1, e.frio > 0 ? e.frioF : 1) * (e.ven > 0 ? e.vf : 1) * dt;
      if (!E.fly && !e.para && e.root <= 0 && (e.st = (e.st || 0) - dt) < 0) { e.st = .17; const p = this.at(e); fx.push({ k: 'dust', x: p.x + (rnd(T * 9) - .5) * .3, y: p.y + .16, vx: (rnd(T * 5) - .5) * .25, vy: -.16, t: 0, l: .65 }); } }
    this.pegajoso(dt); this.enjambre(dt);
    if (!this.over) for (const t of this.TS) this.aim(t, dt);
    for (const s of this.shots) { s.t += dt / (s.bow ? .18 : s.hielo ? .24 : .4); const k = Math.min(1, s.t); if (s.e.hp > 0 && !s.e.gone) { const p = this.body(s.e); s.tx = p.x; s.ty = p.y; } s.x = s.sx + (s.tx - s.sx) * k; s.y = s.sy + (s.ty - s.sy) * k - (s.bow || s.hielo ? 0 : Math.sin(k * Math.PI) * .45);
      if (k < 1) continue;
      if (s.hielo) this.llegaHielo(s); else if (this.esquiva(s.e)) continue; else if (s.bow) { if (s.e.hp > 0) { this.hurt(s.e, s.L.dmg * (s.x2 ? 2 : 1) * (s.L.pierce ? 1 : ENEMIGOS[s.e.k].puas || ENEMIGOS[s.e.k].tapa || 1), s.L.pierce); s.e.hit = .07; } if (s.x2) fx.push({ k: 'doble', x: s.tx, y: s.ty, t: 0, l: .35 }); for (let i = 0; i < 4; i++) fx.push({ k: 'chip', x: s.tx, y: s.ty, vx: Math.cos(i * 1.6) * 1.1, vy: -1 + Math.sin(i * 2.1) * .6, t: 0, l: .25 }); }
      else { this.ev.push('splat'); for (const o of this.en) { if (ENEMIGOS[o.k].fly) continue; const q = this.body(o), l = Math.hypot(q.x - s.tx, q.y - s.ty); if (l < s.L.area) { this.hurt(o, s.L.dmg * (o === s.e ? 1 : .7)); o.goo = s.L.slowT; o.gooF = ENEMIGOS[o.k].boss ? .8 : s.L.slow; o.hit = .09; } }
        if (s.L.charco) { const g = this.suelo(s.e, s), r = s.L.area * .75, c = this.charcos.find(c => Math.hypot(c.x - g.x, c.y - g.y) < .45); if (c) Object.assign(c, { t: Math.min(c.t, .3), l: s.L.charco, r: Math.max(c.r, r), f: Math.min(c.f, s.L.pega) }); else this.charcos.push({ x: g.x, y: g.y, r, f: s.L.pega, t: 0, l: s.L.charco }); }
        if (s.L.abejas) for (let i = 0; i < s.L.abejas && this.abejas.filter(a => a.k === s.k).length < 5; i++) this.abejas.push({ k: s.k, x: s.tx, y: s.ty - .2, t: 0, l: 5, d: s.L.picada, a: i * 2.6 + T, e: null });
        fx.push({ k: 'goo', x: s.tx, y: s.ty + .15, t: 0, l: 1.6, z: s.L.area / .85 }); for (let i = 0; i < 9; i++) fx.push({ k: 'd', x: s.tx, y: s.ty, vx: Math.cos(i * .7) * 1.3, vy: -1.4 + Math.sin(i * 2.1), t: 0, l: .45 }); } }
    for (const e of this.en.slice()) { const E = ENEMIGOS[e.k], p = this.body(e);
      if (e.hp <= 0) { if (e.ven > 0 && e.con) this.contagia(e); this.gold += E.gold; this.kills++; this.ev.push(E.boss ? 'boss' : 'pop'); fx.push({ k: 'cae', x: this.at(e).x, y: this.at(e).y, e: e.k, look: e.look || 1, t: 0, l: E.boss ? 2 : 1.15 }); fx.push({ k: 'gold', x: p.x, y: p.y - .3, vx: 0, vy: -.7, t: 0, l: .8, n: E.gold });
        for (let i = 0; i < 8; i++) fx.push({ k: 'puff', x: p.x, y: p.y, vx: Math.cos(i * .79) * .9 * E.size, vy: Math.sin(i * .79) * .7 - .3, t: 0, l: .5 }); for (let i = 0; i < (E.carry || 0); i++) this.spawn('rata', e.lane, e.d - .35 + i * .3); }
      else if (this.left(e) < .8) { e.gone = true; this.lives = Math.max(0, this.lives - E.hurt); if (E.roba) this.gold = Math.max(0, this.gold - E.roba); this.ev.push('leak'); fx.push({ k: 'heart', x: this.end[0], y: this.end[1] - 1.2, vx: 0, vy: -.6, t: 0, l: 1, n: E.hurt }); if (!this.lives && !this.over) { this.over = 'lost'; this.ev.push('lost'); } } }
    this.en = this.en.filter(e => e.hp > 0 && !e.gone); this.shots = this.shots.filter(s => s.t < 1);
    for (const f of fx) { f.t += dt; if (f.vx != null) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.k === 'd') f.vy += 6 * dt; } } this.fx = fx.filter(f => f.t < f.l);
    if (!this.clear && !this.over && !this.queue.length && !this.en.length) { this.clear = true; if (this.wave === this.olas.length) { this.over = 'won'; this.ev.push('won'); } else { this.gold += this.bonus(); this.ev.push('clear'); } }
  }
  // el zorro se tira al lado y el disparo se pierde
  esquiva(e) { const E = ENEMIGOS[e.k]; if (!E.esquiva || e.hp <= 0 || e.gone || e.root > 0 || (e.esq || 0) > this.T) return false; e.esq = this.T + E.esquiva; e.rol = this.T; return true; }
  // lo propio de cada monstruo nuevo. Devuelve true mientras no puede caminar
  especial(e, E, dt) {
    const T = this.T;
    if (E.puas && !e.bo2 && e.hp < e.max * .6) e.bo2 = T + 1.6; if (e.bo2 > T) return true;
    if (E.cava) { if (e.tun == null) { e.sig = (e.sig ?? 2 + rnd(e.id) * E.cava) - dt; if (e.sig < 0 && !e.blq && e.root <= 0 && this.left(e) > 4) e.tun = T; }
      if (e.tun != null) { const q = T - e.tun; if (q < .6) return true; if (q < 2.6 && this.left(e) > 1.6) { e.bajo = true; if (e.blq) { this.suelta(e.blq); e.blq = null; } e.goo = e.root = e.frio = 0; e.d += E.speed * 1.3 * dt; return true; } if (e.bajo) { e.bajo = false; e.sube = T; } if (T - e.sube < .5) return true; e.tun = null; e.sig = E.cava; } }
    if (E.aulla) { e.sig = (e.sig ?? 4) - dt; if (e.sig < 0 && e.root <= 0) { e.sig = E.aulla; e.au = T; e.oyo = false; } if (e.au != null && T - e.au < 1.2) { if (!e.oyo && T - e.au > .5) { e.oyo = true; const p = this.at(e); this.ev.push('boss'); this.fx.push({ k: 'onda', x: p.x, y: p.y, r: AULLIDO.r, t: 0, l: .8, c: '#ff9b3a' }); for (const o of this.en) { const q = this.at(o); if (o !== e && Math.hypot(q.x - p.x, q.y - p.y) < AULLIDO.r) o.furia = T + AULLIDO.dura; } } return true; } }
    if (E.piedra) { e.sig = (e.sig ?? 1.5 + rnd(e.id) * E.piedra) - dt; if (e.sig < 0 && this.dentro(...Object.values(this.at(e)))) { e.sig = E.piedra; e.est = T + 1.5; } if (e.est > T) return true; }
    if (E.bebe) { if (e.beb == null && e.hp > 0 && e.hp < e.max * .4) { e.beb = T; this.ev.push('boss'); } if (e.hp > 0 && T - e.beb < 2) { e.hp = Math.min(e.max, e.hp + e.max * E.bebe / 2 * dt); return true; } }
    if (E.zafa) { if (e.para && !e.zf) e.zf = T; if (e.zf && !e.lib) { if (T - e.zf < .55) return true; e.lib = T + 2.4; this.libera(e); } }
    if (E.rueda) { e.sig = (e.sig ?? 2 + rnd(e.id) * E.rueda) - dt; if (e.sig < 0 && e.root <= 0 && this.left(e) > 2.5) { e.sig = E.rueda; e.rd = T; e.rod = T + RUEDA.dura; this.libera(e); } }
    if (E.hipno) { e.sig = (e.sig ?? 4) - dt; const p = this.at(e), S = this.tropa.filter(u => u.hp > 0 && Math.hypot(u.x - p.x, u.y - p.y) < HIPNO.r); if (e.sig < 0 && e.root <= 0 && S.length) { e.sig = E.hipno; e.hi = T; e.oyo = false; }
      if (e.hi != null && T - e.hi < 1.2) { if (!e.oyo && T - e.hi > .5) { e.oyo = true; this.ev.push('boss'); this.fx.push({ k: 'onda', x: p.x, y: p.y, r: HIPNO.r, t: 0, l: .8, c: '#ffc83a' }); for (const u of S) { u.dorm = T + HIPNO.dura; u.ruta = []; this.suelta(u); } } return true; } }
    if (E.escudo) { e.sig = (e.sig ?? 1 + rnd(e.id) * 2) - dt; if (e.sig < 0 && e.root <= 0 && !e.para) { const p = this.at(e), S = this.en.filter(o => o !== e && o.hp > 0 && !ENEMIGOS[o.k].boss && !ENEMIGOS[o.k].escudo && !(o.esc > 0 && o.escT > T) && (q => Math.hypot(q.x - p.x, q.y - p.y) < ESCUDO.r)(this.at(o))); if (S.length) { e.sig = E.escudo; e.es = T; this.fx.push({ k: 'onda', x: p.x, y: p.y, r: ESCUDO.r, t: 0, l: .7, c: '#6fe3ea' }); for (const o of S) { o.esc = o.max * ESCUDO.parte; o.escT = T + ESCUDO.dura; } } } if (T - e.es < .7) return true; }
    if (E.corta) { e.sig = (e.sig ?? 1 + rnd(e.id) * 3) - dt; const p = this.at(e); if (e.sig < 0 && e.root <= 0) { const t = this.TS.map(t => [Math.hypot(t.x - p.x, t.y - p.y), t]).filter(q => q[0] < CORTE.r && !(q[1].mudo > T)).sort((a, b) => a[0] - b[0])[0]; if (t) { e.sig = E.corta; e.co = T; e.oyo = false; e.tc = t[1]; } }
      if (T - e.co < .8) { if (!e.oyo && T - e.co > .35) { e.oyo = true; e.tc.mudo = T + CORTE.mudo; this.ev.push('espada'); this.fx.push({ k: 'tajo', x: e.tc.x, y: e.tc.y - .5, m: e.tc.x > p.x ? 1 : -1, t: 0, l: .3, c: '#fff6c8' }); } return true; } }
    if (E.hacha) { const HA = HACHA[e.k]; e.sig = (e.sig ?? 4) - dt; const p = this.at(e), S = this.tropa.filter(u => u.hp > 0 && Math.hypot(u.x - p.x, u.y - p.y) < HA.r), t = this.TS.map(t => [Math.hypot(t.x - p.x, t.y - p.y), t]).filter(q => q[0] < HA.torre).sort((a, b) => a[0] - b[0]).slice(0, HA.n);
      if (e.sig < 0 && e.root <= 0 && (S.length || t.length)) { e.sig = E.hacha; e.ha = T; e.oyo = false; }
      if (e.ha != null && T - e.ha < 1.1) { if (!e.oyo && T - e.ha > .66) { e.oyo = true; this.ev.push('golpe'); this.fx.push({ k: 'onda', x: p.x, y: p.y + .1, r: HA.r, t: 0, l: .6, c: HA.c }); for (const u of S) { u.hp -= HA.dmg * (u.arm || 1); u.golp = .22; u.sin = 0; if (u.hp <= 0) this.muere(u); } for (const q of t) q[1].mudo = T + HA.mudo; } return true; } }
    return false;
  }
  get stars() { const p = this.max - this.lives; return p <= 2 ? 3 : p <= 10 ? 2 : 1; }
}
// ---- pelea: soldados del cuartel, héroe, torre de hielo y árbol guardián. Se agrega a Partida.
// Una unidad frena a un enemigo de tierra poniéndose a su lado; los que vuelan pasan de largo.
const HEROE = { name: 'Guardián de la colmena', info: 'Pelea cuerpo a cuerpo y frena a los enemigos de tierra. Sube de nivel con cada oleada.', hp: 190, dmg: 14, wait: .95, speed: 2.2, vuelve: 14, radio: 1.45,
  golpe: { name: 'Golpe de panal', info: 'Golpea el suelo, aturde a los cercanos y suelta abejas.', wait: 32, r: 1.7, dmg: 45, aturde: 1.2, abejas: 4, picada: 12 } };
const PUESTO = [[-.42, -.14], [.42, -.04], [0, .3]];
Object.assign(Partida.prototype, {
  // ---- caminos: el héroe anda por los senderos
  cercaCamino(x, y) { let b = null, m = 99; for (const R of this.roads) for (const p of R) { if (!this.dentro(p[0], p[1], .2)) continue; const l = Math.hypot(p[0] - x, p[1] - y); if (l < m) { m = l; b = p; } } return [b[0], b[1], m]; },
  ruta(x, y, tx, ty) {
    if (!this.red) { const N = [], V = []; for (const R of this.roads) { let a = -1; for (let i = 0; i < R.length; i += 5) { if (!this.dentro(R[i][0], R[i][1], .3)) continue; N.push(R[i]); V.push([]); const k = N.length - 1; if (a >= 0) { V[a].push(k); V[k].push(a); } a = k; } } for (let i = 0; i < N.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(N[i][0] - N[j][0], N[i][1] - N[j][1]) < .4) { V[i].push(j); V[j].push(i); } this.red = { N, V }; }
    const { N, V } = this.red, d = (i, X, Y) => Math.hypot(N[i][0] - X, N[i][1] - Y), cerca = (X, Y) => { let b = 0; for (let i = 1; i < N.length; i++) if (d(i, X, Y) < d(b, X, Y)) b = i; return b; }, a = cerca(x, y), z = cerca(tx, ty), C = N.map(() => 1e9), P = [], F = new Set([a]); C[a] = 0;
    if (Math.hypot(tx - x, ty - y) < 1) return [[tx, ty]];
    while (F.size) { let i = -1; for (const k of F) if (i < 0 || C[k] < C[i]) i = k; F.delete(i); if (i === z) break; for (const j of V[i]) { const c = C[i] + d(i, N[j][0], N[j][1]); if (c < C[j] - 1e-9) { C[j] = c; P[j] = i; F.add(j); } } }
    const o = [[tx, ty]]; for (let i = P[z]; i != null && i !== a; i = P[i]) o.unshift([N[i][0], N[i][1]]); return o; },
  // ---- unidades
  unidad(k, x, y, o) { const u = { k, x, y, hx: x, hy: y, hp: 1, max: 1, cd: .2, at: 9, golp: 0, paso: 0, fila: 1, look: 1, mov: false, sin: 9, e: null, esp: -1, ruta: [], n: this.un = (this.un || 0) + 1, ...o }; this.tropa.push(u); return u; },
  iniciaHeroe(p) { const s = p || (() => { const q = this.at({ lane: 0, d: 6 }); return [q.x, q.y]; })(), m = this.mej.heroe || 0, h = this.heroe = this.unidad('heroe', s[0], s[1], { nivel: 1, base: { hp: HEROE.hp * (m > 0 ? 1.15 : 1), dmg: HEROE.dmg * (m > 1 ? 1.15 : 1), wait: HEROE.wait, vuelve: HEROE.vuelve } }); h.max = h.hp = h.base.hp; h.dmg = h.base.dmg; },
  mueve(x, y) { const h = this.heroe, [a, b, m] = this.cercaCamino(x, y); if (this.over || h.hp <= 0 || m > 1.1) return false; const k = m > .42 ? .42 / m : 1; if (m > .42) { x = a + (x - a) * k; y = b + (y - b) * k; } this.suelta(h); h.ruta = this.ruta(h.x, h.y, x, y); h.hx = x; h.hy = y; this.movio = true; return true; },
  golpe() { const h = this.heroe, G = HEROE.golpe; if (this.over || h.hp <= 0 || h.esp >= 0 || (this.pcd.golpe || 0) > 0) return false; this.pcd.golpe = G.wait * (this.mej.heroe > 2 ? .8 : 1); h.esp = 0; h.dio = false; h.ruta = []; h.hx = h.x; h.hy = h.y; return true; },
  reune(t, x, y) { const [a, b, m] = this.cercaCamino(x, y); if (m > 1 || Math.hypot(a - t.x, b - t.y) > this.st(t).range) return false; t.meta = [+a.toFixed(2), +b.toFixed(2)]; for (const u of this.tropa) if (u.t === t) { this.suelta(u); u.orden = true; } return true; },
  suelta(u) { const e = u.e; u.e = null; if (e && e.blq === u) { e.blq = this.tropa.find(o => o !== u && o.hp > 0 && o.e === e) || null; } },
  libera(e) { for (const u of this.tropa) if (u.e === e) u.e = null; e.blq = null; e.para = false; },
  // busca a quién frenar cerca de su puesto: primero a los que andan sueltos
  busca(u, r) { let b = null, bs = 1e9; for (const e of this.en) { if (e.hp <= 0 || e.gone || e.bajo || e.lib > this.T || e.rod > this.T || ENEMIGOS[e.k].fly || this.left(e) < 1.1) continue; const p = this.at(e); if (!this.dentro(p.x, p.y, .4) || Math.hypot(p.x - u.hx, p.y - u.hy) > r) continue; const s = (e.blq ? 50 : 0) + Math.hypot(p.x - u.x, p.y - u.y) - (ENEMIGOS[e.k].boss ? 1 : 0); if (s < bs) { bs = s; b = e; } } return b; },
  anda(u, x, y, v, dt) { const dx = x - u.x, dy = y - u.y, l = Math.hypot(dx, dy); if (l < .03) return true; const s = Math.min(l, v * dt); u.x += dx / l * s; u.y += dy / l * s; u.paso += s; u.mov = true; if (Math.abs(dx) > .03) u.look = dx > 0 ? 1 : -1; u.fila = Math.abs(dx) * (u.fila ? .85 : 1.2) > Math.abs(dy) ? 0 : dy > 0 ? 1 : 2; return l - s < .03; },
  aturde(e, t, hielo) { if (e.imm > 0) return; e.root = ENEMIGOS[e.k].boss ? t * .35 : t; e.imm = 2.5; if (hielo) e.hielo = this.T + e.root; },
  patrulla(dt) {
    const h = this.heroe, w = Math.max(1, Math.min(10, this.wave)), vida = (u, m) => { u.hp += Math.max(0, m - u.max); u.max = m; u.hp = Math.min(u.hp, m); };
    if (h.nivel !== w) { h.nivel = w; vida(h, h.base.hp * (1 + (w - 1) * .11)); h.dmg = h.base.dmg * (1 + (w - 1) * .11); }
    for (const t of this.TS) if (t.k === 'cuartel') { const L = this.st(t); t.gente ||= [0, 1, 2].map(i => ({ at: this.T + .3 + i * .45, u: null }));
      t.gente.forEach((g, i) => { if (g.u && g.u.hp <= 0) { g.u = null; g.at = this.T + L.vuelve; } if (!g.u && this.T >= g.at) { g.u = this.unidad('soldado', t.x, t.y + .4, { t, i }); g.u.max = g.u.hp = L.vida; t.sale = this.T; } const u = g.u; if (u) { if (u.max !== L.vida) vida(u, L.vida); u.dmg = L.dmg; u.base = L; u.arm = L.escudo; u.hx = t.meta[0] + PUESTO[i][0]; u.hy = t.meta[1] + PUESTO[i][1]; } }); }
    for (const u of this.tropa) {
      u.cd -= dt; u.golp -= dt; u.at += dt; u.sin += dt; u.mov = false; const H = u === h;
      if (u.hp <= 0) { if (H && (u.muerto -= dt) <= 0) { u.hp = u.max; u.e = null; u.ruta = []; u.at = 9; this.dust(u); } continue; }
      if (u.dorm > this.T) { u.at = 9; u.pega = false; continue; }
      if (u.sin > 2 && u.hp < u.max) u.hp = Math.min(u.max, u.hp + u.max * (H ? .07 : .09) * dt);
      if (u.esp >= 0) { u.esp += dt; if (!u.dio && u.esp > .62) { u.dio = true; const G = HEROE.golpe; this.ev.push('golpe'); this.fx.push({ k: 'onda', x: u.x, y: u.y + .1, r: G.r, t: 0, l: .6, c: '#ffd347' }); for (const e of this.en) { if (ENEMIGOS[e.k].fly) continue; const p = this.at(e); if (Math.hypot(p.x - u.x, p.y - u.y) < G.r) { this.hurt(e, G.dmg * (1 + w * .13)); e.hit = .09; this.aturde(e, G.aturde); } } for (let i = 0; i < G.abejas; i++) this.abejas.push({ k: u, x: u.x, y: u.y - .5, t: 0, l: 6, d: G.picada * (1 + w * .12), a: i * 1.6 + this.T, e: null }); } if (u.esp > 1) u.esp = -1; continue; }
      if (u.ruta.length) { u.e && this.suelta(u); const [x, y] = u.ruta[0]; if (this.anda(u, x, y, HEROE.speed, dt)) u.ruta.shift(); continue; }
      if (u.orden) { if (!this.anda(u, u.hx, u.hy, 1.9, dt)) continue; u.orden = false; }
      const R = H ? HEROE.radio : 1.2; let e = u.e;
      if (e) { const p = this.at(e); if (e.hp <= 0 || e.gone || this.left(e) < .9 || Math.hypot(p.x - u.hx, p.y - u.hy) > R + .5 || e.blq !== u && this.en.some(o => o.hp > 0 && !o.blq && !ENEMIGOS[o.k].fly && this.left(o) > 1.1 && (q => q.x > .5 && Math.hypot(q.x - u.hx, q.y - u.hy) < R)(this.at(o)))) { this.suelta(u); e = null; } }
      if (!e && (e = this.busca(u, R) || u.t && this.tropa.find(o => o.t === u.t && o.hp > 0 && o.e && o.e.hp > 0 && !o.e.gone)?.e)) { u.e = e; u.lado = Math.sign(u.x - this.at(e).x) || 1; if (!e.blq) e.blq = u; }
      if (e) { const p = this.at(e), S = ENEMIGOS[e.k].size, n = e.blq === u ? 0 : 1 + u.n % 2, x = p.x + u.lado * (.24 + .24 * S), y = p.y + [.04, .3, -.24][n]; if (this.anda(u, x, y, H ? 2.4 : 2, dt)) { u.mov = false; u.sin = 0; u.look = -u.lado; if (u.cd <= 0) { u.cd = u.base.wait; u.at = 0; u.pega = true; } } }
      else if (this.anda(u, u.hx, u.hy, H ? 2 : 1.6, dt)) u.mov = false;
      if (u.pega && u.at > .24) { u.pega = false; if (e && e.hp > 0) { this.hurt(e, u.dmg); e.hit = .06; this.ev.push('espada'); const p = this.body(e); this.fx.push({ k: 'tajo', x: p.x, y: p.y - .2, m: u.look, t: 0, l: .2, c: H ? '#ffd347' : '#f4ffe0' }); } }
    }
    this.tropa = this.tropa.filter(u => u === h || u.hp > 0 && this.TS.includes(u.t) || (this.suelta(u), false));
  },
  muere(u) { this.ev.push('caeu'); this.fx.push({ k: 'cae', x: u.x, y: u.y, e: u.k, z: u.t ? TALLA[nv(u.t)] : 1, look: u.look, t: 0, l: 1.7 }); u.muerto = u.base.vuelve; this.suelta(u); },
  // el enemigo frenado se queda peleando. Devuelve true si no avanza
  combate(e, dt) {
    const u = e.blq; e.para = false; if (!u) return false; if (u.hp <= 0 || u.e !== e) { e.blq = null; return false; }
    const p = this.at(e); if (Math.hypot(p.x - u.x, p.y - u.y) > .75 + .3 * ENEMIGOS[e.k].size) return false; e.para = true; if (e.root > 0) return true;
    e.pt = (e.pt ?? .5) - dt; if (e.pt < .25 && !e.gp) { e.gp = this.T; }
    if (e.pt <= 0) { e.pt = 1.25; e.gp = 0; u.golp = .22; u.sin = 0; u.hp -= ENEMIGOS[e.k].pega * (1 + (this.wave - 1) * .1) * (u.arm || 1); this.fx.push({ k: 'chip', x: u.x, y: u.y - .4, vx: .6 * -u.look, vy: -.8, t: 0, l: .25 });
      if (u.hp <= 0) this.muere(u); }
    return e.para; },
  // ---- torre de hielo: rayo de escarcha que enfría; desde el nivel 3 cada cuarto hechizo congela
  aimHielo(t, dt) {
    const L = this.st(t); t.cd -= dt; t.flip += Math.sign(t.face - t.flip) * Math.min(Math.abs(t.face - t.flip), dt * 13);
    if (t.fire < 0) { t.tgt = this.best(t, L.range); if (!t.tgt) return; t.face = this.body(t.tgt).x >= t.x ? 1 : -1; if (t.cd <= 0) { t.fire = 0; t.shot = false; } return; }
    t.fire += dt; if (!t.shot && t.fire > .42) { t.shot = true; if (!t.tgt || t.tgt.hp <= 0 || t.tgt.gone) t.tgt = this.best(t, L.range); if (t.tgt) { const m = VARA(t), p = this.body(t.tgt); t.nf = (t.nf || 0) + 1; this.shots.push({ hielo: true, x: m.x, y: m.y, sx: m.x, sy: m.y, tx: p.x, ty: p.y, t: 0, e: t.tgt, L, x2: L.cuarto && t.nf % 4 === 0, k: t }); this.ev.push('hielo'); } }
    if (t.fire > .95) { t.fire = -1; t.cd = L.wait; } },
  llegaHielo(s) { const L = s.L; this.fx.push({ k: 'escarcha', x: s.tx, y: s.ty, r: L.area || .45, t: 0, l: .5 });
    for (const e of this.en) { const q = this.body(e); if (e !== s.e && (!L.area || Math.hypot(q.x - s.tx, q.y - s.ty) > L.area) || e.hp <= 0) continue; this.hurt(e, L.dmg * (e === s.e ? 1 : .8), L.pierce); e.hit = .06; e.frio = L.slowT; e.frioF = ENEMIGOS[e.k].boss ? .85 : L.slow; if (L.congela) this.aturde(e, L.congela, 1); else if (s.x2) this.aturde(e, .8, 1); } },
  // ---- árbol guardián: puñetazo al suelo que golpea a todos los cercanos
  aimArbol(t, dt) {
    const L = this.st(t); t.cd -= dt; if (t.fire < 0) { const e = t.cd <= 0 && this.best(t, L.range - .15); if (e) { t.fire = 0; t.shot = false; t.face = t.flip = this.at(e).x >= t.x ? 1 : -1; } return; }
    t.fire += dt; if (!t.shot && t.fire > .66) { t.shot = true; t.nf = (t.nf || 0) + 1; this.ev.push('golpe'); this.fx.push({ k: 'onda', x: t.x, y: t.y + .15, r: L.range, t: 0, l: .55, c: L.cura ? '#a6f06a' : '#e9c58a' });
      for (const e of this.en) { if (ENEMIGOS[e.k].fly) continue; const p = this.at(e); if (Math.hypot(p.x - t.x, p.y - t.y) > L.range + .15) continue; this.hurt(e, L.dmg); e.hit = .08; if (L.aturde) this.aturde(e, L.aturde); else if (L.tercer && t.nf % 3 === 0) this.aturde(e, .5); }
      if (L.cura) for (const u of this.tropa) if (u.hp > 0 && u.hp < u.max && Math.hypot(u.x - t.x, u.y - t.y) < L.range + .8) { u.hp = Math.min(u.max, u.hp + u.max * L.cura); this.fx.push({ k: 'cura', x: u.x, y: u.y - .5, vx: 0, vy: -.6, t: 0, l: .7 }); } }
    if (t.fire > 1.3) { t.fire = -1; t.cd = L.wait; } }
});
const TALLA = [.82, .9, .98, 1.08];
// punta de la vara del hechicero
const VARA = t => { const S = 1.75 * u * fg(t); return { x: t.x + t.face * 146 * S, y: piso(t) - 158 * S }; };
if (typeof module !== 'undefined') module.exports = { LLEVA, MAPAS, HEROE, TORRES, ENEMIGOS, OLEADAS, DIFICULTAD, PODERES, MEJORAS, Partida, near };
