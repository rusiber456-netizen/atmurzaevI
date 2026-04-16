// ===== КОНСТАНТЫ И КЛЮЧИ LOCALSTORAGE =====
const STORAGE_USERS = 'toyShop_users';
const STORAGE_ORDERS = 'toyShop_orders';
const STORAGE_CURRENT_USER = 'toyShop_currentUser';

// ===== ИНИЦИАЛИЗАЦИЯ ДАННЫХ =====
if (!localStorage.getItem(STORAGE_USERS)) {
    localStorage.setItem(STORAGE_USERS, JSON.stringify([]));
}
if (!localStorage.getItem(STORAGE_ORDERS)) {
    localStorage.setItem(STORAGE_ORDERS, JSON.stringify([]));
}

// ===== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =====
function getUsers() {
    return JSON.parse(localStorage.getItem(STORAGE_USERS)) || [];
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
}

function getOrders() {
    return JSON.parse(localStorage.getItem(STORAGE_ORDERS)) || [];
}

function saveOrders(orders) {
    localStorage.setItem(STORAGE_ORDERS, JSON.stringify(orders));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem(STORAGE_CURRENT_USER));
}

function setCurrentUser(user) {
    localStorage.setItem(STORAGE_CURRENT_USER, JSON.stringify(user));
}

function logout() {
    localStorage.removeItem(STORAGE_CURRENT_USER);
    window.location.href = 'login.html';
}

// ===== ОБНОВЛЕНИЕ UI (ШАПКА, МЕНЮ) =====
function updateUI() {
    const user = getCurrentUser();
    const userInfoDiv = document.getElementById('userInfo');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (userInfoDiv) {
        if (user) {
            userInfoDiv.innerHTML = `👤 ${user.fullName || user.login} | <a href="#" id="logoutLink" style="color: white;">Выход</a>`;
            const logoutLink = document.getElementById('logoutLink');
            if (logoutLink) {
                logoutLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    logout();
                });
            }
        } else {
            userInfoDiv.innerHTML = `<a href="login.html" style="color: white;">Войти</a> | <a href="register.html" style="color: white;">Регистрация</a>`;
        }
    }

    if (logoutBtn) {
        logoutBtn.style.display = user ? 'block' : 'none';
        if (user) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                logout();
            });
        }
    }

    // Обновление контента на странице заявок
    if (window.location.pathname.includes('orders.html')) {
        const authContent = document.getElementById('authContent');
        const guestContent = document.getElementById('guestContent');
        if (authContent && guestContent) {
            if (user) {
                authContent.style.display = 'block';
                guestContent.style.display = 'none';
                loadOrders();
            } else {
                authContent.style.display = 'none';
                guestContent.style.display = 'block';
            }
        }
    }
}

// ===== ЗАГРУЗКА И ОТОБРАЖЕНИЕ ЗАЯВОК =====
function loadOrders() {
    const user = getCurrentUser();
    if (!user) return;

    const orders = getOrders();
    const userOrders = orders.filter(o => o.userId === user.id);
    const ordersListDiv = document.getElementById('ordersList');

    if (ordersListDiv) {
        if (userOrders.length === 0) {
            ordersListDiv.innerHTML = '<p>У вас пока нет заявок.</p>';
            return;
        }

        let html = '';
        userOrders.reverse().forEach(order => {
            html += `
                <div class="orders-list-item">
                    <p><strong>Услуга:</strong> ${getServiceName(order.serviceType)}</p>
                    <p><strong>Адрес:</strong> ${order.address}</p>
                    <p><strong>Дата и время:</strong> ${order.desiredDate} в ${order.desiredTime}</p>
                    <p><strong>Оплата:</strong> ${order.paymentType === 'cash' ? 'Наличные' : 'Карта'}</p>
                    <p><strong>Статус:</strong> <span style="color: orange;">В обработке</span></p>
                    <p><small>Создана: ${new Date(order.createdAt).toLocaleString()}</small></p>
                </div>
            `;
        });
        ordersListDiv.innerHTML = html;
    }
}

function getServiceName(type) {
    const services = {
        'delivery': 'Доставка игрушек',
        'wrapping': 'Подарочная упаковка',
        'assembly': 'Сборка конструктора',
        'consultation': 'Консультация'
    };
    return services[type] || type;
}

