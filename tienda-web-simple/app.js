
(function(){

    document.querySelectorAll('[data-demo-btn]').forEach(btn => {
        btn.addEventListener('click', () => {
            alert('Demo: este botón muestra que el elemento funciona. Aún no hay lógica de compra.');
        });
    });


    function setError(id, msg) {
        const el = document.getElementById(id);
        if (el) el.textContent = msg || '';
    }

    const formRegistro = document.getElementById('formRegistro');
    if (formRegistro) {
        formRegistro.addEventListener('submit', (e) => {
            e.preventDefault(); // evitamos envío por defecto para validar


            const nombre = document.getElementById('nombre').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const confirmar = document.getElementById('confirmar').value;
            const pais = document.getElementById('pais').value.trim();
            const terminos = document.getElementById('terminos').checked;

            // Reset de mensajes
            setError('err-nombre', '');
            setError('err-email', '');
            setError('err-password', '');
            setError('err-confirmar', '');
            setError('err-pais', '');
            setError('err-terminos', '');

            let ok = true;

            if (nombre.length < 3) {
                setError('err-nombre', 'Ingresa tu nombre (mínimo 3 caracteres).');
                ok = false;
            }

            if (!email.includes('@') || !email.includes('.')) {
                setError('err-email', 'Ingresa un correo válido (ej: nombre@dominio.com).');
                ok = false;
            }

            if (password.length < 8) {
                setError('err-password', 'La contraseña debe tener al menos 8 caracteres.');
                ok = false;
            }

            if (confirmar !== password) {
                setError('err-confirmar', 'Las contraseñas no coinciden.');
                ok = false;
            }

            if (!pais) {
                setError('err-pais', 'Selecciona o escribe tu país.');
                ok = false;
            }

            if (!terminos) {
                setError('err-terminos', 'Debes aceptar los términos y condiciones.');
                ok = false;
            }

            if (ok) {
                alert('Registro exitoso. ¡Bienvenido/a a HuertoHogar!');
                formRegistro.reset();
            }
        });
    }


    const formLogin = document.getElementById('formLogin');
    if (formLogin) {
        formLogin.addEventListener('submit', (e) => {
            e.preventDefault();

            const email = document.getElementById('loginEmail').value.trim();
            const pass = document.getElementById('loginPassword').value;

            setError('err-login-email', '');
            setError('err-login-password', '');

            let ok = true;
            if (!email.includes('@') || !email.includes('.')) {
                setError('err-login-email', 'Correo no válido.');
                ok = false;
            }
            if (pass.length < 8) {
                setError('err-login-password', 'La contraseña debe tener al menos 8 caracteres.');
                ok = false;
            }

            if (ok) {
                alert('Ingreso exitoso a HuertoHogar.');
                formLogin.reset();
            }
        });
    }
})();



function escapeHtml(str) {
    if (!str) return '';
    return str.replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

const STORAGE_KEY = 'huertohogar_reviews_v1';
const form = document.getElementById('formResena');
const nombreEl = document.getElementById('nombre');
const emailEl = document.getElementById('email');
const comentarioEl = document.getElementById('comentario');
const ratingWidget = document.getElementById('ratingWidget');
const ratingLabel = document.getElementById('ratingLabel');
const errRating = document.getElementById('err-rating');
const resenasContainer = document.getElementById('resenasContainer');
const sinResenas = document.getElementById('sinResenas');
const avgStarsEl = document.getElementById('avgStars');
const avgValueEl = document.getElementById('avgValue');
const totalCountEl = document.getElementById('totalCount');
const limpiarBtn = document.getElementById('limpiarBtn');

let currentRating = 0;

/* Manejo estrellas */
ratingWidget.addEventListener('click', (e) => {
    const target = e.target.closest('.estrella');
    if (!target) return;
    const value = Number(target.dataset.value) || 0;
    setRating(value);
});

ratingWidget.addEventListener('keydown', (e) => {
    if (!e.target.classList.contains('estrella')) return;
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setRating(Number(e.target.dataset.value));
    }
    if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setRating(Math.max(1, currentRating - 1));
    }
    if (e.key === 'ArrowRight') {
        e.preventDefault();
        setRating(Math.min(5, currentRating + 1));
    }
});

