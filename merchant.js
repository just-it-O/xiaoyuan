// 获取当前用户
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let merchants = JSON.parse(localStorage.getItem('merchants')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let products = JSON.parse(localStorage.getItem('products')) || [];

// DOM元素
const loginBtn = document.getElementById('loginBtn');
const userMenu = document.getElementById('userMenu');
const username = document.getElementById('username');
const merchantStoreName = document.getElementById('merchantStoreName');
const merchantStoreDescription = document.getElementById('merchantStoreDescription');
const merchantContactPerson = document.getElementById('merchantContactPerson');
const merchantContactPhone = document.getElementById('merchantContactPhone');
const merchantAddress = document.getElementById('merchantAddress');
const merchantPayTime = document.getElementById('merchantPayTime');
const merchantExpireTime = document.getElementById('merchantExpireTime');
const merchantOrderList = document.getElementById('merchantOrderList');
const merchantProductList = document.getElementById('merchantProductList');
const addProductBtn = document.getElementById('addProductBtn');
const addProductForm = document.getElementById('addProductForm');
const cancelAddProductBtn = document.getElementById('cancelAddProductBtn');
const submitProductBtn = document.getElementById('submitProductBtn');
const totalOrders = document.getElementById('totalOrders');
const totalSales = document.getElementById('totalSales');
const pendingOrders = document.getElementById('pendingOrders');
const totalProducts = document.getElementById('totalProducts');

// 当前商家信息
let currentMerchant = null;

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

// 检查用户是否已登录且为商家
function checkMerchantPermission() {
    if (!currentUser) {
        alert('请先登录！');
        window.location.href = 'login.html';
        return false;
    }
    
    if (currentUser.role !== 'merchant') {
        alert('您不是商家，无权访问此页面！');
        window.location.href = 'index.html';
        return false;
    }
    
    // 获取当前商家信息
    currentMerchant = merchants.find(m => m.username === currentUser.username);
    
    if (!currentMerchant) {
        alert('商家信息不存在！');
        window.location.href = 'index.html';
        return false;
    }
    
    return true;
}

// 显示商家信息
function showMerchantInfo() {
    if (!currentMerchant) return;
    
    merchantStoreName.textContent = currentMerchant.storeName;
    merchantStoreDescription.textContent = currentMerchant.storeDescription;
    merchantContactPerson.textContent = currentMerchant.contactPerson;
    merchantContactPhone.textContent = currentMerchant.contactPhone;
    merchantAddress.textContent = currentMerchant.address;
    
    // 格式化时间
    if (currentMerchant.payTime) {
        const payDate = new Date(currentMerchant.payTime);
        merchantPayTime.textContent = payDate.toLocaleString('zh-CN');
    }
    
    if (currentMerchant.expireTime) {
        const expireDate = new Date(currentMerchant.expireTime);
        merchantExpireTime.textContent = expireDate.toLocaleString('zh-CN');
    }
}

// 显示商家的订单列表
function showMerchantOrders() {
    if (!currentMerchant) return;
    
    // 获取当前商家的订单
    const merchantOrders = orders.filter(order => order.merchant === currentMerchant.storeName);
    
    if (merchantOrders.length === 0) {
        merchantOrderList.innerHTML = `
            <div class="empty-orders">
                <p>暂无订单记录</p>
            </div>
        `;
        return;
    }
    
    merchantOrderList.innerHTML = '';
    
    // 按时间倒序排序订单
    merchantOrders.sort((a, b) => new Date(b.orderTime) - new Date(a.orderTime));
    
    merchantOrders.forEach(order => {
        const orderItem = document.createElement('div');
        orderItem.className = 'order-item';
        
        // 格式化订单时间
        const orderDate = new Date(order.orderTime);
        const formattedDate = orderDate.toLocaleString('zh-CN');
        
        // 计算订单总价
        let totalPrice = 0;
        let productsHtml = '';
        
        order.products.forEach(product => {
            const itemTotal = product.price * product.quantity;
            totalPrice += itemTotal;
            
            productsHtml += `
                <div class="order-product">
                    <div class="order-product-name">${product.name}</div>
                    <div class="order-product-price">¥${product.price.toFixed(2)}</div>
                    <div class="order-product-quantity">x ${product.quantity}</div>
                </div>
            `;
        });
        
        // 订单状态样式
        let statusClass = '';
        let statusText = '';
        let actionButtonHtml = '';
        
        switch (order.status) {
            case 'pending':
                statusClass = 'bg-warning text-white';
                statusText = '待支付';
                break;
            case 'paid':
                statusClass = 'bg-info text-white';
                statusText = '已支付';
                actionButtonHtml = `<button class="process-order-btn" data-id="${order.id}">开始配送</button>`;
                break;
            case 'processing':
                statusClass = 'bg-primary text-white';
                statusText = '处理中';
                actionButtonHtml = `<button class="process-order-btn" data-id="${order.id}">标记为已送达</button>`;
                break;
            case 'delivered':
                statusClass = 'bg-success text-white';
                statusText = '已送达';
                break;
            case 'cancelled':
                statusClass = 'bg-danger text-white';
                statusText = '已取消';
                break;
            default:
                statusClass = 'bg-secondary text-white';
                statusText = '未知状态';
        }
        
        orderItem.innerHTML = `
            <div class="order-header">
                <div class="order-id">订单号：${order.id}</div>
                <div class="order-status ${statusClass}">${statusText}</div>
            </div>
            <div class="order-products">
                ${productsHtml}
            </div>
            <div class="order-footer">
                <div class="order-user-info">
                    客户：${order.username} | 寝室：${order.dormitory} | 电话：${order.userPhone}
                </div>
                <div class="order-total">总价：¥${totalPrice.toFixed(2)}</div>
            </div>
            <div class="order-time">下单时间：${formattedDate}</div>
            ${actionButtonHtml ? `<div class="order-actions">${actionButtonHtml}</div>` : ''}
        `;
        
        merchantOrderList.appendChild(orderItem);
    });
    
    // 添加订单操作事件监听
    document.querySelectorAll('.process-order-btn').forEach(button => {
        button.addEventListener('click', processOrder);
    });
}

// 处理订单
function processOrder(event) {
    const orderId = event.target.getAttribute('data-id');
    const orderIndex = orders.findIndex(order => order.id === orderId);
    
    if (orderIndex !== -1) {
        const order = orders[orderIndex];
        
        if (order.status === 'paid') {
            // 开始配送
            order.status = 'processing';
            alert('订单已标记为处理中，开始配送！');
        } else if (order.status === 'processing') {
            // 标记为已送达
            order.status = 'delivered';
            alert('订单已标记为已送达！');
        }
        
        // 更新订单
        orders[orderIndex] = order;
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // 重新加载订单列表
        showMerchantOrders();
        updateStats();
    }
}

// 显示商家的商品列表
function showMerchantProducts() {
    if (!currentMerchant) return;
    
    // 获取当前商家的商品
    const merchantProducts = products.filter(product => product.merchant === currentMerchant.storeName);
    
    if (merchantProducts.length === 0) {
        merchantProductList.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #666;">
                <p>暂无商品，请添加商品</p>
            </div>
        `;
        return;
    }
    
    merchantProductList.innerHTML = '';
    
    merchantProducts.forEach(product => {
        const productItem = document.createElement('div');
        productItem.className = 'merchant-product-item';
        productItem.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="merchant-product-img">
            <div class="merchant-product-info">
                <h3 class="merchant-product-name">${product.name}</h3>
                <p class="merchant-product-price">¥${product.price.toFixed(2)}</p>
                <p class="merchant-product-stock">库存：${product.stock} 件</p>
                <p>${product.description}</p>
                <div class="merchant-product-actions">
                    <button class="edit-product-btn" data-id="${product.id}">编辑</button>
                    <button class="delete-product-btn" data-id="${product.id}">删除</button>
                </div>
            </div>
        `;
        
        merchantProductList.appendChild(productItem);
    });
    
    // 添加商品操作事件监听
    document.querySelectorAll('.edit-product-btn').forEach(button => {
        button.addEventListener('click', editProduct);
    });
    
    document.querySelectorAll('.delete-product-btn').forEach(button => {
        button.addEventListener('click', deleteProduct);
    });
}

