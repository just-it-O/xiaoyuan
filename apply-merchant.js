// 获取当前用户
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let users = JSON.parse(localStorage.getItem('users')) || [];
let pendingMerchants = JSON.parse(localStorage.getItem('pendingMerchants')) || [];

// DOM元素
const merchantApplyForm = document.getElementById('merchantApplyForm');
const cancelBtn = document.getElementById('cancelBtn');
const loginBtn = document.getElementById('loginBtn');
const userMenu = document.getElementById('userMenu');
const username = document.getElementById('username');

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

// 检查用户是否已经是商家或待审核的商家
function checkMerchantStatus() {
    if (!currentUser) return false;
    
    // 检查是否是已认证的商家
    const merchants = JSON.parse(localStorage.getItem('merchants')) || [];
    const isMerchant = merchants.some(m => m.username === currentUser.username);
    
    if (isMerchant) {
        alert('您已经是商家了！');
        window.location.href = 'merchant.html';
        return false;
    }
    
    // 检查是否有待审核的申请
    const hasPendingApplication = pendingMerchants.some(pm => pm.username === currentUser.username);
    
    if (hasPendingApplication) {
        alert('您的商家申请正在审核中，请耐心等待！');
        window.location.href = 'user.html';
        return false;
    }
    
    return true;
}

// 提交商家申请
function submitMerchantApplication(event) {
    event.preventDefault();
    
    if (!checkLogin() || !checkMerchantStatus()) {
        return;
    }
    
    const storeName = document.getElementById('storeName').value.trim();
    const storeDescription = document.getElementById('storeDescription').value.trim();
    const contactPerson = document.getElementById('contactPerson').value.trim();
    const contactPhone = document.getElementById('contactPhone').value.trim();
    const businessLicense = document.getElementById('businessLicense').value.trim();
    const address = document.getElementById('address').value.trim();
    
    // 简单验证
    if (!storeName || !storeDescription || !contactPerson || !contactPhone || !businessLicense || !address) {
        alert('请填写完整的申请信息！');
        return;
    }
    
    // 验证手机号码
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(contactPhone)) {
        alert('请输入有效的手机号码！');
        return;
    }
    
    // 创建商家申请
    const merchantApplication = {
        id: Date.now(),
        userId: currentUser.id,
        username: currentUser.username,
        storeName: storeName,
        storeDescription: storeDescription,
        contactPerson: contactPerson,
        contactPhone: contactPhone,
        businessLicense: businessLicense,
        address: address,
        applyTime: new Date().toISOString(),
        status: 'pending',
        role: 'merchant'
    };
    
    // 添加到待审核商家列表
    pendingMerchants.push(merchantApplication);
    localStorage.setItem('pendingMerchants', JSON.stringify(pendingMerchants));
    
    alert('商家申请已提交，请等待管理员审核！审核通过后，您将需要支付50元/年的平台使用费。');
    window.location.href = 'user.html';
}

// 取消申请
function cancelApplication() {
    window.location.href = 'user.html';
}

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    updateUserMenu();
    
    // 检查登录状态和商家状态
    checkLogin();
    checkMerchantStatus();
    
    // 添加事件监听
    merchantApplyForm.addEventListener('submit', submitMerchantApplication);
    cancelBtn.addEventListener('click', cancelApplication);
});