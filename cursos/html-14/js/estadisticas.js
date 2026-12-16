// Avance del curso de JavaScript: leer los data-* con dataset y dibujar las barras de cada personaje.
const MAXIMO = { vida: 300, ataque: 25, defensa: 15 };

function dibujarBarras(personaje) {
  for (const stat of Object.keys(MAXIMO)) {
    const valor = Number(personaje.dataset[stat]);       // data-vida="100" -> dataset.vida
    const fila = document.createElement('div');
    fila.className = `stat ${stat}`;
    fila.innerHTML = `<span>${stat}</span><div class="barra"><i></i></div><b>${valor}</b>`;
    personaje.append(fila);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fila.querySelector('i').style.width = `${(valor / MAXIMO[stat]) * 100}%`;
    }));
  }
}

document.querySelectorAll('.personaje').forEach(dibujarBarras);

const boton = document.querySelector('#revelar');
const jefe = document.querySelector('#jefe');
boton.addEventListener('click', () => {
  jefe.hidden = !jefe.hidden;                             // quitar o poner el atributo hidden
  boton.setAttribute('aria-pressed', String(!jefe.hidden));
  boton.textContent = jefe.hidden ? '💀 Revelar jefe secreto' : '🙈 Esconder al jefe';
  if (!jefe.hidden) jefe.querySelectorAll('.barra i').forEach((i) => {
    const w = i.style.width; i.style.width = '0'; requestAnimationFrame(() => requestAnimationFrame(() => { i.style.width = w; }));
  });
});