// 添加商品
function addProduct() {
    addProductForm.classList.remove('hidden');
    
    // 清空表单
    document.getElementById('productName').value = '';
    document.getElementById('productPrice').value = '';
    document.getElementById('productStock').value = '';
    document.getElementById('productDescription').value = '';
    document.getElementById('productImage').value = '';
}

// 取消添加商品
function cancelAddProduct() {
    addProductForm.classList.add('hidden');
}

// 提交商品
function submitProduct() {
    const productName = document.getElementById('productName').value.trim();
    const productPrice = parseFloat(document.getElementById('productPrice').value);
    const productStock = parseInt(document.getElementById('productStock').value);
    const productDescription = document.getElementById('productDescription').value.trim();
    const productImage = document.getElementById('productImage').value.trim();
    
    // 简单验证
    if (!productName || isNaN(productPrice) || isNaN(productStock) || !productDescription || !productImage) {
        alert('请填写完整的商品信息！');
        return;
    }
    
    if (productPrice <= 0 || productStock < 0) {
        alert('价格必须大于0，库存不能为负数！');
        return;
    }
    
    // 创建新商品
    const newProduct = {
        id: Date.now().toString(),
        name: productName,
        price: productPrice,
        stock: productStock,
        description: productDescription,
        image: productImage,
        merchant: currentMerchant.storeName,
        createTime: new Date().toISOString()
    };
    
    // 添加到商品列表
    products.push(newProduct);
    localStorage.setItem('products', JSON.stringify(products));
    
    // 更新首页的商品数据
    localStorage.setItem('indexProducts', JSON.stringify(products));
    
    alert('商品添加成功！');
    
    // 隐藏表单并刷新商品列表
    addProductForm.classList.add('hidden');
    showMerchantProducts();
    updateStats();
}