function setRating(value) {
    currentRating = value;
    const stars = ratingWidget.querySelectorAll('.estrella');
    stars.forEach(st => {
        const v = Number(st.dataset.value);
        if (v <= value) {
            st.classList.remove('inactiva');
            st.setAttribute('aria-checked', 'true');
        } else {
            st.classList.add('inactiva');
            st.setAttribute('aria-checked', 'false');
        }
    });
    ratingLabel.textContent = `${value}/5`;
    errRating.textContent = '';
}

function loadReviews() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        console.error('Error leyendo reseñas:', e);
        return [];
    }
}

function saveReviews(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function renderReviews() {
    const list = loadReviews();
    const count = list.length;
    totalCountEl.textContent = count;
    sinResenas.style.display = count === 0 ? 'block' : 'none';

    const avg = count === 0 ? 0 : (list.reduce((s,r)=> s + r.rating, 0) / count);
    avgValueEl.textContent = avg.toFixed(1);

    avgStarsEl.innerHTML = '';
    const rounded = Math.round(avg);
    for (let i=1;i<=5;i++){
        const span = document.createElement('span');
        span.className = 'estrella' + (i <= rounded ? '' : ' inactiva');
        span.textContent = '★';
        avgStarsEl.appendChild(span);
    }

    resenasContainer.querySelectorAll('.resena').forEach(n => n.remove());
    list.slice().reverse().forEach(r => {
        const card = document.createElement('div');
        card.className = 'resena';
        const nombre = escapeHtml(r.nombre || 'Anónimo');
        const email = r.email ? escapeHtml(r.email) : '';
        const fecha = new Date(r.date).toLocaleString();
        const comentario = escapeHtml(r.comentario);
        const estrellas = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);

        card.innerHTML = `
            <div class="meta">
                <div><strong>${nombre}</strong> <span class="small-muted">${email ? '· ' + email : ''}</span></div>
                <div class="small-muted">${estrellas} · ${fecha}</div>
            </div>
            <div style="margin-top:.5rem;">${comentario}</div>
        `;
        resenasContainer.appendChild(card);
    });
}

function validateForm() {
    let ok = true;
    const errNombre = document.getElementById('err-nombre');
    if (!nombreEl.value.trim() || nombreEl.value.trim().length < 2) {
        errNombre.textContent = 'Ingresa un nombre válido (mín. 2 caracteres).';
        ok = false;
    } else {
        errNombre.textContent = '';
    }

    const errEmail = document.getElementById('err-email');
    if (emailEl.value.trim()) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!re.test(emailEl.value.trim())) {
            errEmail.textContent = 'Correo no válido.';
            ok = false;
        } else {
            errEmail.textContent = '';
        }
    } else {
        errEmail.textContent = '';
    }

    if (currentRating < 1) {
        errRating.textContent = 'Por favor, selecciona una valoración.';
        ok = false;
    } else {
        errRating.textContent = '';
    }

    const errComentario = document.getElementById('err-comentario');
    if (!comentarioEl.value.trim() || comentarioEl.value.trim().length < 10) {
        errComentario.textContent = 'Escribe al menos 10 caracteres en tu reseña.';
        ok = false;
    } else {
        errComentario.textContent = '';
    }

    return ok;
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const reviews = loadReviews();
    const nuevo = {
        id: Date.now(),
        nombre: nombreEl.value.trim(),
        email: emailEl.value.trim(),
        rating: currentRating,
        comentario: comentarioEl.value.trim(),
        date: new Date().toISOString()
    };
    reviews.push(nuevo);
    saveReviews(reviews);
    renderReviews();
    form.reset();
    setRating(0);
    alert('¡Gracias! Tu reseña ha sido guardada.');
});

limpiarBtn.addEventListener('click', () => {
    form.reset();
    setRating(0);
    document.getElementById('err-nombre').textContent = '';
    document.getElementById('err-email').textContent = '';
    document.getElementById('err-comentario').textContent = '';
    document.getElementById('err-rating').textContent = '';
});

document.addEventListener('DOMContentLoaded', () => {
    ratingWidget.querySelectorAll('.estrella').forEach(s => s.classList.add('inactiva'));
    setRating(0);
    renderReviews();
});

