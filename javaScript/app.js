
document.addEventListener("DOMContentLoaded", () => {
  const btnTema = document.getElementById("btnTema");
  const homeSection = document.getElementById("homeSection");

  function aplicarTema(tema) {
    if (tema === "dark") {
      document.body.classList.add("dark");
      if (btnTema) btnTema.textContent = "☀️";
      controlarEstrellas();
    } else {
      document.body.classList.remove("dark");
      if (btnTema) btnTema.textContent = "🌙";
      eliminarEstrellas();
    }
  }

  if (btnTema) {
    btnTema.addEventListener("click", () => {
      const actual = document.body.classList.contains("dark") ? "dark" : "light";
      const nuevo = actual === "dark" ? "light" : "dark";
      localStorage.setItem("tema", nuevo);
      aplicarTema(nuevo);
    });
  }

  aplicarTema(localStorage.getItem("tema") || "light");

  function controlarEstrellas() {
    if (!document.body.classList.contains("dark")) { eliminarEstrellas(); return; }
    const visible = homeSection && homeSection.style.display !== "none";
    if (visible) generarEstrellas(); else eliminarEstrellas();
  }

  function generarEstrellas() {
    if (!homeSection) return;
    if (homeSection.querySelector(".estrella")) return;

    for (let i = 0; i < 60; i++) {
      const star = document.createElement("div");
      star.className = "estrella";
      star.style.top = Math.random() * 100 + "%";
      star.style.left = Math.random() * 100 + "%";
      star.style.animationDelay = Math.random() * 2 + "s";
      homeSection.appendChild(star);
    }
  }

  function eliminarEstrellas() {
    if (!homeSection) return;
    homeSection.querySelectorAll(".estrella").forEach(e => e.remove());
  }

  const links = document.querySelectorAll(
    "#btnHome, #navConsultas, #navDescripcion, #navIntegrantes, #navVuelosReservados, #navVuelos"
  );
  links.forEach(link => link.addEventListener("click", () => setTimeout(controlarEstrellas, 0)));

  setTimeout(controlarEstrellas, 0);
});

document.addEventListener("DOMContentLoaded", () => {
  const homeSection = document.getElementById("homeSection");
  const consultasSection = document.getElementById("consultasSection");
  const descripcionSection = document.getElementById("descripcionSection");
  const integrantesSection = document.getElementById("integrantesSection");
  const vuelosReservadosSection = document.getElementById("vuelosReservadosSection");
  const vuelosSection = document.getElementById("vuelosSection");

  const btnHome = document.getElementById("btnHome");
  const navConsultas = document.getElementById("navConsultas");
  const navDescripcion = document.getElementById("navDescripcion");
  const navIntegrantes = document.getElementById("navIntegrantes");
  const navVuelosReservados = document.getElementById("navVuelosReservados");
  const navVuelos = document.getElementById("navVuelos");

  function hideAll() {
    homeSection.style.display = "none";
    consultasSection.style.display = "none";
    descripcionSection.style.display = "none";
    integrantesSection.style.display = "none";
    vuelosReservadosSection.style.display = "none";
    vuelosSection.style.display = "none";
  }

  function showSection(section) {
    hideAll();

    switch (section) {
      case "home":
        homeSection.style.display = "block";
        break;

      case "consultas":
        consultasSection.style.display = "block";

        const hoy = new Date();
        const anioActual = hoy.getFullYear();
        const mesActual = hoy.getMonth() + 1;

        setTimeout(() => {
          document
            .querySelector('#mainTabs button[data-bs-target="#tab-panorama"]')
            ?.click();

          cargarPanorama(anioActual, mesActual);
        }, 300);

        break;

      case "descripcion":
        descripcionSection.style.display = "block";
        break;

      case "integrantes":
        integrantesSection.style.display = "block";
        break;

      case "vuelosReservados":
        vuelosReservadosSection.style.display = "block";
        break;

      case "vuelos":
        vuelosSection.style.display = "block";
        break;
    }
  }

  btnHome?.addEventListener("click", () => showSection("home"));
  navConsultas?.addEventListener("click", () => showSection("consultas"));
  navDescripcion?.addEventListener("click", () => showSection("descripcion"));
  navIntegrantes?.addEventListener("click", () => showSection("integrantes"));
  navVuelosReservados?.addEventListener("click", () => showSection("vuelosReservados"));
  navVuelos?.addEventListener("click", () => showSection("vuelos"));

  showSection("home");
});

