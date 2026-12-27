// Reto #6: memoria de cartas. La lógica, sin tocar la página
// (así se puede probar con node --test).
export const SIMBOLOS = ['🗡️', '🛡️', '🧪', '💎', '🗝️', '🐉', '💀', '👑'];

// Fisher-Yates: recorre de atrás hacia adelante y cambia cada carta con una al azar de las que faltan.
// azar() devuelve un número entre 0 y 1 (como Math.random)
export function barajar(lista, azar = Math.random) {
  const cartas = [...lista];
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
  }
  return cartas;
}

export function crearMemoria(azar = Math.random) {
  let cartas, volteadas, intentos, parejas, bloqueado;

  function reiniciar() {
    // Cada símbolo dos veces: 8 parejas = 16 cartas
    cartas = barajar([...SIMBOLOS, ...SIMBOLOS], azar).map((simbolo) => ({ simbolo, estado: 'oculta' }));
    volteadas = [];
    intentos = 0;
    parejas = 0;
    bloqueado = false;
  }

  reiniciar();
  return {
    // Voltea la carta i. Devuelve qué pasó: 'nada', 'primera', 'pareja' o 'fallo'
    voltear(i) {
      const carta = cartas[i];
      if (bloqueado || !carta || carta.estado !== 'oculta') return 'nada';
      carta.estado = 'volteada';
      volteadas.push(i);
      if (volteadas.length < 2) return 'primera';
      intentos++;
      const [a, b] = volteadas;
      if (cartas[a].simbolo === cartas[b].simbolo) {
        cartas[a].estado = cartas[b].estado = 'pareja';
        volteadas = [];
        parejas++;
        return 'pareja';
      }
      bloqueado = true; // hasta que se vuelvan a ocultar, no se puede voltear otra
      return 'fallo';
    },
    // Después de un fallo (y de un segundo para verlas): las dos vuelven a ocultarse
    ocultar() {
      for (const i of volteadas) cartas[i].estado = 'oculta';
      volteadas = [];
      bloqueado = false;
    },
    reiniciar,
    estado() {
      return {
        cartas: cartas.map((c) => ({ ...c })), intentos, parejas, bloqueado,
        gano: parejas === SIMBOLOS.length,
      };
    },
  };
}
