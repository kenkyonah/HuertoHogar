
document.addEventListener("DOMContentLoaded", () => {
    const resumenPedido = document.getElementById("resumenPedido");
    const confirmarBtn = document.getElementById("confirmarPedido");
    const boletaSection = document.getElementById("boletaSection");
    const boletaEl = document.getElementById("boleta");
    const estadoSection = document.getElementById("estadoSection");

    function cargarCarrito() {
        return JSON.parse(localStorage.getItem("huertohogar_carrito_v1") || "[]");
    }


    function mostrarResumen() {
        const carrito = cargarCarrito();
        if (!carrito.length) {
            resumenPedido.innerHTML = "<p>Tu carrito está vacío. Agrega productos antes de confirmar un pedido.</p>";
            confirmarBtn.style.display = "none";
            return;
        }
        let total = 0;
        let html = "<ul>";
        carrito.forEach(p => {
            const subtotal = p.precio * p.cantidad;
            total += subtotal;
            html += `<li>${p.nombre} x${p.cantidad} - $${subtotal.toLocaleString("es-CL")}</li>`;
        });
        html += "</ul>";
        html += `<p><strong>Total:</strong> $${total.toLocaleString("es-CL")}</p>`;
        resumenPedido.innerHTML = html;
    }

    mostrarResumen();

    confirmarBtn.addEventListener("click", () => {
        const carrito = cargarCarrito();
        if (!carrito.length) {
            alert("No tienes productos en el carrito.");
            return;
        }


        let boletaTxt = "===== HuertoHogar - Boleta =====\n";
        let total = 0;
        carrito.forEach(p => {
            const subtotal = p.precio * p.cantidad;
            total += subtotal;
            boletaTxt += `${p.nombre} x${p.cantidad} - $${subtotal.toLocaleString("es-CL")}\n`;
        });
        boletaTxt += `--------------------------\nTOTAL: $${total.toLocaleString("es-CL")}\n`;
        boletaTxt += `Fecha: ${new Date().toLocaleString("es-CL")}\n`;
        boletaTxt += "===============================";

        boletaEl.textContent = boletaTxt;
        boletaSection.style.display = "block";
        estadoSection.style.display = "block";


        localStorage.removeItem("huertohogar_carrito_v1");
        window.dispatchEvent(new Event("carrito:actualizado"));


        const estados = [document.getElementById("estado1"), document.getElementById("estado2"), document.getElementById("estado3")];
        let idx = 0;
        function avanzarEstado() {
            estados.forEach((e, i) => e.classList.toggle("activo", i === idx));
            idx++;
            if (idx < estados.length) setTimeout(avanzarEstado, 3000);
        }
        avanzarEstado();
    });
});
