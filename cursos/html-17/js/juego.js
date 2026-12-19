// El juego dentro del <canvas>. Esto es JavaScript (lo veremos en su curso); la lección 17 es el HTML.
const lienzo = document.getElementById('pantalla');
const ctx = lienzo.getContext('2d');
const T = 20;                                   // tamaño de cada baldosa, en píxeles del lienzo
const COLUMNAS = lienzo.width / T, FILAS = lienzo.height / T;
const nivel = Number(new URLSearchParams(location.search).get('nivel') ?? 1);
const COLORES = { 1: ['#2a2030', '#241b2a'], 2: ['#1d2b2a', '#182423'], 3: ['#33201a', '#2b1a15'] }[nivel] ?? ['#2a2030', '#241b2a'];
const MONEDAS = {
  1: [[3, 2], [7, 6], [12, 3], [14, 6], [9, 2]],
  2: [[2, 6], [5, 3], [8, 6], [11, 2], [13, 5]],
  3: [[4, 4], [6, 2], [10, 5], [12, 2], [14, 4]],
}[nivel] ?? [];

const imagen = (src) => Object.assign(new Image(), { src });
const sprites = { caballero: imagen('img/caballero.png'), esqueleto: imagen('img/esqueleto.png') };
const inicio = { x: 1, y: 4 };
const heroe = { ...inicio };
const enemigo = { x: 8, y: 4, dx: 1, t: 0 };
let monedas = MONEDAS.map(([x, y]) => ({ x, y, viva: true }));
let tiempo = 0;

const libre = (x, y) => x > 0 && y > 0 && x < COLUMNAS - 1 && y < FILAS - 1;
function mover(dx, dy) {
  if (libre(heroe.x + dx, heroe.y + dy)) { heroe.x += dx; heroe.y += dy; }
  for (const m of monedas) if (m.viva && m.x === heroe.x && m.y === heroe.y) m.viva = false;
  if (monedas.every((m) => !m.viva)) setTimeout(() => (monedas = MONEDAS.map(([x, y]) => ({ x, y, viva: true }))), 1200);
}
const TECLAS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
addEventListener('keydown', (e) => {
  const paso = TECLAS[e.key];
  if (!paso) return;
  e.preventDefault();
  mover(...paso);
});
lienzo.addEventListener('pointerdown', () => focus());

function dibujar() {
  tiempo++;
  // El suelo y los muros
  for (let y = 0; y < FILAS; y++) for (let x = 0; x < COLUMNAS; x++) {
    ctx.fillStyle = libre(x, y) ? COLORES[(x + y) % 2] : '#4a4152';
    ctx.fillRect(x * T, y * T, T, T);
  }
  // Las monedas, que brillan
  for (const m of monedas) if (m.viva) {
    ctx.fillStyle = tiempo % 40 < 20 ? '#ffd54a' : '#ffb347';
    ctx.beginPath(); ctx.arc(m.x * T + T / 2, m.y * T + T / 2, 5, 0, Math.PI * 2); ctx.fill();
  }
  // El esqueleto va y viene
  if (++enemigo.t % 30 === 0) {
    if (!libre(enemigo.x + enemigo.dx, enemigo.y) || enemigo.x + enemigo.dx > 12 || enemigo.x + enemigo.dx < 4) enemigo.dx *= -1;
    enemigo.x += enemigo.dx;
  }
  if (enemigo.x === heroe.x && enemigo.y === heroe.y) Object.assign(heroe, inicio);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprites.esqueleto, enemigo.x * T, enemigo.y * T, T, T);
  ctx.drawImage(sprites.caballero, heroe.x * T, heroe.y * T, T, T);
  // El marcador
  const total = MONEDAS.length, faltan = monedas.filter((m) => m.viva).length;
  ctx.fillStyle = '#f3e6c8'; ctx.font = 'bold 10px monospace'; ctx.textBaseline = 'top';
  ctx.fillText(`NIVEL ${nivel}   MONEDAS ${total - faltan}/${total}`, 6, 5);
  if (!document.hasFocus()) {
    ctx.fillStyle = '#0c070cbb'; ctx.fillRect(0, lienzo.height - 24, lienzo.width, 24);
    ctx.fillStyle = '#ffd54a'; ctx.fillText('HAZ CLIC Y USA LAS FLECHAS', 85, lienzo.height - 16);
  }
  requestAnimationFrame(dibujar);
}
dibujar();
