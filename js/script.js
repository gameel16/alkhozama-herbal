/**
 * ============================================================
 * عطارة ومحامص الخزامي - JavaScript
 * تم التطوير بواسطة: جميل داوود | 0563637670
 * ============================================================
 */

// ============================================================
// CONFIGURATION
// ============================================================
const CONFIG = {
    WHATSAPP_NUMBER: '966507287517',
    STORE_ADDRESS: 'نجران - حي الفهد - شارع صهيب بن سنان',
    DEVELOPER_NUMBER: '966563637670'
};

// ============================================================
// STATE
// ============================================================
let cart = [];
let cartLoaded = false;
let currentModalSection = 'herbs';

// ============================================================
// DOM REFERENCES
// ============================================================
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const DOM = {
    cartCount: $('#cartCount'),
    cartItems: $('#cartItems'),
    cartOverlay: $('#cartOverlay'),
    cartTotal: $('#cartTotal'),
    cartGeneralNote: $('#cartGeneralNote'),
    deliveryAddress: $('#deliveryAddress'),
    deliveryAddressGroup: $('#deliveryAddressGroup'),
    cartIcon: $('#cartIcon'),
    closeCart: $('#closeCart'),
    continueShopping: $('#continueShopping'),
    clearCart: $('#clearCart'),
    sendOrder: $('#sendOrder'),
    storeAddress: $('#storeAddress'),
    toast: $('#toastNotification'),
    deliveryRadios: $$('input[name="deliveryMethod"]'),
    mobileToggle: $('#mobileMenuToggle'),
    mobileClose: $('#mobileClose'),
    mainNav: $('#mainNav'),
    sliderWrapper: $('#categorySlider'),
    sliderPrev: $('#sliderPrev'),
    sliderNext: $('#sliderNext'),
    modalOverlay: $('#modalOverlay'),
    modalClose: $('#modalClose'),
    modalTitle: $('#modalTitle'),
    modalIcon: $('#modalIcon'),
    modalImage: $('#modalImage'),
    modalProductName: $('#modalProductName'),
    modalProductType: $('#modalProductType'),
    modalTypeGroup: $('#modalTypeGroup'),
    modalProductQty: $('#modalProductQty'),
    modalProductUnit: $('#modalProductUnit'),
    modalProductNote: $('#modalProductNote'),
    modalAddToCart: $('#modalAddToCart')
};

// ============================================================
// SECTION DATA
// ============================================================
const SECTION_DATA = {
    herbs: {
        title: 'أعشاب',
        icon: 'fa-seedling',
        image: 'images/her1.jpg',
        hasType: false,
        units: ['جرام', 'كيلو', 'عدد'],
        placeholder: 'مثال: بابونج، زعتر، نعناع'
    },
    nuts: {
        title: 'مكسرات',
        icon: 'fa-seedling',
        image: 'images/her2.jpg',
        hasType: false,
        units: ['جرام', 'كيلو', 'عدد'],
        placeholder: 'مثال: لوز، جوز، كاجو'
    },
    coffee: {
        title: 'قهوة',
        icon: 'fa-mug-hot',
        image: 'images/her3.jpg',
        hasType: false,
        units: ['جرام', 'كيلو', 'عدد'],
        placeholder: 'مثال: قهوة عربية، هيل، زعفران'
    },
    spices: {
        title: 'بهارات',
        icon: 'fa-pepper',
        image: 'images/her4.jpg',
        hasType: false,
        units: ['جرام', 'كيلو', 'عدد'],
        placeholder: 'مثال: كمون، فلفل، كزبرة'
    },
    perfumes: {
        title: 'عطور وبخور',
        icon: 'fa-spa',
        image: 'images/her5.jpg',
        hasType: true,
        units: ['عدد', 'جرام', 'كيلو'],
        placeholder: 'مثال: عود كمبودي، مسك، بخور'
    }
};

