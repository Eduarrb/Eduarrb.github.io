// Lee las metaetiquetas de una página y muestra cómo se vería en un buscador y al compartirla en un chat.
// Esto es JavaScript (lo veremos en su curso); la lección 16 es el HTML de la página que se comparte.
const SITIO = 'https://eduarrb.github.io/cursos/html-16/';
const parametros = new URLSearchParams(location.search);
const $ = (s) => document.querySelector(s);
const selector = $('#pagina');
let pagina = parametros.get('p') ?? 'index.html';
let doc = null;
if (parametros.get('vista')) document.documentElement.dataset.vista = parametros.get('vista');

const meta = (d, clave) => d.querySelector(`meta[property="${clave}"], meta[name="${clave}"]`)?.content?.trim() ?? '';
const cortar = (texto, max) => (texto.length > max ? texto.slice(0, max - 1).trimEnd() + '…' : texto);
const direccion = () => SITIO + (pagina === 'index.html' ? '' : pagina);

async function cargar() {
  selector.value = pagina;
  const html = await (await fetch(pagina)).text();
  doc = new DOMParser().parseFromString(html, 'text/html');
  mostrar(doc);
}

// Lo que ve el buscador: <title> y <meta name="description">
function buscador(d) {
  const titulo = d.title.trim();
  const descripcion = meta(d, 'description');
  const icono = d.querySelector('link[rel="icon"]')?.getAttribute('href');
  // Sin ícono, el buscador muestra un globo gris
  $('#r-icono').src = icono ?? 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18"><circle cx="9" cy="9" r="8" fill="%23c4c7cf"/></svg>';
  $('#r-url').textContent = direccion().replace('https://', '').replace(/\/$/, '').replaceAll('/', ' › ');
  $('#r-titulo').textContent = cortar(titulo || direccion(), 60);
  // Sin descripción, el buscador toma cualquier texto de la página
  const texto = d.body?.textContent.replace(/\s+/g, ' ').trim() ?? '';
  $('#r-descripcion').textContent = cortar(descripcion || texto, 155);
  faltan('#faltan-buscador', [
    [!titulo || titulo === 'Document', 'title de verdad'],
    [!descripcion, 'meta description'],
    [!icono, 'ícono'],
  ]);
}

// Lo que ve un chat o una red social: las metaetiquetas Open Graph (og:)
function tarjeta(d) {
  const titulo = meta(d, 'og:title') || d.title.trim();
  const descripcion = meta(d, 'og:description');
  const imagen = meta(d, 'og:image');
  const tieneOg = d.querySelector('meta[property^="og:"]');
  const li = document.createElement('li');
  if (tieneOg) {
    const fig = document.createElement('div');
    fig.className = 'tarjeta';
    if (imagen) {
      const img = document.createElement('img');
      img.alt = meta(d, 'og:image:alt');
      // La imagen va con su dirección completa (https://...). Si aún no está publicada, se busca al lado de la página
      img.onerror = () => { img.onerror = null; img.src = 'img/' + imagen.split('/').pop(); };
      img.src = imagen;
      fig.append(img);
    }
    const texto = document.createElement('div');
    texto.innerHTML = '<b></b><small></small><small class="dominio"></small>';
    texto.querySelector('b').textContent = titulo;
    texto.querySelector('small').textContent = descripcion;
    texto.querySelector('.dominio').textContent = new URL(SITIO).host;
    fig.append(texto);
    li.append(fig);
  }
  const a = document.createElement('a');
  a.className = 'enlace';
  a.href = pagina;
  a.textContent = direccion();
  li.append(a);
  faltan('#faltan-chat', [
    [!meta(d, 'og:title'), 'og:title'],
    [!meta(d, 'og:description'), 'og:description'],
    [!imagen, 'og:image'],
  ]);
  return li;
}

function faltan(lista, reglas) {
  $(lista).replaceChildren(...reglas.filter(([falta]) => falta).map(([, nombre]) => {
    const li = document.createElement('li');
    li.textContent = 'Falta: ' + nombre;
    return li;
  }));
}

function mostrar(d) {
  buscador(d);
  document.querySelectorAll('.mio').forEach((viejo) => {
    const li = tarjeta(d);
    li.className = 'mio sin-animar';
    viejo.replaceWith(li);
  });
  if (parametros.has('enviado') && !document.querySelector('.mio')) enviar();
}

// Enviar el enlace al chat: aparece el mensaje con su tarjeta
function enviar() {
  const li = tarjeta(doc);
  li.classList.add('mio');
  $('#mensajes').append(li);
  $('#mensaje').value = '';
}

$('#enviar').addEventListener('submit', (e) => {
  e.preventDefault();
  if ($('#mensaje').value.trim()) enviar();
});
selector.addEventListener('change', () => {
  pagina = selector.value;
  history.replaceState(null, '', '?p=' + pagina);
  cargar();
});

// Para probar cambios en vivo: vistaPrevia.mostrar(documento)
window.vistaPrevia = { mostrar: (d) => mostrar(d ?? doc), get doc() { return doc; } };
cargar();
