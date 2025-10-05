// 获取当前用户
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let users = JSON.parse(localStorage.getItem('users')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let merchants = JSON.parse(localStorage.getItem('merchants')) || [];
let products = JSON.parse(localStorage.getItem('products')) || [];

// DOM元素
const loginBtn = document.getElementById('loginBtn');
const userMenu = document.getElementById('userMenu');
const username = document.getElementById('username');
const logoutBtn = document.getElementById('logoutBtn');
const cartItems = document.getElementById('cartItems');
const cartSummary = document.getElementById('cartSummary');
const subtotal = document.getElementById('subtotal');
const total = document.getElementById('total');
const paymentMethods = document.getElementById('paymentMethods');
const checkoutSection = document.getElementById('checkoutSection');
const emptyCart = document.getElementById('emptyCart');
const checkoutBtn = document.getElementById('checkoutBtn');
const paymentOptions = document.querySelectorAll('.payment-option');

// 更新用户菜单显示
function updateUserMenu() {
    if (loginBtn && userMenu && username) {
        if (currentUser) {
            loginBtn.classList.add('hidden');
            userMenu.classList.remove('hidden');
            username.textContent = currentUser.username;
        } else {
            loginBtn.classList.remove('hidden');
            userMenu.classList.add('hidden');
        }
    }
}

// 注销登录
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUserMenu();
    window.location.href = 'index.html';
}

