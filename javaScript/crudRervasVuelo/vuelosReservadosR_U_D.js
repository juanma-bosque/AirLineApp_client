
let vuelos = []; 

async function cargarVuelosReservados() {
  try {
    const resp = await fetch("https://localhost:7061/abmc/reservaVuelo/vuelos_reservados");
    if (!resp.ok) throw new Error("Error HTTP: " + resp.status);

    const data = await resp.json();
vuelos = Array.isArray(data) ? data : [data];

    renderCards(vuelos, "admin", "vuelosReservados");
  } catch (error) {
    console.error("Error cargando vuelos reservados:", error);
  }
}

cargarVuelosReservados();

function renderCards(lista, modo, idContenedor) {
  const contenedor = document.getElementById(idContenedor);
  if (!contenedor) return;

  contenedor.innerHTML = lista.map(v => createCard(v, modo)).join("");
}


function formatearFecha(fechaIso) {
  if (!fechaIso) return "-";
  const f = new Date(fechaIso);
  return `${f.getDate()}/${f.getMonth() + 1}/${f.getFullYear()}`;
}

function createCard(vuelo, modo) {
  const idDetalle = vuelo.idDetalleVuelo ?? vuelo.id;

  const iconoEliminar = `
    <i class="bi bi-trash text-danger fs-4 me-3 cursor-pointer btn-eliminar"
       data-id="${idDetalle}"></i>`;

  const iconoEditar = `
    <i class="bi bi-pencil-square text-primary fs-4 cursor-pointer btn-editar"
       data-id="${idDetalle}"></i>`;

  const pasajeroNombre = `${vuelo.pasajero?.nombre ?? ""} ${vuelo.pasajero?.apellido ?? ""}`.trim();
  const asientoNumero  = vuelo.asiento?.numero ?? "-";
  const codigoVuelo    = vuelo.vuelo?.codigoVuelo ?? "-";
  const fechaSalida    = formatearFecha(vuelo.vuelo?.fechaSalida);
  const origen         = vuelo.vuelo?.aeropuertoOrigen ?? "-";
  const destino        = vuelo.vuelo?.aeropuertoDestino ?? "-";
  const precioFinal    = (vuelo.precioFinal ?? 0).toLocaleString("es-AR");

  return ` 
    <div class="col-12">
      <div class="card-soft p-3">

        <div class="row align-items-start gx-4">

          <!-- IZQUIERDA -->
          <div class="col-12 col-md-6">
            <h5 class="fw-bold">${origen} → ${destino}</h5>

            <p class="m-0"><strong>Código vuelo:</strong> ${codigoVuelo}</p>
            <p class="m-0"><strong>Fecha salida:</strong> ${fechaSalida}</p>
            <p class="m-0"><strong>Asiento Nº:</strong> ${asientoNumero}</p>
          </div>

          <!-- DERECHA -->
          <div class="col-12 col-md-6">
            <p class="m-0"><strong>Pasajero:</strong> ${pasajeroNombre}</p>
            <p class="m-0"><strong>Precio final:</strong> $${precioFinal}</p>

            <div class="d-flex justify-content-end mt-2">
              ${iconoEliminar} 
              ${iconoEditar}
            </div>
          </div>

        </div>

      </div>
    </div>
  `;
}
document.addEventListener("click", function (e) {
  const editarBtn = e.target.closest(".btn-editar");
  if (!editarBtn) return;

  const idVuelo = parseInt(editarBtn.getAttribute("data-id"), 10);

  const vuelo = vuelos.find(v => (v.idDetalleVuelo ?? v.id) == idVuelo);
  if (!vuelo) {
    console.warn("Vuelo no encontrado para editar. id:", idVuelo);
    return;
  }

  document.getElementById("editId").value = idVuelo;
  document.getElementById("editOrigen").value = vuelo.vuelo?.aeropuertoOrigen ?? "";
  document.getElementById("editDestino").value = vuelo.vuelo?.aeropuertoDestino ?? "";
  document.getElementById("editPrecio").value = vuelo.precioFinal ?? "";
  document.getElementById("editAsiento").value = vuelo.asiento?.numero ?? "";
  document.getElementById("editPasajero").value = `${vuelo.pasajero?.nombre ?? ""} ${vuelo.pasajero?.apellido ?? ""}`.trim();
  document.getElementById("editDni").value = vuelo.pasajero?.nroDoc ?? "";

  const modal = new bootstrap.Modal(document.getElementById("editVueloModal"));
  modal.show();
});
document.getElementById("editVueloForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const id = parseInt(document.getElementById("editId").value, 10);
    const idx = vuelos.findIndex(v => (v.idDetalleVuelo ?? v.id) === id);

    if (idx === -1) {
        Swal.fire("Advertencia", "Vuelo no encontrado para actualizar.", "warning");
        return;
    }

    const vueloOriginal = vuelos[idx];

 const formPrecio = Number(document.getElementById("editPrecio").value);

    const pasajeroStr = document.getElementById("editPasajero").value;
    const [formNombre, ...restoApellido] = pasajeroStr.split(" ");
    const formApellido = restoApellido.join(" ");

    const formDni = document.getElementById("editDni").value;


const pasajeroActualizado = {
    ...vueloOriginal.pasajero,
    nombre: formNombre || vueloOriginal.pasajero?.nombre,
    apellido: formApellido || vueloOriginal.pasajero?.apellido,
    nroDoc: formDni || vueloOriginal.pasajero?.nroDoc,
};


const payload = {
    idDetalle: vueloOriginal.idDetalleVuelo,
    precio_final: Number(formPrecio) || vueloOriginal.precioFinal,
    pasajero: {
        idPasajero: pasajeroActualizado.idPasajero,
        idEstado: vueloOriginal.pasajero.idEstado ?? 1,
        nombre: pasajeroActualizado.nombre,
        apellido: pasajeroActualizado.apellido,
        idTipoDoc: pasajeroActualizado.idTipoDoc,
        nroDoc: pasajeroActualizado.nroDoc,
        idTipoCliente: pasajeroActualizado.idTipoCliente,
        calle: pasajeroActualizado.calle,
        email: pasajeroActualizado.email,
        telefono: pasajeroActualizado.telefono,
        idProvincia: vueloOriginal.pasajero.idProvincia || 1
    }
};

    try {
        const response = await fetch("https://localhost:7061/abmc/reservaVuelo", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            Swal.fire("Error", "Error al guardar cambios en el servidor.", "error");
            return;
        }

        renderCards(vuelos, "admin", "vuelosReservados");

        const modal = bootstrap.Modal.getInstance(document.getElementById("editVueloModal"));
        modal.hide();
await cargarVuelosReservados();
        Swal.fire("Éxito", "Reserva actualizada correctamente.", "success");
    } catch (err) {
        console.error("Error actualizando en backend:", err);
        Swal.fire("Error", "Error de conexión con el servidor.", "error");
    }
});