// ============================================================
// UTILITY FUNCTIONS
// ============================================================
function generateId() {
    return `item_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
}

function debounce(fn, delay = 250) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================================
// MOBILE MENU
// ============================================================
function initMobileMenu() {
    const overlay = document.createElement('div');
    overlay.className = 'menu-overlay';
    overlay.id = 'menuOverlay';
    document.body.appendChild(overlay);

    const closeMenu = () => {
        DOM.mainNav.classList.remove('open');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    };

    const toggleMenu = () => {
        DOM.mainNav.classList.toggle('open');
        overlay.classList.toggle('active');
        document.body.style.overflow = DOM.mainNav.classList.contains('open') ? 'hidden' : '';
    };

    DOM.mobileToggle.addEventListener('click', toggleMenu);
    DOM.mobileClose.addEventListener('click', closeMenu);
    overlay.addEventListener('click', closeMenu);

    DOM.mainNav.querySelectorAll('a:not(.mobile-close)').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) closeMenu();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && DOM.mainNav.classList.contains('open')) {
            closeMenu();
        }
    });
}

// ============================================================
// TOAST NOTIFICATION
// ============================================================
let toastTimer = null;

function showToast(message = 'تم إضافة المنتج إلى السلة') {
    const textEl = DOM.toast.querySelector('.toast-content span');
    if (textEl) textEl.textContent = message;

    DOM.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        DOM.toast.classList.remove('show');
    }, 2500);
}

// ============================================================
// CART FUNCTIONS - مطورة
// ============================================================

/**
 * إضافة منتج إلى السلة
 * يتم احتساب كل منتج مضاف كطلب واحد (حتى لو كانت الكمية أكبر من 1)
 */
function addToCart(item) {
    // التحقق إذا كان المنتج موجود بالفعل بنفس المواصفات
    const existingIndex = cart.findIndex(i =>
        i.name === item.name &&
        i.section === item.section &&
        i.unit === item.unit &&
        i.type === item.type
    );

    if (existingIndex !== -1) {
        // زيادة الكمية فقط (بدون زيادة عدد الطلبات)
        cart[existingIndex].qty += item.qty;
    } else {
        // إضافة منتج جديد كطلب جديد
        cart.push({
            id: generateId(),
            name: item.name,
            section: item.section,
            type: item.type || '',
            qty: item.qty || 1,
            unit: item.unit || 'جرام',
            note: item.note || ''
        });
    }

    updateCartUI();
    showToast();
}

/**
 * حذف منتج من السلة
 */
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

/**
 * إفراغ السلة بالكامل
 */
function clearCart() {
    if (cart.length === 0) return;
    if (confirm('⚠️ هل أنت متأكد من إفراغ السلة؟')) {
        cart = [];
        updateCartUI();
        hideCart();
    }
}

/**
 * تحديث واجهة السلة
 * عدد الطلبات = عدد المنتجات الفريدة في السلة (وليس مجموع الكميات)
 */
function updateCartUI() {
    // عدد الطلبات = عدد المنتجات الفريدة (ليس مجموع الكميات)
    const orderCount = cart.length;
    DOM.cartCount.textContent = orderCount;
    renderCartItems();
    updateTotal();
    saveCartToLocalStorage();
}

/**
 * عرض منتجات السلة
 */
function renderCartItems() {
    if (cart.length === 0) {
        DOM.cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket"></i>
                <p>سلة فارغة</p>
                <small style="color: #6b5a7a;">لا توجد طلبات مضافة</small>
            </div>
        `;
        return;
    }

    // عرض المنتجات مع رقم الطلب التسلسلي
    DOM.cartItems.innerHTML = cart.map((item, index) => `
        <div class="cart-item" data-id="${item.id}">
            <div class="cart-item-info">
                <div class="cart-item-header">
                    <span class="order-number">#${index + 1}</span>
                    <h4>${escapeHtml(item.name)}</h4>
                </div>
                <small>${escapeHtml(item.section)} ${item.type ? '| ' + escapeHtml(item.type) : ''} | ${escapeHtml(item.unit)}</small>
                ${item.note ? `<small class="item-note">📝 ${escapeHtml(item.note)}</small>` : ''}
                <div class="item-qty-display">
                    <span class="qty-label">الكمية:</span>
                    <span class="qty-value">${item.qty}</span>
                </div>
            </div>
            <div class="cart-item-actions">
                <input type="number" class="cart-qty" value="${item.qty}" min="1" data-index="${index}" />
                <button class="remove-btn" data-id="${item.id}" aria-label="حذف المنتج">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        </div>
    `).join('');

    // أحداث تعديل الكمية
    DOM.cartItems.querySelectorAll('.cart-qty').forEach(input => {
        input.addEventListener('change', function() {
            const idx = parseInt(this.dataset.index);
            if (!isNaN(idx) && cart[idx]) {
                const newQty = Math.max(1, parseInt(this.value) || 1);
                cart[idx].qty = newQty;
                updateCartUI();
            }
        });
    });

    // أحداث حذف المنتج
    DOM.cartItems.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.dataset.id;
            removeFromCart(id);
        });
    });
}

