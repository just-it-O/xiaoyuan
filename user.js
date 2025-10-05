// 获取当前用户
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let users = JSON.parse(localStorage.getItem('users')) || [];
let pendingMerchants = JSON.parse(localStorage.getItem('pendingMerchants')) || [];
let merchants = JSON.parse(localStorage.getItem('merchants')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];

// DOM元素
const loginBtn = document.getElementById('loginBtn');
const userMenu = document.getElementById('userMenu');
const username = document.getElementById('username');
const userProfileUsername = document.getElementById('userProfileUsername');
const userProfilePhone = document.getElementById('userProfilePhone');
const userProfileDormitory = document.getElementById('userProfileDormitory');
const userProfileRegisterTime = document.getElementById('userProfileRegisterTime');
const editDormitoryBtn = document.getElementById('editDormitoryBtn');
const changePasswordBtn = document.getElementById('changePasswordBtn');
const merchantStatusCard = document.getElementById('merchantStatusCard');
const merchantStatusText = document.getElementById('merchantStatusText');
const payMerchantFeeBtn = document.getElementById('payMerchantFeeBtn');
const orderList = document.getElementById('orderList');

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

// 检查用户是否已登录
function checkLogin() {
    if (!currentUser) {
        alert('请先登录！');
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// 显示用户个人资料
function showUserProfile() {
    if (!currentUser) return;
    
    userProfileUsername.textContent = currentUser.username;
    userProfilePhone.textContent = currentUser.phone || '未设置';
    userProfileDormitory.textContent = currentUser.dormitory || '未设置';
    
    // 格式化注册时间
    if (currentUser.registerTime) {
        const registerDate = new Date(currentUser.registerTime);
        userProfileRegisterTime.textContent = registerDate.toLocaleString('zh-CN');
    } else {
        userProfileRegisterTime.textContent = '未知';
    }
}

// 修改寝室号
function editDormitory() {
    if (!currentUser) return;
    
    const newDormitory = prompt('请输入新的寝室号：', currentUser.dormitory || '');
    
    if (newDormitory) {
        currentUser.dormitory = newDormitory;
        
        // 更新本地存储中的用户信息
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // 更新用户列表中的信息
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex].dormitory = newDormitory;
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        // 更新显示
        userProfileDormitory.textContent = newDormitory;
        
        alert('寝室号修改成功！');
    }
}

// 修改密码
function changePassword() {
    if (!currentUser) return;
    
    const oldPassword = document.getElementById('changePasswordOld').value;
    const newPassword = document.getElementById('changePasswordNew').value;
    const confirmPassword = document.getElementById('changePasswordConfirm').value;
    
    // 简单验证
    if (!oldPassword || !newPassword || !confirmPassword) {
        alert('请填写完整的密码信息！');
        return;
    }
    
    // 验证旧密码是否正确
    if (oldPassword !== currentUser.password) {
        alert('当前密码错误！');
        return;
    }
    
    // 验证新密码是否一致
    if (newPassword !== confirmPassword) {
        alert('两次输入的新密码不一致！');
        return;
    }
    
    // 验证密码强度
    if (newPassword.length < 6) {
        alert('新密码至少需要6个字符！');
        return;
    }
    
    // 更新密码
    currentUser.password = newPassword;
    
    // 更新本地存储中的用户信息
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // 更新用户列表中的信息
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].password = newPassword;
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    // 清空输入框
    document.getElementById('changePasswordOld').value = '';
    document.getElementById('changePasswordNew').value = '';
    document.getElementById('changePasswordConfirm').value = '';
    
    alert('密码修改成功！');
}