document.addEventListener("click", function(e) {
  if (e.target.classList.contains("btn-eliminar")) {

    const idDetalle = e.target.getAttribute("data-id");

    document.getElementById("deleteId").value = idDetalle;

    const vuelo = vuelos.find(v => v.idDetalleVuelo == idDetalle);

    if (vuelo) {
      const pasajero = `${vuelo.pasajero.nombre} ${vuelo.pasajero.apellido}`;
      const codigoVuelo = vuelo.vuelo.codigoVuelo;

      const mensaje = `
        ¿Desea eliminar la reserva del vuelo <strong>${codigoVuelo}</strong>
        correspondiente al pasajero <strong>${pasajero}</strong>?
      `;

      document.getElementById("deleteMessage").innerHTML = mensaje;
    }

    const modal = new bootstrap.Modal(document.getElementById("deleteVueloModal"));
    modal.show();
  }
});

document.getElementById("btnDeleteConfirm").addEventListener("click", async function () {
  const idDetalle = document.getElementById("deleteId").value;

  try {
    const response = await fetch(`https://localhost:7061/abmc/reservaVuelo/${idDetalle}`, {
      method: "DELETE",
      headers: { "Accept": "application/json" }
    });

    const result = await response.json();

    if (!result) {
            Swal.fire("Error", "❌ No se pudo eliminar la reserva.", "error");

      return;
    }
   Swal.fire({
    title: "Sesión cerrada",
    text: "✔ Reserva eliminada.",
    icon: "success",
    confirmButtonText: "Aceptar"
});

    const index = vuelos.findIndex(v => v.idDetalleVuelo == idDetalle);
    if (index !== -1) vuelos.splice(index, 1);

    renderCards(vuelos, "admin", "vuelosReservados");

  } catch (error) {
                Swal.fire("Error", "⚠ Error de servidor.", "error");

  }

  const modal = bootstrap.Modal.getInstance(document.getElementById("deleteVueloModal"));
  modal.hide();
});