/**
 * تحديث إجمالي السلة - يعرض عدد الطلبات
 */
function updateTotal() {
    const orderCount = cart.length;
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    DOM.cartTotal.innerHTML = `
        <span>عدد الطلبات: <strong>${orderCount}</strong></span>
        <span style="margin-right: 16px; color: #6b5a7a; font-size: 0.9rem;">
            (إجمالي القطع: ${totalItems})
        </span>
    `;
}

/**
 * إظهار السلة
 */
function showCart() {
    DOM.cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    renderCartItems();
}

/**
 * إخفاء السلة
 */
function hideCart() {
    DOM.cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

// ============================================================
// DELIVERY OPTIONS
// ============================================================
function initDeliveryOptions() {
    DOM.deliveryRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            DOM.deliveryAddressGroup.classList.toggle('show', this.value === 'توصيل');
        });
    });

    const defaultRadio = document.querySelector('input[name="deliveryMethod"][value="توصيل"]');
    if (defaultRadio) {
        defaultRadio.checked = true;
        DOM.deliveryAddressGroup.classList.add('show');
    }
}

function getDeliveryMethod() {
    const selected = document.querySelector('input[name="deliveryMethod"]:checked');
    return selected ? selected.value : 'توصيل';
}

function getDeliveryAddress() {
    return DOM.deliveryAddress.value.trim();
}

// ============================================================
// LOCAL STORAGE
// ============================================================
function saveCartToLocalStorage() {
    try {
        localStorage.setItem('al-khazami-cart', JSON.stringify(cart));
    } catch (e) {
        console.warn('Unable to save cart:', e);
    }
}

function loadCartFromLocalStorage() {
    try {
        const saved = localStorage.getItem('al-khazami-cart');
        if (saved) {
            cart = JSON.parse(saved);
            cartLoaded = true;
            updateCartUI();
        }
    } catch (e) {
        console.warn('Unable to load cart:', e);
        cart = [];
    }
}

// ============================================================
// WHATSAPP FUNCTIONS
// ============================================================
function buildOrderMessage(items, generalNote, deliveryMethod, deliveryAddress) {
    let message = '🌿 *طلب من عطارة ومحامص الخزامي* 🌿\n\n';
    message += `📋 *عدد الطلبات: ${items.length} طلب*\n\n`;

    items.forEach((item, index) => {
        message += `${index + 1}. *${item.name}*\n`;
        message += `   القسم: ${item.section}\n`;
        if (item.type) message += `   النوع: ${item.type}\n`;
        message += `   الكمية: ${item.qty} | الوحدة: ${item.unit}\n`;
        if (item.note) message += `   ملاحظة: ${item.note}\n`;
        message += '\n';
    });

    message += `📦 *طريقة الاستلام:* ${deliveryMethod}\n`;
    if (deliveryMethod === 'توصيل' && deliveryAddress) {
        message += `📍 *عنوان التوصيل:* ${deliveryAddress}\n`;
    }
    message += '\n';

    if (generalNote && generalNote.trim()) {
        message += `📝 *ملاحظات عامة:* ${generalNote.trim()}\n\n`;
    }

    message += `📞 للتواصل: ${CONFIG.WHATSAPP_NUMBER}`;
    return message;
}

function sendWhatsApp(message) {
    const url = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
}

