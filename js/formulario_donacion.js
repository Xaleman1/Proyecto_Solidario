// formulario_donacion.js - Controla el formulario de donación

// Precios de productos
const precios = {
    arroz: 3.50,
    fideos: 2.80,
    aceite: 9.50,
    menestras: 6.00,
    pollo: 8.50,
    conservas: 4.20
};

// Al cargar la página
document.addEventListener('DOMContentLoaded', function () {
    // Referencias a elementos del formulario
    const form = document.getElementById('formularioDonacion');
    const zonasRadio = document.querySelectorAll('.zona-radio');
    const selectAsociacion = document.getElementById('selectAsociacion');
    const checkboxes = document.querySelectorAll('.producto-checkbox');
    const cantidadInputs = document.querySelectorAll('.cantidad-input');

    // Evento: Cambio en la selección de zona (radio buttons)
    zonasRadio.forEach(radio => {
        radio.addEventListener('change', function () {
            const zonaNombre = this.dataset.nombre;
            console.log('Zona seleccionada:', zonaNombre);
        });
    });

    // Evento: Cambio en la selección de asociación
    selectAsociacion.addEventListener('change', function () {
        const asociacionSeleccionada = this.value;
        mostrarInfoAsociacion(asociacionSeleccionada);
    });

    // Evento: Checkbox de productos
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function () {
            const productoId = this.value;
            const cantidadInput = document.getElementById(`cantidad-${productoId}`);

            // Habilitar o deshabilitar el input de cantidad según el checkbox
            if (this.checked) {
                cantidadInput.disabled = false;
                cantidadInput.value = 1; // Valor por defecto
            } else {
                cantidadInput.disabled = true;
                cantidadInput.value = 0;
            }

            actualizarResumen();
        });
    });

    // Evento: Cambio en cantidad de productos
    cantidadInputs.forEach(input => {
        input.addEventListener('input', actualizarResumen);
    });

    // Evento: Submit del formulario
    form.addEventListener('submit', function (e) {
        e.preventDefault();

        // Validar que se haya seleccionado zona
        const zonaSeleccionada = document.querySelector('.zona-radio:checked');
        if (!zonaSeleccionada) {
            alert('Por favor, selecciona una zona');
            return;
        }

        // Validar que se haya seleccionado asociación
        if (!selectAsociacion.value) {
            alert('Por favor, selecciona una asociación');
            return;
        }

        // Validar que se haya seleccionado al menos un producto
        const productosSeleccionados = Array.from(checkboxes).filter(cb => cb.checked);
        if (productosSeleccionados.length === 0) {
            alert('Por favor, selecciona al menos un producto para donar');
            return;
        }

        // Validar que todos los productos tengan cantidad mayor a 0
        let cantidadValida = true;
        productosSeleccionados.forEach(checkbox => {
            const productoId = checkbox.value;
            const cantidad = parseFloat(document.getElementById(`cantidad-${productoId}`).value);
            if (cantidad <= 0) {
                cantidadValida = false;
            }
        });

        if (!cantidadValida) {
            alert('Todos los productos seleccionados deben tener una cantidad mayor a 0');
            return;
        }

        // Si todas las validaciones pasan, mostrar confirmación
        mostrarConfirmacionDonacion();
    });

    // Evento: Reset del formulario
    form.addEventListener('reset', function () {
        setTimeout(() => {
            // Deshabilitar todos los inputs de cantidad
            cantidadInputs.forEach(input => {
                input.disabled = true;
            });

            // Ocultar info de asociación
            document.getElementById('infoAsociacion').style.display = 'none';

            // Limpiar resumen
            actualizarResumen();
        }, 50);
    });
});

// Función para mostrar información de la asociación seleccionada
function mostrarInfoAsociacion(asociacion) {
    const infoDiv = document.getElementById('infoAsociacion');
    const textoInfo = document.getElementById('textoInfoAsociacion');

    let mensaje = '';

    switch (asociacion) {
        case 'vaso-leche':
            mensaje = 'El Vaso de Leche Las Flores atiende a 80 familias con niños en situación de vulnerabilidad. Actualmente han recibido 79 de 140 productos necesarios.';
            break;
        case 'comedor-popular':
            mensaje = 'El Comedor Popular Las Flores brinda alimentación diaria a 60 personas. Ya han alcanzado su meta de 130 productos.';
            break;
    }

    textoInfo.textContent = mensaje;
    infoDiv.style.display = 'block';
}