//
// ====================================================================
//   PANORAMA COMPLETO
// ====================================================================
//

async function cargarPanorama(anio = null, mes = null) {
  try {
      const token = localStorage.getItem("jwt");

    if (!token) {
      Swal.fire("Error", "No hay sesión activa. Debe iniciar sesión.", "error");

      return;
    }

    const url = new URL("https://localhost:7061/api/Panorama");
    if (anio) url.searchParams.append("anio", anio);
    if (mes) url.searchParams.append("mes", mes);

    const resp = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      }
    });

    if (!resp.ok) {
      const errorText = await resp.text();
      console.error("Error del servidor:", errorText);
      Swal.fire("Error", "Error en rentabilidad", "error");

      return;
    }

    const data = await resp.json();


    const kpiIngresos = document.getElementById("kpiIngresos");
    const kpiIngresosAnterior = document.getElementById("kpiIngresosAnterior");
    const kpiIngresosDelta = document.getElementById("kpiIngresosDelta");
    const kpiOcupacion = document.getElementById("kpiOcupacion");
    const kpiTicket = document.getElementById("kpiTicket");
    const kpiCancel = document.getElementById("kpiCancel");

    if (kpiIngresos)
      kpiIngresos.textContent = "$" + data.ingresosMensuales.toLocaleString("es-AR", { minimumFractionDigits: 2 });

    if (kpiIngresosAnterior)
      kpiIngresosAnterior.textContent = "$" + data.ingresosMesAnterior.toLocaleString("es-AR", { minimumFractionDigits: 2 });

    if (kpiIngresosDelta)
      kpiIngresosDelta.textContent = data.variacionIngresos.toFixed(2) + "%";

    if (kpiOcupacion)
      kpiOcupacion.textContent = data.ocupacionPromedio.toFixed(2) + "%";

    if (kpiTicket)
      kpiTicket.textContent = "$" + data.ticketPromedio.toLocaleString("es-AR", { minimumFractionDigits: 2 });

    if (kpiCancel)
      kpiCancel.textContent = data.tasaCancelacion.toFixed(2) + "%";

    const bestMonth = document.getElementById("bestMonth");
    const bestMonthDetail = document.getElementById("bestMonthDetail");

    if (data.mejorMes && data.mejorMes.nombre_mes !== "Octubre") {
      if (bestMonth) bestMonth.textContent = data.mejorMes.nombre_mes;

      if (bestMonthDetail) {
        bestMonthDetail.innerHTML = `
          <small class="text-muted">
            Total facturado:<br>
            <strong>$${data.mejorMes.total_facturado.toLocaleString("es-AR", {
              minimumFractionDigits: 2
            })}</strong>
          </small>`;
      }
    } else {
      if (bestMonth) bestMonth.textContent = "Octubre";
      if (bestMonthDetail) bestMonthDetail.innerHTML = "";
    }

    const canvas = document.getElementById("chartRutasPopulares");

    const rutas = Array.isArray(data.rutasPopulares) ? data.rutasPopulares : [];

    if (canvas && typeof Chart !== "undefined") {
      const labels = rutas.map(r => `${r.origen} → ${r.destino}`);
      const valores = rutas.map(r => r.cantidad_vendidos);

      if (window.chartRutas) window.chartRutas.destroy();

      window.chartRutas = new Chart(canvas, {
        type: "bar",
        data: {
          labels,
          datasets: [{
            label: "Boletos vendidos",
            data: valores,
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                footer: (items) => {
                  const idx = items[0].dataIndex;
                  const r = rutas[idx];
                  return r ? `Mejor mes: ${r.nombre_mes} (#${r.mejor_mes})` : "Agosto";
                }
              }
            }
          }
        }
      });
    }

  } catch (err) {
    console.error("❌ Error cargando Panorama:", err);
  }
}

