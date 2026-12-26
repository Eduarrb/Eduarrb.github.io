// Reto #5: la serpiente en 15 minutos. La lógica, sin tocar la página
// (así se puede probar con node --test).
export const TAM = 20; // casillas por lado

export const DIRECCIONES = {
  arriba: { x: 0, y: -1 },
  abajo: { x: 0, y: 1 },
  izquierda: { x: -1, y: 0 },
  derecha: { x: 1, y: 0 },
};
const OPUESTA = { arriba: 'abajo', abajo: 'arriba', izquierda: 'derecha', derecha: 'izquierda' };

const igual = (a, b) => a.x === b.x && a.y === b.y;

// Una casilla al azar que no esté ocupada por la serpiente (ahí va la comida).
// azar() devuelve un número entre 0 y 1 (como Math.random)
export function casillaLibre(serpiente, azar = Math.random) {
  const libres = [];
  for (let y = 0; y < TAM; y++)
    for (let x = 0; x < TAM; x++)
      if (!serpiente.some((p) => p.x === x && p.y === y)) libres.push({ x, y });
  return libres[Math.floor(azar() * libres.length)];
}

export function crearSnake(azar = Math.random) {
  let serpiente, direccion, siguiente, comida, puntos, vivo;

  function reiniciar() {
    serpiente = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    direccion = siguiente = 'derecha';
    comida = casillaLibre(serpiente, azar);
    puntos = 0;
    vivo = true;
  }

  reiniciar();
  return {
    // No puede dar media vuelta: se comería a sí misma
    girar(nueva) {
      if (nueva !== OPUESTA[direccion]) siguiente = nueva;
    },
    paso() {
      if (!vivo) return;
      direccion = siguiente;
      const d = DIRECCIONES[direccion];
      const cabeza = { x: serpiente[0].x + d.x, y: serpiente[0].y + d.y };
      const come = igual(cabeza, comida);
      // Si no come, la cola se mueve: esa casilla queda libre
      const cuerpo = come ? serpiente : serpiente.slice(0, -1);
      const fuera = cabeza.x < 0 || cabeza.y < 0 || cabeza.x >= TAM || cabeza.y >= TAM;
      if (fuera || cuerpo.some((p) => igual(p, cabeza))) {
        vivo = false;
        return;
      }
      serpiente = [cabeza, ...cuerpo];
      if (come) {
        puntos++;
        comida = casillaLibre(serpiente, azar);
      }
    },
    reiniciar,
    estado() {
      return { serpiente: serpiente.map((p) => ({ ...p })), comida: { ...comida }, puntos, vivo, direccion };
    },
  };
}
