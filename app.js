'use strict';

// REQUISITO 8: Estructura del objeto para LocalStorage
let appData = {
    organizador: '',
    participa: true,
    celebracion: '',
    fecha: '',
    presupuesto: '',
    participantes: [],
    exclusiones: [] 
};

// REQUISITO 1: Splash Screen 
function enterApp() {
    document.getElementById('splash').classList.add('d-none');
    const app = document.getElementById('app');
    app.classList.remove('app-hidden');
    app.classList.add('app-visible');
    generarFechasSugeridas();
}

// REQUISITO 5: tipo de evento
function toggleOtroEvento() {
    const select = document.getElementById('evento-tipo');
    const inputOtro = document.getElementById('evento-otro');
    inputOtro.classList.toggle('d-none', select.value !== 'Otro');
}

// REQUISITO 6: Generar fechas cercanas (+7, +14, +21 días)
function generarFechasSugeridas() {
    const container = document.getElementById('sugerencias-fecha');
    const hoy = new Date();
    [7, 14, 21].forEach(d => {
        let fecha = new Date(hoy);
        fecha.setDate(hoy.getDate() + d);
        const iso = fecha.toISOString().split('T')[0];
        const btn = document.createElement('button');
        btn.className = 'btn-budget me-1';
        btn.textContent = `+${d}d`;
        btn.onclick = () => document.getElementById('evento-fecha').value = iso;
        container.appendChild(btn);
    });
}

function setBudget(val) {
    document.getElementById('presupuesto-custom').value = val;
}

// REQUISITO 3: Captura dinámica de participantes
function addParticipante() {
    const input = document.getElementById('input-participante');
    const nombre = input.value.trim();
    if (nombre && !appData.participantes.includes(nombre)) {
        appData.participantes.push(nombre);
        input.value = '';
        renderParticipantes();
        renderDragZones(); // Actualizar zonas de exclusión
    }
}

function renderParticipantes() {
    const lista = document.getElementById('lista-p');
    lista.innerHTML = appData.participantes.map(p => `
        <li class="list-group-item d-flex justify-content-between align-items-center bg-transparent border-bottom">
            <span>${p}</span>
            <i class="bi bi-x-circle text-ruby" style="cursor:pointer" onclick="removerP('${p}')"></i>
        </li>
    `).join('');
}

function removerP(nombre) {
    appData.participantes = appData.participantes.filter(p => p !== nombre);
    renderParticipantes();
    renderDragZones();
}

// REQUISITO 11: API HTML5 DRAG AND DROP
function renderDragZones() {
    const dadores = document.getElementById('zona-dadores');
    const receptores = document.getElementById('zona-receptores');
    
    const html = appData.participantes.map(p => `
        <div class="drag-item" draggable="true" ondragstart="onDragStart(event, '${p}')">
            <i class="bi bi-grip-vertical me-2"></i>${p}
        </div>
    `).join('');

    dadores.innerHTML = html;
    receptores.innerHTML = appData.participantes.map(p => `
        <div class="drag-item border-danger" ondragover="onDragOver(event)" ondragleave="onDragLeave(event)" ondrop="onDrop(event, '${p}')">
            ${p}
        </div>
    `).join('');
}

// EXPLICACIÓN REQUISITO 11:
// dataTransfer: Almacena el dato de quién estamos moviendo.
function onDragStart(e, nombre) {
    e.dataTransfer.setData('text/plain', nombre);
}

// preventDefault: Obligatorio para permitir que un elemento caiga sobre otro.
function onDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

function onDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function onDrop(e, destino) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    const origen = e.dataTransfer.getData('text/plain');
    
    if (origen === destino) return alert("No puede excluirse a sí mismo");
    
    // Guardar exclusión (Requisito 4)
    if (!appData.exclusiones.some(ex => ex.de === origen && ex.para === destino)) {
        appData.exclusiones.push({ de: origen, para: destino });
        renderExclusiones();
    }
}

