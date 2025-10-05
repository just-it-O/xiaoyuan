// 初始化测试数据
function initTestData() {
    // 检查是否已经初始化过数据
    if (localStorage.getItem('initialized')) {
        console.log('数据已初始化，跳过');
        return;
    }
    
    // 1. 初始化用户数据
    const users = [
        {
            username: 'user1',
            password: '123456',
            role: 'user',
            registerTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            dormitory: '1号楼201室',
            phone: '13800138001'
        },
        {
            username: 'merchant1',
            password: '123456',
            role: 'merchant',
            registerTime: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
            dormitory: '2号楼302室',
            phone: '13900139001'
        },
        {
            username: 'admin',
            password: 'admin123',
            role: 'admin',
            registerTime: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    // 2. 初始化商家数据
    const merchants = [
        {
            id: 'merchant-1',
            username: 'merchant1',
            storeName: '零食小铺',
            storeDescription: '提供各类零食饮料，品质保证，价格实惠！',
            contactPerson: '张三',
            contactPhone: '13900139001',
            address: '校园商业街101号',
            approved: true,
            applicationTime: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
            approvedTime: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
            payTime: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
            expireTime: new Date(Date.now() + (365 - 15) * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    // 3. 初始化商家申请数据
    const merchantApplications = [
        {
            id: 'app-1',
            username: 'user1',
            storeName: '生活用品店',
            storeDescription: '提供各类生活用品，送货上门，方便快捷！',
            contactPerson: '李四',
            contactPhone: '13800138001',
            address: '校园商业街102号',
            applicationTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    // 4. 初始化商品数据
    const products = [
        {
            id: 'product-1',
            name: '可口可乐 500ml',
            price: 3.5,
            stock: 100,
            description: '经典可口可乐，清爽解渴！',
            image: 'https://img.alicdn.com/imgextra/i3/O1CN01bLg0Bw1m7jJdMqL3D_!!6000000004448-2-tps-1000-1000.jpg',
            merchant: '零食小铺',
            createTime: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 'product-2',
            name: '乐事薯片 原味 135g',
            price: 6.5,
            stock: 80,
            description: '经典原味薯片，香脆可口！',
            image: 'https://img.alicdn.com/imgextra/i2/O1CN01E6bXcM1oNk2B5Qc5B_!!6000000005124-2-tps-1000-1000.jpg',
            merchant: '零食小铺',
            createTime: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 'product-3',
            name: '康师傅红烧牛肉面 108g',
            price: 4.5,
            stock: 50,
            description: '经典红烧牛肉味，方便快捷！',
            image: 'https://img.alicdn.com/imgextra/i2/O1CN01QjA9tF1i6f5oB5l3b_!!6000000004393-2-tps-1000-1000.jpg',
            merchant: '零食小铺',
            createTime: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 'product-4',
            name: '农夫山泉矿泉水 550ml',
            price: 2.0,
            stock: 200,
            description: '天然矿泉水，纯净健康！',
            image: 'https://img.alicdn.com/imgextra/i2/O1CN01kRq5yY1G0PZk0XJm7_!!6000000000259-2-tps-1000-1000.jpg',
            merchant: '零食小铺',
            createTime: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    // 5. 初始化置顶商品数据
    const topProducts = [
        products[0], // 可口可乐
        products[2]  // 康师傅红烧牛肉面
    ];
    
    // 6. 初始化订单数据
    const orders = [
        {
            id: 'order-1',
            username: 'user1',
            merchant: '零食小铺',
            products: [
                {
                    id: 'product-1',
                    name: '可口可乐 500ml',
                    price: 3.5,
                    quantity: 2
                },
                {
                    id: 'product-2',
                    name: '乐事薯片 原味 135g',
                    price: 6.5,
                    quantity: 1
                }
            ],
            dormitory: '1号楼201室',
            userPhone: '13800138001',
            status: 'delivered', // pending, paid, processing, delivered, cancelled
            orderTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 'order-2',
            username: 'user1',
            merchant: '零食小铺',
            products: [
                {
                    id: 'product-3',
                    name: '康师傅红烧牛肉面 108g',
                    price: 4.5,
                    quantity: 3
                },
                {
                    id: 'product-4',
                    name: '农夫山泉矿泉水 550ml',
                    price: 2.0,
                    quantity: 2
                }
            ],
            dormitory: '1号楼201室',
            userPhone: '13800138001',
            status: 'processing', // pending, paid, processing, delivered, cancelled
            orderTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    // 7. 初始化购物车数据
    const cart = [
        {
            id: 'product-1',
            name: '可口可乐 500ml',
            price: 3.5,
            quantity: 1,
            merchant: '零食小铺',
            image: 'https://img.alicdn.com/imgextra/i3/O1CN01bLg0Bw1m7jJdMqL3D_!!6000000004448-2-tps-1000-1000.jpg'
        }
    ];
    
    // 8. 初始化浏览人数数据
    const todayVisitors = 88;
    
    // 保存到localStorage
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('merchants', JSON.stringify(merchants));
    localStorage.setItem('merchantApplications', JSON.stringify(merchantApplications));
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('topProducts', JSON.stringify(topProducts));
    localStorage.setItem('orders', JSON.stringify(orders));
    localStorage.setItem('cart', JSON.stringify(cart));
    localStorage.setItem('todayVisitors', JSON.stringify(todayVisitors));
    
    // 设置首页数据
    localStorage.setItem('indexProducts', JSON.stringify(products));
    localStorage.setItem('indexTopProducts', JSON.stringify(topProducts));
    
    // 标记为已初始化
    localStorage.setItem('initialized', 'true');
    
    console.log('测试数据初始化完成！');
}

// 当页面加载时执行初始化
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initTestData);
} else {
    // 如果在Node.js环境中直接执行
    initTestData();
}