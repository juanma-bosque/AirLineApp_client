

document.getElementById('loginFormModal').addEventListener('submit', async (e) => {
    e.preventDefault();

    const user = document.getElementById('usuarioModal').value.trim();
    const pass = document.getElementById('passwordModal').value.trim();

    const loginData = {
        nombre: user,
        contrasenia: pass
    };


    
    try {
        const response = await fetch("https://localhost:7061/jwt", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(loginData)
        });
        
        
        if (!response.ok) {
            Swal.fire("Error", "Credenciales incorrectas", "error");
            // alert("Credenciales incorrectas");
            return;
        }

        const data = await response.json();

        const token = data.token || data.jwt;

        if (!token) {
Swal.fire("Error", "No se recibió token desde el servidor", "error");
            return;
        }

        localStorage.setItem("jwt", token);


        actualizarBotonesAuth();

        const modal = bootstrap.Modal.getInstance(document.getElementById('exampleModal'));
        modal.hide();

    } catch (error) {
        Swal.fire("Error", "Credenciales Error de conexión con el servidor", "error");

        // alert("Error de conexión con el servidor");
    }
});



function actualizarBotonesAuth() {
    const token = localStorage.getItem("jwt");

    if (token) {
        document.getElementById("btnLogin").style.display = "none";
        document.getElementById("btnLogout").style.display = "inline-block";
    } else {
        document.getElementById("btnLogin").style.display = "inline-block";
        document.getElementById("btnLogout").style.display = "none";
        limpiarDashboard();
    }
}

// Ejecutar al cargar la página
actualizarBotonesAuth();




document.getElementById("btnLogout").addEventListener("click", () => {
    localStorage.removeItem("jwt");  
    actualizarBotonesAuth();         
Swal.fire({
    title: "Sesión cerrada",
    text: "Has cerrado sesión correctamente",
    icon: "success",
    confirmButtonText: "Aceptar"
});
   

});
function limpiarDashboard() {
  const kpiIds = [
    "kpiIngresos", "kpiIngresosAnterior", "kpiIngresosDelta",
    "kpiOcupacion", "kpiTicket", "kpiCancel"
  ];
  kpiIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = "-";
  });

  // Mejor mes
  const bestMonth = document.getElementById("bestMonth");
  const bestMonthDetail = document.getElementById("bestMonthDetail");
  if (bestMonth) bestMonth.textContent = "-";
  if (bestMonthDetail) bestMonthDetail.innerHTML = "";

  // Chart Rutas Populares
  if (window.chartRutas) {
    window.chartRutas.destroy();
    window.chartRutas = null;
  }

  // Rentabilidad
  const tbody = document.getElementById("tblRutasRentables");
  if (tbody) tbody.innerHTML = "";

  const ulAlertas = document.getElementById("alertasMargen");
  if (ulAlertas) ulAlertas.innerHTML = "";

  if (chartMargenes) {
    chartMargenes.destroy();
    chartMargenes = null;
  }
}
