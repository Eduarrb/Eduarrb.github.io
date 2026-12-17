// Avance del curso de JavaScript: lo que hacen los botones del menú.
const aviso = document.querySelector('#aviso');
let espera;
function avisar(texto) {
  aviso.textContent = texto;
  aviso.classList.add('visible');
  clearTimeout(espera);
  espera = setTimeout(() => aviso.classList.remove('visible'), 2200);
}

function silenciar() {
  const boton = document.querySelector('#silenciar');
  const callado = boton.textContent === '🔊';
  boton.textContent = callado ? '🔇' : '🔊';
  if (boton.tagName === 'BUTTON') boton.setAttribute('aria-label', callado ? 'Activar música' : 'Silenciar música');
  avisar(callado ? 'Música en silencio' : 'Música activada');
}

document.querySelector('#jugar')?.addEventListener('click', () => avisar('¡Que empiece la aventura!'));
document.querySelector('#continuar')?.addEventListener('click', () => avisar('Partida guardada: nivel 3'));
if (document.querySelector('button#silenciar')) document.querySelector('#silenciar').addEventListener('click', silenciar);