// 编辑商品
function editProduct(event) {
    const productId = event.target.getAttribute('data-id');
    const product = products.find(p => p.id === productId);
    
    if (product) {
        // 填充表单
        document.getElementById('productName').value = product.name;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productStock').value = product.stock;
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productImage').value = product.image;
        
        // 显示表单并标记为编辑模式
        addProductForm.classList.remove('hidden');
        addProductForm.setAttribute('data-edit-id', productId);
    }
}

// 删除商品
function deleteProduct(event) {
    const productId = event.target.getAttribute('data-id');
    
    if (confirm('确定要删除该商品吗？')) {
        const productIndex = products.findIndex(p => p.id === productId);
        
        if (productIndex !== -1) {
            // 从商品列表中移除
            products.splice(productIndex, 1);
            localStorage.setItem('products', JSON.stringify(products));
            
            // 更新首页的商品数据
            localStorage.setItem('indexProducts', JSON.stringify(products));
            
            alert('商品删除成功！');
            
            // 刷新商品列表
            showMerchantProducts();
            updateStats();
        }
    }
}

// 更新统计信息
function updateStats() {
    if (!currentMerchant) return;
    
    // 获取当前商家的订单
    const merchantOrders = orders.filter(order => order.merchant === currentMerchant.storeName);
    
    // 计算今日订单
    const today = new Date().toDateString();
    const todayOrders = merchantOrders.filter(order => {
        const orderDate = new Date(order.orderTime);
        return orderDate.toDateString() === today;
    });
    
    // 计算今日销售额
    let todaySales = 0;
    todayOrders.forEach(order => {
        if (order.status !== 'cancelled' && order.status !== 'pending') {
            order.products.forEach(product => {
                todaySales += product.price * product.quantity;
            });
        }
    });
    
    // 计算待处理订单
    const pendingOrderCount = merchantOrders.filter(order => order.status === 'paid' || order.status === 'processing').length;
    
    // 计算商品总数
    const productCount = products.filter(product => product.merchant === currentMerchant.storeName).length;
    
    // 更新统计数据
    totalOrders.textContent = todayOrders.length;
    totalSales.textContent = `¥${todaySales.toFixed(2)}`;
    pendingOrders.textContent = pendingOrderCount;
    totalProducts.textContent = productCount;
}

// 切换商家中心的不同部分
function setupTabNavigation() {
    const tabs = document.querySelectorAll('.merchant-sidebar a');
    const sections = document.querySelectorAll('.merchant-section');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 移除所有标签的active状态
            tabs.forEach(t => t.classList.remove('active'));
            
            // 添加当前标签的active状态
            this.classList.add('active');
            
            // 隐藏所有内容区域
            sections.forEach(section => section.classList.add('hidden'));
            
            // 显示对应的内容区域
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.remove('hidden');
                
                // 根据不同的标签刷新对应的数据
                if (targetId === 'orders') {
                    showMerchantOrders();
                } else if (targetId === 'products') {
                    showMerchantProducts();
                } else if (targetId === 'profile') {
                    showMerchantInfo();
                } else if (targetId === 'dashboard') {
                    updateStats();
                }
            }
        });
    });
}

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    updateUserMenu();
    
    // 检查商家权限
    if (!checkMerchantPermission()) {
        return;
    }
    
    // 初始化商品数据（如果不存在）
    if (products.length === 0) {
        // 使用首页的商品数据作为初始数据
        const indexProducts = JSON.parse(localStorage.getItem('indexProducts')) || [];
        if (indexProducts.length > 0) {
            products = indexProducts;
            localStorage.setItem('products', JSON.stringify(products));
        }
    }
    
    // 设置标签导航
    setupTabNavigation();
    
    // 更新统计信息
    updateStats();
    
    // 添加事件监听
    addProductBtn.addEventListener('click', addProduct);
    cancelAddProductBtn.addEventListener('click', cancelAddProduct);
    submitProductBtn.addEventListener('click', submitProduct);
    
    // 监听表单提交，防止默认提交
    addProductForm.addEventListener('submit', function(e) {
        e.preventDefault();
        submitProduct();
    });
});