// Función para actualizar el resumen de donación
function actualizarResumen() {
    const resumenDiv = document.getElementById('resumenDonacion');
    const totalDiv = document.getElementById('totalDonacion');

    const checkboxes = document.querySelectorAll('.producto-checkbox:checked');

    if (checkboxes.length === 0) {
        resumenDiv.innerHTML = '<p class="text-muted">Selecciona los productos para ver el resumen</p>';
        totalDiv.textContent = 'S/ 0.00';
        return;
    }

    let htmlResumen = '<ul class="list-unstyled">';
    let total = 0;

    checkboxes.forEach(checkbox => {
        const productoId = checkbox.value;
        const productoNombre = checkbox.dataset.nombre;
        const precio = parseFloat(checkbox.dataset.precio);
        const cantidad = parseFloat(document.getElementById(`cantidad-${productoId}`).value) || 0;
        const subtotal = precio * cantidad;

        total += subtotal;

        htmlResumen += `
            <li class="d-flex justify-content-between mb-2">
                <span><strong>${productoNombre}:</strong> ${cantidad} unidad(es) × S/ ${precio.toFixed(2)}</span>
                <span class="text-success fw-bold">S/ ${subtotal.toFixed(2)}</span>
            </li>
        `;
    });

    htmlResumen += '</ul>';

    resumenDiv.innerHTML = htmlResumen;
    totalDiv.textContent = `S/ ${total.toFixed(2)}`;
}

// Función para mostrar confirmación de donación en modal
function mostrarConfirmacionDonacion() {
    // Obtener la zona seleccionada
    const zonaRadio = document.querySelector('.zona-radio:checked');
    const zonaNombre = zonaRadio ? zonaRadio.dataset.nombre : 'No seleccionada';

    // Obtener la asociación seleccionada
    const selectAsociacion = document.getElementById('selectAsociacion');
    const asociacionNombre = selectAsociacion.options[selectAsociacion.selectedIndex].text;

    // Obtener productos seleccionados
    const checkboxes = document.querySelectorAll('.producto-checkbox:checked');
    let listaProductosHTML = '';
    let listaProductosArray = [];
    let total = 0;
    let totalProductos = 0;

    checkboxes.forEach(checkbox => {
        const productoId = checkbox.value;
        const productoNombre = checkbox.dataset.nombre;
        const precio = parseFloat(checkbox.dataset.precio);
        const cantidad = parseFloat(document.getElementById(`cantidad-${productoId}`).value);
        const subtotal = precio * cantidad;

        total += subtotal;
        totalProductos += cantidad;

        // Para el HTML del modal
        listaProductosHTML += `
            <tr>
                <td>${productoNombre}</td>
                <td>${cantidad}</td>
                <td>S/ ${precio.toFixed(2)}</td>
                <td class="text-end">S/ ${subtotal.toFixed(2)}</td>
            </tr>
        `;

        // Para guardar en localStorage
        listaProductosArray.push({
            nombre: productoNombre,
            cantidad: cantidad,
            precio: precio,
            subtotal: subtotal
        });
    });

    // Llenar los datos del modal
    document.getElementById('modalZona').textContent = zonaNombre;
    document.getElementById('modalAsociacion').textContent = asociacionNombre;
    document.getElementById('modalProductosLista').innerHTML = listaProductosHTML;
    document.getElementById('modalTotal').textContent = `S/ ${total.toFixed(2)}`;

    // Mostrar el modal
    const modal = new bootstrap.Modal(document.getElementById('modalConfirmacionDonacion'));
    modal.show();

    // GUARDAR EN LOCALSTORAGE cuando se confirma (al cerrar el modal)
    document.getElementById('modalConfirmacionDonacion').addEventListener('hidden.bs.modal', function () {
        // Crear objeto de donación
        const donacion = {
            id: Date.now(), // ID único basado en timestamp
            fecha: new Date().toISOString(),
            zona: zonaNombre,
            asociacion: asociacionNombre,
            productos: listaProductosArray,
            totalProductos: totalProductos,
            total: total,
            estado: 'En proceso' // Estados: En proceso, En camino, Entregado
        };

        // Obtener donaciones existentes del localStorage
        let donaciones = JSON.parse(localStorage.getItem('donaciones')) || [];

        // Agregar la nueva donación al inicio del array
        donaciones.unshift(donacion);

        // Guardar en localStorage
        localStorage.setItem('donaciones', JSON.stringify(donaciones));

        // Limpiar formulario
        document.getElementById('formularioDonacion').reset();

        // Deshabilitar todos los inputs de cantidad
        document.querySelectorAll('.cantidad-input').forEach(input => {
            input.disabled = true;
        });

        // Ocultar info de asociación
        document.getElementById('infoAsociacion').style.display = 'none';

        // Limpiar resumen
        actualizarResumen();
    }, { once: true });
}