// 检查商家申请状态
function checkMerchantApplicationStatus() {
    if (!currentUser) return;
    
    // 检查是否有待审核的申请
    const pendingMerchant = pendingMerchants.find(pm => pm.username === currentUser.username);
    
    if (pendingMerchant) {
        merchantStatusCard.classList.remove('hidden');
        
        if (pendingMerchant.status === 'pending') {
            merchantStatusText.textContent = '您的商家申请正在审核中，请耐心等待！';
            payMerchantFeeBtn.classList.add('hidden');
        } else if (pendingMerchant.status === 'approved') {
            merchantStatusText.textContent = '您的商家申请已通过审核，请支付50元/年的平台使用费。';
            payMerchantFeeBtn.classList.remove('hidden');
        }
        
        return;
    }
    
    // 检查是否是已认证的商家
    const isMerchant = merchants.some(m => m.username === currentUser.username);
    
    if (isMerchant) {
        merchantStatusCard.classList.remove('hidden');
        merchantStatusText.textContent = '您已是认证商家，可以前往商家中心管理您的店铺。';
        payMerchantFeeBtn.classList.add('hidden');
    }
}

// 支付商家费用
function payMerchantFee() {
    // 模拟支付过程
    alert('正在跳转到支付页面...');
    
    // 模拟支付成功
    setTimeout(() => {
        alert('支付成功！您已成为正式商家。');
        
        // 找到待审核的商家申请
        const pendingMerchantIndex = pendingMerchants.findIndex(pm => pm.username === currentUser.username);
        
        if (pendingMerchantIndex !== -1) {
            const merchantInfo = pendingMerchants[pendingMerchantIndex];
            
            // 将商家信息添加到商家列表
            merchants.push({
                ...merchantInfo,
                status: 'active',
                payTime: new Date().toISOString(),
                expireTime: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
            });
            
            // 从待审核列表中移除
            pendingMerchants.splice(pendingMerchantIndex, 1);
            
            // 更新本地存储
            localStorage.setItem('merchants', JSON.stringify(merchants));
            localStorage.setItem('pendingMerchants', JSON.stringify(pendingMerchants));
            
            // 更新当前用户角色
            currentUser.role = 'merchant';
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            // 更新用户列表
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex !== -1) {
                users[userIndex].role = 'merchant';
                localStorage.setItem('users', JSON.stringify(users));
            }
            
            // 刷新页面
            window.location.href = 'merchant.html';
        }
    }, 1500);
}

// 显示订单列表
function showOrderList() {
    if (!currentUser) return;
    
    // 获取当前用户的订单
    const userOrders = orders.filter(order => order.userId === currentUser.id);
    
    if (userOrders.length === 0) {
        orderList.innerHTML = `
            <div class="empty-orders">
                <p>暂无订单记录</p>
                <a href="index.html#products" class="btn">去购物</a>
            </div>
        `;
        return;
    }
    
    orderList.innerHTML = '';
    
    // 按时间倒序排序订单
    userOrders.sort((a, b) => new Date(b.orderTime) - new Date(a.orderTime));
    
    userOrders.forEach(order => {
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
        
        switch (order.status) {
            case 'pending':
                statusClass = 'bg-warning text-white';
                statusText = '待支付';
                break;
            case 'paid':
                statusClass = 'bg-info text-white';
                statusText = '已支付';
                break;
            case 'processing':
                statusClass = 'bg-primary text-white';
                statusText = '处理中';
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
                <div class="order-merchant">商家：${order.merchant}</div>
                <div class="order-total">总价：¥${totalPrice.toFixed(2)}</div>
            </div>
            <div class="order-time">下单时间：${formattedDate}</div>
            <div class="order-dormitory">配送至：${order.dormitory}</div>
        `;
        
        orderList.appendChild(orderItem);
    });
}

// 切换用户中心的不同部分
function setupTabNavigation() {
    const tabs = document.querySelectorAll('.user-sidebar a');
    const sections = document.querySelectorAll('.user-section');
    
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
                
                // 如果是订单标签，刷新订单列表
                if (targetId === 'orders') {
                    showOrderList();
                }
            }
        });
    });
}

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    updateUserMenu();
    
    // 检查登录状态
    if (!checkLogin()) {
        return;
    }
    
    // 显示用户个人资料
    showUserProfile();
    
    // 检查商家申请状态
    checkMerchantApplicationStatus();
    
    // 设置标签导航
    setupTabNavigation();
    
    // 添加事件监听
    editDormitoryBtn.addEventListener('click', editDormitory);
    changePasswordBtn.addEventListener('click', changePassword);
    payMerchantFeeBtn.addEventListener('click', payMerchantFee);
});