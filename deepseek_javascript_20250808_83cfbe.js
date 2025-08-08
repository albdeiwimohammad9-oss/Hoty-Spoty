// متغيرات التطبيق
let currentUser = null;
let isAdmin = false;
let currentSlide = 0;
let slideInterval;

// تهيئة التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // عرض شاشة التحميل أولاً
    setTimeout(() => {
        document.getElementById('splash-screen').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('splash-screen').classList.add('hidden');
            checkAuthStatus();
        }, 500);
    }, 2000);
    
    // تحميل البيانات
    loadCategories();
    loadProducts();
    initSlider();
});

// التحقق من حالة المصادقة
function checkAuthStatus() {
    // في تطبيق حقيقي، هنا نتحقق من وجود جلسة أو token
    const loggedIn = localStorage.getItem('loggedIn');
    const userData = localStorage.getItem('userData');
    
    if (loggedIn && userData) {
        currentUser = JSON.parse(userData);
        isAdmin = currentUser.username === 'Mohammad1';
        showMainScreen();
    } else {
        showLoginScreen();
    }
}

// عرض شاشة تسجيل الدخول
function showLoginScreen() {
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('register-screen').classList.add('hidden');
    document.getElementById('main-screen').classList.add('hidden');
    document.getElementById('admin-panel').classList.add('hidden');
}

// عرض شاشة التسجيل
function showRegisterScreen() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('register-screen').classList.remove('hidden');
}

// عرض الشاشة الرئيسية
function showMainScreen() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('register-screen').classList.add('hidden');
    document.getElementById('main-screen').classList.remove('hidden');
    document.getElementById('admin-panel').classList.add('hidden');
    
    // تحديث اسم المستخدم في الشريط الجانبي
    if (currentUser) {
        document.getElementById('username-display').textContent = currentUser.name || 'مرحبا!';
    }
    
    // إظهار/إخفاء رابط الأدمن
    document.getElementById('admin-link').classList.toggle('hidden', !isAdmin);
    
    // بدء عرض الشرائح التلقائي
    startSlider();
}

// عرض لوحة التحكم (للأدمن)
function showAdminPanel() {
    document.getElementById('main-screen').classList.add('hidden');
    document.getElementById('admin-panel').classList.remove('hidden');
    stopSlider();
}

function hideAdminPanel() {
    document.getElementById('admin-panel').classList.add('hidden');
    document.getElementById('main-screen').classList.remove('hidden');
    startSlider();
}

// تسجيل الدخول
function login() {
    const phone = '+962' + document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    
    // التحقق من الحقول المطلوبة
    if (!phone || !password) {
        alert('الرجاء إدخال رقم الهاتف وكلمة المرور');
        return;
    }
    
    // في تطبيق حقيقي، هنا نتحقق من صحة البيانات مع الخادم
    if (phone === '+9625608199' && password === '5608199') {
        // تسجيل دخول الأدمن
        currentUser = {
            username: 'Mohammad1',
            name: 'Mohammad',
            phone: '+9625608199',
            isAdmin: true
        };
        isAdmin = true;
    } else {
        // تسجيل دخول مستخدم عادي (في تطبيق حقيقي، نتحقق من قاعدة البيانات)
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.phone === phone && u.password === password);
        
        if (!user) {
            alert('رقم الهاتف أو كلمة المرور غير صحيحة');
            return;
        }
        
        currentUser = user;
        isAdmin = false;
    }
    
    // حفظ حالة تسجيل الدخول
    localStorage.setItem('loggedIn', 'true');
    localStorage.setItem('userData', JSON.stringify(currentUser));
    
    showMainScreen();
}