document.getElementById("buscarreservaClienteBtn").addEventListener("click", function () {
    const input = document.getElementById("clienteinput").value.trim().toLowerCase();

    if (!input) {
        renderCards(vuelos, "admin", "vuelosReservados");
        document.getElementById("vuelosReservadosSection").style.display = "block";
        return;
    }

    const soloTexto = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

    if (!soloTexto.test(input)) {
        Swal.fire({
            icon: "warning",
            title: "Entrada inválida",
            text: "Ingrese solo letras para buscar por nombre o apellido."
        });
        return;
    }

    // ----------------------------
    // Filtrado
    // ----------------------------
    const filtrados = vuelos.filter(v => {
        const nombre = v.pasajero?.nombre?.toLowerCase() ?? "";
        const apellido = v.pasajero?.apellido?.toLowerCase() ?? "";
        const nombreCompleto = `${nombre} ${apellido}`;

        return (
            nombre.includes(input) ||
            apellido.includes(input) ||
            nombreCompleto.includes(input)
        );
    });

    // ----------------------------
    // Mostrar resultados
    // ----------------------------
    if (filtrados.length === 0) {
        Swal.fire({
            icon: "info",
            title: "Sin resultados",
            text: "No se encontraron pasajeros con ese nombre."
        });

        // no borro la pantalla, solo no muestro nada nuevo
        return;
    }

    renderCards(filtrados, "admin", "vuelosReservados");
    document.getElementById("vuelosReservadosSection").style.display = "block";
})


// ======================================================
//   BUSCAR RESERVA POR DNI (desde backend)
// ======================================================
// document.getElementById("buscarreservaClienteBtn").addEventListener("click", async function () {

//   const dni = document.getElementById("clienteinput").value.trim();

//   // Si el campo está vacío → restaurar todas
//   if (!dni) {
//     await cargarVuelosReservados();
//     document.getElementById("vuelosReservadosSection").style.display = "block";
//     return;
//   }

//   try {
//     const resp = await fetch(`https://localhost:7061/abmc/reservaVuelo/buscar_por_dni/${dni}`);

//     if (resp.status === 404) {
//       // No hay resultados
//       document.getElementById("vuelosReservados").innerHTML =
//         `<div class="alert alert-warning">No se encontraron reservas para el DNI "${dni}".</div>`;
//       return;
//     }

//     if (!resp.ok) {
//       alert("⚠ Error consultando reservas por DNI");
//       return;
//     }

//     const reservas = await resp.json();

//     // actualizar array global
//     vuelos = reservas;

//     // renderizar resultados
//     renderCards(reservas, "admin", "vuelosReservados");
//     document.getElementById("vuelosReservadosSection").style.display = "block";

//   } catch (error) {
//     console.error("Error buscando reservas por DNI:", error);
//     alert("⚠ Error en el servidor o conexión");
//   }

// });