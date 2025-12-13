document.addEventListener('DOMContentLoaded', () => {

    /* =========================================
       1. CONFIGURACIÓN Y UTILIDADES
       ========================================= */
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 }).format(amount);
    };

    // Base de datos simulada en LocalStorage
    const DB = {
        get: (key) => JSON.parse(localStorage.getItem(key)) || null,
        set: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
        remove: (key) => localStorage.removeItem(key)
    };

    // Admins Hardcodeados
    const ADMINS = ["Pamela Poma", "Roberto Armoa"];
    const ADMIN_PASS = "MiantoKids";

    /* =========================================
       2. NAVEGACIÓN MÓVIL
       ========================================= */

    const mobileBtn = document.getElementById('mobile-menu-trigger');
    const closeMenuBtn = document.querySelector('.close-menu-btn');
    const navMenu = document.getElementById('main-nav');
    const overlay = document.getElementById('overlay-menu');

    function toggleMenu() {
        navMenu.classList.toggle('active');
        overlay.classList.toggle('active');
    }

    if (mobileBtn) mobileBtn.addEventListener('click', toggleMenu);
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', toggleMenu);
    if (overlay) overlay.addEventListener('click', toggleMenu);

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (link.id !== 'mobile-cart-link' && navMenu.classList.contains('active')) toggleMenu();
        });
    });

    /* =========================================
       3. MODALES
       ========================================= */

    function setupModal(triggerId, modalId) {
        const trigger = document.getElementById(triggerId);
        const modal = document.getElementById(modalId);
        if (trigger && modal) {
            const closeBtn = modal.querySelector('.close-modal');
            trigger.addEventListener('click', (e) => {
                if(trigger.tagName === 'A' || trigger.tagName === 'BUTTON') e.preventDefault();
                modal.classList.add('active');
                if(triggerId === 'mobile-cart-link' && navMenu.classList.contains('active')) toggleMenu();
            });
            if(closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('active'));
            modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('active'); });
        }
    }
    setupModal('user-btn', 'login-modal');
    setupModal('cart-btn', 'cart-modal');
    setupModal('mobile-cart-link', 'cart-modal');

    /* =========================================
       4. AUTENTICACIÓN Y MODO ADMIN
       ========================================= */
       
    const loginTabs = document.querySelectorAll('.tab-btn');
    const authView = document.getElementById('auth-forms-view');
    const profileView = document.getElementById('user-profile-view');
    const userStatusDot = document.getElementById('user-status');
    const profileNameDisplay = document.getElementById('profile-name-display');
    const adminPanel = document.getElementById('admin-panel-bar');
    const adminHints = document.querySelectorAll('#admin-hint');

    // Tabs Logic
    loginTabs.forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn, .tab-content').forEach(el => el.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.dataset.target).classList.add('active');
        });
    });

    document.getElementById('switch-to-login')?.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelector('[data-target="login-tab"]').click();
    });

    // --- LÓGICA DE SESIÓN ---
    function checkLoginState() {
        const session = DB.get('miantoSession'); // { user: "Nombre", role: "user"|"admin" }
        
        if (session) {
            // Usuario Logueado
            if(authView) authView.style.display = 'none';
            if(profileView) profileView.style.display = 'block';
            if(profileNameDisplay) profileNameDisplay.textContent = session.user;
            if(userStatusDot) userStatusDot.classList.add('active');
            
            // Si es Admin
            if (session.role === 'admin') {
                enableAdminMode();
            } else {
                disableAdminMode();
            }
            
            // Actualizar vista comentarios
            updateReviewFormVisibility(true);
        } else {
            // Visitante
            if(authView) authView.style.display = 'block';
            if(profileView) profileView.style.display = 'none';
            if(userStatusDot) userStatusDot.classList.remove('active');
            disableAdminMode();
            updateReviewFormVisibility(false);
        }
    }

    function enableAdminMode() {
        if(adminPanel) adminPanel.style.display = 'block';
        document.body.classList.add('is-admin');
        adminHints.forEach(h => h.style.display = 'inline-block');
        
        // Mostrar controles de edición en productos
        document.querySelectorAll('.admin-edit-img-btn').forEach(btn => btn.style.display = 'flex');
        
        // Hacer textos editables
        document.querySelectorAll('.editable-text, .editable-price').forEach(el => {
            el.setAttribute('contenteditable', 'true');
            el.classList.add('editable-active');
        });

        // Mostrar controles de borrar comentarios
        document.querySelectorAll('.admin-review-controls').forEach(ctrl => ctrl.style.display = 'flex');
    }

    function disableAdminMode() {
        if(adminPanel) adminPanel.style.display = 'none';
        document.body.classList.remove('is-admin');
        adminHints.forEach(h => h.style.display = 'none');
        document.querySelectorAll('.admin-edit-img-btn').forEach(btn => btn.style.display = 'none');
        document.querySelectorAll('.editable-text, .editable-price').forEach(el => {
            el.setAttribute('contenteditable', 'false');
            el.classList.remove('editable-active');
        });
        document.querySelectorAll('.admin-review-controls').forEach(ctrl => ctrl.style.display = 'none');
    }

    // Login Handler
    document.getElementById('login-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('login-username').value.trim();
        const pass = document.getElementById('login-password').value.trim();
        
        let role = 'user';
        
        // Verificación Admin
        if (ADMINS.includes(user) && pass === ADMIN_PASS) {
            role = 'admin';
            alert(`¡Bienvenido Administrador ${user}! 🛠️`);
        }

        DB.set('miantoSession', { user: user, role: role });
        checkLoginState();
        document.getElementById('login-modal').classList.remove('active');
    });

    // Register Handler
    document.getElementById('register-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('reg-username').value.trim();
        // Registro siempre es user normal
        DB.set('miantoSession', { user: user, role: 'user' });
        checkLoginState();
        document.getElementById('login-modal').classList.remove('active');
        alert("¡Cuenta creada con éxito! Ahora puedes comentar y calificar.");
    });

    // Logout
    document.querySelectorAll('#logout-btn, .btn-logout-mobile').forEach(btn => {
        btn.addEventListener('click', () => {
            DB.remove('miantoSession');
            checkLoginState();
            window.location.reload(); // Recargar para limpiar modo admin visualmente
        });
    });

    /* =========================================
       5. GESTIÓN DE PRODUCTOS (ADMIN EDIT)
       ========================================= */
    // Cargar cambios guardados al iniciar
    loadProductEdits();

    window.saveAdminChanges = function() {
        const edits = DB.get('miantoProductEdits') || {};
        
        // Guardar Textos y Precios
        document.querySelectorAll('.product-card').forEach(card => {
            const id = card.dataset.id;
            const nameEl = card.querySelector('.editable-text');
            const priceEl = card.querySelector('.editable-price');
            const imgEl = card.querySelector('img'); // La imagen principal

            if(id && nameEl && priceEl) {
                // Limpiar precio de puntos y símbolos para guardar limpio
                let rawPrice = priceEl.innerText.replace(/[^0-9]/g, '');
                
                edits[id] = {
                    name: nameEl.innerText,
                    price: rawPrice,
                    img: imgEl.src
                };
            }
        });

        DB.set('miantoProductEdits', edits);
        alert("¡Cambios guardados en la base de datos! 💾");
    };

    window.triggerEditImage = function(prodId) {
        const newUrl = prompt("Ingresa la URL de la nueva imagen para este producto:");
        if (newUrl && newUrl.trim() !== "") {
            const card = document.getElementById(`prod-${prodId}`);
            if (card) {
                const img = card.querySelector('img');
                img.src = newUrl;
                // Guardar automáticamente o esperar al botón guardar? Esperamos al botón.
            }
        }
    };

    function loadProductEdits() {
        const edits = DB.get('miantoProductEdits');
        if (!edits) return;

        Object.keys(edits).forEach(id => {
            const data = edits[id];
            const card = document.getElementById(`prod-${id}`);
            if (card) {
                // Actualizar visualmente
                if (data.name) card.querySelector('.editable-text').innerText = data.name;
                if (data.price) card.querySelector('.editable-price').innerText = formatCurrency(data.price).replace('$','').trim(); // Mantener formato visual
                if (data.img) card.querySelector('img').src = data.img;
                
                // Actualizar atributos data para el carrito
                card.dataset.name = data.name;
                card.dataset.price = data.price;
                card.dataset.img = data.img;
            }
        });
    }

    /* =========================================
       6. CARRITO CON TEMPORIZADOR (5 MIN)
       ========================================= */
    let cart = DB.get('miantoCart') || [];
    let cartTimerInterval;
    const CART_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutos

    const cartCountBadge = document.getElementById('cart-count-badge');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalDisplay = document.getElementById('cart-total-display');
    const whatsappBtn = document.getElementById('whatsapp-checkout-btn');
    const timerDisplay = document.getElementById('cart-timer-display');
    const timerSpan = document.getElementById('time-remaining');
    const timerDot = document.getElementById('cart-timer-indicator');

    function startCartTimer() {
        // Si ya hay un tiempo guardado, usarlo. Si no, crear uno.
        let expiry = localStorage.getItem('cartExpiry');
        
        if (!expiry) {
            expiry = Date.now() + CART_TIMEOUT_MS;
            localStorage.setItem('cartExpiry', expiry);
        }

        clearInterval(cartTimerInterval);
        
        if(timerDisplay) timerDisplay.style.display = 'block';
        if(timerDot) timerDot.style.display = 'block';

        cartTimerInterval = setInterval(() => {
            const now = Date.now();
            const distance = expiry - now;

            if (distance < 0) {
                // TIEMPO EXPIRADO
                clearInterval(cartTimerInterval);
                clearCart(true); // true = por timeout
            } else {
                // Mostrar tiempo
                const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                const s = Math.floor((distance % (1000 * 60)) / 1000);
                if(timerSpan) timerSpan.innerText = `0${m}:${s < 10 ? '0'+s : s}`;
            }
        }, 1000);
    }

    function clearCart(isTimeout = false) {
        cart = [];
        DB.set('miantoCart', cart);
        localStorage.removeItem('cartExpiry');
        clearInterval(cartTimerInterval);
        
        if(timerDisplay) timerDisplay.style.display = 'none';
        if(timerDot) timerDot.style.display = 'none';
        
        updateCartUI();
        
        if (isTimeout) {
            alert("⚠️ ¡El tiempo de reserva de tu carrito ha expirado! Por favor, vuelve a seleccionar tus productos.");
            // Cerrar modal si está abierto
            document.getElementById('cart-modal').classList.remove('active');
        }
    }

    function addToCart(product) {
        if (cart.length === 0) {
            // Primer producto, iniciar timer
            startCartTimer();
        }
        cart.push(product);
        DB.set('miantoCart', cart);
        updateCartUI();
        
        // Animación botón
        const btnIcon = document.querySelector('#cart-btn i');
        if(btnIcon) { btnIcon.classList.add('fa-bounce'); setTimeout(() => btnIcon.classList.remove('fa-bounce'), 1000); }
    }

    function removeFromCart(index) {
        cart.splice(index, 1);
        DB.set('miantoCart', cart);
        if (cart.length === 0) {
            clearCart(false); // Limpiar timer si no hay nada
        } else {
            updateCartUI();
        }
    }

    function updateCartUI() {
        if(cartCountBadge) cartCountBadge.textContent = cart.length;
        
        // Asegurar que price sea número
        const total = cart.reduce((acc, item) => acc + parseInt(item.price), 0);
        if(cartTotalDisplay) cartTotalDisplay.textContent = formatCurrency(total);

        if(cartItemsContainer) {
            cartItemsContainer.innerHTML = '';
            if (cart.length === 0) {
                cartItemsContainer.innerHTML = `<div class="empty-cart-msg"><i class="fa-solid fa-cart-arrow-down"></i><p>Tu carrito está vacío</p><button class="modal-main-btn close-cart-trigger" onclick="document.getElementById('cart-modal').classList.remove('active')">Ir a comprar</button></div>`;
                if(whatsappBtn) whatsappBtn.classList.add('disabled');
            } else {
                if(whatsappBtn) whatsappBtn.classList.remove('disabled');
                
                // Recalcular timer si hay items pero no intervalo corriendo (ej: reload)
                if(!cartTimerInterval && cart.length > 0) startCartTimer();

                cart.forEach((item, index) => {
                    const div = document.createElement('div');
                    div.classList.add('cart-item');
                    div.innerHTML = `
                        <img src="${item.img}" alt="prod">
                        <div class="cart-item-info"><span class="cart-item-title">${item.name}</span><span class="cart-item-price">${formatCurrency(item.price)}</span></div>
                        <button class="btn-delete" onclick="window.removeCartItem(${index})"><i class="fa-solid fa-trash-can"></i></button>
                    `;
                    cartItemsContainer.appendChild(div);
                });
            }
        }

        // Link WhatsApp
        if(whatsappBtn && cart.length > 0) {
            let msg = "¡Hola Mianto Kids! 👋 Quiero comprar:\n\n";
            cart.forEach(i => msg += `▪️ ${i.name} - ${formatCurrency(i.price)}\n`);
            msg += `\n💰 *Total: ${formatCurrency(total)}*`;
            msg += `\n\n(Enviado desde la web)`;
            whatsappBtn.href = `https://wa.me/59164654519?text=${encodeURIComponent(msg)}`;
        }
    }

    // Exponer función para el HTML onclick
    window.removeCartItem = removeFromCart;

    // Listeners de botones "Añadir"
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart-btn, .add-to-cart-btn-mini, .cta-button.pulse-on-hover');
        if (btn) {
            const card = btn.closest('.product-card');
            if (card) {
                // Leer datos actuales (incluso si fueron editados por admin)
                // Si estamos en modo admin, leemos del innerText, si no, del dataset (que se actualiza al cargar)
                let price = card.dataset.price;
                let name = card.dataset.name;
                
                // Si el admin editó en vivo, intentar leer del DOM
                const domPrice = card.querySelector('.editable-price');
                const domName = card.querySelector('.editable-text');
                if (domPrice) price = domPrice.innerText.replace(/[^0-9]/g, '');
                if (domName) name = domName.innerText;

                addToCart({
                    id: card.dataset.id,
                    name: name,
                    price: price,
                    img: card.querySelector('img').src
                });

                // Feedback visual
                const originalHtml = btn.innerHTML;
                if(btn.classList.contains('add-to-cart-btn')) {
                    btn.innerHTML = '<i class="fa-solid fa-check"></i> Listo';
                    btn.style.background = 'var(--success)';
                    setTimeout(() => { btn.innerHTML = originalHtml; btn.style.background = ''; }, 1000);
                }
            }
        }
    });

    // Iniciar
    updateCartUI();

    /* =========================================
       7. SISTEMA DE RESEÑAS / COMENTARIOS
       ========================================= */
    const reviewsContainer = document.getElementById('reviews-container');
    const reviewForm = document.getElementById('review-form');
    const loggedReviewDiv = document.getElementById('logged-in-review-form');
    const guestReviewDiv = document.getElementById('guest-review-alert');
    const blockedReviewDiv = document.getElementById('comments-blocked-msg');

    // Cargar Reseñas Iniciales (Fake + DB)
    let reviews = DB.get('miantoReviews') || [
        { user: 'Valeria M.', rating: 5, text: '¡Hermosa ropa y excelente calidad!', date: 'Hace 2 días' },
        { user: 'Carlos R.', rating: 5, text: 'Envío rápido a Santa Cruz. Recomendado.', date: 'Hace 1 semana' }
    ];

    function renderReviews() {
        if(!reviewsContainer) return;
        reviewsContainer.innerHTML = '';
        const session = DB.get('miantoSession');
        const isAdmin = session && session.role === 'admin';

        reviews.forEach((r, index) => {
            const card = document.createElement('div');
            card.classList.add('testimonial-card');
            
            // Generar estrellas HTML
            let starsHtml = '';
            for(let i=1; i<=5; i++) {
                starsHtml += i <= r.rating ? '<i class="fa-solid fa-star"></i>' : '<i class="fa-regular fa-star"></i>';
            }

            let adminControls = '';
            if (isAdmin) {
                adminControls = `
                    <div class="admin-review-controls">
                        <button class="btn-delete-review" onclick="deleteReview(${index})"><i class="fa-solid fa-trash"></i> Borrar</button>
                    </div>
                `;
            }

            card.innerHTML = `
                <div class="user-avatar">${r.user.charAt(0)}</div>
                <h4>${r.user}</h4>
                <div class="rating">${starsHtml}</div>
                <p class="testimonial-text">"${r.text}"</p>
                <small style="color:#999;">${r.date}</small>
                ${adminControls}
            `;
            reviewsContainer.appendChild(card);
        });
    }

    function updateReviewFormVisibility(isLoggedIn) {
        const isBlocked = DB.get('miantoCommentsBlocked');
        
        if (isBlocked) {
            if(loggedReviewDiv) loggedReviewDiv.style.display = 'none';
            if(guestReviewDiv) guestReviewDiv.style.display = 'none';
            if(blockedReviewDiv) blockedReviewDiv.style.display = 'block';
            return;
        } else {
            if(blockedReviewDiv) blockedReviewDiv.style.display = 'none';
        }

        if (isLoggedIn) {
            if(loggedReviewDiv) loggedReviewDiv.style.display = 'block';
            if(guestReviewDiv) guestReviewDiv.style.display = 'none';
        } else {
            if(loggedReviewDiv) loggedReviewDiv.style.display = 'none';
            if(guestReviewDiv) guestReviewDiv.style.display = 'block';
        }
    }

    if (reviewForm) {
        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const session = DB.get('miantoSession');
            const text = document.getElementById('review-text').value;
            const ratingEl = document.querySelector('input[name="rating"]:checked');
            const rating = ratingEl ? parseInt(ratingEl.value) : 5;

            const newReview = {
                user: session.user,
                rating: rating,
                text: text,
                date: 'Reciente'
            };

            reviews.unshift(newReview); // Agregar al inicio
            DB.set('miantoReviews', reviews);
            renderReviews();
            reviewForm.reset();
            alert("¡Gracias por tu comentario!");
        });
    }

    // Funciones Admin para Comentarios
    window.deleteReview = function(index) {
        if(confirm("¿Borrar este comentario?")) {
            reviews.splice(index, 1);
            DB.set('miantoReviews', reviews);
            renderReviews();
        }
    };

    document.getElementById('delete-all-comments-btn')?.addEventListener('click', () => {
        if(confirm("¿ESTÁS SEGURO? Esto borrará TODOS los comentarios.")) {
            reviews = [];
            DB.set('miantoReviews', reviews);
            renderReviews();
        }
    });

    document.getElementById('block-comments-btn')?.addEventListener('click', () => {
        const current = DB.get('miantoCommentsBlocked');
        DB.set('miantoCommentsBlocked', !current);
        alert(current ? "Comentarios Desbloqueados" : "Comentarios Bloqueados");
        location.reload();
    });

    renderReviews();

    /* =========================================
       8. NEWSLETTER & OTRAS FUANCIONES
       ========================================= */

    const newsForm = document.getElementById('newsletter-form');
    if (newsForm) {
        newsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            document.getElementById('success-modal').classList.add('active');
            newsForm.reset();
        });
    }

    // Filtros de Tienda (Lógica básica)
    const filterBtns = document.querySelectorAll('.filter-btn');
    const priceRange = document.getElementById('priceRange');
    const productCards = document.querySelectorAll('.product-card');

    function filterProducts() {
        const category = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
        const maxPrice = priceRange ? parseInt(priceRange.value) : 100000;
        if(document.getElementById('priceValue')) document.getElementById('priceValue').innerText = formatCurrency(maxPrice);

        productCards.forEach(card => {
            const cat = card.dataset.category;
            const price = parseInt(card.dataset.price);
            
            // Lógica para Ofertas (que no tienen categoría definida en dataset a veces)
            const isOfferPage = !cat; 
            
            let show = true;
            if (!isOfferPage && category !== 'all' && cat !== category) show = false;
            if (price > maxPrice) show = false;

            card.style.display = show ? 'block' : 'none';
        });
        
        // Actualizar contador
        const visible = Array.from(productCards).filter(c => c.style.display !== 'none').length;
        const countSpan = document.getElementById('count-products');
        if(countSpan) countSpan.innerText = visible;
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterProducts();
        });
    });

    if(priceRange) priceRange.addEventListener('input', filterProducts);

    // Inicializar estado login y vista
    checkLoginState();
});
