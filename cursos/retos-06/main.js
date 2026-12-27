import { crearMemoria } from './juego.js';

const tablero = document.querySelector('#tablero');
const aviso = document.querySelector('#aviso');
const intentosTxt = document.querySelector('#intentos');
const parejasTxt = document.querySelector('#parejas');
const recordTxt = document.querySelector('#record');

// () => Math.random() para que el barajado use siempre el azar del navegador
const juego = crearMemoria(() => Math.random());
let record = Number(localStorage.getItem('memoria-record')) || 0; // menos intentos = mejor

// Crea los 16 botones una sola vez; después solo se cambian sus clases
const botones = Array.from({ length: 16 }, (_, i) => {
  const b = document.createElement('button');
  b.className = 'carta';
  b.setAttribute('aria-label', `Carta ${i + 1}`);
  b.innerHTML = '<span class="giro"><span class="dorso">?</span><span class="cara"></span></span>';
  b.addEventListener('click', () => clic(i));
  tablero.append(b);
  return b;
});

function dibujar() {
  const e = juego.estado();
  e.cartas.forEach((c, i) => {
    botones[i].querySelector('.cara').textContent = c.simbolo;
    botones[i].classList.toggle('volteada', c.estado === 'volteada');
    botones[i].classList.toggle('pareja', c.estado === 'pareja');
  });
  intentosTxt.textContent = e.intentos;
  parejasTxt.textContent = e.parejas;
  recordTxt.textContent = record || '–';
}

function clic(i) {
  const resultado = juego.voltear(i);
  if (resultado === 'nada' && juego.estado().cartas[i].estado === 'oculta') {
    botones[i].classList.remove('ignorada'); void botones[i].offsetWidth; botones[i].classList.add('ignorada');
  }
  dibujar();
  if (resultado === 'fallo') {
    const malas = botones.filter((b) => b.classList.contains('volteada'));
    setTimeout(() => malas.forEach((b) => b.classList.add('fallo')), 400);
    // Un segundo para verlas, y vuelven a ocultarse
    setTimeout(() => {
      malas.forEach((b) => b.classList.remove('fallo'));
      juego.ocultar();
      dibujar();
    }, window.espera || 1000);
  }
  if (juego.estado().gano) setTimeout(ganar, 500);
}

function ganar() {
  const { intentos } = juego.estado();
  const nuevo = !record || intentos < record;
  if (nuevo) {
    record = intentos;
    localStorage.setItem('memoria-record', record);
  }
  dibujar();
  aviso.innerHTML = `<big>¡GANASTE!</big>${intentos} intentos${nuevo ? ' · ¡nuevo récord!' : ''}<button>Otra partida</button>`;
  aviso.hidden = false;
  aviso.querySelector('button').onclick = otra;
}

function otra() {
  aviso.hidden = true;
  juego.reiniciar();
  dibujar();
}

// Solo para grabar los videos
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
window.reiniciar = otra;
window.verTodas = (si = true) => botones.forEach((b) => b.classList.toggle('volteada', si));
window.donde = () => {
  const m = {};
  juego.estado().cartas.forEach((c, i) => (m[c.simbolo] ??= []).push(i));
  return Object.values(m);
};
window.clic = clic;
// Juega una lista de cartas, una cada `ms` milisegundos
window.jugar = async (lista, ms = 700) => { for (const i of lista) { clic(i); await pausa(ms); } };
// Una partida: `fallos` intentos fallidos primero y luego todas las parejas
window.partida = async (fallos = 1, ms = 600) => {
  const p = window.donde();
  for (let k = 0; k < fallos; k++) {
    await window.jugar([p[k][0], p[k + 1][0]], ms);
    await pausa((window.espera || 1000) + 100);
  }
  for (const [a, b] of p) if (!juego.estado().cartas[a].estado.startsWith('pareja')) await window.jugar([a, b], ms);
};

dibujar();
