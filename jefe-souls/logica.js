// Lógica del jefe souls-like. Sin dependencias del navegador: se puede probar con `node --test`.

export const ANCHO = 1280;
export const ALTO = 720;

export const ATAQUES = {
  tajo:      { nombre: 'tajo',      windup: 0.6, active: 0.2, recover: 0.8, range: 140, dmg: 30 },
  embestida: { nombre: 'embestida', windup: 0.9, active: 0.5, recover: 1.2, range: 400, dmg: 45 },
  onda:      { nombre: 'onda',      windup: 1.4, active: 0.6, recover: 1.5, range: 999, dmg: 60 },
};

export const IFRAMES = 0.35;       // segundos de invencibilidad al rodar
export const COSTO_RODAR = 20;     // estamina
export const UMBRAL_FASE2 = 400;   // vida del jefe para entrar en fase 2
export const FACTOR_FASE2 = 0.7;   // los avisos duran un 30% menos

/** Generador aleatorio con semilla (mismo resultado en cada ejecución: útil para pruebas y grabaciones). */
export function azar(semilla = 1) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function crearJugador() {
  return { x: 300, y: 360, r: 18, hp: 100, stamina: 100, iframes: 0, rodando: 0,
           dirX: 1, dirY: 0, cooldownAtaque: 0, golpeando: 0 };
}

export function crearJefe() {
  return { x: 900, y: 360, r: 60, hp: 1000, hpMax: 1000, state: 'idle', timer: 1.0,
           attack: null, fase2: false, objetivo: null, onda: 0, golpeoEsteAtaque: false, contador: 0 };
}

export function crearMundo(semilla = 1) {
  return { jugador: crearJugador(), jefe: crearJefe(), rnd: azar(semilla), t: 0, eventos: [] };
}

export const distancia = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Elige el ataque según la distancia: cerca = tajo, lejos = embestida (60%) u onda (40%). */
export function elegirAtaque(jefe, jugador, rnd = Math.random) {
  if (distancia(jefe, jugador) < 150) return ATAQUES.tajo;
  return rnd() < 0.6 ? ATAQUES.embestida : ATAQUES.onda;
}

/** Duración real de cada fase del ataque (en fase 2 el aviso es más corto). */
export function duracion(jefe, fase) {
  const base = jefe.attack[fase];
  return fase === 'windup' && jefe.fase2 ? base * FACTOR_FASE2 : base;
}

function setState(jefe, state, timer) {
  jefe.state = state;
  jefe.timer = timer;
}

/** Máquina de estados del jefe: idle -> windup -> attack -> recover -> idle. */
export function actualizarJefe(m, dt) {
  const { jefe, jugador } = m;
  if (jefe.hp <= 0) return;

  if (!jefe.fase2 && jefe.hp < UMBRAL_FASE2) {
    jefe.fase2 = true;
    m.eventos.push('fase2');
  }

  jefe.timer -= dt;

  // Movimiento según el estado
  if (jefe.state === 'idle') {
    const d = distancia(jefe, jugador);
    if (d > 120) {
      jefe.x += ((jugador.x - jefe.x) / d) * 80 * dt;
      jefe.y += ((jugador.y - jefe.y) / d) * 80 * dt;
    }
  } else if (jefe.state === 'attack' && jefe.attack.nombre === 'embestida') {
    const d = distancia(jefe, jefe.objetivo);
    if (d > 5) {
      const v = Math.min(d, 900 * dt);
      jefe.x += ((jefe.objetivo.x - jefe.x) / d) * v;
      jefe.y += ((jefe.objetivo.y - jefe.y) / d) * v;
    }
  } else if (jefe.state === 'attack' && jefe.attack.nombre === 'onda') {
    jefe.onda = (1 - jefe.timer / jefe.attack.active) * 650;
  }

  if (jefe.state === 'attack') comprobarGolpe(m);

  if (jefe.timer > 0) return;
  switch (jefe.state) {
    case 'idle':
      jefe.attack = elegirAtaque(jefe, jugador, m.rnd);
      jefe.contador++;
      setState(jefe, 'windup', duracion(jefe, 'windup'));
      break;
    case 'windup':
      jefe.objetivo = { x: jugador.x, y: jugador.y }; // la embestida va a donde estabas
      jefe.golpeoEsteAtaque = false;
      jefe.onda = 0;
      setState(jefe, 'attack', duracion(jefe, 'active'));
      break;
    case 'attack':
      setState(jefe, 'recover', duracion(jefe, 'recover'));
      jefe.onda = 0;
      break;
    case 'recover':
      setState(jefe, 'idle', jefe.fase2 ? 0.2 : 0.4);
      break;
  }
}

/** ¿El ataque activo alcanza al jugador? */
export function alcanza(jefe, jugador) {
  const d = distancia(jefe, jugador);
  switch (jefe.attack?.nombre) {
    case 'tajo':      return d < jefe.attack.range + jugador.r;
    case 'embestida': return d < jefe.r + jugador.r;
    case 'onda':      return Math.abs(d - jefe.onda) < 25 + jugador.r;
    default:          return false;
  }
}

function comprobarGolpe(m) {
  const { jefe, jugador } = m;
  if (jefe.golpeoEsteAtaque || !alcanza(jefe, jugador)) return;
  if (golpear(jugador, jefe.attack.dmg)) {
    jefe.golpeoEsteAtaque = true;
    m.eventos.push('golpe');
  } else {
    m.eventos.push('esquiva');
  }
}

