// Dibujo, controles y modos de demostración. La lógica está en logica.js.
import { ALTO, ANCHO, actualizar, bot, crearMundo } from './logica.js';

const q = new URLSearchParams(location.search);
const OPC = {
  semilla: +(q.get('semilla') ?? Math.floor(Math.random() * 1e6)),
  bot: q.has('bot'),
  botSemilla: +(q.get('botSemilla') ?? 99),
  fallo: +(q.get('fallo') ?? 0),
  debug: q.has('debug'),
  lento: +(q.get('lento') ?? 1),
  fase2: q.has('fase2'),
  manual: q.has('manual'),
};

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
canvas.width = ANCHO;
canvas.height = ALTO;

let m, temblor, flash, textoFinal, tFinal, particulas;
function reiniciar() {
  m = crearMundo(OPC.semilla);
  if (OPC.fase2) m.jefe.hp = 450;
  temblor = 0; flash = 0; textoFinal = null; tFinal = 0; particulas = [];
}
reiniciar();

// ---------- Controles ----------
const teclas = {};
addEventListener('keydown', (e) => { teclas[e.code] = true; if (e.code === 'KeyR' && textoFinal) reiniciar(); });
addEventListener('keyup', (e) => { teclas[e.code] = false; });
let pulsado = {};
function entradaTeclado() {
  const e = {
    x: (teclas.KeyD || teclas.ArrowRight ? 1 : 0) - (teclas.KeyA || teclas.ArrowLeft ? 1 : 0),
    y: (teclas.KeyS || teclas.ArrowDown ? 1 : 0) - (teclas.KeyW || teclas.ArrowUp ? 1 : 0),
    rodar: teclas.Space && !pulsado.Space,
    atacar: (teclas.KeyJ || teclas.KeyK) && !pulsado.ataque,
  };
  pulsado = { Space: teclas.Space, ataque: teclas.KeyJ || teclas.KeyK };
  return e;
}

// ---------- Bucle ----------
// Paso fijo de 1/60 s: el juego se comporta igual en cualquier PC (y igual que en las pruebas)
const PASO = 1 / 60;
let acumulado = 0;
function paso(dtReal) {
  const dt = Math.min(dtReal, 0.1) * OPC.lento;
  acumulado += dt;
  if (!textoFinal) {
    let entrada = OPC.bot ? null : entradaTeclado();
    while (acumulado >= PASO && !textoFinal) {
      acumulado -= PASO;
      actualizar(m, PASO, OPC.bot ? bot(m, { fallo: OPC.fallo, semilla: OPC.botSemilla }) : entrada);
      entrada = { ...entrada, rodar: false, atacar: false }; // una pulsación = una acción
      if (m.jugador.hp <= 0 || m.jefe.hp <= 0) break;
    }
    for (const ev of m.eventos) {
      if (ev === 'golpe') { temblor = 0.35; flash = 0.25; chispas(m.jugador, '#ff4d3d', 25); }
      if (ev === 'daño-jefe') chispas(m.jefe, '#ffd27a', 8);
      if (ev === 'esquiva') chispas(m.jugador, '#7dffb0', 4);
      if (ev === 'fase2') { temblor = 0.6; chispas(m.jefe, '#ff7a1a', 60); }
      if (ev === 'victoria') { textoFinal = 'ENEMIGO DERROTADO'; chispas(m.jefe, '#ffd27a', 120); }
    }
    m.eventos.length = 0;
    if (m.jugador.hp <= 0) textoFinal = 'HAS CAÍDO';
  } else {
    tFinal += dt;
  }
  temblor = Math.max(0, temblor - dt);
  flash = Math.max(0, flash - dt);
  for (const p of particulas) { p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= dt; p.vx *= 0.96; p.vy *= 0.96; }
  particulas = particulas.filter((p) => p.vida > 0);
  dibujar();
}

function chispas(o, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 100 + Math.random() * 350;
    particulas.push({ x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 0.4 + Math.random() * 0.5, color });
  }
}

