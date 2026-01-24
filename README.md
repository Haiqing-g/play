# 普拉提管理系统

一个功能完整的普拉提课程预约和管理系统，包含客户端预约界面和后台管理系统。

## 功能特性

### 客户端功能
- 📅 浏览可预约的课程
- ✍️ 在线预约课程
- 📱 查看课程详情（教师、时间、名额等）
- 💬 添加预约备注

### 后台管理功能
- 👨‍🏫 **教师管理**
  - 添加新教师
  - 查看教师列表
  - 记录教师专长

- 📚 **课程管理**
  - 为教师添加课程
  - 设置课程时间和日期
  - 设置课程最大人数
  - 取消课程

- 📋 **预约管理**
  - 查看所有预约记录
  - 查看预约详情
  - 取消预约

- 👥 **客户管理**
  - 查看客户列表
  - 查看客户信息

- 📊 **数据统计**
  - 有效预约数量
  - 活跃课程数量
  - 在职教师数量
  - 注册客户数量

## 技术栈

- **后端**: Node.js + Express
- **数据库**: SQLite (sql.js - 纯JavaScript实现，无需编译)
- **前端**: HTML5 + CSS3 + JavaScript (原生)
- **UI设计**: 响应式设计，支持移动端

## 安装和运行

### 1. 安装依赖

```bash
npm install
```

### 2. 启动服务器

```bash
npm start
```

或使用开发模式（自动重启）：

```bash
npm run dev
```

### 3. 访问系统

- 客户端预约页面: http://localhost:3000
- 后台管理页面: http://localhost:3000/admin

## 项目结构

```
pilates-management-system/
├── server.js           # Express服务器和API路由
├── database.js         # 数据库初始化和配置
├── package.json        # 项目依赖配置
├── public/            # 前端静态文件
│   ├── index.html     # 客户端预约页面
│   ├── admin.html     # 后台管理页面
│   └── styles.css     # 全局样式文件
└── pilates.db         # SQLite数据库文件（运行后自动生成）
```

## 数据库设计

### customers（客户表）
- id: 主键
- name: 姓名
- phone: 手机号（唯一）
- email: 邮箱
- created_at: 注册时间

### teachers（教师表）
- id: 主键
- name: 姓名
- phone: 手机号
- specialty: 专长
- created_at: 加入时间

### courses（课程表）
- id: 主键
- teacher_id: 教师ID（外键）
- course_name: 课程名称
- course_date: 课程日期
- start_time: 开始时间
- end_time: 结束时间
- max_students: 最大人数
- current_students: 当前人数
- status: 状态（active/cancelled）
- created_at: 创建时间

### bookings（预约表）
- id: 主键
- customer_id: 客户ID（外键）
- course_id: 课程ID（外键）
- booking_status: 预约状态（confirmed/cancelled）
- notes: 备注
- created_at: 预约时间

## API接口

### 教师相关
- `GET /api/teachers` - 获取所有教师
- `POST /api/teachers` - 添加教师

### 课程相关
- `GET /api/courses` - 获取所有课程
- `GET /api/courses/available` - 获取可预约的课程
- `POST /api/courses` - 添加课程
- `DELETE /api/courses/:id` - 取消课程

### 预约相关
- `GET /api/bookings` - 获取所有预约
- `POST /api/bookings` - 创建预约
- `DELETE /api/bookings/:id` - 取消预约

### 客户相关
- `GET /api/customers` - 获取所有客户

## 初始数据

系统启动时会自动创建三位示例教师：
- 李老师 - 基础普拉提
- 王老师 - 器械普拉提
- 张老师 - 孕产普拉提

## 使用说明

### 客户预约流程
1. 访问首页查看可预约课程
2. 点击"立即预约"按钮
3. 填写个人信息（姓名、手机号）
4. 提交预约

### 后台管理流程

#### 添加教师
1. 进入"教师管理"标签
2. 填写教师信息
3. 点击"添加教师"

#### 添加课程
1. 进入"课程管理"标签
2. 选择教师
3. 填写课程信息（名称、日期、时间、人数）
4. 点击"添加课程"

#### 管理预约
1. 进入"预约管理"标签
2. 查看所有预约记录
3. 可以取消预约

## 注意事项

- 客户手机号是唯一标识，同一手机号多次预约会复用客户信息
- 课程日期不能早于当天
- 课程满员后将不再显示在可预约列表中
- 取消预约会自动释放课程名额
- 数据库文件 `pilates.db` 会在首次运行时自动创建

## 后续扩展建议

- 添加用户认证和权限管理
- 支持课程评价和反馈
- 添加课程图片和详细描述
- 实现短信或邮件通知
- 添加数据导出功能
- 支持课程搜索和筛选
- 添加支付功能
- 实现会员制度和积分系统

## 许可证

ISC
