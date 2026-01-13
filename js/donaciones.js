// donaciones.js - Muestra las donaciones del localStorage en donaciones.html

document.addEventListener('DOMContentLoaded', function () {
    cargarDonaciones();
});

function cargarDonaciones() {
    // Obtener donaciones del localStorage
    const donaciones = JSON.parse(localStorage.getItem('donaciones')) || [];
    const contenedorDonaciones = document.querySelector('section');

    // Limpiar el contenedor (eliminar las donaciones de ejemplo)
    contenedorDonaciones.innerHTML = '';

    if (donaciones.length === 0) {
        contenedorDonaciones.innerHTML = `
            <div class="alert alert-info">
                <h4>No hay donaciones registradas</h4>
                <p>Cuando realices una donación, aparecerá aquí.</p>
            </div>
        `;
        return;
    }

    // Agrupar donaciones por asociación
    const donacionesAgrupadas = agruparPorAsociacion(donaciones);

    // Crear cards para cada asociación
    Object.keys(donacionesAgrupadas).forEach(asociacion => {
        const donacionesAsociacion = donacionesAgrupadas[asociacion];
        const card = crearCardDonacion(asociacion, donacionesAsociacion);
        contenedorDonaciones.appendChild(card);
    });
}

function agruparPorAsociacion(donaciones) {
    const agrupadas = {};

    donaciones.forEach(donacion => {
        if (!agrupadas[donacion.asociacion]) {
            agrupadas[donacion.asociacion] = [];
        }
        agrupadas[donacion.asociacion].push(donacion);
    });

    return agrupadas;
}

function crearCardDonacion(asociacion, donaciones) {
    const card = document.createElement('div');
    card.className = 'donation-card';

    // Calcular totales
    const totalDonado = donaciones.reduce((sum, d) => sum + d.total, 0);
    const totalProductos = donaciones.reduce((sum, d) => sum + d.totalProductos, 0);
    const totalEntregas = donaciones.length;

    // Obtener zona (de la primera donación, asumiendo que es la misma asociación)
    const zona = donaciones[0].zona;

    // Header de la card
    const header = `
        <div class="donation-header">
            <div>
                <h3>${asociacion}</h3>
            </div>
            <div class="donation-amount">
                S/ ${totalDonado.toFixed(2)}<br>
                <small>Total Donado</small>
            </div>
        </div>
    `;

    // Detalles generales
    const details = `
        <div class="donation-details">
            <p>📍 ${zona}</p>
            <p>📦 ${totalProductos} productos donados <span class="separator">·</span> ❤️ ${totalEntregas} ${totalEntregas === 1 ? 'entrega' : 'entregas'}</p>
        </div>
    `;

    // Lista de donaciones
    let donacionesHTML = '<div class="donation-list">';

    donaciones.forEach(donacion => {
        donacionesHTML += crearItemDonacion(donacion);
    });

    donacionesHTML += '</div>';

    card.innerHTML = header + details + donacionesHTML;
    return card;
}

function crearItemDonacion(donacion) {
    const fecha = new Date(donacion.fecha);
    const fechaFormateada = formatearFecha(fecha);

    // Clase del estado
    let claseEstado = 'delivered';
    if (donacion.estado === 'En proceso') claseEstado = 'on-the-way';
    if (donacion.estado === 'En camino') claseEstado = 'on-the-way';

    let html = `
        <div class="donation-item">
            <div class="donation-date-status">
                <span class="donation-date">Donación del ${fechaFormateada}</span>
                <span class="status ${claseEstado}">${donacion.estado}</span>
                <span class="donation-total">S/ ${donacion.total.toFixed(2)}</span>
            </div>
            <ul class="donation-items">
    `;

    // Lista de productos
    donacion.productos.forEach(producto => {
        html += `
            <li>
                <span>${producto.nombre} - ${producto.cantidad} ${producto.cantidad === 1 ? 'unidad' : 'unidades'}</span>
                <span class="item-price">S/ ${producto.subtotal.toFixed(2)}</span>
            </li>
        `;
    });

    html += `
            </ul>
        </div>
    `;

    return html;
}

function formatearFecha(fecha) {
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const dia = fecha.getDate();
    const mes = meses[fecha.getMonth()];
    const año = fecha.getFullYear();

    return `${dia} ${mes} ${año}`;
}