// ---------- Dibujo ----------
function dibujar() {
  const { jugador: j, jefe } = m;
  ctx.save();
  if (temblor > 0) ctx.translate((Math.random() - 0.5) * 18 * temblor, (Math.random() - 0.5) * 18 * temblor);

  // Suelo de piedra con viñeta
  ctx.fillStyle = '#16131c';
  ctx.fillRect(-20, -20, ANCHO + 40, ALTO + 40);
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  for (let x = 0; x < ANCHO; x += 64) for (let y = 0; y < ALTO; y += 64) ctx.strokeRect(x + ((y / 64) % 2) * 32, y, 64, 64);
  const v = ctx.createRadialGradient(ANCHO / 2, ALTO / 2, 200, ANCHO / 2, ALTO / 2, 800);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.75)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, ANCHO, ALTO);

  dibujarAviso(jefe, j);
  dibujarAtaque(jefe);
  dibujarJefe(jefe);
  dibujarJugador(j);

  for (const p of particulas) {
    ctx.globalAlpha = Math.max(0, p.vida * 1.5);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;

  if (OPC.debug) dibujarDebug(jefe, j);
  ctx.restore();

  if (flash > 0) { ctx.fillStyle = `rgba(255,30,30,${flash})`; ctx.fillRect(0, 0, ANCHO, ALTO); }
  dibujarHUD(jefe, j);
  if (textoFinal) dibujarFinal();
}

