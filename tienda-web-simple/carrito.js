
(() => {
    const STORAGE_KEY = "huertohogar_carrito_v1";

    // Elementos que pueden no existir en todas las páginas
    const contadorEl = document.getElementById("contadorCarrito");
    const listaCarritoEl = document.getElementById("listaCarrito");
    const resumenEl = document.getElementById("resumen");
    const vaciarBtn = document.getElementById("vaciarCarrito");

    function cargarCarrito() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
        catch (e) { console.error("carrito: error parseando localStorage", e); return []; }
    }

    function guardarCarrito(carrito) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
        actualizarContador();
        // disparar evento global para UI si hace falta
        window.dispatchEvent(new CustomEvent("carrito:actualizado", { detail: { count: carrito.reduce((s,p)=>s+(p.cantidad||0),0) } }));
    }

    function actualizarContador() {
        if (!contadorEl) return;
        const carrito = cargarCarrito();
        const total = carrito.reduce((s, p) => s + (p.cantidad || 0), 0);
        contadorEl.textContent = total;
    }

    function formatCLP(n) {
        try { return Number(n).toLocaleString("es-CL"); } catch { return n; }
    }

    function escapeHtml(str) {
        if (!str) return "";
        return String(str).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'", "&#39;");
    }


    window.agregarAlCarrito = function(nombre, precio, cantidad = 1) {
        try {
            nombre = String(nombre || "").trim();
            precio = Number(precio) || 0;
            cantidad = Number(cantidad) || 1;
            if (!nombre || precio <= 0 || cantidad <= 0) { alert("Producto inválido"); return; }

            const carrito = cargarCarrito();
            const idx = carrito.findIndex(p => p.nombre === nombre);
            if (idx >= 0) carrito[idx].cantidad = (carrito[idx].cantidad || 0) + cantidad;
            else carrito.push({ id: Date.now(), nombre, precio, cantidad });

            guardarCarrito(carrito);

            try { if (typeof window !== "undefined") alert(`Se agregó "${nombre}" al carrito`); } catch(e){}
            console.log(`Carrito: agregado ${nombre} x${cantidad}`);
        } catch (err) {
            console.error("Error en agregarAlCarrito:", err);
            alert("No se pudo agregar el producto. Revisa la consola.");
        }
    };


    function parsePriceFromText(text) {
        if (!text) return 0;

        const digits = text.replace(/\./g, "").match(/(\d+)/);
        return digits ? Number(digits[1]) : 0;
    }

    function attachAddButtons() {
        // selectores que cubren distintos patrones (data-add-to-cart, data-demo-btn, botones "Agregar al carrito")
        const sel = '[data-add-to-cart], [data-demo-btn], button.add-to-cart, button[data-role="add-to-cart"]';
        const btns = Array.from(document.querySelectorAll(sel));

        // Además, por si los botones solo tienen texto "Agregar al carrito"
        if (btns.length === 0) {
            const allBtns = Array.from(document.querySelectorAll("button"));
            allBtns.forEach(b => {
                if (b.textContent && b.textContent.trim().toLowerCase().includes("agregar al carrito")) btns.push(b);
            });
        }

        btns.forEach(btn => {
            if (btn.__hh_attached) return;
            btn.__hh_attached = true;

            btn.addEventListener("click", (e) => {
                e.preventDefault();
                // intenta leer data-name/data-price
                let name = btn.getAttribute("data-name") || btn.getAttribute("data-product") || "";
                let price = btn.getAttribute("data-price") || btn.dataset.price || "";

                // si falta, intenta encontrar en la card (h4 o h3) y precio dentro de .producto-info
                if (!name) {
                    const card = btn.closest(".producto-detalle, .producto, article") || btn.closest("article") || btn.parentElement;
                    name = card && (card.querySelector("h4")?.textContent || card.querySelector("h3")?.textContent || card.querySelector("strong")?.textContent) || btn.textContent || "Producto";
                }

                if (!price) {
                    const card = btn.closest(".producto-detalle, .producto, article") || btn.parentElement;
                    if (card) {
                        // busca texto que contenga "Precio"
                        const precioTextEl = card.querySelector(".producto-info p strong") || Array.from(card.querySelectorAll("p")).find(p => /precio/i.test(p.textContent));
                        const txt = precioTextEl ? precioTextEl.textContent : (card.textContent || "");
                        price = parsePriceFromText(txt);
                    }
                }
                // limpiar strings y convertir
                name = String(name).trim();
                price = Number(String(price).replace(/[^\d]/g,"")) || Number(price) || 0;

                if (!name || price <= 0) {
                    alert("No se pudo determinar nombre o precio del producto. Asegúrate de incluir data-name y data-price en el botón.");
                    return;
                }

                window.agregarAlCarrito(name, price, 1);
            });
        });
    }


    function renderCarritoPage() {
        if (!listaCarritoEl) return;
        const carrito = cargarCarrito();
        listaCarritoEl.innerHTML = "";
        if (!carrito.length) {
            listaCarritoEl.innerHTML = "<p>Tu carrito está vacío.</p>";
            if (resumenEl) resumenEl.textContent = "";
            return;
        }
        let total = 0;
        carrito.forEach((p, idx) => {
            const subtotal = (p.precio || 0) * (p.cantidad || 0);
            total += subtotal;
            const div = document.createElement("div");
            div.className = "item-carrito";
            div.innerHTML = `
        <div class="item-info"><strong>${escapeHtml(p.nombre)}</strong><br>$${formatCLP(p.precio)}</div>
        <div class="item-controles">
          <input type="number" min="1" class="cantidad-input" data-index="${idx}" value="${p.cantidad}">
          <span class="subtotal">$${formatCLP(subtotal)}</span>
          <button class="btn eliminar" data-index="${idx}">Eliminar</button>
        </div>
      `;
            listaCarritoEl.appendChild(div);
        });
        if (resumenEl) resumenEl.textContent = `Total: $${formatCLP(total)}`;
    }

    document.addEventListener("input", (e) => {
        if (!listaCarritoEl) return;
        if (e.target.matches(".cantidad-input")) {
            const idx = Number(e.target.dataset.index);
            const nueva = Math.max(1, parseInt(e.target.value) || 1);
            const carrito = cargarCarrito();
            if (!carrito[idx]) return;
            carrito[idx].cantidad = nueva;
            guardarCarrito(carrito);
            renderCarritoPage();
        }
    });

    document.addEventListener("click", (e) => {
        if (!listaCarritoEl) return;
        const btn = e.target.closest(".eliminar");
        if (!btn) return;
        const idx = Number(btn.dataset.index);
        const carrito = cargarCarrito();
        if (!carrito[idx]) return;
        if (!confirm(`Eliminar "${carrito[idx].nombre}" del carrito?`)) return;
        carrito.splice(idx, 1);
        guardarCarrito(carrito);
        renderCarritoPage();
    });

    if (vaciarBtn) {
        vaciarBtn.addEventListener("click", () => {
            if (!confirm("¿Vaciar carrito?")) return;
            localStorage.removeItem(STORAGE_KEY);
            renderCarritoPage();
            actualizarContador();
        });
    }


    document.addEventListener("DOMContentLoaded", () => {
        actualizarContador();
        renderCarritoPage();
        attachAddButtons();
    });


    window.__HH_cart = { load: cargarCarrito, save: guardarCarrito, add: window.agregarAlCarrito, render: renderCarritoPage };
})();
