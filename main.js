document.addEventListener('DOMContentLoaded', () => {

    /* =========================================
       1. VARIABLES GLOBALES Y CONFIGURACIÓN
       ========================================= */
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 }).format(amount);
    };

    /* =========================================
       2. NAVEGACIÓN MÓVIL (DRAWER ANIMADO)
       ========================================= */
    const mobileBtn = document.getElementById('mobile-menu-trigger');
    const closeMenuBtn = document.querySelector('.close-menu-btn');
    const navMenu = document.getElementById('main-nav');
    const overlay = document.getElementById('overlay-menu');

    function toggleMenu() {
        const isActive = navMenu.classList.contains('active');
        if (isActive) {
            navMenu.classList.remove('active');
            overlay.classList.remove('active');
        } else {
            navMenu.classList.add('active');
            overlay.classList.add('active');
        }
    }

    if (mobileBtn) mobileBtn.addEventListener('click', toggleMenu);
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', toggleMenu);
    if (overlay) overlay.addEventListener('click', toggleMenu);

    // Cerrar menú al navegar
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) toggleMenu();
        });
    });


    /* =========================================
       3. GESTIÓN DE MODALES (LOGIN & CARRITO)
       ========================================= */
    function setupModal(triggerId, modalId) {
        const trigger = document.getElementById(triggerId);
        const modal = document.getElementById(modalId);
        
        if (trigger && modal) {
            const closeBtn = modal.querySelector('.close-modal');

            // Abrir
            trigger.addEventListener('click', (e) => {
                // Si es el botón del carrito y es un enlace (a veces), prevenimos
                if(trigger.tagName === 'A' || trigger.tagName === 'BUTTON') e.preventDefault();
                modal.classList.add('active');
            });

            // Cerrar con botón X
            if(closeBtn) {
                closeBtn.addEventListener('click', () => modal.classList.remove('active'));
            }

            // Cerrar clickeando fuera (Backdrop)
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.classList.remove('active');
            });
        }
    }

    setupModal('user-btn', 'login-modal');
    setupModal('cart-btn', 'cart-modal');


    /* =========================================
       4. SISTEMA DE AUTENTICACIÓN (SIMULADO)
       ========================================= */
    const loginTabs = document.querySelectorAll('.tab-btn');
    const authView = document.getElementById('auth-forms-view');
    const profileView = document.getElementById('user-profile-view');
    const userStatusDot = document.getElementById('user-status');
    const profileNameDisplay = document.getElementById('profile-name-display');
    const mobileGreeting = document.getElementById('mobile-greeting');

    // Cambiar Tabs (Login <-> Registro)
    loginTabs.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.target;
            
            // UI Update
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Link "Switch to Login"
    const switchLink = document.getElementById('switch-to-login');
    if(switchLink) {
        switchLink.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelector('[data-target="login-tab"]').click();
        });
    }

    // Funciones de Estado de Usuario
    function checkLoginState() {
        const savedUser = localStorage.getItem('miantoUser');
        if (savedUser) {
            // Usuario Logueado
            if(authView) authView.style.display = 'none';
            if(profileView) profileView.style.display = 'block';
            if(profileNameDisplay) profileNameDisplay.textContent = savedUser;
            if(userStatusDot) userStatusDot.classList.add('active');
            if(mobileGreeting) mobileGreeting.textContent = `Hola, ${savedUser}`;
            
            // Mostrar botón cerrar sesión móvil
            const mobileLogout = document.querySelector('.btn-logout-mobile');
            if(mobileLogout) mobileLogout.style.display = 'block';
        } else {
            // Usuario Visitante
            if(authView) authView.style.display = 'block';
            if(profileView) profileView.style.display = 'none';
            if(userStatusDot) userStatusDot.classList.remove('active');
            if(mobileGreeting) mobileGreeting.textContent = 'Hola, Visitante';
            
            const mobileLogout = document.querySelector('.btn-logout-mobile');
            if(mobileLogout) mobileLogout.style.display = 'none';
        }
    }

    // Login Submit
    const loginForm = document.getElementById('login-form');
    if(loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('login-username').value;
            if(username) {
                localStorage.setItem('miantoUser', username);
                checkLoginState();
                document.getElementById('login-modal').classList.remove('active');
            }
        });
    }

    // Register Submit
    const registerForm = document.getElementById('register-form');
    if(registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('reg-username').value;
            if(username) {
                localStorage.setItem('miantoUser', username);
                checkLoginState();
                document.getElementById('login-modal').classList.remove('active');
            }
        });
    }

    // Logout
    const logoutBtn = document.getElementById('logout-btn');
    const mobileLogout = document.querySelector('.btn-logout-mobile');
    
    function performLogout() {
        localStorage.removeItem('miantoUser');
        checkLoginState();
        if(document.getElementById('login-modal').classList.contains('active')) {
            // Si el modal está abierto, volver a mostrar el form de login
            authView.style.display = 'block';
            profileView.style.display = 'none';
        }
    }

    if(logoutBtn) logoutBtn.addEventListener('click', performLogout);
    if(mobileLogout) mobileLogout.addEventListener('click', performLogout);

    // Inicializar estado
    checkLoginState();


    /* =========================================
       5. SISTEMA DE CARRITO (DATABASE & WHATSAPP)
       ========================================= */
    
    // Estado del carrito (Cargar de localStorage o iniciar vacío)
    let cart = JSON.parse(localStorage.getItem('miantoCart')) || [];

    // Referencias DOM
    const cartCountBadge = document.getElementById('cart-count-badge');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalDisplay = document.getElementById('cart-total-display');
    const whatsappBtn = document.getElementById('whatsapp-checkout-btn');

    // Función para guardar cambios
    function saveCart() {
        localStorage.setItem('miantoCart', JSON.stringify(cart));
        updateCartUI();
    }

    // Función para agregar producto
    function addToCart(product) {
        cart.push(product);
        saveCart();
        
        // Feedback visual (Animación en el botón del header)
        const cartBtnIcon = document.querySelector('#cart-btn i');
        if(cartBtnIcon) {
            cartBtnIcon.classList.add('fa-bounce');
            setTimeout(() => cartBtnIcon.classList.remove('fa-bounce'), 1000);
        }
    }

    // Función para eliminar producto (por índice para permitir duplicados o por ID único generado)
    function removeFromCart(index) {
        cart.splice(index, 1);
        saveCart();
    }

    // Función Principal: Renderizar Carrito y Generar Link
    function updateCartUI() {
        // 1. Actualizar Badge
        if(cartCountBadge) cartCountBadge.textContent = cart.length;

        // 2. Calcular Total
        const total = cart.reduce((acc, item) => acc + item.price, 0);
        if(cartTotalDisplay) cartTotalDisplay.textContent = formatCurrency(total);

        // 3. Renderizar Lista HTML
        if(cartItemsContainer) {
            cartItemsContainer.innerHTML = ''; // Limpiar

            if (cart.length === 0) {
                cartItemsContainer.innerHTML = `
                    <div class="empty-cart-msg">
                        <i class="fa-solid fa-cart-arrow-down"></i>
                        <p>Tu carrito está vacío</p>
                        <button class="modal-main-btn close-cart-trigger" onclick="document.getElementById('cart-modal').classList.remove('active')">Ir a comprar</button>
                    </div>
                `;
                if(whatsappBtn) whatsappBtn.classList.add('disabled');
            } else {
                if(whatsappBtn) whatsappBtn.classList.remove('disabled');

                cart.forEach((item, index) => {
                    const itemElement = document.createElement('div');
                    itemElement.classList.add('cart-item');
                    itemElement.innerHTML = `
                        <img src="${item.img}" alt="${item.name}">
                        <div class="cart-item-info">
                            <span class="cart-item-title">${item.name}</span>
                            <span class="cart-item-price">${formatCurrency(item.price)}</span>
                        </div>
                        <button class="btn-delete" data-index="${index}" title="Eliminar">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    `;
                    cartItemsContainer.appendChild(itemElement);
                });

                // Listeners para botones de borrar
                document.querySelectorAll('.btn-delete').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const idx = parseInt(btn.dataset.index);
                        removeFromCart(idx);
                    });
                });
            }
        }

        // 4. Generar Enlace de WhatsApp
        if(whatsappBtn) {
            if (cart.length > 0) {
                const phoneNumber = "5491153482047";
                let message = "¡Hola Mianto Kids! 👋 Quiero realizar el siguiente pedido:\n\n";
                
                // Agrupar productos para que se vea bonito (opcional, aquí listamos uno por uno)
                cart.forEach(item => {
                    message += `▪️ ${item.name} - ${formatCurrency(item.price)}\n`;
                });

                message += `\n💰 *Total a pagar: ${formatCurrency(total)}*`;
                message += `\n\nQuedo a la espera de coordinar el envío y el pago. Gracias!`;

                const encodedMessage = encodeURIComponent(message);
                whatsappBtn.href = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
            } else {
                whatsappBtn.href = "#";
            }
        }
    }

    // Listener para Botones "Añadir al Carrito"
    // Esto busca TODOS los botones con la clase 'add-to-cart-...' en cualquier página
    document.addEventListener('click', (e) => {
        // Delegación de eventos para capturar clicks en botones dinámicos o estáticos
        const btn = e.target.closest('.add-to-cart-btn, .add-to-cart-btn-mini, .cta-button.pulse-on-hover');
        
        if (btn) {
            // Buscar la tarjeta de producto padre para sacar los datos
            const card = btn.closest('.product-card');
            
            if (card) {
                // Obtener datos del HTML (Data Attributes)
                const product = {
                    id: card.dataset.id,
                    name: card.dataset.name,
                    price: parseInt(card.dataset.price),
                    img: card.dataset.img
                };

                addToCart(product);

                // Animación visual de éxito
                const originalContent = btn.innerHTML;
                if(btn.classList.contains('add-to-cart-btn')) {
                    btn.innerHTML = '<i class="fa-solid fa-check"></i> Agregado';
                    btn.style.background = 'var(--success)';
                    setTimeout(() => {
                        btn.innerHTML = originalContent;
                        btn.style.background = '';
                    }, 1500);
                }
            }
        }
    });

    // Inicializar UI del carrito al cargar
    updateCartUI();


    /* =========================================
       6. LÓGICA DE TIENDA (FILTROS Y ORDEN)
       ========================================= */
    const productsGrid = document.getElementById('products-grid');
    
    if (productsGrid) {
        const filterBtns = document.querySelectorAll('.filter-btn');
        const priceRange = document.getElementById('priceRange');
        const priceDisplay = document.getElementById('priceValue');
        const countDisplay = document.getElementById('count-products');
        const sortSelect = document.querySelector('.sort-select');
        let allProducts = Array.from(document.querySelectorAll('.product-card')); // Copia estática

        // Filtro por Categoría
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                applyShopFilters();
            });
        });

        // Filtro por Precio
        if(priceRange) {
            priceRange.addEventListener('input', (e) => {
                const val = e.target.value;
                priceDisplay.textContent = formatCurrency(val);
                applyShopFilters();
            });
        }

        // Ordenar
        if(sortSelect) {
            sortSelect.addEventListener('change', () => {
                sortProducts(sortSelect.value);
            });
        }

        // Función Maestra de Filtros
        function applyShopFilters() {
            const activeCat = document.querySelector('.filter-btn.active').dataset.filter;
            const maxPrice = parseInt(priceRange.value);
            let visibleCount = 0;

            allProducts.forEach(card => {
                const cat = card.dataset.category;
                const price = parseInt(card.dataset.price);

                const matchCat = activeCat === 'all' || activeCat === cat;
                const matchPrice = price <= maxPrice;

                if (matchCat && matchPrice) {
                    card.style.display = 'block';
                    card.classList.add('animate__animated', 'animate__fadeIn');
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                    card.classList.remove('animate__animated', 'animate__fadeIn');
                }
            });

            if(countDisplay) countDisplay.textContent = visibleCount;
        }

        // Función de Ordenamiento
        function sortProducts(criteria) {
            // Convertir NodeList a Array para ordenar
            let sortedProducts = Array.from(productsGrid.children);

            sortedProducts.sort((a, b) => {
                const priceA = parseInt(a.dataset.price);
                const priceB = parseInt(b.dataset.price);

                if (criteria === 'menor-precio') return priceA - priceB;
                if (criteria === 'mayor-precio') return priceB - priceA;
                return 0; // Relevancia (Orden original DOM, o aleatorio)
            });

            // Re-inyectar en el DOM
            sortedProducts.forEach(card => productsGrid.appendChild(card));
        }

        // Sidebar Móvil
        const mobileFilterBtn = document.getElementById('mobile-filter-btn');
        const shopSidebar = document.querySelector('.shop-sidebar');
        const closeFilters = document.getElementById('close-filters');

        if(mobileFilterBtn && shopSidebar) {
            mobileFilterBtn.addEventListener('click', () => shopSidebar.classList.add('active'));
            closeFilters.addEventListener('click', () => shopSidebar.classList.remove('active'));
        }
    }


    /* =========================================
       7. UTILIDADES (SLIDERS Y TIMER)
       ========================================= */
    
    // Hero Slider (Inicio)
    const slides = document.querySelectorAll('.hero-slider .slide');
    const dots = document.querySelectorAll('.slider-dots .dot');
    
    if (slides.length > 0) {
        let currentSlide = 0;
        setInterval(() => {
            slides[currentSlide].classList.remove('active');
            if(dots[currentSlide]) dots[currentSlide].classList.remove('active');
            
            currentSlide = (currentSlide + 1) % slides.length;
            
            slides[currentSlide].classList.add('active');
            if(dots[currentSlide]) dots[currentSlide].classList.add('active');
        }, 5000);
    }

    // Scroller Productos (Flechas)
    const scroller = document.getElementById('products-scroller');
    const prevProd = document.getElementById('prod-prev');
    const nextProd = document.getElementById('prod-next');

    if(scroller && prevProd && nextProd) {
        nextProd.addEventListener('click', () => scroller.scrollBy({ left: 300, behavior: 'smooth' }));
        prevProd.addEventListener('click', () => scroller.scrollBy({ left: -300, behavior: 'smooth' }));
    }

    // Timer Ofertas (Persistente)
    const countdownEl = document.getElementById('countdown');
    if (countdownEl) {
        let deadline = localStorage.getItem('miantoOfferDate');
        if (!deadline) {
            const d = new Date();
            d.setHours(d.getHours() + 24); // 24hs desde ahora
            deadline = d.toString();
            localStorage.setItem('miantoOfferDate', deadline);
        }

        const endTime = new Date(deadline).getTime();

        const timer = setInterval(() => {
            const now = new Date().getTime();
            const t = endTime - now;

            if (t > 0) {
                const h = Math.floor((t % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const m = Math.floor((t % (1000 * 60 * 60)) / (1000 * 60));
                const s = Math.floor((t % (1000 * 60)) / 1000);

                document.getElementById('hours').innerText = ("0" + h).slice(-2);
                document.getElementById('minutes').innerText = ("0" + m).slice(-2);
                document.getElementById('seconds').innerText = ("0" + s).slice(-2);
            } else {
                clearInterval(timer);
                localStorage.removeItem('miantoOfferDate');
                countdownEl.innerHTML = "<h3>¡OFERTAS RENOVADAS!</h3>";
            }
        }, 1000);
    }

});