// Reto #3: adivina el número. La lógica del juego, sin tocar la página
// (así se puede probar con node --test).
export const MIN = 1;
export const MAX = 100;
export const INTENTOS = 7;

// azar() devuelve un número entre 0 y 1 (como Math.random)
export function numeroSecreto(azar = Math.random) {
  return Math.floor(azar() * MAX) + MIN;
}

export function pista(numero, secreto) {
  if (numero === secreto) return 'acierto';
  return numero < secreto ? 'mas-alto' : 'mas-bajo';
}

// Lo que escribe el jugador llega como texto: "42", "", "abc", "3.5"...
export function leerNumero(texto) {
  const n = Number(texto);
  if (texto.trim() === '' || !Number.isInteger(n)) return null;
  if (n < MIN || n > MAX) return null;
  return n;
}

export function crearJuego(azar = Math.random, intentos = INTENTOS) {
  let secreto, quedan, desde, hasta, historial, ganado;

  function reiniciar() {
    secreto = numeroSecreto(azar);
    quedan = intentos;
    desde = MIN;
    hasta = MAX;
    historial = [];
    ganado = false;
  }

  const terminado = () => ganado || quedan === 0;

  reiniciar();
  return {
    adivinar(numero) {
      if (terminado()) return null;
      quedan--;
      const resultado = pista(numero, secreto);
      if (resultado === 'acierto') ganado = true;
      else if (resultado === 'mas-alto') desde = Math.max(desde, numero + 1);
      else hasta = Math.min(hasta, numero - 1);
      historial.push({ numero, resultado });
      return { numero, resultado, quedan };
    },
    reiniciar,
    estado() {
      return {
        quedan, desde, hasta, ganado, historial: [...historial],
        terminado: terminado(),
        perdido: !ganado && quedan === 0,
        // El secreto solo se revela al final
        secreto: terminado() ? secreto : null,
      };
    },
  };
}