// ============================================================
// MODAL FUNCTIONS
// ============================================================
function openModal(sectionKey) {
    const data = SECTION_DATA[sectionKey];
    if (!data) return;

    currentModalSection = sectionKey;

    DOM.modalTitle.textContent = data.title;
    DOM.modalIcon.innerHTML = `<i class="fas ${data.icon}"></i>`;
    DOM.modalImage.src = data.image;
    DOM.modalImage.alt = data.title;

    DOM.modalProductUnit.innerHTML = data.units.map(u => 
        `<option value="${u}">${u}</option>`
    ).join('');

    if (data.hasType) {
        DOM.modalTypeGroup.style.display = 'block';
        DOM.modalProductType.required = true;
    } else {
        DOM.modalTypeGroup.style.display = 'none';
        DOM.modalProductType.required = false;
        DOM.modalProductType.value = '';
    }

    DOM.modalProductName.placeholder = data.placeholder;
    DOM.modalProductName.value = '';
    DOM.modalProductQty.value = 1;
    DOM.modalProductNote.value = '';
    DOM.modalProductType.value = '';

    DOM.modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    DOM.modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

function handleModalAddToCart() {
    const sectionData = SECTION_DATA[currentModalSection];
    if (!sectionData) return;

    const name = DOM.modalProductName.value.trim();
    const qty = Math.max(1, parseInt(DOM.modalProductQty.value) || 1);
    const unit = DOM.modalProductUnit.value;
    const note = DOM.modalProductNote.value.trim();
    const type = DOM.modalProductType.value.trim();

    if (!name) {
        alert('⚠️ يرجى كتابة اسم المنتج.');
        DOM.modalProductName.focus();
        return;
    }

    if (sectionData.hasType && !type) {
        alert('⚠️ يرجى كتابة نوع المنتج.');
        DOM.modalProductType.focus();
        return;
    }

    addToCart({
        name: name,
        section: sectionData.title,
        type: type,
        qty: qty,
        unit: unit,
        note: note
    });

    closeModal();
}

// ============================================================
// CATEGORY SLIDER
// ============================================================
function initCategorySlider() {
    const wrapper = DOM.sliderWrapper;
    const prevBtn = DOM.sliderPrev;
    const nextBtn = DOM.sliderNext;

    if (!wrapper || !prevBtn || !nextBtn) {
        console.warn('Slider elements not found');
        return;
    }

    wrapper.style.direction = 'rtl';

    const getScrollAmount = () => {
        const firstItem = wrapper.querySelector('.category-item');
        if (!firstItem) return 200;
        return firstItem.offsetWidth + 18;
    };

    const scrollRight = () => {
        const amount = getScrollAmount();
        wrapper.scrollBy({
            left: amount,
            behavior: 'smooth'
        });
    };

    const scrollLeft = () => {
        const amount = getScrollAmount();
        wrapper.scrollBy({
            left: -amount,
            behavior: 'smooth'
        });
    };

    prevBtn.addEventListener('click', scrollRight);
    nextBtn.addEventListener('click', scrollLeft);

    wrapper.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaX || e.deltaY;
        wrapper.scrollBy({
            left: delta,
            behavior: 'smooth'
        });
    }, { passive: false });

    wrapper.querySelectorAll('.category-item').forEach(item => {
        item.addEventListener('click', function() {
            const section = this.dataset.section;
            if (section && SECTION_DATA[section]) {
                openModal(section);
            }
        });
    });

    const updateButtons = debounce(() => {
        const maxScroll = wrapper.scrollWidth - wrapper.clientWidth;
        const current = Math.abs(wrapper.scrollLeft);

        const isAtStart = current <= 5;
        const isAtEnd = current >= maxScroll - 5;

        prevBtn.disabled = isAtStart;
        nextBtn.disabled = isAtEnd;

        prevBtn.style.opacity = isAtStart ? '0.3' : '1';
        nextBtn.style.opacity = isAtEnd ? '0.3' : '1';
        prevBtn.style.cursor = isAtStart ? 'default' : 'pointer';
        nextBtn.style.cursor = isAtEnd ? 'default' : 'pointer';
    }, 100);

    wrapper.addEventListener('scroll', updateButtons);
    window.addEventListener('resize', updateButtons);

    setTimeout(updateButtons, 300);
    setTimeout(updateButtons, 800);

    document.addEventListener('keydown', (e) => {
        if (e.target.closest('input, textarea, select')) return;
        
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            scrollRight();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            scrollLeft();
        }
    });

    console.log('✅ Category slider initialized');
}

