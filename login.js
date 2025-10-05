// 初始化数据
if (typeof initTestData !== 'undefined') {
    initTestData();
} else {
    // 动态加载初始化数据脚本
    const script = document.createElement('script');
    script.src = 'init-data.js';
    document.head.appendChild(script);
}

// 获取用户数据
let users = JSON.parse(localStorage.getItem('users')) || [];
let merchants = JSON.parse(localStorage.getItem('merchants')) || [];
let pendingMerchants = JSON.parse(localStorage.getItem('pendingMerchants')) || [];

// 模拟管理员账号（默认存在）
const adminAccount = {
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    phone: '10000000000'
};

// DOM元素
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const formTitle = document.getElementById('formTitle');
const switchToRegisterBtn = document.getElementById('switchToRegisterBtn');
const switchToLoginBtn = document.getElementById('switchToLoginBtn');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');

// 切换到注册表单
function switchToRegister() {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    formTitle.textContent = '用户注册';
}

// 切换到登录表单
function switchToLogin() {
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    formTitle.textContent = '用户登录';
}

// 验证密码强度
function validatePassword(password) {
    // 至少包含6个字符
    return password.length >= 6;
}

// 验证手机号码
function validatePhone(phone) {
    // 简单的中国大陆手机号验证
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
}

// 登录功能
function login() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    const role = document.getElementById('loginRole').value;
    
    // 简单验证
    if (!username || !password) {
        alert('请填写完整的登录信息！');
        return;
    }
    
    let user = null;
    
    // 检查管理员账号
    if (role === 'admin' && username === adminAccount.username && password === adminAccount.password) {
        user = adminAccount;
    } 
    // 检查普通用户
    else if (role === 'user') {
        user = users.find(u => u.username === username && u.password === password && u.role === 'user');
    } 
    // 检查商家用户
    else if (role === 'merchant') {
        user = merchants.find(m => m.username === username && m.password === password && m.role === 'merchant');
        
        // 检查是否是待审核的商家
        const pendingMerchant = pendingMerchants.find(pm => pm.username === username && pm.password === password);
        if (pendingMerchant) {
            alert('您的商家申请正在审核中，请耐心等待！');
            return;
        }
        
        if (!user) {
            alert('商家账号不存在或密码错误！\n如果您是普通用户，请先申请商家身份。');
            return;
        }
    }
    
    if (user) {
        // 保存当前用户信息
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        // 根据角色跳转到不同页面
        if (role === 'admin') {
            window.location.href = 'admin.html';
        } else if (role === 'merchant') {
            window.location.href = 'merchant.html';
        } else {
            window.location.href = 'index.html';
        }
    } else {
        alert('用户名或密码错误！');
    }
}

// 注册功能
function register() {
    const username = document.getElementById('registerUsername').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const phone = document.getElementById('registerPhone').value.trim();
    
    // 简单验证
    if (!username || !password || !confirmPassword || !phone) {
        alert('请填写完整的注册信息！');
        return;
    }
    
    // 验证密码是否一致
    if (password !== confirmPassword) {
        alert('两次输入的密码不一致！');
        return;
    }
    
    // 验证密码强度
    if (!validatePassword(password)) {
        alert('密码至少需要6个字符！');
        return;
    }
    
    // 验证手机号码
    if (!validatePhone(phone)) {
        alert('请输入有效的手机号码！');
        return;
    }
    
    // 检查用户名是否已存在
    const existingUser = users.find(u => u.username === username);
    const existingMerchant = merchants.find(m => m.username === username);
    const existingPendingMerchant = pendingMerchants.find(pm => pm.username === username);
    
    if (existingUser || existingMerchant || existingPendingMerchant || username === 'admin') {
        alert('用户名已存在！');
        return;
    }
    
    // 创建新用户
    const newUser = {
        id: Date.now(),
        username: username,
        password: password,
        phone: phone,
        role: 'user',
        dormitory: null,
        registerTime: new Date().toISOString()
    };
    
    // 添加到用户列表
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    alert('注册成功！请登录。');
    switchToLogin();
}

// 添加事件监听
switchToRegisterBtn.addEventListener('click', switchToRegister);
switchToLoginBtn.addEventListener('click', switchToLogin);
loginBtn.addEventListener('click', login);
registerBtn.addEventListener('click', register);

// 添加回车登录/注册
document.getElementById('loginPassword').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        login();
    }
});

document.getElementById('confirmPassword').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        register();
    }
});