/** Recibir daño. Devuelve false si los i-frames lo evitaron. */
export function golpear(jugador, dmg) {
  if (jugador.iframes > 0) return false; // ¡esquivado!
  jugador.hp = Math.max(0, jugador.hp - dmg);
  return true;
}

/** Rodar: cuesta estamina y da IFRAMES segundos de invencibilidad. */
export function rodar(jugador) {
  if (jugador.stamina < COSTO_RODAR || jugador.rodando > 0) return false;
  jugador.stamina -= COSTO_RODAR;
  jugador.iframes = IFRAMES;
  jugador.rodando = 0.4;
  return true;
}

export function atacar(m) {
  const { jugador, jefe } = m;
  if (jugador.cooldownAtaque > 0 || jugador.rodando > 0) return false;
  jugador.cooldownAtaque = 0.5;
  jugador.golpeando = 0.15;
  if (distancia(jugador, jefe) < jefe.r + jugador.r + 50) {
    jefe.hp = Math.max(0, jefe.hp - 40);
    m.eventos.push(jefe.hp === 0 ? 'victoria' : 'daño-jefe');
  }
  return true;
}

/** entrada: { x, y } dirección de movimiento (-1..1), rodar: bool, atacar: bool */
export function actualizarJugador(m, dt, entrada) {
  const j = m.jugador;
  if (j.hp <= 0) return;
  j.iframes = Math.max(0, j.iframes - dt);
  j.cooldownAtaque = Math.max(0, j.cooldownAtaque - dt);
  j.golpeando = Math.max(0, j.golpeando - dt);
  j.stamina = Math.min(100, j.stamina + 25 * dt);

  const len = Math.hypot(entrada.x, entrada.y);
  if (len > 0) { j.dirX = entrada.x / len; j.dirY = entrada.y / len; }
  if (entrada.rodar) rodar(j);
  if (entrada.atacar) atacar(m);

  const vel = j.rodando > 0 ? 520 : 240;
  const mx = j.rodando > 0 ? j.dirX : len > 0 ? entrada.x / len : 0;
  const my = j.rodando > 0 ? j.dirY : len > 0 ? entrada.y / len : 0;
  j.rodando = Math.max(0, j.rodando - dt);
  j.x = Math.min(ANCHO - j.r, Math.max(j.r, j.x + mx * vel * dt));
  j.y = Math.min(ALTO - j.r, Math.max(j.r, j.y + my * vel * dt));
}

export function actualizar(m, dt, entrada) {
  m.t += dt;
  actualizarJugador(m, dt, entrada);
  actualizarJefe(m, dt);
}

/**
 * Bot que juega solo (para grabar las demos): lee el aviso del jefe y rueda en el momento justo,
 * y pega durante la recuperación.
 */
export function bot(m, { fallo = 0, semilla = 99 } = {}) {
  const { jugador: j, jefe } = m;
  // Con probabilidad `fallo`, el bot no esquiva un ataque (para que la demo tenga tensión)
  m.botRnd ??= azar(semilla);
  m.botFalla ??= {};
  m.botFalla[jefe.contador] ??= m.botRnd() < fallo;
  const falla = m.botFalla[jefe.contador] && (jefe.state === 'windup' || jefe.state === 'attack');
  const d = distancia(j, jefe);
  const hacia = { x: (jefe.x - j.x) / (d || 1), y: (jefe.y - j.y) / (d || 1) };
  const e = { x: 0, y: 0, rodar: false, atacar: false };
  // Retroceder alejándose del jefe pero sin quedar acorralado contra la pared
  const alejarse = () => {
    const cx = ANCHO / 2 - j.x, cy = ALTO / 2 - j.y, dc = Math.hypot(cx, cy) || 1;
    const peso = Math.min(1.5, dc / 300);
    const x = -hacia.x + (cx / dc) * peso, y = -hacia.y + (cy / dc) * peso;
    const l = Math.hypot(x, y) || 1;
    return { x: x / l, y: y / l };
  };

  if (falla) {
    // se queda quieto: recibe el golpe
  } else if (jefe.state === 'windup') {
    const a = jefe.attack.nombre;
    if (a === 'tajo') { Object.assign(e, alejarse()); if (jefe.timer < 0.12) e.rodar = true; }
    if (a === 'embestida' && jefe.timer < 0.15) { e.x = -hacia.y; e.y = hacia.x; e.rodar = true; }
    if (a === 'onda') { e.x = hacia.x * 0.3; e.y = hacia.y * 0.3; }
  } else if (jefe.state === 'attack') {
    if (jefe.attack.nombre === 'onda' && Math.abs(d - jefe.onda) < 60 && jefe.onda < d) {
      e.x = hacia.x; e.y = hacia.y; e.rodar = true; // rodar HACIA la onda, atravesándola
    }
  } else if (jefe.state === 'recover') {
    e.x = hacia.x; e.y = hacia.y;
    if (d < jefe.r + j.r + 40) { e.x = 0; e.y = 0; e.atacar = true; }
  } else if (d < 220) {
    Object.assign(e, alejarse()); // en idle, mantener distancia
  }
  return e;
}