// ============================================================
// CUSTOM ORDER
// ============================================================
function initCustomOrder() {
    const addBtn = $('#addCustomProductBtn');
    if (!addBtn) return;

    addBtn.addEventListener('click', function() {
        const nameInput = $('#customProductName');
        const categorySelect = $('#customProductCategory');
        const qtyInput = $('#customProductQty');
        const unitSelect = $('#customProductUnit');
        const noteTextarea = $('#customProductNote');

        const name = nameInput?.value?.trim() || '';
        const category = categorySelect?.value || 'أخرى';
        const qty = Math.max(1, parseInt(qtyInput?.value) || 1);
        const unit = unitSelect?.value || 'عدد';
        const note = noteTextarea?.value?.trim() || '';

        if (!name) {
            alert('⚠️ يرجى كتابة اسم المنتج أو تفاصيل الطلب.');
            nameInput?.focus();
            return;
        }

        const sectionName = category === 'أخرى' && note ?
            `أخرى (${note.substring(0, 30)}...)` :
            category;

        addToCart({
            name: name,
            section: sectionName,
            type: category === 'أخرى' ? 'طلب مخصص' : '',
            qty: qty,
            unit: unit,
            note: note
        });

        if (nameInput) nameInput.value = '';
        if (noteTextarea) noteTextarea.value = '';
        if (qtyInput) qtyInput.value = 1;
        if (categorySelect) categorySelect.value = 'أخرى';
        if (unitSelect) unitSelect.value = 'عدد';
    });

    const categorySelect = $('#customProductCategory');
    const noteField = $('#customProductNote');

    if (categorySelect && noteField) {
        categorySelect.addEventListener('change', function() {
            if (this.value === 'أخرى') {
                noteField.placeholder = '✏️ اكتب تفاصيل طلبك بالكامل هنا (نوع المنتج، المواصفات، الكمية المطلوبة...)';
                noteField.style.borderColor = 'var(--purple-primary)';
            } else {
                noteField.placeholder = 'اكتب ملاحظات إضافية (اختياري)';
                noteField.style.borderColor = '#e8e0f0';
            }
        });
    }
}

// ============================================================
// CART EVENTS
// ============================================================
function initCartEvents() {
    DOM.cartIcon.addEventListener('click', showCart);
    DOM.closeCart.addEventListener('click', hideCart);
    DOM.continueShopping.addEventListener('click', hideCart);

    DOM.cartOverlay.addEventListener('click', function(e) {
        if (e.target === this) hideCart();
    });

    DOM.clearCart.addEventListener('click', clearCart);

    DOM.sendOrder.addEventListener('click', function() {
        if (cart.length === 0) {
            alert('⚠️ السلة فارغة! أضف منتجات أولاً.');
            return;
        }

        const generalNote = DOM.cartGeneralNote.value.trim();
        const deliveryMethod = getDeliveryMethod();
        const deliveryAddress = getDeliveryAddress();

        if (deliveryMethod === 'توصيل' && !deliveryAddress) {
            alert('⚠️ يرجى كتابة عنوان التوصيل');
            DOM.deliveryAddress.focus();
            return;
        }

        const message = buildOrderMessage(cart, generalNote, deliveryMethod, deliveryAddress);
        sendWhatsApp(message);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && DOM.cartOverlay.classList.contains('active')) {
            hideCart();
        }
    });
}

// ============================================================
// MODAL EVENTS
// ============================================================
function initModalEvents() {
    DOM.modalClose.addEventListener('click', closeModal);
    DOM.modalOverlay.addEventListener('click', function(e) {
        if (e.target === this) closeModal();
    });
    DOM.modalAddToCart.addEventListener('click', handleModalAddToCart);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && DOM.modalOverlay.classList.contains('active')) {
            closeModal();
        }
    });

    DOM.modalProductName.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            DOM.modalAddToCart.click();
        }
    });
}

// ============================================================
// STORE ADDRESS
// ============================================================
function initStoreAddress() {
    if (DOM.storeAddress) {
        DOM.storeAddress.innerHTML = `
            <i class="fas fa-location-dot"></i>
            ${CONFIG.STORE_ADDRESS}
        `;
    }
}

// ============================================================
// DEVELOPER SIGNATURE
// ============================================================
function initDeveloperSignature() {
    const signature = document.querySelector('.dev-signature');
    if (signature) {
        signature.addEventListener('click', () => {
            console.log('👨‍💻 تم النقر على توقيع المطور - جميل داوود');
        });
    }
}

function showDeveloperInfo() {
    console.log('%c👨‍💻 تم التطوير بواسطة جميل داوود', 'color: #25D366; font-size: 16px; font-weight: bold;');
    console.log('%c📱 0563637670', 'color: #A94BE8; font-size: 14px;');
    console.log('%c🌐 للتواصل عبر واتساب: https://wa.me/966563637670', 'color: #C97BFF; font-size: 14px;');
}

// ============================================================
// INITIALIZATION
// ============================================================
function init() {
    loadCartFromLocalStorage();
    initMobileMenu();
    initCustomOrder();
    initCartEvents();
    initModalEvents();
    initStoreAddress();
    initDeliveryOptions();
    
    setTimeout(initCategorySlider, 150);
    
    initDeveloperSignature();
    showDeveloperInfo();

    console.log('🌿 عطارة ومحامص الخزامي - تم التحميل بنجاح');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

if (window.DEV_MODE) {
    window.__app = {
        cart,
        addToCart,
        clearCart,
        CONFIG
    };
}