// 渲染购物车
function renderCart() {
    // 如果购物车为空
    if (cart.length === 0) {
        cartItems.innerHTML = '';
        cartSummary.classList.add('hidden');
        paymentMethods.classList.add('hidden');
        checkoutSection.classList.add('hidden');
        emptyCart.classList.remove('hidden');
        return;
    }
    
    // 如果购物车不为空
    cartItems.innerHTML = '';
    emptyCart.classList.add('hidden');
    cartSummary.classList.remove('hidden');
    paymentMethods.classList.remove('hidden');
    checkoutSection.classList.remove('hidden');
    
    // 按商家分组显示商品
    const groupedCart = {};
    
    cart.forEach(item => {
        if (!groupedCart[item.merchant]) {
            groupedCart[item.merchant] = [];
        }
        groupedCart[item.merchant].push(item);
    });
    
    // 渲染每个商家的商品
    for (const merchant in groupedCart) {
        // 创建商家标题
        const merchantHeader = document.createElement('div');
        merchantHeader.className = 'merchant-header';
        merchantHeader.innerHTML = `<h3>${merchant}</h3>`;
        cartItems.appendChild(merchantHeader);
        
        // 渲染该商家的商品
        groupedCart[merchant].forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            
            cartItem.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <div class="cart-item-header">
                        <div>
                            <h4 class="cart-item-name">${item.name}</h4>
                            <p class="cart-item-merchant">${item.merchant}</p>
                        </div>
                        <span class="cart-item-price">¥${item.price.toFixed(2)}</span>
                    </div>
                    <div class="cart-item-actions">
                        <div class="quantity-control">
                            <button class="quantity-btn decrease-btn" data-id="${item.id}">-</button>
                            <span class="quantity-value">${item.quantity}</span>
                            <button class="quantity-btn increase-btn" data-id="${item.id}">+</button>
                        </div>
                        <button class="remove-btn" data-id="${item.id}">删除</button>
                    </div>
                </div>
            `;
            
            cartItems.appendChild(cartItem);
        });
    }
    
    // 计算并显示总价
    calculateTotal();
    
    // 添加事件监听
    addEventListeners();
}

// 添加事件监听
function addEventListeners() {
    // 增加数量按钮
    document.querySelectorAll('.increase-btn').forEach(button => {
        button.addEventListener('click', increaseQuantity);
    });
    
    // 减少数量按钮
    document.querySelectorAll('.decrease-btn').forEach(button => {
        button.addEventListener('click', decreaseQuantity);
    });
    
    // 删除按钮
    document.querySelectorAll('.remove-btn').forEach(button => {
        button.addEventListener('click', removeItem);
    });
    
    // 支付方式选择
    paymentOptions.forEach(option => {
        option.addEventListener('click', function() {
            // 移除所有选中状态
            paymentOptions.forEach(opt => opt.classList.remove('selected'));
            // 添加当前选中状态
            this.classList.add('selected');
            // 选中对应的radio按钮
            this.querySelector('input[type="radio"]').checked = true;
        });
    });
    
    // 提交订单按钮
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', checkout);
    }
}

// 增加商品数量
function increaseQuantity(event) {
    const productId = event.target.getAttribute('data-id');
    const cartItem = cart.find(item => item.id === productId);
    
    if (cartItem) {
        // 检查商品库存
        const product = products.find(p => p.id === productId);
        if (product && cartItem.quantity >= product.stock) {
            alert('商品库存不足！');
            return;
        }
        
        cartItem.quantity++;
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
    }
}

// 减少商品数量
function decreaseQuantity(event) {
    const productId = event.target.getAttribute('data-id');
    const cartItem = cart.find(item => item.id === productId);
    
    if (cartItem) {
        cartItem.quantity--;
        
        // 如果数量为0，从购物车中移除
        if (cartItem.quantity <= 0) {
            removeItemFromCart(productId);
        } else {
            localStorage.setItem('cart', JSON.stringify(cart));
        }
        
        renderCart();
    }
}

// 删除商品
function removeItem(event) {
    const productId = event.target.getAttribute('data-id');
    removeItemFromCart(productId);
    renderCart();
}

// 从购物车中移除商品
function removeItemFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
}

// 计算总价
function calculateTotal() {
    let totalPrice = 0;
    
    cart.forEach(item => {
        totalPrice += item.price * item.quantity;
    });
    
    subtotal.textContent = `¥${totalPrice.toFixed(2)}`;
    total.textContent = `¥${totalPrice.toFixed(2)}`;
}

// 提交订单
function checkout() {
    // 检查用户是否已登录
    if (!currentUser) {
        alert('请先登录！');
        window.location.href = 'login.html';
        return;
    }
    
    // 检查购物车是否为空
    if (cart.length === 0) {
        alert('购物车为空，无法提交订单！');
        return;
    }
    
    // 检查用户是否已填写寝室号
    const currentUserData = users.find(user => user.username === currentUser.username);
    if (!currentUserData || !currentUserData.dormitory) {
        if (confirm('您还没有填写寝室号，是否现在去填写？')) {
            window.location.href = 'user.html';
        }
        return;
    }
    
    // 检查商品库存
    for (const item of cart) {
        const product = products.find(p => p.id === item.id);
        if (product && item.quantity > product.stock) {
            alert(`${product.name} 库存不足！当前库存：${product.stock}`);
            return;
        }
    }
    
    // 获取选中的支付方式
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    
    // 创建订单
    // 按商家分组创建订单
    const groupedCart = {};
    
    cart.forEach(item => {
        if (!groupedCart[item.merchant]) {
            groupedCart[item.merchant] = [];
        }
        groupedCart[item.merchant].push(item);
    });
    
    // 为每个商家创建一个订单
    for (const merchant in groupedCart) {
        const order = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            username: currentUser.username,
            merchant: merchant,
            products: groupedCart[merchant].map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity
            })),
            dormitory: currentUserData.dormitory,
            userPhone: currentUserData.phone || '',
            status: 'pending', // pending, paid, processing, delivered, cancelled
            paymentMethod: paymentMethod,
            orderTime: new Date().toISOString()
        };
        
        // 添加到订单列表
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // 更新商品库存
        order.products.forEach(product => {
            const productIndex = products.findIndex(p => p.id === product.id);
            if (productIndex !== -1) {
                products[productIndex].stock -= product.quantity;
                localStorage.setItem('products', JSON.stringify(products));
            }
        });
    }
    
    // 清空购物车
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // 模拟支付
    setTimeout(() => {
        // 将所有待支付的订单标记为已支付
        orders = orders.map(order => {
            if (order.username === currentUser.username && order.status === 'pending') {
                return { ...order, status: 'paid' };
            }
            return order;
        });
        localStorage.setItem('orders', JSON.stringify(orders));
        
        alert('订单已提交并支付成功！');
        window.location.href = 'user.html';
    }, 1500);
}

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    updateUserMenu();
    renderCart();
    
    // 添加注销登录事件监听
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
});