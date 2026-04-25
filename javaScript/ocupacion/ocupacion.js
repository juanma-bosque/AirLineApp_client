/* ====================================================================
   4) OCUPACIÓN — MÓDULO EXTERNO (INDEPENDIENTE)
   Versión final: compatible con modo oscuro/light + filtro de año
==================================================================== */

document.addEventListener("DOMContentLoaded", async () => {
    await cargarOcupacionPorAnio("2025"); // carga inicial
    inicializarFiltroAnioOcupacion();
});

let chartOcupacion2025 = null;
let bajaData2025 = [];
let precioData2025 = [];
let dataOcupacionGlobal = {}; // cache para no volver a pedir el JSON

/**
 * Inicializa el listener del filtro de año
 */
function inicializarFiltroAnioOcupacion() {
    const selectAnio = document.getElementById("filtroAnioPanorama");
    if (!selectAnio) return;

    selectAnio.addEventListener("change", async () => {
        const anioSeleccionado = selectAnio.value;
        if (anioSeleccionado === "actual") {
            const actual = new Date().getFullYear().toString();
            await cargarOcupacionPorAnio(actual);
        } else {
            await cargarOcupacionPorAnio(anioSeleccionado);
        }
    });
}

/**
 * Carga el archivo JSON y muestra la info del año seleccionado
 */
async function cargarOcupacionPorAnio(anio) {
    try {
        // --- Si ya se cargó antes, usa cache ---
        if (Object.keys(dataOcupacionGlobal).length === 0) {
            const resp = await fetch("ocupacion/ocupacion_data.json");
            dataOcupacionGlobal = await resp.json();
        }

        const dataAnio = dataOcupacionGlobal[anio];
        if (!dataAnio) {
            console.warn(`No se encontró información para el año ${anio}.`);
            return;
        }

        // --- KPIs ---
        document.getElementById("kpiOcupacion").textContent = dataAnio.ocupacionPromedio.toFixed(2) + "%";
        document.getElementById("kpiOcupacion2").textContent = dataAnio.ocupacionPromedio.toFixed(2) + "%";

        // --- Gráfico ---
        cargarGraficoOcupacionMensual2025(dataAnio.graficoMensual);

        // --- Guarda data global ---
        bajaData2025 = dataAnio.vuelosBaja;
        precioData2025 = dataAnio.precioDinamico;

        // --- Renderiza tablas ---
        renderTablaBaja2025();
        renderTablaPrecio2025();

    } catch (err) {
        console.error("Error al cargar datos de ocupación:", err);
    }
}

/**
 * Gráfico de ocupación mensual
 */
function cargarGraficoOcupacionMensual2025(lista) {
    const ctx = document.getElementById("chartOcupacionTrend").getContext("2d");
    const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun",
                   "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    const labels = lista.map(x => meses[x.mes - 1]);
    const valores = lista.map(x => x.promedioOcupacion);

    if (chartOcupacion2025) chartOcupacion2025.destroy();

    chartOcupacion2025 = new Chart(ctx, {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "Ocupación mensual (%)",
                data: valores,
                borderWidth: 2,
                borderColor: "#007bff",
                tension: 0.3,
                fill: false,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true, max: 100 }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

/**
 * Renderiza la tabla de vuelos con baja ocupación
 */
function renderTablaBaja2025() {
    const tbody = document.getElementById("tblBajaOcupacion");
    if (!tbody) return;

    tbody.innerHTML = bajaData2025.map(v => `
        <tr>
            <td>${v.idVuelo}</td>
            <td>${v.porcentajeOcupacion.toFixed(2)}%</td>
            <td>${v.fechaSalida ?? "—"}</td>
        </tr>
    `).join("");
}

/**
 * Renderiza la tabla de precios dinámicos
 */
function renderTablaPrecio2025() {
    const tbody = document.getElementById("tblPrecioDinamico");
    if (!tbody) return;

    tbody.innerHTML = precioData2025.map(v => `
        <tr>
            <td>${v.idVuelo}</td>
            <td>${v.capacidad}</td>
            <td>${v.ocupados}</td>
            <td>${v.porcentajeOcup.toFixed(2)}%</td>
            <td>${v.base.toLocaleString()}</td>
            <td>${v.inc}%</td>
            <td>${v.final.toLocaleString()}</td>
        </tr>
    `).join("");
}