import { crearSnake, TAM, DIRECCIONES } from './juego.js';

const lienzo = document.querySelector('#lienzo');
const ctx = lienzo.getContext('2d');
const CASILLA = lienzo.width / TAM; // 400 / 20 = 20 píxeles
const puntosTxt = document.querySelector('#puntos');
const recordTxt = document.querySelector('#record');
const aviso = document.querySelector('#aviso');

// () => Math.random() para que la comida use siempre el azar del navegador
const juego = crearSnake(() => Math.random());
let reloj = null;
let record = Number(localStorage.getItem('snake-record')) || 0;

function dibujar() {
  const e = juego.estado();
  ctx.clearRect(0, 0, lienzo.width, lienzo.height);
  // La comida: una manzana en su casilla
  ctx.font = `${CASILLA}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🍎', e.comida.x * CASILLA + CASILLA / 2, e.comida.y * CASILLA + CASILLA / 2 + 1);
  // La serpiente: cada parte es un cuadrado; la cabeza, más clara
  e.serpiente.forEach((p, i) => {
    ctx.fillStyle = i === 0 ? '#a7f3a0' : '#4ade80';
    ctx.fillRect(p.x * CASILLA + 1, p.y * CASILLA + 1, CASILLA - 2, CASILLA - 2);
  });
  puntosTxt.textContent = e.puntos;
  recordTxt.textContent = record;
}

function tic() {
  if (window.piloto) piloto();
  juego.paso();
  const e = juego.estado();
  if (e.puntos > record) {
    record = e.puntos;
    localStorage.setItem('snake-record', record);
  }
  dibujar();
  if (!e.vivo) {
    clearInterval(reloj);
    reloj = null;
    aviso.innerHTML = `<big>GAME OVER</big>${e.puntos} puntos · pulsa una flecha para otra`;
    aviso.hidden = false;
  }
}

function empezar() {
  if (reloj) return;
  if (!juego.estado().vivo) juego.reiniciar();
  aviso.hidden = true;
  reloj = setInterval(tic, window.ritmo || 120);
}

const TECLAS = { ArrowUp: 'arriba', ArrowDown: 'abajo', ArrowLeft: 'izquierda', ArrowRight: 'derecha',
  w: 'arriba', s: 'abajo', a: 'izquierda', d: 'derecha' };

document.addEventListener('keydown', (evento) => {
  const dir = TECLAS[evento.key];
  if (!dir) return;
  evento.preventDefault();
  juego.girar(dir);
  empezar();
});

document.querySelectorAll('.flechas button').forEach((b) =>
  b.addEventListener('click', () => { juego.girar(b.dataset.dir); empezar(); }));

// Solo para grabar los videos: juega sola, hacia la manzana y sin chocar
function piloto() {
  const e = juego.estado();
  const cabeza = e.serpiente[0];
  const libre = (c) => c.x >= 0 && c.y >= 0 && c.x < TAM && c.y < TAM &&
    !e.serpiente.slice(0, -1).some((p) => p.x === c.x && p.y === c.y);
  const opciones = Object.entries(DIRECCIONES)
    .map(([dir, d]) => ({ dir, c: { x: cabeza.x + d.x, y: cabeza.y + d.y } }))
    .filter((o) => libre(o.c))
    .sort((a, b) => (Math.abs(a.c.x - e.comida.x) + Math.abs(a.c.y - e.comida.y)) -
      (Math.abs(b.c.x - e.comida.x) + Math.abs(b.c.y - e.comida.y)));
  if (window.piloto === 'chocar' && e.puntos >= 4) return; // para el clip del choque: sigue derecho
  if (opciones.length) juego.girar(opciones[0].dir);
}
window.empezar = empezar;
window.reiniciar = () => { juego.reiniciar(); dibujar(); };

dibujar();
