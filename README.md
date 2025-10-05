# 校园下单网站

## 项目简介
这是一个专为校园环境设计的在线下单网站，允许学生用户购买商品并填写寝室号进行配送，同时支持商家注册、商品管理和管理员功能。

## 如何发布到GitHub并上线网站
本项目是纯前端静态网站，可以轻松发布到GitHub并通过多种平台免费上线。以下是详细的发布和上线指南：

### 1. 发布到GitHub

#### 创建GitHub仓库
1. 登录GitHub账号，点击右上角的"+",选择"New repository"
2. 填写仓库名称（如"campus-ordering-system"）
3. 选择仓库可见性（公开或私有）
4. 点击"Create repository"

#### 本地项目初始化并提交
```bash
# 打开命令行，进入项目目录
cd c:\Users\Administrator\Desktop\校园下单网站

# 初始化Git仓库
git init

# 添加所有文件
git add .

# 提交更改
git commit -m "Initial commit"

# 连接到GitHub仓库
git remote add origin https://github.com/[你的GitHub用户名]/[仓库名称].git

# 推送到GitHub
git push -u origin master
```

### 2. 上线网站
由于这是纯静态网站，可以使用以下免费平台快速上线：

#### 方法一：GitHub Pages
1. 进入GitHub仓库页面，点击"Settings"
2. 在左侧菜单中选择"Pages"
3. 在"Source"下拉菜单中，选择"main"分支（或"master"分支）
4. 点击"Save"
5. 等待几分钟，GitHub将生成网站URL（通常是 https://[用户名].github.io/[仓库名称]）

#### 方法二：Netlify
1. 访问 https://www.netlify.com/ 并使用GitHub账号登录
2. 点击"New site from Git"
3. 选择"GitHub"并授权访问你的仓库
4. 选择项目仓库
5. 点击"Deploy site"，Netlify将自动部署并生成随机URL
6. 可以在"Site settings"中自定义域名

#### 方法三：Vercel
1. 访问 https://vercel.com/ 并使用GitHub账号登录
2. 点击"New Project"
3. 选择"Import Git Repository"
4. 选择项目仓库
5. 点击"Deploy"，Vercel将自动部署并生成URL

## 项目简介
这是一个专为校园环境设计的在线下单网站，允许学生用户购买商品并填写寝室号进行配送，同时支持商家注册、商品管理和管理员功能。

## 功能特点

### 用户功能
- 用户注册与登录
- 浏览商品列表
- 添加商品到购物车
- 购物车管理（修改数量、删除商品）
- 订单结算（支持微信支付和支付宝支付模拟）
- 个人资料管理（修改寝室号、密码等）
- 申请成为商家

### 商家功能
- 商家中心管理
- 商品发布与管理
- 订单管理（处理订单、标记配送状态）
- 店铺信息管理
- 支付平台使用费用（50元/年）

### 管理员功能
- 商家申请审核
- 数据统计（用户数、商家数、订单数、销售额等）
- 商品管理（下架、置顶商品）
- 发布管理员商品
- 用户管理

## 技术栈
- HTML5
- CSS3
- JavaScript
- localStorage（用于数据存储）

## 如何使用

### 1. 打开网站
直接在浏览器中打开 `index.html` 文件即可访问网站首页。

### 2. 注册登录
- 新用户点击右上角的"登录/注册"按钮，选择注册，填写相关信息完成注册。
- 已有账号的用户直接登录即可。

### 3. 浏览商品
在首页浏览商品，可以通过分类筛选商品。

### 4. 添加到购物车
点击商品旁的"加入购物车"按钮，将商品添加到购物车。

### 5. 结算订单
- 进入购物车页面（点击右上角的"购物车"按钮）。
- 确认购物车内的商品及数量。
- 选择支付方式（微信支付或支付宝）。
- 点击"提交订单"按钮完成支付。

### 6. 申请成为商家
- 登录后，在个人中心页面点击"申请成为商家"按钮。
- 填写商家申请表单，提交申请。
- 等待管理员审核通过。
- 支付50元/年的平台使用费用。

### 7. 商家管理
- 审核通过并支付费用后，可以进入商家中心。
- 在商家中心发布和管理商品。
- 处理用户订单。

### 8. 管理员功能
- 使用管理员账号登录后，进入管理员中心。
- 审核商家申请。
- 查看数据统计。
- 管理商品和用户。

## 测试账号

### 普通用户
- 用户名：user1
- 密码：123456

### 商家用户
- 用户名：merchant1
- 密码：123456

### 管理员用户
- 用户名：admin
- 密码：admin123

## 项目结构

```
校园下单网站/
├── index.html       # 首页
├── login.html       # 登录/注册页面
├── apply-merchant.html  # 商家申请页面
├── user.html        # 用户个人中心页面
├── merchant.html    # 商家中心页面
├── admin.html       # 管理员中心页面
├── cart.html        # 购物车页面
├── styles.css       # 全局样式文件
├── scripts.js       # 公共JavaScript文件
├── login.js         # 登录/注册相关JavaScript
├── apply-merchant.js  # 商家申请相关JavaScript
├── user.js          # 用户中心相关JavaScript
├── merchant.js      # 商家中心相关JavaScript
├── admin.js         # 管理员中心相关JavaScript
├── cart.js          # 购物车相关JavaScript
└── init-data.js     # 初始化测试数据
```

## 注意事项
1. 本项目使用localStorage进行数据存储，数据仅保存在浏览器中，清除浏览器缓存或更换浏览器会导致数据丢失。
2. 支付功能为模拟实现，实际使用时需要接入真实的支付接口。
3. 为了演示方便，项目中包含了初始测试数据，首次访问时会自动加载。
4. 如需发布到真实环境，请考虑使用后端数据库替代localStorage进行数据存储。

## 浏览器兼容性
本项目支持以下主流浏览器：
- Chrome 90+ 
- Firefox 88+ 
- Safari 14+ 
- Edge 90+