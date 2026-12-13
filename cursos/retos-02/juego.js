// Reto #2: piedra, papel o tijera contra la computadora. La lógica del juego, sin tocar
// la página (así se puede probar con node --test).
export const OPCIONES = ['piedra', 'papel', 'tijera'];

// Cada opción, y a cuál le gana
const LE_GANA_A = {
  piedra: 'tijera',
  papel: 'piedra',
  tijera: 'papel',
};

export function ganador(tu, pc) {
  if (tu === pc) return 'empate';
  return LE_GANA_A[tu] === pc ? 'tu' : 'pc';
}

// azar() devuelve un número entre 0 y 1 (como Math.random)
export function eleccionPC(azar = Math.random) {
  const i = Math.floor(azar() * OPCIONES.length);
  return OPCIONES[i];
}

export function crearJuego(azar = Math.random, meta = 3) {
  let tu = 0;
  let pc = 0;
  let empates = 0;

  const terminado = () => tu >= meta || pc >= meta;

  return {
    jugar(eleccion) {
      if (terminado() || !OPCIONES.includes(eleccion)) return null;
      const otra = eleccionPC(azar);
      const resultado = ganador(eleccion, otra);
      if (resultado === 'tu') tu++;
      else if (resultado === 'pc') pc++;
      else empates++;
      return { tu: eleccion, pc: otra, resultado };
    },
    reiniciar() {
      tu = 0;
      pc = 0;
      empates = 0;
    },
    estado() {
      const campeon = tu >= meta ? 'tu' : pc >= meta ? 'pc' : null;
      return { tu, pc, empates, terminado: terminado(), campeon };
    },
  };
}
