// Corre antes que el juego: pone la portada en su lugar desde el primer instante y muestra el avance de la carga.
{
  const e = i => document.getElementById(i), M = @MEDIDAS@;
  window.pintaPortada = () => {
    const W = innerWidth, H = innerHeight, gira = H > W && W <= 820, w = gira ? H : W, h = gira ? W : H, a = e('app'), P = e('portada');
    a.style.width = w + 'px'; a.style.height = h + 'px'; a.style.transform = gira ? 'translateX(' + h + 'px) rotate(90deg)' : 'none'; a.classList.toggle('girado', gira); a.classList.toggle('bajo', h < 520);
    // el dibujo llena la pantalla sin cortar al héroe (izquierda) ni el cielo; título y botón van centrados en lo que queda libre a su derecha
    const z = Math.max(w / M[0], h / M[1]), A = M[0] * z, B = M[1] * z, x = Math.min(0, Math.max(w - A, -A * .09)), y = (h - B) * .3, libre = Math.max(x + A * .44, w * .38), I = e('pimg');
    P.style.setProperty('--x', (libre + w) / 2 + 'px'); P.style.setProperty('--w', (w - libre) * .94 + 'px'); P.style.backgroundSize = A + 'px ' + B + 'px'; P.style.backgroundPosition = x + 'px ' + y + 'px';
    if (I) { I.style.left = x + 'px'; I.style.top = y + 'px'; I.style.width = A + 'px'; I.style.height = B + 'px'; }
  };
  window.avance = p => { e('pc').textContent = 'Cargando ' + Math.round(p * 100) + '%'; };
  // algo falló: el botón sirve para probar otra vez
  window.reintenta = f => { const b = e('comenzar'), antes = b.onclick; e('pc').textContent = 'Toca para reintentar'; b.disabled = false; b.onclick = () => { b.onclick = antes; b.disabled = true; f(); }; };
  addEventListener('resize', pintaPortada); pintaPortada();
  // si la página se cortó a medias, el juego nunca parte
  addEventListener('load', () => { if (!window.arranco) reintenta(() => location.reload()); });
}