// ===== ОБРАБОТЧИК РЕГИСТРАЦИИ =====
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const login = document.getElementById('login').value.trim();
        const password = document.getElementById('password').value;
        const fullName = document.getElementById('fullName').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const email = document.getElementById('email').value.trim();
        const messageDiv = document.getElementById('formMessage');
        const loginError = document.getElementById('loginError');

        // Валидация
        if (password.length < 6) {
            messageDiv.className = 'message error';
            messageDiv.textContent = 'Пароль должен быть не менее 6 символов';
            return;
        }

        const users = getUsers();
        
        // Проверка уникальности логина
        if (users.some(u => u.login === login)) {
            if (loginError) {
                loginError.textContent = 'Этот логин уже занят';
            } else {
                messageDiv.className = 'message error';
                messageDiv.textContent = 'Пользователь с таким логином уже существует';
            }
            return;
        } else {
            if (loginError) loginError.textContent = '';
        }

        // Создание пользователя
        const newUser = {
            id: Date.now(),
            login,
            password, // В реальном проекте нужно хешировать, но для демо LocalStorage ок
            fullName,
            phone,
            email
        };

        users.push(newUser);
        saveUsers(users);
        
        messageDiv.className = 'message success';
        messageDiv.textContent = 'Регистрация успешна! Перенаправление на вход...';
        
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    });
}

// ===== ОБРАБОТЧИК АВТОРИЗАЦИИ =====
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const login = document.getElementById('login').value.trim();
        const password = document.getElementById('password').value;
        const messageDiv = document.getElementById('loginMessage');

        const users = getUsers();
        const user = users.find(u => u.login === login && u.password === password);

        if (user) {
            setCurrentUser(user);
            messageDiv.className = 'message success';
            messageDiv.textContent = 'Вход выполнен! Перенаправление...';
            setTimeout(() => {
                window.location.href = 'orders.html';
            }, 1000);
        } else {
            messageDiv.className = 'message error';
            messageDiv.textContent = 'Неверный логин или пароль';
        }
    });
}

// ===== ОБРАБОТЧИК СОЗДАНИЯ ЗАЯВКИ =====
const orderForm = document.getElementById('orderForm');
if (orderForm) {
    // Предзаполнение телефона из профиля
    const user = getCurrentUser();
    if (user) {
        const phoneInput = document.getElementById('contactPhone');
        if (phoneInput) phoneInput.value = user.phone || '';
    }

    orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const user = getCurrentUser();
        if (!user) {
            alert('Необходимо авторизоваться');
            return;
        }

        const address = document.getElementById('address').value.trim();
        const contactPhone = document.getElementById('contactPhone').value.trim();
        const desiredDate = document.getElementById('desiredDate').value;
        const desiredTime = document.getElementById('desiredTime').value;
        const serviceType = document.getElementById('serviceType').value;
        const paymentType = document.querySelector('input[name="paymentType"]:checked').value;
        const messageDiv = document.getElementById('orderMessage');

        const orders = getOrders();
        
        const newOrder = {
            id: Date.now(),
            userId: user.id,
            address,
            contactPhone,
            desiredDate,
            desiredTime,
            serviceType,
            paymentType,
            createdAt: new Date().toISOString()
        };

        orders.push(newOrder);
        saveOrders(orders);

        messageDiv.className = 'message success';
        messageDiv.textContent = 'Заявка успешно создана!';
        
        orderForm.reset();
        // Восстанавливаем телефон
        document.getElementById('contactPhone').value = user.phone || '';
        // Устанавливаем дату по умолчанию на завтра
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        document.getElementById('desiredDate').value = tomorrow.toISOString().split('T')[0];
        
        loadOrders(); // Обновляем список
    });

    // Установка минимальной даты (сегодня)
    const dateInput = document.getElementById('desiredDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
        // По умолчанию завтра
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.value = tomorrow.toISOString().split('T')[0];
    }
}

// ===== ЗАПУСК ОБНОВЛЕНИЯ UI ПРИ ЗАГРУЗКЕ =====
document.addEventListener('DOMContentLoaded', () => {
    updateUI();
    
    // Если пользователь авторизован и пытается зайти на логин/регистрацию — редирект
    const user = getCurrentUser();
    const path = window.location.pathname;
    if (user && (path.includes('login.html') || path.includes('register.html'))) {
        window.location.href = 'orders.html';
    }
});