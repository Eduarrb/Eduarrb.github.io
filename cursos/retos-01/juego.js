// Reto #1: contador de clics con récord. La lógica del juego, sin tocar la página
// (así se puede probar con node --test).
export const DURACION = 10; // segundos

export function crearJuego(almacen, duracion = DURACION) {
  let puntos = 0;
  let quedan = duracion;
  let jugando = false;
  let record = Number(almacen.getItem('record')) || 0;

  return {
    empezar() {
      puntos = 0;
      quedan = duracion;
      jugando = true;
    },
    golpear() {
      if (jugando) puntos++;
    },
    // Se llama una vez por segundo. Devuelve true cuando el tiempo se acaba.
    tic() {
      if (!jugando) return false;
      quedan--;
      if (quedan > 0) return false;
      jugando = false;
      if (puntos > record) {
        record = puntos;
        almacen.setItem('record', record);
      }
      return true;
    },
    estado() {
      return { puntos, quedan, jugando, record };
    },
  };
}
