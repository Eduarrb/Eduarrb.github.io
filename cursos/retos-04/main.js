import { crearHeroe, VIDA_MAX } from './juego.js';

const barra = document.querySelector('.barra');
const vidaDiv = document.querySelector('.vida');
const fantasma = document.querySelector('.fantasma');
const texto = document.querySelector('#texto');
const golpeBtn = document.querySelector('#golpe');
const pocionBtn = document.querySelector('#pocion');
const quedan = document.querySelector('#quedan');
const mensaje = document.querySelector('#mensaje');
const otra = document.querySelector('#otra');
const heroeDiv = document.querySelector('#heroe');
const enemigoDiv = document.querySelector('#enemigo');
const numeros = document.querySelector('#numeros');

// () => Math.random() para que los golpes usen siempre el azar del navegador
const heroe = crearHeroe(() => Math.random());

function pintar() {
  const e = heroe.estado();
  vidaDiv.style.width = `${e.porcentaje}%`;
  fantasma.style.width = `${e.porcentaje}%`;
  barra.dataset.color = e.color;
  barra.setAttribute('aria-valuenow', e.vida);
  texto.textContent = `${e.vida} / ${VIDA_MAX}`;
  quedan.textContent = e.pociones;
  golpeBtn.disabled = e.muerto;
  pocionBtn.disabled = e.muerto || e.pociones === 0 || e.vida === VIDA_MAX;
  heroeDiv.classList.toggle('muerto', e.muerto);
  otra.hidden = !e.muerto;
}

// Vuelve a lanzar una animación de CSS aunque ya la tenga
function animar(el, clase) {
  el.classList.remove(clase);
  void el.offsetWidth;
  el.classList.add(clase);
}

function saltaNumero(txt, clase) {
  const n = document.createElement('span');
  n.className = `numero ${clase}`;
  n.textContent = txt;
  numeros.append(n);
  setTimeout(() => n.remove(), 1200);
}

golpeBtn.addEventListener('click', () => {
  const g = heroe.recibirGolpe();
  if (!g) return;
  animar(enemigoDiv, 'ataca');
  animar(heroeDiv, 'golpeado');
  saltaNumero(g.critico ? `¡CRÍTICO! -${g.danio}` : `-${g.danio}`, g.critico ? 'critico' : '');
  mensaje.className = g.vida === 0 ? 'muerto' : '';
  mensaje.textContent = g.vida === 0 ? 'HAS MUERTO' : g.critico ? `¡Golpe crítico! -${g.danio}` : `El esqueleto te quita ${g.danio}`;
  pintar();
});

pocionBtn.addEventListener('click', () => {
  const p = heroe.tomarPocion();
  if (!p) return;
  // Al curar, el fantasma no se queda atrás: salta de una vez
  fantasma.style.transition = 'none';
  pintar();
  void fantasma.offsetWidth;
  fantasma.style.transition = '';
  saltaNumero(`+${p.curado}`, 'cura');
  mensaje.className = '';
  mensaje.textContent = `Te curas ${p.curado}. Quedan ${p.pociones} pociones`;
});

otra.addEventListener('click', () => {
  heroe.reiniciar();
  fantasma.style.transition = 'none';
  pintar();
  void fantasma.offsetWidth;
  fantasma.style.transition = '';
  mensaje.className = '';
  mensaje.textContent = 'Pulsa Golpe para que ataque el esqueleto.';
});

pintar();
