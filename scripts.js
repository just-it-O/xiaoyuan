// 初始化数据
if (typeof initTestData !== 'undefined') {
    initTestData();
} else {
    // 动态加载初始化数据脚本
    const script = document.createElement('script');
    script.src = 'init-data.js';
    document.head.appendChild(script);
}

// 获取当前用户
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let products = JSON.parse(localStorage.getItem('products')) || [];
let topProducts = JSON.parse(localStorage.getItem('topProducts')) || [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let users = JSON.parse(localStorage.getItem('users')) || [];
let merchants = JSON.parse(localStorage.getItem('merchants')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];

// 渲染商品列表
function renderProducts() {
    const productList = document.getElementById('productList');
    if (!productList) return;
    
    productList.innerHTML = '';
    
    products.forEach(product => {
        const productItem = document.createElement('div');
        productItem.className = 'product-item';
        productItem.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-img">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">¥${product.price.toFixed(2)}</p>
                <p class="product-merchant">商家: ${product.merchant}</p>
                <button class="add-to-cart" data-id="${product.id}">加入购物车</button>
            </div>
        `;
        
        productList.appendChild(productItem);
    });
    
    // 添加购物车事件监听
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', addToCart);
    });
}

// 添加商品到购物车
function addToCart(event) {
    const productId = parseInt(event.target.getAttribute('data-id'));
    const product = products.find(p => p.id === productId);
    
    if (product) {
        // 检查购物车中是否已存在该商品
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                ...product,
                quantity: 1
            });
        }
        
        // 保存到本地存储
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // 显示添加成功提示
        alert(`${product.name} 已添加到购物车！`);
        
        // 更新购物车数量显示
        updateCartCount();
    }
}

// 更新购物车数量显示
function updateCartCount() {
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const cartLink = document.querySelector('a[href="#cart"]');
    
    if (cartLink) {
        // 移除现有的数量显示
        const existingCount = cartLink.nextElementSibling;
        if (existingCount && existingCount.className === 'cart-count') {
            existingCount.remove();
        }
        
        // 添加新的数量显示
        if (cartCount > 0) {
            const countElement = document.createElement('span');
            countElement.className = 'cart-count';
            countElement.textContent = cartCount;
            cartLink.parentNode.insertBefore(countElement, cartLink.nextSibling);
        }
    }
}

// 渲染购物车
function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const totalPrice = document.getElementById('totalPrice');
    
    if (!cartItems || !totalPrice) return;
    
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; padding: 40px;">您的购物车是空的</p>';
        totalPrice.textContent = '0.00';
        return;
    }
    
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <h3 class="cart-item-name">${item.name}</h3>
                <p class="cart-item-price">¥${item.price.toFixed(2)} x ${item.quantity}</p>
                <p class="cart-item-merchant">商家: ${item.merchant}</p>
                <div class="cart-item-actions">
                    <button class="decrease-quantity" data-id="${item.id}">-</button>
                    <span>${item.quantity}</span>
                    <button class="increase-quantity" data-id="${item.id}">+</button>
                    <button class="remove-item" data-id="${item.id}">移除</button>
                </div>
            </div>
            <div class="cart-item-total">¥${itemTotal.toFixed(2)}</div>
        `;
        
        cartItems.appendChild(cartItem);
    });
    
    // 更新总价
    totalPrice.textContent = total.toFixed(2);
    
    // 添加购物车操作事件监听
    document.querySelectorAll('.decrease-quantity').forEach(button => {
        button.addEventListener('click', decreaseQuantity);
    });
    
    document.querySelectorAll('.increase-quantity').forEach(button => {
        button.addEventListener('click', increaseQuantity);
    });
    
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', removeItem);
    });
    
    // 添加结算按钮事件监听
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', checkout);
    }
}

// 减少商品数量
function decreaseQuantity(event) {
    const productId = parseInt(event.target.getAttribute('data-id'));
    const itemIndex = cart.findIndex(item => item.id === productId);
    
    if (itemIndex !== -1) {
        if (cart[itemIndex].quantity > 1) {
            cart[itemIndex].quantity -= 1;
        } else {
            cart.splice(itemIndex, 1);
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
        updateCartCount();
    }
}

// 增加商品数量
function increaseQuantity(event) {
    const productId = parseInt(event.target.getAttribute('data-id'));
    const itemIndex = cart.findIndex(item => item.id === productId);
    
    if (itemIndex !== -1) {
        cart[itemIndex].quantity += 1;
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
    }
}

// 从购物车移除商品
function removeItem(event) {
    const productId = parseInt(event.target.getAttribute('data-id'));
    const itemIndex = cart.findIndex(item => item.id === productId);
    
    if (itemIndex !== -1) {
        cart.splice(itemIndex, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
        updateCartCount();
    }
}

// 结算
function checkout() {
    if (!currentUser) {
        alert('请先登录！');
        window.location.href = 'login.html';
        return;
    }
    
    // 检查用户是否填写了寝室号
    if (!currentUser.dormitory) {
        const dormitory = prompt('请输入您的寝室号：');
        if (dormitory) {
            currentUser.dormitory = dormitory;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        } else {
            alert('请填写寝室号以完成订单！');
            return;
        }
    }
    
    // 模拟支付选择
    const paymentMethod = confirm('请选择支付方式：\n确定 - 微信支付\n取消 - 支付宝支付');
    
    // 模拟支付过程
    alert('正在跳转到支付页面...');
    
    // 模拟支付成功
    setTimeout(() => {
        alert('支付成功！您的订单已提交，商家将尽快为您配送。');
        
        // 清空购物车
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
        updateCartCount();
        
        // 跳转到订单列表页面
        window.location.href = 'user.html';
    }, 1500);
}

// 更新用户菜单显示
function updateUserMenu() {
    const loginBtn = document.getElementById('loginBtn');
    const userMenu = document.getElementById('userMenu');
    const username = document.getElementById('username');
    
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

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 渲染商品列表
    renderProducts();
    
    // 渲染购物车
    renderCart();
    
    // 更新购物车数量
    updateCartCount();
    
    // 更新用户菜单
    updateUserMenu();
    
    // 检查URL中是否包含购物车锚点
    if (window.location.hash === '#cart') {
        document.getElementById('cart')?.classList.remove('hidden');
    }
    
    // 添加导航链接事件监听
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', function(e) {
            const target = this.getAttribute('href');
            if (target === '#cart') {
                e.preventDefault();
                document.getElementById('cart')?.classList.remove('hidden');
                document.getElementById('products')?.classList.add('hidden');
                window.location.hash = 'cart';
            } else if (target === '#products') {
                e.preventDefault();
                document.getElementById('products')?.classList.remove('hidden');
                document.getElementById('cart')?.classList.add('hidden');
                window.location.hash = 'products';
            } else if (target === '#home') {
                e.preventDefault();
                document.getElementById('products')?.classList.remove('hidden');
                document.getElementById('cart')?.classList.add('hidden');
                window.location.hash = 'home';
            }
        });
    });
});