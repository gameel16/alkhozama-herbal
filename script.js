// ========================================================================
// DATA
// ========================================================================
const categories = [{
    id: 'herbs',
    title: 'الأعشاب',
    desc: 'أعشاب طبيعية عالية الجودة',
    image: 'photo/her1.jpg',
    units: ['جرام', 'كيلو']
}, {
    id: 'nuts',
    title: 'المكسرات',
    desc: 'مكسرات فاخرة طازجة',
    image: 'photo/her2.jpg',
    units: ['جرام', 'كيلو']
}, {
    id: 'coffee',
    title: 'القهوة',
    desc: 'بن محمص وقهوة عربية',
    image: 'photo/her3.jpg',
    units: ['جرام', 'كيلو']
}, {
    id: 'spices',
    title: 'البهارات',
    desc: 'بهارات ملونة وفريدة',
    image: 'photo/her4.jpg',
    units: ['جرام', 'كيلو']
}, {
    id: 'fragrance',
    title: 'العطورات والبخور',
    desc: 'بخور وعطور عربية أصيلة',
    image: 'photo/her5.jpg',
    units: ['عدد', 'جرام']
}, {
    id: 'other',
    title: 'طلبات أخرى',
    desc: 'طلبات خاصة حسب رغبتك',
    image: 'photo/her6.jpg',
    units: ['عدد', 'جرام', 'كيلو'],
    custom: true
}];

// ========================================================================
// STATE
// ========================================================================
let cart = [];
let currentCategory = null;

// ========================================================================
// DOM REFS
// ========================================================================
const grid = document.getElementById('categoriesGrid');
const modalOverlay = document.getElementById('productModal');
const modalClose = document.getElementById('modalClose');
const modalTitle = document.getElementById('modalTitle');
const modalSub = document.getElementById('modalSub');
const productName = document.getElementById('productName');
const productQty = document.getElementById('productQty');
const productUnit = document.getElementById('productUnit');
const categoryType = document.getElementById('categoryType');
const addToCartBtn = document.getElementById('addToCartBtn');
const directOrderBtn = document.getElementById('directOrderBtn');
const cartToggle = document.getElementById('cartToggle');
const cartClose = document.getElementById('cartClose');
const cartOverlay = document.getElementById('cartOverlay');
const cartPanel = document.getElementById('cartPanel');
const cartItems = document.getElementById('cartItems');
const cartBadge = document.getElementById('cartBadge');
const cartNotes = document.getElementById('cartNotes');
const confirmOrderBtn = document.getElementById('confirmOrderBtn');
const toast = document.getElementById('toast');
const toastMsg = document.getElementById('toastMsg');

// ========================================================================
// RENDER CATEGORIES
// ========================================================================
function renderCategories() {
    grid.innerHTML = '';
    categories.forEach(cat => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.dataset.id = cat.id;
        card.innerHTML = `
                    <div class="category-card-img">
                        <img src="${cat.image}" alt="${cat.title}" loading="lazy" />
                        <div class="overlay-icon"><i class="fas fa-plus-circle"></i></div>
                    </div>
                    <div class="category-card-body">
                        <h3>${cat.title}</h3>
                        <p>${cat.desc}</p>
                        <span class="arrow">اضغط للطلب <i class="fas fa-arrow-left"></i></span>
                    </div>
                `;
        card.addEventListener('click', () => openModal(cat));
        grid.appendChild(card);
    });
}

// ========================================================================
// MODAL
// ========================================================================
function openModal(cat) {
    currentCategory = cat;
    modalTitle.textContent = cat.title;
    modalSub.textContent = `أضف المنتج المطلوب من قسم ${cat.title}`;
    productName.value = '';
    productQty.value = 1;
    categoryType.value = cat.id;

    productUnit.innerHTML = '';
    let units = cat.units;
    if (cat.custom) {
        units = ['عدد', 'جرام', 'كيلو'];
    }
    units.forEach(u => {
        const opt = document.createElement('option');
        opt.value = u;
        opt.textContent = u;
        productUnit.appendChild(opt);
    });

    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});

// ========================================================================
// CART FUNCTIONS (إصدار مُصلح مع دمج المنتجات)
// ========================================================================

