import { crearJuego } from './juego.js';

const slime = document.querySelector('#slime');
const boton = document.querySelector('#empezar');
const golpes = document.querySelector('#golpes');
const tiempo = document.querySelector('#tiempo');
const record = document.querySelector('#record');
const mensaje = document.querySelector('#mensaje');

const juego = crearJuego(localStorage);
let reloj;

function pintar() {
  const e = juego.estado();
  golpes.textContent = e.puntos;
  tiempo.textContent = e.quedan;
  record.textContent = e.record;
}

boton.addEventListener('click', () => {
  const anterior = juego.estado().record;
  juego.empezar();
  boton.disabled = true;
  slime.disabled = false;
  mensaje.textContent = '¡Golpea al slime!';
  pintar();
  reloj = setInterval(() => {
    const termino = juego.tic();
    pintar();
    if (termino) {
      clearInterval(reloj);
      boton.disabled = false;
      slime.disabled = true;
      const e = juego.estado();
      mensaje.textContent = e.record > anterior
        ? `¡NUEVO RÉCORD! ${e.puntos} golpes`
        : `${e.puntos} golpes. Récord: ${e.record}`;
      mensaje.classList.toggle('record', e.record > anterior);
    }
  }, 1000);
});

slime.addEventListener('click', () => {
  juego.golpear();
  pintar();
  slime.classList.remove('golpe');
  void slime.offsetWidth; // reinicia la animación
  slime.classList.add('golpe');
});

pintar();
