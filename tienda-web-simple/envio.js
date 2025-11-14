// envios.js
document.addEventListener("DOMContentLoaded", () => {
    const trackingInput = document.getElementById("tracking");
    const btnRastrear = document.getElementById("btnRastrear");
    const estadoEnvio = document.getElementById("estadoEnvio");
    const mensajeEstado = document.getElementById("mensajeEstado");

    const fechaEntrega = document.getElementById("fechaEntrega");
    const btnGuardarFecha = document.getElementById("btnGuardarFecha");
    const mensajeFecha = document.getElementById("mensajeFecha");


    const estados = [
        "Tu pedido está en preparación 🛠️",
        "Tu pedido salió del centro de distribución 🚚",
        "Tu pedido está en camino 🛤️",
        "Tu pedido ha sido entregado ✅"
    ];


    btnRastrear.addEventListener("click", () => {
        const numero = trackingInput.value.trim();
        if (!numero) {
            alert("Por favor, ingresa un número de seguimiento válido.");
            return;
        }

        estadoEnvio.style.display = "block";
        let idx = 0;
        mensajeEstado.textContent = estados[idx];

        const interval = setInterval(() => {
            idx++;
            if (idx < estados.length) {
                mensajeEstado.textContent = estados[idx];
            } else {
                clearInterval(interval);
            }
        }, 3000);
    });

    btnGuardarFecha.addEventListener("click", () => {
        const fecha = fechaEntrega.value;
        if (!fecha) {
            alert("Selecciona una fecha válida.");
            return;
        }
        localStorage.setItem("fechaEntregaPreferida", fecha);
        mensajeFecha.textContent = `Fecha de entrega guardada: ${new Date(fecha).toLocaleDateString("es-CL")}`;
    });

    const fechaGuardada = localStorage.getItem("fechaEntregaPreferida");
    if (fechaGuardada) {
        mensajeFecha.textContent = `Tu fecha preferida actual: ${new Date(fechaGuardada).toLocaleDateString("es-CL")}`;
    }
});
