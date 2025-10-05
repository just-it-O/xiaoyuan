// 获取当前用户
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let users = JSON.parse(localStorage.getItem('users')) || [];
let merchants = JSON.parse(localStorage.getItem('merchants')) || [];
let merchantApplications = JSON.parse(localStorage.getItem('merchantApplications')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let products = JSON.parse(localStorage.getItem('products')) || [];
let topProducts = JSON.parse(localStorage.getItem('topProducts')) || [];

// DOM元素
const loginBtn = document.getElementById('loginBtn');
const userMenu = document.getElementById('userMenu');
const username = document.getElementById('username');
const logoutBtn = document.getElementById('logoutBtn');
const totalUsers = document.getElementById('totalUsers');
const totalMerchants = document.getElementById('totalMerchants');
const todayOrders = document.getElementById('todayOrders');
const todaySales = document.getElementById('todaySales');
const todayVisitors = document.getElementById('todayVisitors');
const pendingMerchants = document.getElementById('pendingMerchants');
const applicationsTable = document.getElementById('applicationsTable');
const productsList = document.getElementById('productsList');
const topProductsList = document.getElementById('topProductsList');
const adminProductForm = document.getElementById('adminProductForm');
const usersTable = document.getElementById('usersTable');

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

// 检查用户是否已登录且为管理员
function checkAdminPermission() {
    if (!currentUser) {
        alert('请先登录！');
        window.location.href = 'login.html';
        return false;
    }
    
    if (currentUser.role !== 'admin') {
        alert('您不是管理员，无权访问此页面！');
        window.location.href = 'index.html';
        return false;
    }
    
    return true;
}

// 更新统计数据
function updateStats() {
    // 注册用户数
    totalUsers.textContent = users.length;
    
    // 商家总数
    totalMerchants.textContent = merchants.filter(m => m.approved).length;
    
    // 今日订单数
    const today = new Date().toDateString();
    const todayOrderCount = orders.filter(order => {
        const orderDate = new Date(order.orderTime);
        return orderDate.toDateString() === today;
    }).length;
    todayOrders.textContent = todayOrderCount;
    
    // 今日销售额
    let todaySalesTotal = 0;
    orders.forEach(order => {
        const orderDate = new Date(order.orderTime);
        if (orderDate.toDateString() === today && order.status !== 'cancelled' && order.status !== 'pending') {
            order.products.forEach(product => {
                todaySalesTotal += product.price * product.quantity;
            });
        }
    });
    todaySales.textContent = `¥${todaySalesTotal.toFixed(2)}`;
    
    // 浏览人数（简单模拟）
    let visitorCount = JSON.parse(localStorage.getItem('todayVisitors')) || 0;
    if (visitorCount === 0) {
        visitorCount = Math.floor(Math.random() * 100) + 50; // 随机生成50-150的访问量
        localStorage.setItem('todayVisitors', JSON.stringify(visitorCount));
    }
    todayVisitors.textContent = visitorCount;
    
    // 待审核商家
    pendingMerchants.textContent = merchantApplications.length;
}

// 显示商家申请列表
function showMerchantApplications() {
    if (merchantApplications.length === 0) {
        applicationsTable.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 30px; color: #666;">暂无商家申请</td>
            </tr>
        `;
        return;
    }
    
    applicationsTable.innerHTML = '';
    
    merchantApplications.forEach(application => {
        const tr = document.createElement('tr');
        const applicationDate = new Date(application.applicationTime);
        const formattedDate = applicationDate.toLocaleString('zh-CN');
        
        tr.innerHTML = `
            <td>${application.username}</td>
            <td>${application.storeName}</td>
            <td>${application.contactPerson} (${application.contactPhone})</td>
            <td>${formattedDate}</td>
            <td class="application-actions">
                <button class="btn-approve" data-id="${application.id}">同意</button>
                <button class="btn-reject" data-id="${application.id}">拒绝</button>
            </td>
        `;
        
        applicationsTable.appendChild(tr);
    });
    
    // 添加审核操作事件监听
    document.querySelectorAll('.btn-approve').forEach(button => {
        button.addEventListener('click', approveMerchant);
    });
    
    document.querySelectorAll('.btn-reject').forEach(button => {
        button.addEventListener('click', rejectMerchant);
    });
}

// 同意商家申请
function approveMerchant(event) {
    const applicationId = event.target.getAttribute('data-id');
    const applicationIndex = merchantApplications.findIndex(app => app.id === applicationId);
    
    if (applicationIndex !== -1) {
        const application = merchantApplications[applicationIndex];
        
        // 创建新商家
        const newMerchant = {
            id: application.id,
            username: application.username,
            storeName: application.storeName,
            storeDescription: application.storeDescription,
            contactPerson: application.contactPerson,
            contactPhone: application.contactPhone,
            address: application.address,
            approved: true,
            applicationTime: application.applicationTime,
            approvedTime: new Date().toISOString(),
            payTime: null,
            expireTime: null
        };
        
        // 添加到商家列表
        merchants.push(newMerchant);
        localStorage.setItem('merchants', JSON.stringify(merchants));
        
        // 从申请列表中移除
        merchantApplications.splice(applicationIndex, 1);
        localStorage.setItem('merchantApplications', JSON.stringify(merchantApplications));
        
        // 更新用户角色
        const userIndex = users.findIndex(user => user.username === application.username);
        if (userIndex !== -1) {
            users[userIndex].role = 'merchant';
            localStorage.setItem('users', JSON.stringify(users));
            
            // 如果当前用户就是这个用户，也需要更新
            if (currentUser && currentUser.username === application.username) {
                currentUser.role = 'merchant';
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
            }
        }
        
        alert(`已同意 ${application.storeName} 的商家申请！`);
        
        // 刷新列表和统计数据
        showMerchantApplications();
        updateStats();
    }
}

// 拒绝商家申请
function rejectMerchant(event) {
    const applicationId = event.target.getAttribute('data-id');
    
    if (confirm('确定要拒绝该商家申请吗？')) {
        const applicationIndex = merchantApplications.findIndex(app => app.id === applicationId);
        
        if (applicationIndex !== -1) {
            // 从申请列表中移除
            merchantApplications.splice(applicationIndex, 1);
            localStorage.setItem('merchantApplications', JSON.stringify(merchantApplications));
            
            alert('已拒绝商家申请！');
            
            // 刷新列表和统计数据
            showMerchantApplications();
            updateStats();
        }
    }
}

// 显示商品列表
function showProducts() {
    if (products.length === 0) {
        productsList.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #666;">
                <p>暂无商品</p>
            </div>
        `;
        return;
    }
    
    productsList.innerHTML = '';
    
    products.forEach(product => {
        const productItem = document.createElement('div');
        productItem.className = 'product-item';
        
        // 检查是否已置顶
        const isTop = topProducts.some(p => p.id === product.id);
        
        productItem.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="product-item-content">
                <h4>${product.name}</h4>
                <p class="product-price">¥${product.price.toFixed(2)}</p>
                <p>库存：${product.stock} 件</p>
                <p>商家：${product.merchant}</p>
                <div class="product-actions">
                    <button class="btn-top ${isTop ? 'hidden' : ''}" data-id="${product.id}">置顶</button>
                    <button class="btn-unpublish" data-id="${product.id}">下架</button>
                </div>
            </div>
        `;
        
        productsList.appendChild(productItem);
    });
    
    // 添加商品操作事件监听
    document.querySelectorAll('.btn-top').forEach(button => {
        button.addEventListener('click', topProduct);
    });
    
    document.querySelectorAll('.btn-unpublish').forEach(button => {
        button.addEventListener('click', unpublishProduct);
    });
}

// 显示置顶商品列表
function showTopProducts() {
    if (topProducts.length === 0) {
        topProductsList.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #666;">
                <p>暂无置顶商品</p>
            </div>
        `;
        return;
    }
    
    topProductsList.innerHTML = '';
    
    topProducts.forEach(product => {
        const productItem = document.createElement('div');
        productItem.className = 'product-item';
        
        productItem.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="product-item-content">
                <h4>${product.name}</h4>
                <p class="product-price">¥${product.price.toFixed(2)}</p>
                <p>库存：${product.stock} 件</p>
                <p>商家：${product.merchant}</p>
                <div class="product-actions">
                    <button class="btn-unpublish" data-id="${product.id}">取消置顶</button>
                </div>
            </div>
        `;
        
        topProductsList.appendChild(productItem);
    });
    
    // 添加取消置顶事件监听
    document.querySelectorAll('.btn-unpublish').forEach(button => {
        button.addEventListener('click', untopProduct);
    });
}

// 置顶商品
function topProduct(event) {
    const productId = event.target.getAttribute('data-id');
    const product = products.find(p => p.id === productId);
    
    if (product) {
        // 检查是否已经置顶
        if (!topProducts.some(p => p.id === product.id)) {
            // 添加到置顶列表
            topProducts.push(product);
            localStorage.setItem('topProducts', JSON.stringify(topProducts));
            
            // 更新首页的置顶商品数据
            localStorage.setItem('indexTopProducts', JSON.stringify(topProducts));
            
            alert('商品已置顶！');
            
            // 刷新商品列表
            showProducts();
            showTopProducts();
        }
    }
}

// 取消置顶商品
function untopProduct(event) {
    const productId = event.target.getAttribute('data-id');
    
    if (confirm('确定要取消该商品的置顶吗？')) {
        const productIndex = topProducts.findIndex(p => p.id === productId);
        
        if (productIndex !== -1) {
            // 从置顶列表中移除
            topProducts.splice(productIndex, 1);
            localStorage.setItem('topProducts', JSON.stringify(topProducts));
            
            // 更新首页的置顶商品数据
            localStorage.setItem('indexTopProducts', JSON.stringify(topProducts));
            
            alert('商品已取消置顶！');
            
            // 刷新商品列表
            showProducts();
            showTopProducts();
        }
    }
}

// 下架商品
function unpublishProduct(event) {
    const productId = event.target.getAttribute('data-id');
    
    if (confirm('确定要下架该商品吗？')) {
        const productIndex = products.findIndex(p => p.id === productId);
        
        if (productIndex !== -1) {
            // 从商品列表中移除
            products.splice(productIndex, 1);
            localStorage.setItem('products', JSON.stringify(products));
            
            // 更新首页的商品数据
            localStorage.setItem('indexProducts', JSON.stringify(products));
            
            // 从置顶列表中移除
            const topProductIndex = topProducts.findIndex(p => p.id === productId);
            if (topProductIndex !== -1) {
                topProducts.splice(topProductIndex, 1);
                localStorage.setItem('topProducts', JSON.stringify(topProducts));
                localStorage.setItem('indexTopProducts', JSON.stringify(topProducts));
            }
            
            alert('商品已下架！');
            
            // 刷新商品列表
            showProducts();
            showTopProducts();
        }
    }
}

// 发布管理员商品
function publishAdminProduct(event) {
    event.preventDefault();
    
    const productName = document.getElementById('adminProductName').value.trim();
    const productPrice = parseFloat(document.getElementById('adminProductPrice').value);
    const productStock = parseInt(document.getElementById('adminProductStock').value);
    const productDescription = document.getElementById('adminProductDescription').value.trim();
    const productImage = document.getElementById('adminProductImage').value.trim();
    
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
        merchant: '管理员',
        createTime: new Date().toISOString()
    };
    
    // 添加到商品列表
    products.push(newProduct);
    localStorage.setItem('products', JSON.stringify(products));
    
    // 更新首页的商品数据
    localStorage.setItem('indexProducts', JSON.stringify(products));
    
    alert('商品发布成功！');
    
    // 清空表单
    adminProductForm.reset();
    
    // 刷新商品列表
    showProducts();
}

// 显示用户列表
function showUsers() {
    if (users.length === 0) {
        usersTable.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 30px; color: #666;">暂无用户</td>
            </tr>
        `;
        return;
    }
    
    usersTable.innerHTML = '';
    
    users.forEach(user => {
        const tr = document.createElement('tr');
        const registerDate = new Date(user.registerTime);
        const formattedDate = registerDate.toLocaleString('zh-CN');
        
        tr.innerHTML = `
            <td>${user.username}</td>
            <td>${user.role}</td>
            <td>${formattedDate}</td>
            <td>${user.dormitory || '-'}</td>
            <td class="application-actions">
                <button class="btn-secondary" data-id="${user.username}">查看详情</button>
            </td>
        `;
        
        usersTable.appendChild(tr);
    });
    
    // 添加查看用户详情事件监听
    document.querySelectorAll('.btn-secondary').forEach(button => {
        button.addEventListener('click', viewUserDetails);
    });
}

// 查看用户详情
function viewUserDetails(event) {
    const username = event.target.getAttribute('data-id');
    const user = users.find(u => u.username === username);
    
    if (user) {
        let userDetails = `用户详情\n\n`;
        userDetails += `用户名：${user.username}\n`;
        userDetails += `角色：${user.role}\n`;
        userDetails += `注册时间：${new Date(user.registerTime).toLocaleString('zh-CN')}\n`;
        userDetails += `寝室号：${user.dormitory || '-'}\n`;
        userDetails += `电话：${user.phone || '-'}\n`;
        
        // 检查是否是商家
        if (user.role === 'merchant') {
            const merchant = merchants.find(m => m.username === user.username);
            if (merchant) {
                userDetails += `\n商家信息\n`;
                userDetails += `店铺名称：${merchant.storeName}\n`;
                userDetails += `店铺描述：${merchant.storeDescription}\n`;
                userDetails += `联系方式：${merchant.contactPerson} (${merchant.contactPhone})\n`;
                userDetails += `地址：${merchant.address}\n`;
                userDetails += `审批状态：${merchant.approved ? '已批准' : '待审批'}\n`;
                userDetails += `付费状态：${merchant.payTime ? '已付费' : '未付费'}\n`;
                if (merchant.expireTime) {
                    userDetails += `到期时间：${new Date(merchant.expireTime).toLocaleString('zh-CN')}\n`;
                }
            }
        }
        
        alert(userDetails);
    }
}

// 切换管理员中心的不同部分
function setupTabNavigation() {
    const tabs = document.querySelectorAll('.admin-sidebar a');
    const sections = document.querySelectorAll('.admin-section');
    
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
                if (targetId === 'dashboard') {
                    updateStats();
                } else if (targetId === 'merchant-applications') {
                    showMerchantApplications();
                } else if (targetId === 'products') {
                    showProducts();
                } else if (targetId === 'top-products') {
                    showTopProducts();
                } else if (targetId === 'users') {
                    showUsers();
                }
            }
        });
    });
}

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    updateUserMenu();
    
    // 检查管理员权限
    if (!checkAdminPermission()) {
        return;
    }
    
    // 初始化数据
    if (products.length === 0) {
        // 使用首页的商品数据作为初始数据
        const indexProducts = JSON.parse(localStorage.getItem('indexProducts')) || [];
        if (indexProducts.length > 0) {
            products = indexProducts;
            localStorage.setItem('products', JSON.stringify(products));
        }
    }
    
    if (topProducts.length === 0) {
        // 使用首页的置顶商品数据作为初始数据
        const indexTopProducts = JSON.parse(localStorage.getItem('indexTopProducts')) || [];
        if (indexTopProducts.length > 0) {
            topProducts = indexTopProducts;
            localStorage.setItem('topProducts', JSON.stringify(topProducts));
        }
    }
    
    // 设置标签导航
    setupTabNavigation();
    
    // 默认显示数据概览
    updateStats();
    
    // 添加事件监听
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    if (adminProductForm) {
        adminProductForm.addEventListener('submit', publishAdminProduct);
    }
});