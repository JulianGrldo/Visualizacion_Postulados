// Configura tus credenciales de Supabase
const SUPABASE_URL = 'https://sfpgjkqczjfcekqopylw.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmcGdqa3FjempmY2VrcW9weWx3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzMjQxNzEsImV4cCI6MjA3NDkwMDE3MX0.d1Hh24ZXSv8Dnl-sOSBdDK8oVGXnwe3H2AP80m-BCEI';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const tbody = document.getElementById('postulaciones-body');
const tbodyRevisadas = document.getElementById('postulaciones-revisadas-body');

function crearFila(postulacion) {
  const tr = document.createElement('tr');
  const fecha = new Date(postulacion.created_at);
  let fechaStr = '';
  if (!isNaN(fecha.getTime())) {
    const fechaTexto = fecha.toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
    const horaTexto = fecha.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false });
    fechaStr = `${fechaTexto} - ${horaTexto}`;
  }
  tr.innerHTML = `
    <td class="py-2 px-4 text-center align-middle">${postulacion.nombre}</td>
    <td class="py-2 px-4 text-center align-middle">${postulacion.cedula}</td>
    <td class="py-2 px-4 text-center align-middle">${postulacion.email}</td>
    <td class="py-2 px-4 text-center align-middle">${postulacion.cargo}</td>
    <td class="py-2 px-4 text-center align-middle">${fechaStr}</td>
    <td class="py-2 px-4 text-center align-middle"><a href="${postulacion.url_cv}" target="_blank" class="text-naranja underline">Ver CV</a></td>
    <td class="py-2 px-4 text-center align-middle">
      <input type="checkbox" ${postulacion.estado ? 'checked' : ''} style="width:2rem;height:2rem;cursor:pointer;" />
    </td>
  `;
  // Vista previa solo si no es la columna de checkbox
  tr.addEventListener('click', function(e) {
    if (e.target.tagName === 'A') return;
    if (e.target.type === 'checkbox') return;
    mostrarVistaPreviaCV(postulacion.url_cv, postulacion.nombre);
  });
  // Checkbox para cambiar estado
  const checkbox = tr.querySelector('input[type="checkbox"]');
  checkbox.addEventListener('click', async function(e) {
    e.stopPropagation();
    const nuevoEstado = !!checkbox.checked;
    const { error } = await supabase.from('postulaciones').update({ estado: nuevoEstado }).eq('id', postulacion.id);
    if (error) {
      console.error('Error actualizando estado:', error);
      alert('No se pudo actualizar el estado.');
    }
    setTimeout(cargarPostulaciones, 300);
  });
  return tr;
}

async function cargarPostulaciones() {
  const { data, error } = await supabase
    .from('postulaciones')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Error al cargar postulaciones:', error);
    return;
  }
  tbody.innerHTML = '';
  tbodyRevisadas.innerHTML = '';
  data.forEach(postulacion => {
    if (!postulacion.estado) {
      tbody.appendChild(crearFila(postulacion));
    } else {
      tbodyRevisadas.appendChild(crearFila(postulacion));
    }
  });
}

// Proteger la vista: solo usuarios autenticados pueden ver la tabla
async function protegerVista() {
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    window.location.href = './login.html';
    return;
  }
  cargarPostulaciones();
  // Suscripción en tiempo real a nuevos registros
  supabase
    .channel('postulaciones-changes')
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'postulaciones',
    }, payload => {
      const nueva = payload.new;
      const fila = crearFila(nueva);
      tbody.insertBefore(fila, tbody.firstChild);
    })
    .subscribe();
}


// Modal para vista previa de CV
function mostrarVistaPreviaCV(url) {
  const modal = document.getElementById('cv-modal');
  const content = document.getElementById('cv-preview-content');
  const nombreElem = document.getElementById('cv-modal-nombre');
  let previewHtml = '';
  if (url.endsWith('.pdf')) {
    previewHtml = `<iframe src="${url}" style="width:80vw;height:70vh;border:none;"></iframe>`;
  } else if (url.endsWith('.doc') || url.endsWith('.docx')) {
    previewHtml = `<a href="${url}" target="_blank" class="text-naranja underline">Descargar Hoja de Vida</a><p style="margin-top:1rem;">Vista previa no disponible para Word, pero puedes descargar el archivo.</p>`;
  } else {
    previewHtml = `<a href="${url}" target="_blank" class="text-naranja underline">Ver/Descargar Hoja de Vida</a>`;
  }
  content.innerHTML = previewHtml;
  if (nombreElem) {
    nombreElem.textContent = arguments.length > 1 ? arguments[1] : '';
  }
  modal.style.display = 'flex';
}

document.addEventListener('DOMContentLoaded', () => {
  protegerVista();
  const modal = document.getElementById('cv-modal');
  const closeBtn = document.getElementById('close-cv-modal');
  if (closeBtn) {
    closeBtn.onclick = function() {
      modal.style.display = 'none';
    };
  }
});
