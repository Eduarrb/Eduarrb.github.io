// Reto #4: la barra de vida con daño y curación. La lógica, sin tocar la página
// (así se puede probar con node --test).
export const VIDA_MAX = 100;
export const POCIONES = 3;
export const CURA = 30;

// Deja un valor dentro de un rango: ni menos que min, ni más que max
export function limitar(valor, min, max) {
  return Math.min(Math.max(valor, min), max);
}

export function colorDeVida(vida) {
  const parte = vida / VIDA_MAX;
  if (parte > 0.5) return 'verde';
  if (parte > 0.25) return 'amarillo';
  return 'rojo';
}

// El golpe del esqueleto: de 10 a 20 de daño, y 1 de cada 5 es crítico (el doble).
// azar() devuelve un número entre 0 y 1 (como Math.random)
export function golpe(azar = Math.random) {
  const base = 10 + Math.floor(azar() * 11);
  const critico = azar() < 0.2;
  return { danio: critico ? base * 2 : base, critico };
}

export function crearHeroe(azar = Math.random) {
  let vida, pociones;

  function reiniciar() {
    vida = VIDA_MAX;
    pociones = POCIONES;
  }

  const muerto = () => vida === 0;

  reiniciar();
  return {
    recibirGolpe() {
      if (muerto()) return null;
      const g = golpe(azar);
      vida = limitar(vida - g.danio, 0, VIDA_MAX);
      return { ...g, vida };
    },
    tomarPocion() {
      if (muerto() || pociones === 0 || vida === VIDA_MAX) return null;
      pociones--;
      const antes = vida;
      vida = limitar(vida + CURA, 0, VIDA_MAX);
      return { curado: vida - antes, vida, pociones };
    },
    reiniciar,
    estado() {
      return { vida, pociones, muerto: muerto(), porcentaje: (vida / VIDA_MAX) * 100, color: colorDeVida(vida) };
    },
  };
}
