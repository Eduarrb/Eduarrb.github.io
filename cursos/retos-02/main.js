import { crearJuego } from './juego.js';

const DIBUJO = { piedra: '✊', papel: '✋', tijera: '✌️' };
const NOMBRE = { piedra: 'Piedra', papel: 'Papel', tijera: 'Tijera' };

const botones = document.querySelectorAll('[data-eleccion]');
const tuMano = document.querySelector('#tu-mano span');
const pcMano = document.querySelector('#pc-mano span');
const puntosTu = document.querySelector('#puntos-tu');
const puntosPc = document.querySelector('#puntos-pc');
const empates = document.querySelector('#empates');
const mensaje = document.querySelector('#mensaje');
const otra = document.querySelector('#otra');

// () => Math.random() para que la computadora use siempre el azar del navegador
const juego = crearJuego(() => Math.random());

function pintar() {
  const e = juego.estado();
  puntosTu.textContent = e.tu;
  puntosPc.textContent = e.pc;
  empates.textContent = e.empates;
  botones.forEach((b) => { b.disabled = e.terminado; });
  otra.hidden = !e.terminado;
}

function animar(span) {
  const caja = span.parentElement;
  caja.classList.remove('sale');
  void caja.offsetWidth; // reinicia la animación
  caja.classList.add('sale');
}

botones.forEach((boton) => {
  boton.addEventListener('click', () => {
    const ronda = juego.jugar(boton.dataset.eleccion);
    if (!ronda) return;
    tuMano.textContent = DIBUJO[ronda.tu];
    pcMano.textContent = DIBUJO[ronda.pc];
    animar(tuMano);
    animar(pcMano);

    const e = juego.estado();
    mensaje.className = ronda.resultado;
    if (e.campeon === 'tu') mensaje.textContent = '¡GANASTE LA PARTIDA! 🏆';
    else if (e.campeon === 'pc') mensaje.textContent = 'El esqueleto gana la partida 💀';
    else if (ronda.resultado === 'tu') mensaje.textContent = `¡Ganas! ${NOMBRE[ronda.tu]} le gana a ${NOMBRE[ronda.pc].toLowerCase()}.`;
    else if (ronda.resultado === 'pc') mensaje.textContent = `Pierdes. ${NOMBRE[ronda.pc]} le gana a ${NOMBRE[ronda.tu].toLowerCase()}.`;
    else mensaje.textContent = 'Empate. Otra vez.';
    pintar();
  });
});

otra.addEventListener('click', () => {
  juego.reiniciar();
  tuMano.textContent = '❔';
  pcMano.textContent = '❔';
  mensaje.className = '';
  mensaje.textContent = 'Elige: piedra, papel o tijera.';
  pintar();
});

pintar();