document.getElementById("btnAplicarFiltrosPanorama")
  ?.addEventListener("click", () => {

    const selA = document.getElementById("filtroAnioPanorama").value;
    const selM = document.getElementById("filtroMesPanorama").value;

    const hoy = new Date();
    const anio = selA === "actual" ? hoy.getFullYear() : parseInt(selA);
    const mes = selM === "actual" ? hoy.getMonth() + 1 : parseInt(selM);

    cargarPanorama(anio, mes);
  });



let chartMargenes = null;

async function cargarRentabilidad(anio = null, mes = null) {
  try {
    const token = localStorage.getItem("jwt");

    if (!token) {
      Swal.fire("Error", "No hay sesión activa. Debe iniciar sesión.", "error");

      return;
    }

    const url = new URL("https://localhost:7061/api/Rentabilidad/rutas-rentables");
    if (anio) url.searchParams.append("anio", anio);
    if (mes) url.searchParams.append("mes", mes);

    const res = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      }
    });

    if (!res.ok) {
      const errorText = await res.text();
      Swal.fire("Error", "Error al obtener rentabilidad. Ver consola.", "error");

      return;
    }

    const data = await res.json();

    const labels = data.map(r => `${r.origen} → ${r.destino}`);
    const valores = data.map(r => r.margen_total);

    const ctx = document.getElementById("chartMargenes");

    if (ctx && typeof Chart !== "undefined") {
      if (chartMargenes) chartMargenes.destroy();

      chartMargenes = new Chart(ctx, {
        type: "bar",
        data: {
          labels,
          datasets: [{
            label: "Margen total ($)",
            data: valores,
            backgroundColor: valores.map(v => v >= 0 ? "rgba(0, 123, 255, 0.7)" : "rgba(220, 53, 69, 0.7)"),
            borderColor: valores.map(v => v >= 0 ? "rgba(0, 123, 255, 1)" : "rgba(220, 53, 69, 1)"),
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true } }
        }
      });
    }

    const ulAlertas = document.getElementById("alertasMargen");
    if (ulAlertas) {
      ulAlertas.innerHTML = "";

      const perdidas = data.filter(r => r.margen_total < 0);

      if (perdidas.length === 0) {
        ulAlertas.innerHTML =
          `<li class="list-group-item text-success">✔ No hay rutas con pérdida</li>`;
      } else {
        perdidas.forEach(p => {
          const li = document.createElement("li");
          li.className = "list-group-item list-group-item-danger";
          li.textContent = `${p.origen} → ${p.destino}: $${p.margen_total.toLocaleString("es-AR")}`;
          ulAlertas.appendChild(li);
        });
      }
    }

    const tbody = document.getElementById("tblRutasRentables");
    if (tbody) {
      tbody.innerHTML = "";

      data.forEach(r => {
        const fila = `
          <tr>
            <td>${r.origen}</td>
            <td>${r.destino}</td>
            <td>${r.anio}</td>
            <td>${r.mes}</td>
            <td class="${r.margen_total < 0 ? 'text-danger fw-bold' : ''}">
              $${r.margen_total.toLocaleString("es-AR")}
            </td>
          </tr>`;
        tbody.insertAdjacentHTML("beforeend", fila);
      });
    }

  } catch (err) {
    console.error("❌ Error cargando rentabilidad:", err);
  }
}