function addToCart(product, unit, quantity) {
    // تنظيف البيانات (إزالة المسافات الزائدة)
    const cleanProduct = product.trim();
    const cleanUnit = unit.trim();
    const qty = parseInt(quantity) || 1;

    // البحث عن منتج مطابق (مع تجاهل حالة الأحرف)
    const existing = cart.find(item => 
        item.product.toLowerCase() === cleanProduct.toLowerCase() && 
        item.unit === cleanUnit
    );

    if (existing) {
        existing.quantity += qty;
    } else {
        cart.push({ 
            product: cleanProduct, 
            unit: cleanUnit, 
            quantity: qty 
        });
    }

    updateCartUI();
    showToast(`تم إضافة ${qty} من ${cleanProduct} إلى السلة`);
    closeModal();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function updateQuantity(index, delta) {
    const item = cart[index];
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
        cart.splice(index, 1);
    }
    updateCartUI();
}

function updateCartUI() {
    // حساب إجمالي الكميات
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.textContent = totalItems;

    // تنظيف محتوى السلة
    cartItems.innerHTML = '';

    if (cart.length === 0) {
        cartItems.innerHTML = `<div class="cart-empty"><i class="fas fa-box-open"></i> السلة فارغة</div>`;
        return;
    }

    // عرض كل منتج مع الكمية والوحدة
    cart.forEach((item, idx) => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
                    <div class="cart-item-info">
                        <div class="name">${item.product}</div>
                        <div class="detail">${item.quantity} ${item.unit}</div>
                    </div>
                    <div class="cart-item-qty">
                        <button onclick="updateQuantity(${idx}, -1)">−</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateQuantity(${idx}, 1)">+</button>
                    </div>
                    <button class="cart-item-remove" onclick="removeFromCart(${idx})"><i class="fas fa-trash"></i></button>
                `;
        cartItems.appendChild(div);
    });
}

// ========================================================================
// TOAST
// ========================================================================
let toastTimeout;

function showToast(msg) {
    toastMsg.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ========================================================================
// CART PANEL TOGGLE
// ========================================================================
function openCart() {
    cartPanel.classList.add('open');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartPanel.classList.remove('open');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

cartToggle.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// ========================================================================
// MODAL BUTTONS
// ========================================================================
addToCartBtn.addEventListener('click', () => {
    const name = productName.value.trim();
    if (!name) {
        showToast('يرجى إدخال اسم المنتج');
        return;
    }
    const qty = parseInt(productQty.value) || 1;
    const unit = productUnit.value;
    addToCart(name, unit, qty);
});

directOrderBtn.addEventListener('click', () => {
    const name = productName.value.trim();
    if (!name) {
        showToast('يرجى إدخال اسم المنتج');
        return;
    }
    const qty = parseInt(productQty.value) || 1;
    const unit = productUnit.value;
    addToCart(name, unit, qty);
    setTimeout(() => {
        sendWhatsApp();
        closeCart();
    }, 300);
});

// ========================================================================
// SEND WHATSAPP (مع إفراغ السلة تلقائياً)
// ========================================================================
function sendWhatsApp() {
    if (cart.length === 0) {
        showToast('السلة فارغة، أضف منتجات أولاً');
        return;
    }

    const storeName = 'عطارة ومحامص الخزامى';
    const notes = cartNotes.value.trim() || 'لا توجد ملاحظات';
    const delivery = document.querySelector('input[name="delivery"]:checked')?.value || 'توصيل';

    let orderLines = cart.map(item => `- ${item.product} / ${item.quantity} / ${item.unit}`).join('\n');

    const message = `اسم المتجر: ${storeName}\nالطلبات:\n${orderLines}\nالملاحظات:\n${notes}\nطريقة الاستلام:\n${delivery}`;

    const encoded = encodeURIComponent(message);
    const phone = '966507287517';
    const url = `https://wa.me/${phone}?text=${encoded}`;

    // ===== إفراغ السلة قبل فتح الرابط =====
    cart = [];
    updateCartUI();
    showToast('✅ تم إرسال الطلب بنجاح! السلة فارغة الآن.');

    // فتح رابط واتساب في نافذة جديدة
    window.open(url, '_blank');
}

confirmOrderBtn.addEventListener('click', sendWhatsApp);

// ========================================================================
// INIT
// ========================================================================
renderCategories();
updateCartUI();

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        closeCart();
    }
});

console.log('✅ تم تحميل المتجر بنجاح!');
console.log('📌 عداد السلة يعرض مجموع الكميات، ويتم إفراغ السلة بعد تأكيد الطلب.');