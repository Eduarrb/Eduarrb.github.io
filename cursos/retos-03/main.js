import { crearJuego, leerNumero, MIN, MAX } from './juego.js';

const formulario = document.querySelector('#formulario');
const entrada = document.querySelector('#numero');
const boton = document.querySelector('#probar');
const mensaje = document.querySelector('#mensaje');
const cofre = document.querySelector('#cofre');
const antorchas = document.querySelectorAll('.antorcha');
const tramo = document.querySelector('#tramo');
const desdeTxt = document.querySelector('#desde');
const hastaTxt = document.querySelector('#hasta');
const marcas = document.querySelector('#marcas');
const otra = document.querySelector('#otra');

// () => Math.random() para que el secreto use siempre el azar del navegador
const juego = crearJuego(() => Math.random());

const posicion = (n) => ((n - MIN) / (MAX - MIN)) * 100;

function pintar() {
  const e = juego.estado();
  antorchas.forEach((a, i) => a.classList.toggle('apagada', i >= e.quedan));
  tramo.style.left = `${posicion(e.desde)}%`;
  tramo.style.width = `${posicion(e.hasta) - posicion(e.desde)}%`;
  desdeTxt.textContent = e.desde;
  hastaTxt.textContent = e.hasta;
  marcas.innerHTML = e.historial
    .map((h, i) => {
      const ultima = i === e.historial.length - 1;
      return `<span class="marca ${h.resultado}${ultima ? ' ultima' : ''}" style="left:${posicion(h.numero)}%">${ultima ? h.numero : ''}</span>`;
    })
    .join('');
  cofre.classList.toggle('abierto', e.ganado);
  entrada.disabled = boton.disabled = e.terminado;
  otra.hidden = !e.terminado;
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const numero = leerNumero(entrada.value);
  if (numero === null) {
    mensaje.className = 'error';
    mensaje.textContent = `Escribe un número entero del ${MIN} al ${MAX}.`;
    entrada.select();
    return;
  }
  const ronda = juego.adivinar(numero);
  const e = juego.estado();
  mensaje.className = ronda.resultado;
  if (e.ganado) mensaje.textContent = `¡Era el ${numero}! Cofre abierto 🏆`;
  else if (e.perdido) mensaje.textContent = `Sin antorchas. El número era el ${e.secreto} 💀`;
  else if (ronda.resultado === 'mas-alto') mensaje.textContent = `Más alto que ${numero} ⬆️`;
  else mensaje.textContent = `Más bajo que ${numero} ⬇️`;
  entrada.value = '';
  pintar();
  if (!e.terminado) entrada.focus();
});

otra.addEventListener('click', () => {
  juego.reiniciar();
  mensaje.className = '';
  mensaje.textContent = 'Escribe un número y pulsa Probar.';
  pintar();
  entrada.focus();
});

pintar();