document.getElementById("btnAplicarFiltrosRent")
  ?.addEventListener("click", () => {

    const anioSel = document.getElementById("filtroAnioRent").value;
    const mesSel = document.getElementById("filtroMesRent").value;

    const hoy = new Date();
    const anio = anioSel === "actual" ? hoy.getFullYear() : parseInt(anioSel);
    const mes = mesSel === "actual" ? hoy.getMonth() + 1 : parseInt(mesSel);

    cargarRentabilidad(anio, mes);
  });

document
  .querySelector('button[data-bs-target="#tab-rentabilidad"]')
  ?.addEventListener("shown.bs.tab", () => {
    const hoy = new Date();
    cargarRentabilidad(hoy.getFullYear(), hoy.getMonth() + 1);
  });

/// added


// ====================================================================
//   PROMOS – CLIENTES RECUPERABLES
// ====================================================================

let chartEfectividad1 = null;

// --- Función principal ---
async function cargarClientesRecuperables(anio = null, mes = null) {
    try {
        const url = new URL("https://localhost:7061/api/Clientes/recuperables");

        // filtros opcionales
        if (anio) url.searchParams.append("anio", anio);
        if (mes) url.searchParams.append("mes", mes);

        const res = await fetch(url);
        if (!res.ok) throw new Error("Error al consultar clientes recuperables");

        const data = await res.json();
        console.log("📌 Recuperables:", data);

        // ============================================================
        //   1) TABLA — Clientes recuperables
        // ============================================================

        const tbody = document.getElementById("tblRecuperablesPromos");
        tbody.innerHTML = "";

        data.forEach(c => {
            const fila = `
                <tr>
                    <td>${c.nombre} ${c.apellido}</td>
                    <td>${c.email}<br><small>${c.telefono}</small></td>
                    <td>${c.mes_que_mas_viaja}</td>
                    <td>${c.total_compras_mes}</td>
                </tr>
            `;
            tbody.insertAdjacentHTML("beforeend", fila);
        });

        // ============================================================
        //   2) ALERTAS — Promos por vencer (simulación inicial)
        // ============================================================

        const ulAlertas = document.getElementById("alertasPromos");
        ulAlertas.innerHTML = "";

        // simulación razonable hasta que definamos SP real
        const topClientes = data.slice(0, 5);

        if (topClientes.length === 0) {
            ulAlertas.innerHTML = `<li class="list-group-item">No hay alertas</li>`;
        } else {
            topClientes.forEach(c => {
                const li = `
                    <li class="list-group-item list-group-item-warning">
                        ${c.nombre} ${c.apellido} — ${
                            c.mes_que_mas_viaja
                        } : Elegible para promoción
                    </li>
                `;
                ulAlertas.insertAdjacentHTML("beforeend", li);
            });
        }

        // ============================================================
        //   3) GRÁFICO — “Efectividad”
        // ============================================================

        const ctx = document.getElementById("chartEfectividad");

        if (chartEfectividad) chartEfectividad.destroy();

        // ejemplo: efectividad = compras mes / máximo compras
        const maxCompras = Math.max(...data.map(x => x.total_compras_mes), 1);

        chartEfectividad = new Chart(ctx, {
            type: "line",
            data: {
                labels: data.map(c => c.apellido),
                datasets: [{
                    label: "Efectividad (%)",
                    data: data.map(c => Math.round((c.total_compras_mes / maxCompras) * 100)),
                    borderWidth: 2,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, max: 100 }
                }
            }
        });

    } catch (err) {
        console.error("❌ Error cargando recuperables:", err);
    }
}


// ====================================================================
//   FILTROS — PROMOS
// ====================================================================

document.getElementById("btnAplicarFiltrosPromos")
    ?.addEventListener("click", () => {

        const anioSel = document.getElementById("filtroAnioPromos").value;
        const mesSel = document.getElementById("filtroMesPromos").value;

        const hoy = new Date();
        const anio = anioSel === "actual" ? hoy.getFullYear() : parseInt(anioSel);
        const mes = mesSel === "actual" ? hoy.getMonth() + 1 : parseInt(mesSel);

        cargarClientesRecuperables(anio, mes);
    });