function dibujarAviso(jefe, j) {
  if (jefe.state !== 'windup') return;
  const p = 1 - jefe.timer / (jefe.attack.windup * (jefe.fase2 ? 0.7 : 1));
  ctx.fillStyle = `rgba(255,60,40,${0.08 + 0.2 * p})`;
  ctx.strokeStyle = `rgba(255,80,60,${0.3 + 0.5 * p})`;
  ctx.lineWidth = 3;
  if (jefe.attack.nombre === 'tajo') {
    ctx.beginPath(); ctx.arc(jefe.x, jefe.y, jefe.attack.range, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (jefe.attack.nombre === 'embestida') {
    ctx.lineWidth = jefe.r * 2 * p;
    ctx.beginPath(); ctx.moveTo(jefe.x, jefe.y); ctx.lineTo(j.x, j.y); ctx.stroke();
  } else {
    ctx.setLineDash([12, 12]);
    ctx.beginPath(); ctx.arc(jefe.x, jefe.y, 650 * p, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
}

function dibujarAtaque(jefe) {
  if (jefe.state !== 'attack') return;
  if (jefe.attack.nombre === 'tajo') {
    ctx.strokeStyle = 'rgba(255,230,200,0.9)'; ctx.lineWidth = 10;
    const a = (1 - jefe.timer / jefe.attack.active) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(jefe.x, jefe.y, jefe.attack.range - 10, a - 1.5, a); ctx.stroke();
  } else if (jefe.attack.nombre === 'onda') {
    ctx.strokeStyle = jefe.fase2 ? 'rgba(255,140,40,0.95)' : 'rgba(255,90,70,0.95)';
    ctx.lineWidth = 50;
    ctx.beginPath(); ctx.arc(jefe.x, jefe.y, Math.max(1, jefe.onda), 0, Math.PI * 2); ctx.stroke();
  }
}

function dibujarJefe(jefe) {
  const pulso = jefe.state === 'windup' ? 0.5 + 0.5 * Math.sin(m.t * 30) : 0;
  const base = jefe.fase2 ? '#5a1c10' : '#2b2440';
  ctx.save();
  ctx.translate(jefe.x, jefe.y);
  ctx.shadowColor = jefe.fase2 ? '#ff6a1a' : '#a04dff';
  ctx.shadowBlur = 30 + pulso * 40;
  ctx.fillStyle = base;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + m.t * 0.3; ctx.lineTo(Math.cos(a) * jefe.r, Math.sin(a) * jefe.r); }
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = jefe.fase2 ? '#ff8a3a' : '#7d6bb0'; ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = jefe.state === 'windup' ? '#fff' : jefe.fase2 ? '#ffb347' : '#ff4d3d';
  ctx.beginPath(); ctx.arc(-16, -10, 7, 0, 7); ctx.arc(16, -10, 7, 0, 7); ctx.fill();
  ctx.restore();
}

function dibujarJugador(j) {
  ctx.save();
  ctx.translate(j.x, j.y);
  const ang = Math.atan2(j.dirY, j.dirX);
  ctx.rotate(ang);
  if (j.rodando > 0) ctx.scale(1.4, 0.7);
  ctx.globalAlpha = j.iframes > 0 && !OPC.debug ? 0.6 : 1;
  ctx.fillStyle = '#c9d1e0';
  ctx.beginPath(); ctx.arc(0, 0, j.r, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a4a6b';
  ctx.beginPath(); ctx.arc(-4, 0, j.r * 0.6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#e8e8f0'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(10, 8);
  ctx.lineTo(j.golpeando > 0 ? 62 : 36, j.golpeando > 0 ? 0 : 18); ctx.stroke();
  ctx.restore();
}

function dibujarDebug(jefe, j) {
  ctx.lineWidth = 5;
  ctx.strokeStyle = j.iframes > 0 ? '#3dff8a' : '#ff3d3d';
  ctx.beginPath(); ctx.arc(j.x, j.y, j.r + 6, 0, 7); ctx.stroke();
  if (j.iframes > 0) texto(`i-frames ${j.iframes.toFixed(2)}s`, j.x, j.y - 44, 30, '#3dff8a');
  const nombre = jefe.attack && jefe.state !== 'idle' ? ` (${jefe.attack.nombre})` : '';
  texto(`${jefe.state}${nombre}  ${Math.max(0, jefe.timer).toFixed(2)}s`, jefe.x, jefe.y - jefe.r - 30, 34, '#ffd27a');
  if (OPC.lento < 1) texto(`CÁMARA LENTA x${OPC.lento}`, ANCHO - 200, 50, 30, '#9ad');
}

function dibujarHUD(jefe, j) {
  barra(30, 30, 300, 14, j.hp / 100, '#d63c3c');
  barra(30, 52, 240, 10, j.stamina / 100, '#3fae5f');
  const w = 760, x = (ANCHO - w) / 2, y = ALTO - 60;
  texto(jefe.fase2 ? 'Guardián del Código, Desatado' : 'Guardián del Código', x, y - 14, 22, '#e8e2d0', 'left');
  barra(x, y, w, 12, jefe.hp / jefe.hpMax, '#a8261c');
}

function barra(x, y, w, h, p, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, p), h);
}

function texto(t, x, y, size, color, align = 'center') {
  ctx.font = `600 ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillText(t, x + 2, y + 2);
  ctx.fillStyle = color; ctx.fillText(t, x, y);
}

function dibujarFinal() {
  const a = Math.min(1, tFinal * 1.5);
  ctx.fillStyle = `rgba(0,0,0,${0.55 * a})`;
  ctx.fillRect(0, ALTO / 2 - 70, ANCHO, 140);
  ctx.globalAlpha = a;
  texto(textoFinal, ANCHO / 2, ALTO / 2 + 20, 64, textoFinal === 'HAS CAÍDO' ? '#b3261e' : '#e8c66a');
  if (!OPC.bot) texto('Pulsa R para reintentar', ANCHO / 2, ALTO / 2 + 60, 20, '#ccc');
  ctx.globalAlpha = 1;
}

// Modo manual: lo usa el grabador de demos para avanzar cuadro a cuadro (video perfectamente fluido)
if (OPC.manual) {
  window.paso = paso;
  window.estado = () => ({ t: m.t, jefe: m.jefe.hp, jugador: m.jugador.hp, fin: textoFinal, tFinal });
  dibujar();
} else {
  let ultimo = performance.now();
  const bucle = (t) => { paso((t - ultimo) / 1000); ultimo = t; requestAnimationFrame(bucle); };
  requestAnimationFrame(bucle);
}