function renderExclusiones() {
    const div = document.getElementById('lista-exclusiones');
    div.innerHTML = appData.exclusiones.map((ex, i) => `
        <span class="exclusion-badge">
            ${ex.de}  ${ex.para} 
            <i class="bi bi-x ms-2" onclick="removerEx(${i})" style="cursor:pointer"></i>
        </span>
    `).join('');
}

function removerEx(i) {
    appData.exclusiones.splice(i, 1);
    renderExclusiones();
}

// REQUISITO 8: Guardar en LocalStorage
function guardarYContinuar() {
    const org = document.getElementById('org-nombre').value.trim();
    if (!org) return alert("Escribe el nombre del organizador");
    
    appData.organizador = org;
    appData.participa = document.getElementById('org-participa').checked;
    
    // Si el organizador participa, agregarlo a la lista si no está
    if (appData.participa && !appData.participantes.includes(org)) {
        appData.participantes.push(org);
    }

    const tipo = document.getElementById('evento-tipo').value;
    appData.celebracion = tipo === 'Otro' ? document.getElementById('evento-otro').value : tipo;
    appData.fecha = document.getElementById('evento-fecha').value;
    appData.presupuesto = document.getElementById('presupuesto-custom').value;

    // CONVERSIÓN JSON: stringify convierte objeto a texto para guardar
    localStorage.setItem('giftSwap_storage', JSON.stringify(appData));
    
    alert("Datos guardados con éxito.");
    mostrarResumen();
}

// REQUISITO 9: Recuperar de LocalStorage
function mostrarResumen() {
    const raw = localStorage.getItem('giftSwap_storage');
    if (!raw) return;
    
    // CONVERSIÓN JSON: parse convierte texto a objeto manejable
    const data = JSON.parse(raw);
    
    document.getElementById('sec-resultados').classList.remove('d-none');
    const resDiv = document.getElementById('resumen-ls');
    resDiv.innerHTML = `
        <div class="col-md-6 mb-2"><strong>Organizador:</strong> ${data.organizador}</div>
        <div class="col-md-6 mb-2"><strong>Evento:</strong> ${data.celebracion}</div>
        <div class="col-md-6 mb-2"><strong>Fecha:</strong> ${data.fecha || 'Sin fecha'}</div>
        <div class="col-md-6 mb-2"><strong>Presupuesto:</strong> $${data.presupuesto || '0'}</div>
    `;
    // Desplazar la vista
    document.getElementById('sec-resultados').scrollIntoView({ behavior: 'smooth' });
}

// REQUISITO 10: Algoritmo de Sorteo con exclusiones
function realizarSorteo() {
    const data = JSON.parse(localStorage.getItem('giftSwap_storage'));
    const givers = [...data.participantes];
    let receivers = [...data.participantes];
    let finalMatch = [];
    let exitoso = false;
    let intentos = 0;

    while (!exitoso && intentos < 500) {
        intentos++;
        exitoso = true;
        finalMatch = [];
        // Barajar receptores (Shuffle)
        receivers.sort(() => Math.random() - 0.5);

        for (let i = 0; i < givers.length; i++) {
            const g = givers[i];
            const r = receivers[i];

            // Validar: No a sí mismo y No en exclusiones
            const esExcluido = data.exclusiones.some(ex => ex.de === g && ex.para === r);
            if (g === r || esExcluido) {
                exitoso = false;
                break;
            }
            finalMatch.push({ dador: g, receptor: r });
        }
    }

    if (exitoso) {
        renderResultados(finalMatch);
    } else {
        alert("Imposible realizar sorteo con esas reglas. Intenta quitar exclusiones.");
    }
}

function renderResultados(matches) {
    const box = document.getElementById('box-resultados');
    box.innerHTML = matches.map(m => `
        <div class="res-card">
            <div class="small text-gold">DADOR:</div>
            <div class="fw-bold">${m.dador}</div>
            <div class="my-1"></div>
            <div class="small text-gold">RECIBE:</div>
            <div class="fw-bold">${m.receptor}</div>
        </div>
    `).join('');
}