// التسجيل
function register() {
    const name = document.getElementById('reg-name').value;
    const phone = '+962' + document.getElementById('reg-phone').value;
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;
    
    // التحقق من الحقول المطلوبة
    if (!name || !phone || !password || !confirmPassword) {
        alert('الرجاء تعبئة جميع الحقول');
        return;
    }
    
    if (password !== confirmPassword) {
        alert('كلمة المرور غير متطابقة');
        return;
    }
    
    if (password.length < 6) {
        alert('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        return;
    }
    
    // في تطبيق حقيقي، نتحقق من عدم وجود رقم الهاتف مسبقاً
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userExists = users.some(u => u.phone === phone);
    
    if (userExists) {
        alert('رقم الهاتف مسجل مسبقاً');
        return;
    }
    
    // إنشاء حساب جديد
    const newUser = {
        id: Date.now().toString(),
        username: phone,
        name: name,
        phone: phone,
        password: password,
        isAdmin: false,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    alert('تم إنشاء الحساب بنجاح، يمكنك تسجيل الدخول الآن');
    showLoginScreen();
}

// تسجيل الخروج
function logout() {
    localStorage.removeItem('loggedIn');
    localStorage.removeItem('userData');
    currentUser = null;
    isAdmin = false;
    showLoginScreen();
}

// تبديل عرض كلمة المرور
function togglePasswordVisibility() {
    const passwordInput = document.getElementById('password');
    const icon = document.querySelector('.toggle-password');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

function toggleRegPasswordVisibility() {
    const passwordInput = document.getElementById('reg-password');
    const icon = document.querySelectorAll('.toggle-password')[1];
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

function toggleRegConfirmPasswordVisibility() {
    const passwordInput = document.getElementById('reg-confirm-password');
    const icon = document.querySelectorAll('.toggle-password')[2];
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// إدارة الشريط الجانبي
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// عرض الشرائح
function initSlider() {
    const slider = document.getElementById('slider');
    const dotsContainer = document.getElementById('slider-dots');
    
    // بيانات الشرائح (في تطبيق حقيقي، تأتي من قاعدة البيانات)
    const slides = [
        {
            title: 'خصم 50% على الأجهزة الإلكترونية',
            description: 'عروض لفترة محدودة',
            image: 'url(images/slide1.jpg)'
        },
        {
            title: 'عروض الأزياء الصيفية',
            description: 'خصومات تصل إلى 70%',
            image: 'url(images/slide2.jpg)'
        },
        {
            title: 'عروض خاصة على الأثاث',
            description: 'لمدة 3 أيام فقط',
            image: 'url(images/slide3.jpg)'
        }
    ];
    
    // إنشاء الشرائح
    slides.forEach((slide, index) => {
        const slideElement = document.createElement('div');
        slideElement.className = 'slide';
        slideElement.style.backgroundImage = slide.image;
        slideElement.innerHTML = `
            <div class="slide-content">
                <h3>${slide.title}</h3>
                <p>${slide.description}</p>
            </div>
        `;
        slider.appendChild(slideElement);
        
        // إنشاء نقاط التحكم
        const dot = document.createElement('div');
        dot.className = 'dot';
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
    });
    
    // عرض الشريحة الأولى
    document.querySelectorAll('.slide')[0].classList.add('active');
    document.querySelectorAll('.dot')[0].classList.add('active');
}

function startSlider() {
    stopSlider();
    slideInterval = setInterval(nextSlide, 5000);
}

function stopSlider() {
    if (slideInterval) {
        clearInterval(slideInterval);
    }
}

function nextSlide() {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    
    currentSlide = (currentSlide + 1) % slides.length;
    
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
}

function goToSlide(index) {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    
    currentSlide = index;
    
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
    
    // إعادة تشغيل العداد
    startSlider();
}

// تحميل الأقسام
function loadCategories() {
    const categoriesGrid = document.getElementById('categories-grid');
    
    // بيانات الأقسام (في تطبيق حقيقي، تأتي من قاعدة البيانات)
    const categories = [
        { id: 1, name: 'إلكترونيات', icon: 'fas fa-laptop' },
        { id: 2, name: 'أزياء', icon: 'fas fa-tshirt' },
        { id: 3, name: 'منزلية', icon: 'fas fa-home' },
        { id: 4, name: 'أطفال', icon: 'fas fa-baby' },
        { id: 5, name: 'تجميل', icon: 'fas fa-spa' },
        { id: 6, name: 'أطعمة', icon: 'fas fa-utensils' }
    ];
    
    // مسح المحتوى الحالي
    categoriesGrid.innerHTML = '';
    
    // إضافة الأقسام
    categories.forEach(category => {
        const categoryElement = document.createElement('div');
        categoryElement.className = 'category-card';
        categoryElement.innerHTML = `
            <div class="category-icon">
                <i class="${category.icon}"></i>
            </div>
            <div class="category-name">${category.name}</div>
        `;
        categoryElement.addEventListener('click', () => showCategoryProducts(category.id));
        categoriesGrid.appendChild(categoryElement);
    });
}

// تحميل المنتجات
function loadProducts() {
    const productsGrid = document.getElementById('products-grid');
    
    // بيانات المنتجات (في تطبيق حقيقي، تأتي من قاعدة البيانات)
    const products = [
        {
            id: 1,
            title: 'هاتف ذكي - موديل 2023',
            description: 'أحدث هاتف ذكي بمواصفات عالية',
            price: 299.99,
            discount: 20,
            category: 1,
            image: 'images/product1.jpg',
            isNew: true
        },
        {
            id: 2,
            title: 'حذاء رياضي - مقاس 42',
            description: 'حذاء رياضي مريح للجري',
            price: 59.99,
            discount: 30,
            category: 2,
            image: 'images/product2.jpg'
        },
        {
            id: 3,
            title: 'ساعة ذكية - لون أسود',
            description: 'ساعة ذكية مع شاشة لمس',
            price: 149.99,
            discount: 15,
            category: 1,
            image: 'images/product3.jpg'
        },
        {
            id: 4,
            title: 'عطر رجالي - 100 مل',
            description: 'عطر برائحة مميزة ودائمة',
            price: 39.99,
            discount: 10,
            category: 5,
            image: 'images/product4.jpg',
            isNew: true
        }
    ];
    
    // مسح المحتوى الحالي
    productsGrid.innerHTML = '';
    
    // إضافة المنتجات
    products.forEach(product => {
        const discountPrice = product.price * (1 - product.discount / 100);
        
        const productElement = document.createElement('div');
        productElement.className = 'product-card';
        productElement.innerHTML = `
            ${product.isNew ? '<div class="product-badge">جديد</div>' : ''}
            <img src="${product.image}" alt="${product.title}" class="product-image">
            <div class="product-info">
                <h3 class="product-title">${product.title}</h3>
                <div class="product-price">
                    <span class="current-price">${discountPrice.toFixed(2)} د.أ</span>
                    <span class="original-price">${product.price.toFixed(2)} د.أ</span>
                    <span class="discount-percent">${product.discount}%</span>
                </div>
                <div class="product-actions">
                    <button class="add-to-fav"><i class="far fa-heart"></i></button>
                    <button class="add-to-cart"><i class="fas fa-cart-plus"></i></button>
                </div>
            </div>
        `;
        
        // إضافة حدث إلى زر الإعجاب
        const favBtn = productElement.querySelector('.add-to-fav');
        favBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            this.innerHTML = '<i class="fas fa-heart"></i>';
            this.classList.add('favorited');
            addToFavorites(product.id);
        });
        
        // إضافة حدث إلى زر السلة
        const cartBtn = productElement.querySelector('.add-to-cart');
        cartBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            addToCart(product.id);
        });
        
        // إضافة حدث لعرض تفاصيل المنتج
        productElement.addEventListener('click', () => showProductDetails(product.id));
        
        productsGrid.appendChild(productElement);
    });
}

// عرض تفاصيل المنتج
function showProductDetails(productId) {
    // في تطبيق حقيقي، نفتح شاشة تفاصيل المنتج
    alert('عرض تفاصيل المنتج: ' + productId);
}

// عرض منتجات قسم معين
function showCategoryProducts(categoryId) {
    // في تطبيق حقيقي، نفتح شاشة عرض المنتجات حسب القسم
    alert('عرض منتجات القسم: ' + categoryId);
}

// إضافة إلى المفضلة
function addToFavorites(productId) {
    if (!currentUser) {
        showLoginScreen();
        return;
    }
    
    // في تطبيق حقيقي، نحفظ المفضلة في قاعدة البيانات
    let favorites = JSON.parse(localStorage.getItem('favorites')) || {};
    if (!favorites[currentUser.id]) {
        favorites[currentUser.id] = [];
    }
    
    if (!favorites[currentUser.id].includes(productId)) {
        favorites[currentUser.id].push(productId);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        showNotification('تمت الإضافة إلى المفضلة');
    }
}

// إضافة إلى السلة
function addToCart(productId) {
    if (!currentUser) {
        showLoginScreen();
        return;
    }
    
    // في تطبيق حقيقي، نحفظ السلة في قاعدة البيانات
    let cart = JSON.parse(localStorage.getItem('cart')) || {};
    if (!cart[currentUser.id]) {
        cart[currentUser.id] = {};
    }
    
    if (cart[currentUser.id][productId]) {
        cart[currentUser.id][productId]++;
    } else {
        cart[currentUser.id][productId] = 1;
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // تحديث عدد العناصر في السلة
    updateCartBadge();
    showNotification('تمت الإضافة إلى سلة التسوق');
}

// تحديث عدد العناصر في السلة
function updateCartBadge() {
    if (!currentUser) return;
    
    let cart = JSON.parse(localStorage.getItem('cart')) || {};
    const userCart = cart[currentUser.id] || {};
    const itemCount = Object.values(userCart).reduce((sum, qty) => sum + qty, 0);
    
    document.getElementById('cart-badge').textContent = itemCount;
}

// عرض الإشعارات
function showNotifications() {
    // في تطبيق حقيقي، نفتح شاشة الإشعارات
    alert('عرض الإشعارات');
}

// إظهار إشعار
function showNotification(message) {
    // في تطبيق حقيقي، نستخدم API الإشعارات
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Hoty Spoty', { body: message });
    } else {
        // بديل إذا لم تكن الإشعارات متاحة
        const notification = document.createElement('div');
        notification.className = 'notification-toast';
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// طلب إذن الإشعارات
function requestNotificationPermission() {
    if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                console.log('تم منح إذن الإشعارات');
            }
        });
    }
}

