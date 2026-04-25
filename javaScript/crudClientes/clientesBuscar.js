const clientesUrl = 'https://localhost:7061/abmcVuelo/Clientes_nrodoc';
async function buscarCliente(dni){
    let result =   await fetch(`${clientesUrl}?nroDoc=${dni}`);
    return result;

}
var clientesSeleccionados = null;
document.getElementById('buscarClienteBtn').addEventListener('click', async () => {
    const dni = document.getElementById('dniInput').value.trim();


    if (!dni) {
        Swal.fire({
            icon: "warning",
            title: "Campo vacío",
            text: "Debe ingresar un DNI.",
        });
        return;
    }
    const soloNumeros = /^[0-9]+$/;

    if (!soloNumeros.test(dni)) {
        Swal.fire({
            icon: "warning",
            title: "DNI inválido",
            text: "El DNI debe contener solo números.",
        });
        return;
    }

    try {
        const response = await buscarCliente(dni);

        if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

        const clientes = await response.json();
        const tbody = document.getElementById('clientesBody');
        tbody.innerHTML = '';

        if (!Array.isArray(clientes) || clientes.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center text-muted">No se encontraron resultados</td>
                </tr>`;
            return;
        }

        clientes.forEach(c => {
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td>${c.nombre}</td>
                <td>${c.apellido}</td>
                <td>${c.nroDoc}</td>
                <td>${c.email}</td>
                <td>
                    <button class="btn btn-success btn-sm" data-json='${JSON.stringify(c)}'>
                        Seleccionar
                    </button>
                    <button class="btn btn-secondary btn-sm limpiar-btn">
                        Limpiar
                    </button>
                </td>
            `;

            tbody.appendChild(fila);
        });

    } catch (error) {
        console.error('Error al buscar cliente:', error);
        Swal.fire({
            icon: "error",
            title: "Error",
            text: "Hubo un problema al buscar el cliente.",
        });
    }
});

document.getElementById('clientesBody').addEventListener('click', e => {
    if (e.target.matches('button[data-json]')) {
        try {
            clientesSeleccionados = JSON.parse(e.target.getAttribute('data-json'));
            mostrarclientesSeleccionados(clientesSeleccionados);
        } catch (err) {
            console.error('Error al parsear cliente:', err);
        }
    }
});

function mostrarclientesSeleccionados(cliente) {
    clientesSeleccionados = cliente;

    document.getElementById("btnCrearClienteContainer")?.classList.add("d-none");

    document.getElementById("accionesCliente")?.classList.remove("d-none");

    actualizarBotonesModal();
}

document.getElementById('clientesBody').addEventListener('click', e => {
    if (e.target.matches('button[data-json]')) {
        try {
            clientesSeleccionados = JSON.parse(e.target.getAttribute('data-json'));
            mostrarclientesSeleccionados(clientesSeleccionados);
        } catch (err) {
            console.error('Error al parsear cliente:', err);
        }
    } else if (e.target.matches('button.limpiar-btn')) {
        limpiarBusqueda();
    }
});

function limpiarBusqueda() {
    document.getElementById('dniInput').value = '';

    document.getElementById('clientesBody').innerHTML = '';

    document.getElementById('accionesCliente')?.classList.add('d-none');

    document.getElementById('btnCrearClienteContainer')?.classList.remove('d-none');

    clientesSeleccionados = null;

    actualizarBotonesModal();
}

function actualizarBotonesModal() {
    const btnGuardar = document.getElementById("btnGuardarCliente");
    const btnActualizar = document.getElementById("btnActualizarCliente");

    if (clientesSeleccionados) {
        btnGuardar.style.display = "none";
        btnActualizar.style.display = "inline-block";
    } else {
        btnGuardar.style.display = "inline-block";
        btnActualizar.style.display = "none";
    }
}