// ====================================================================
//   AUTO-CARGA CUANDO ABRÍS LA PESTAÑA “PROMOS”
// ====================================================================

document
    .querySelector('button[data-bs-target="#tab-promos"]')
    ?.addEventListener("click", () => {
        cargarClientesRecuperables();
    });

    // ======================================================
// PROMOS – CLIENTES RECUPERABLES + EFECTIVIDAD
// ======================================================

// --- ENDPOINTS ---
const URL_RECUPERABLES1 = "https://localhost:7061/api/Clientes/recuperables";
const URL_EFECTIVIDAD = "https://localhost:7061/api/Clientes/UsosPromos";

// =====================================================================
// 1) Cargar Clientes Recuperables
// =====================================================================

async function cargarClientesRecuperables() {
  try {
    const resp = await fetch(URL_RECUPERABLES1);
    const data = await resp.json();

    const tbody = document.getElementById("tblRecuperablesPromos");
    tbody.innerHTML = "";

    data.forEach(cli => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${cli.nombre} ${cli.apellido}</td>
        <td>${cli.email}<br><small>${cli.telefono}</small></td>
        <td>${cli.mes_que_mas_viaja}</td>
        <td class="text-center">${cli.total_compras_mes}</td>
      `;
      tbody.appendChild(tr);
    });

  } catch (err) {
    console.error("Error cargando clientes recuperables:", err);
  }
}

// =====================================================================
// 2) Hardcodeo de "Promos por vencer"
// =====================================================================

function cargarPromosPorVencer() {
  const alertas = document.getElementById("alertasPromos");
  alertas.innerHTML = "";

  // 👉 Hardcodeo (las hacés vos más adelante)
  const promos = [
    { descripcion: "Promo Verano", dias: 25 },
    { descripcion: "Fin de Semana Largo", dias: 3 },
    { descripcion: "Invierno en la Nieve", dias: 40 }
  ];

  promos.forEach(p => {
    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";
    li.innerHTML = `
      ${p.descripcion}
      <span class="badge bg-danger rounded-pill">${p.dias} días</span>
    `;
    alertas.appendChild(li);
  });
}

// =====================================================================
// 3) Efectividad de Promociones (gráfico)
// =====================================================================

let graficoEfectividad = null;

async function cargarEfectividadPromos() {
  try {
    const resp = await fetch(URL_EFECTIVIDAD);
    const data = await resp.json();

    const labels = data.map(p => p.descripcion);
    const valores = data.map(p => p.cantidad_usos);

    const ctx = document.getElementById("chartEfectividad");

    if (graficoEfectividad) graficoEfectividad.destroy();

    graficoEfectividad = new Chart(ctx, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [{
          label: "Uso de promociones",
          data: valores,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: { beginAtZero: true }
        }
      }
    });

  } catch (err) {
    console.error("Error cargando efectividad:", err);
  }
}

// =====================================================================
// 4) Llamar a todo cuando se abra la pestaña PROMOS
// =====================================================================

document.getElementById("tab-promos").addEventListener("shown.bs.tab", () => {
  cargarClientesRecuperables();
  cargarPromosPorVencer();
  cargarEfectividadPromos();
});

// Si no se usa Bootstrap con evento, cargar igual al inicio:
cargarClientesRecuperables();
cargarPromosPorVencer();
cargarEfectividadPromos();

console.log("📌 clientes.js cargado");

// =============================================================
// CONFIG — URLs de la API
// =============================================================
const URL_TOP = "https://localhost:7061/api/Clientes/top-gasto";
const URL_TIPOS = "https://localhost:7061/api/Clientes/anual";
const URL_FRECUENCIA = "https://localhost:7061/api/Clientes/mensual";

// =============================================================
// 1) TOP CLIENTES — TABLA
// =============================================================
async function cargarTopClientes() {
    try {
        const resp = await fetch(URL_TOP);
        const data = await resp.json();

        const tbody = document.getElementById("tblTopClientes");
        tbody.innerHTML = "";

        data.forEach(c => {
            const fila = `
                <tr>
                    <td>${c.apellido}, ${c.nombre}</td>
                    <td>$${c.gastoPromedio.toLocaleString("es-AR", { minimumFractionDigits: 2 })}</td>
                </tr>
            `;
            tbody.insertAdjacentHTML("beforeend", fila);
        });

    } catch (err) {
        console.error("❌ Error en Top Clientes:", err);
    }
}



// =============================================================
// 2) TIPOS DE CLIENTE — GRÁFICO HORIZONTAL + KPIs
// =============================================================
let chartTiposCliente = null;

async function cargarTiposCliente() {
    try {
        const resp = await fetch(URL_TIPOS);
        const data = await resp.json();

        // --- Datos ---
        const labels = data.map(t => t.tipoAsiento);
        const valores = data.map(t => t.porcentajeOcupacion);



        // --- Canvas ---
        const ctx = document.getElementById("chartTiposCliente").getContext("2d");

        if (chartTiposCliente) chartTiposCliente.destroy();

        // --- Nuevo gráfico tipo HORIZONTAL (indexAxis: 'y') ---
        chartTiposCliente = new Chart(ctx, {
            type: "bar",
            data: {
                labels,
                datasets: [{
                    label: "% Ocupación Anual",
                    data: valores,
                    backgroundColor: "rgba(54,162,235,0.6)",
                    borderColor: "rgba(54,162,235,1)",
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: "y",
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { enabled: true }
                },
                scales: {
                    x: { beginAtZero: true, max: 100 }
                }
            }
        });

    } catch (err) {
        console.error("❌ Error en Tipos Cliente:", err);
    }
}



// =============================================================
// 3) FRECUENCIA — GRÁFICO STACKED
// =============================================================
let chartFrecuencia = null;

async function cargarFrecuencia() {
    try {
        const resp = await fetch(URL_FRECUENCIA);
        const data = await resp.json();

        const meses = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

        const tipos = [...new Set(data.map(d => d.tipoAsiento))];

        const datasets = tipos.map(tipo => {
            const valores = Array(12).fill(0);
            data.forEach(d => {
                if (d.tipoAsiento === tipo) {
                    valores[d.mes - 1] = d.porcentajeOcupacion;
                }
            });

            return {
                label: tipo,
                data: valores,
                backgroundColor: tipo === "Económico" ? "#36A2EB" : "#FF6384"
            };
        });

        const ctx = document.getElementById("chartHeatFrecuencia").getContext("2d");

        if (chartFrecuencia) chartFrecuencia.destroy();

        chartFrecuencia = new Chart(ctx, {
            type: "bar",
            data: {
                labels: meses,
                datasets
            },
            options: {
                responsive: true,
                scales: {
                    x: { stacked: true },
                    y: { stacked: true, beginAtZero: true, max: 100 }
                }
            }
        });

    } catch (err) {
        console.error("❌ Error en Frecuencia mensual:", err);
    }
}


// =============================================================
// 4) INICIALIZACIÓN CUANDO SE ABRE LA PESTAÑA
// =============================================================
document
    .querySelector('button[data-bs-target="#tab-clientes"]')
    ?.addEventListener("click", () => {
        cargarTopClientes();
        cargarTiposCliente();
        cargarFrecuencia();
    });


// =============================================================
// 5) AUTO-CARGA POR SI ARRANCA EN ESA PESTAÑA
// =============================================================
if (document.getElementById("tab-clientes").classList.contains("active")) {
    cargarTopClientes();
    cargarTiposCliente();
    cargarFrecuencia();
}

console.log("📌 cancelaciones.js cargado");

// =============================================================
// CONFIG — URLs reales de tu API
// =============================================================
const URL_TASA = "https://localhost:7061/api/Cancelacion/tasa";
const URL_REEMBOLSADO = "https://localhost:7061/api/Cancelacion/reembolsado";
const URL_SATISFACCION = "https://localhost:7061/api/Cancelacion/satisfaccion";
const URL_TOP_MOTIVO = "https://localhost:7061/api/Cancelacion/top-motivo";
const URL_MOTIVOS_DETALLE = "https://localhost:7061/api/Cancelacion/cancelaciones-detalle";
const URL_REEMBOLSOS_DETALLE = "https://localhost:7061/api/Cancelacion/reembolsos-detalle";

// =============================================================
// 1) KPI — Tasa de cancelación
// =============================================================
async function cargarTasa() {
    try {
        const resp = await fetch(URL_TASA);
        const data = await resp.json();

        const porcentaje = (data.tasa * 100).toFixed(1);

        document.getElementById("kpiCancel2").textContent = porcentaje + "%";

    } catch (err) {
        console.error("❌ Error en Tasa:", err);
    }
}

// =============================================================
// 2) KPI — Reembolsado
// =============================================================
async function cargarReembolsado() {
    try {
        const resp = await fetch(URL_REEMBOLSADO);
        const data = await resp.json();

        document.getElementById("kpiReembolsoMes").textContent =
            "$" + data.monto.toLocaleString("es-AR");

    } catch (err) {
        console.error("❌ Error en Reembolsado:", err);
    }
}

// =============================================================
// 3) KPI — Satisfacción
// =============================================================
async function cargarSatisfaccion() {
    try {
        const resp = await fetch(URL_SATISFACCION);
        const data = await resp.json();

        document.getElementById("kpiSatisfaccion").textContent =
            data.promedio + "/5";

    } catch (err) {
        console.error("❌ Error en Satisfacción:", err);
    }
}

// =============================================================
// 4) KPI — Motivo Principal
// =============================================================
async function cargarTopMotivo() {
    try {
        const resp = await fetch(URL_TOP_MOTIVO);
        const data = await resp.json();

        document.getElementById("kpiMotivo").textContent = data.motivo;

    } catch (err) {
        console.error("❌ Error en Top Motivo:", err);
    }
}

// =============================================================
// 5) Gráfico — Motivos (pie o bar)
// =============================================================
let chartMotivos = null;

async function cargarGraficoMotivos() {
    try {
        const resp = await fetch(URL_MOTIVOS_DETALLE);
        const data = await resp.json();

        // Agrupar por motivo
        const grupos = {};
        data.forEach(c => {
            grupos[c.motivo] = (grupos[c.motivo] || 0) + 1;
        });

        const labels = Object.keys(grupos);
        const valores = Object.values(grupos);

        const ctx = document.getElementById("chartMotivos").getContext("2d");

        if (chartMotivos) chartMotivos.destroy();

        chartMotivos = new Chart(ctx, {
            type: "bar",
            data: {
                labels,
                datasets: [{
                    label: "Cantidad de cancelaciones",
                    data: valores
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });

    } catch (err) {
        console.error("❌ Error cargando gráfico Motivos:", err);
    }
}

// =============================================================
// 6) Gráfico — Reembolsos por mes
// =============================================================
let chartReembolsos = null;

async function cargarGraficoReembolsos() {
    try {
        const resp = await fetch(URL_REEMBOLSOS_DETALLE);
        const data = await resp.json();

        const meses = Array(12).fill(0);

        data.forEach(r => {
            const fecha = new Date(r.fechaCancelacion);
            const mes = fecha.getMonth(); // 0–11
            meses[mes] += r.montoReembolsado;
        });

        const etiquetas = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

        const ctx = document.getElementById("chartReembolsosMes").getContext("2d");

        if (chartReembolsos) chartReembolsos.destroy();

        chartReembolsos = new Chart(ctx, {
            type: "line",
            data: {
                labels: etiquetas,
                datasets: [{
                    label: "Reembolsos ($)",
                    data: meses
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });

    } catch (err) {
        console.error("❌ Error en gráfico Reembolsos:", err);
    }
}

// =============================================================
// 7) Inicializar al abrir la pestaña CANCELACIONES
// =============================================================
document
    .querySelector('button[data-bs-target="#tab-cancel"]')
    ?.addEventListener("click", () => {
        cargarTasa();
        cargarReembolsado();
        cargarSatisfaccion();
        cargarTopMotivo();
        cargarGraficoMotivos();
        cargarGraficoReembolsos();
    });

// =============================================================
// 8) Si ya está abierta cuando carga el HTML
// =============================================================
if (document.getElementById("tab-cancel").classList.contains("active")) {
    cargarTasa();
    cargarReembolsado();
    cargarSatisfaccion();
    cargarTopMotivo();
    cargarGraficoMotivos();
    cargarGraficoReembolsos();
}

console.log("📌 promos.js cargado correctamente");

// ===============================================
// ENDPOINTS DE TU API
// ===============================================
const URL_RECUPERABLES = "https://localhost:7061/api/Promocion/recuperables";
const URL_USOS_PROMOS = "https://localhost:7061/api/Promocion/UsosPromos";

// ===================================================================
// 1) TABLA — CLIENTES RECUPERABLES
// ===================================================================
async function cargarClientesRecuperables() {
    try {
        const resp = await fetch(URL_RECUPERABLES);
        if (!resp.ok) throw new Error("Error en endpoint recuperables");

        const data = await resp.json();

        const tbody = document.getElementById("tblRecuperablesPromos");
        tbody.innerHTML = "";

        data.forEach(item => {
            tbody.innerHTML += `
                <tr>
                    <td>${item.nombre} ${item.apellido}</td>
                    <td>${item.email}<br>${item.telefono}</td>
                    <td>${item.mes_que_mas_viaja}</td>
                    <td>${item.total_compras_mes}</td>
                </tr>
            `;
        });

    } catch (error) {
        console.error("❌ Error cargando recuperables:", error);
    }
}

// ===================================================================
// 2) GRÁFICO — EFECTIVIDAD
// ===================================================================
let chartEfectividad = null;

async function cargarGraficoEfectividad() {
    try {
        const resp = await fetch(URL_USOS_PROMOS);
        if (!resp.ok) throw new Error("Error en endpoint usos promos");

        const data = await resp.json();

        const labels = data.map(x => x.descripcion);
        const valores = data.map(x => x.cantidad_usos);

        const ctx = document.getElementById("chartEfectividad").getContext("2d");

        if (chartEfectividad) chartEfectividad.destroy();

        chartEfectividad = new Chart(ctx, {
            type: "bar",
            data: {
                labels,
                datasets: [{
                    label: "Cantidad de usos",
                    data: valores
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
            }
        });

    } catch (error) {
        console.error("❌ Error en gráfico efectividad:", error);
    }
}

// ===================================================================
// 3) ACTIVAR CUANDO SE ABRE LA PESTAÑA "PROMOS"
// ===================================================================
document.addEventListener("DOMContentLoaded", () => {
    const btnTab = document.querySelector('button[data-bs-target="#tab-promos"]');

    if (btnTab) {
        btnTab.addEventListener("click", () => {
            cargarClientesRecuperables();
            cargarGraficoEfectividad();
        });
    }
});

// ===================================================================
// 4) SI LA PESTAÑA YA ESTÁ ACTIVA AL CARGAR LA PÁGINA
// ===================================================================
if (document.getElementById("tab-promos").classList.contains("active")) {
    cargarClientesRecuperables();
    cargarGraficoEfectividad();
}