// إدارة لوحة التحكم
function showAddProductForm() {
    document.getElementById('add-product-form').classList.remove('hidden');
}

function hideAddProductForm() {
    document.getElementById('add-product-form').classList.add('hidden');
}

function addNewProduct() {
    const name = document.getElementById('product-name').value;
    const description = document.getElementById('product-description').value;
    const price = parseFloat(document.getElementById('product-price').value);
    const discount = parseInt(document.getElementById('product-discount').value);
    const category = document.getElementById('product-category').value;
    const image = document.getElementById('product-image').files[0];
    
    if (!name || !description || !price || !category) {
        alert('الرجاء تعبئة جميع الحقول المطلوبة');
        return;
    }
    
    // في تطبيق حقيقي، نرسل البيانات إلى الخادم
    alert('تمت إضافة المنتج بنجاح');
    hideAddProductForm();
    loadProducts();
}

function showManageProducts() {
    alert('فتح شاشة إدارة المنتجات');
}

function showManageOffers() {
    alert('فتح شاشة إدارة العروض');
}

function showManageCategories() {
    alert('فتح شاشة إدارة الأقسام');
}

function showManageUsers() {
    alert('فتح شاشة إدارة المستخدمين');
}

function showStatistics() {
    alert('فتح شاشة الإحصائيات');
}

// عرض الشاشات المختلفة
function showHomeView() {
    // في تطبيق حقيقي، نحدث المحتوى حسب الشاشة
    document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelectorAll('.bottom-nav .nav-item')[0].classList.add('active');
}

function showCategoriesView() {
    document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelectorAll('.bottom-nav .nav-item')[1].classList.add('active');
}

function showOffersView() {
    document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelectorAll('.bottom-nav .nav-item')[2].classList.add('active');
}

function showFavoritesView() {
    alert('فتح شاشة المفضلة');
}

function showCartView() {
    alert('فتح شاشة سلة التسوق');
}

function showProfileView() {
    document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelectorAll('.bottom-nav .nav-item')[3].classList.add('active');
    alert('فتح شاشة الملف الشخصي');
}

function showSettingsView() {
    alert('فتح شاشة الإعدادات');
}

// طلب إذن الإشعارات عند تحميل الصفحة
if ('Notification' in window) {
    Notification.requestPermission();
}