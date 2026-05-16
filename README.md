# FocusFlow - 智能待办与番茄钟专注助手

一个功能完整的 Web 应用，将**智能待办清单**与**番茄工作法**结合，帮助你高效管理任务、专注工作。

## 功能展示

### 核心功能
- **用户认证** - JWT + HttpOnly Cookie 安全登录，支持注册/登录/资料编辑
- **任务看板** - 三列看板（待办/进行中/已完成），支持拖拽排序
- **任务清单** - 完整的 CRUD，搜索、筛选、批量操作
- **番茄钟计时器** - 25 分钟专注 + 5 分钟短休息 + 15 分钟长休息
- **数据统计** - 每周趋势图、标签分布饼图、打卡热力图
- **成就徽章** - 8 个预设成就，自动检测解锁
- **数据导出** - JSON/CSV 格式导出任务和番茄历史

### 番茄钟特色
- 可自定义专注/休息时长（15-60 分钟）
- 关联当前任务，自动记录番茄数
- 圆形进度条倒计时动画
- 浏览器通知 + 声音提示
- 自动开始休息/专注（可配置）

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | React 18 + TypeScript |
| 路由 | React Router v6 |
| 状态管理 | Zustand |
| 样式 | Tailwind CSS + Framer Motion |
| 拖拽 | @dnd-kit |
| 图表 | Recharts |
| 计时器 | react-circular-progressbar |
| 后端框架 | Node.js + Express + TypeScript |
| 数据库 | MongoDB + Mongoose |
| 认证 | JWT + bcrypt + HttpOnly Cookie |
| 部署 | Docker Compose |

## 快速开始

### 前置要求
- Node.js 20+
- MongoDB 7+ (或使用 Docker)
- npm 或 yarn

### 本地开发

**1. 克隆项目**
```bash
cd focusflow
```

**2. 启动后端**
```bash
cd backend
cp .env.example .env
# 确保 MongoDB 正在运行
npm install
npm run seed   # 初始化成就数据
npm run dev    # 启动在 http://localhost:5000
```

**3. 启动前端**
```bash
cd frontend
npm install
npm run dev    # 启动在 http://localhost:5173
```

**4. 访问应用**
打开 http://localhost:5173

**默认测试账号**: `demo@focusflow.com` / `demo123`

### Docker 部署

```bash
docker-compose up -d
```

这会启动三个服务：
- MongoDB (端口 27017)
- Backend API (端口 5000)
- Frontend (端口 5173)

## 项目结构

```
focusflow/
├── backend/
│   ├── src/
│   │   ├── controllers/    # 路由处理器
│   │   ├── models/         # Mongoose 数据模型
│   │   ├── routes/         # API 路由定义
│   │   ├── middleware/      # 认证、错误处理
│   │   ├── services/       # 邮件、定时任务
│   │   ├── seeds/          # 初始数据
│   │   └── index.ts        # 入口文件
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # UI 组件
│   │   │   ├── layout/     # 布局组件
│   │   │   ├── common/     # 通用组件
│   │   │   ├── tasks/      # 任务组件
│   │   │   ├── pomodoro/   # 番茄钟组件
│   │   │   ├── charts/     # 图表组件
│   │   │   └── settings/   # 设置组件
│   │   ├── pages/          # 页面组件
│   │   ├── stores/         # Zustand 状态
│   │   ├── services/       # API 客户端
│   │   ├── hooks/          # 自定义 Hooks
│   │   ├── utils/          # 工具函数
│   │   └── types/          # TypeScript 类型
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## API 文档

### 认证 (`/api/auth`)
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /register | 注册 |
| POST | /login | 登录 |
| POST | /logout | 退出 |
| GET | /me | 获取当前用户 |
| PUT | /profile | 更新资料 |
| PUT | /settings | 更新设置 |
| PUT | /change-password | 修改密码 |

### 任务 (`/api/tasks`)
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | / | 获取任务列表（支持过滤） |
| POST | / | 创建任务 |
| GET | /:id | 获取任务详情 |
| PUT | /:id | 更新任务 |
| DELETE | /:id | 删除任务 |
| PATCH | /:id/status | 更新任务状态 |
| PUT | /reorder | 拖拽排序 |
| POST | /batch | 批量操作 |
| POST | /:taskId/subtasks | 创建子任务 |
| PUT | /:taskId/subtasks/:id | 更新子任务 |
| DELETE | /:taskId/subtasks/:id | 删除子任务 |

### 番茄钟 (`/api/pomodoro`)
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /sessions | 记录番茄会话 |
| GET | /sessions | 获取历史记录 |
| GET | /today | 今日统计 |
| GET | /weekly | 本周统计 |
| GET | /settings | 获取设置 |
| PUT | /settings | 更新设置 |

### 统计 (`/api/stats`)
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /daily | 每日汇总 |
| GET | /weekly | 每周趋势 |
| GET | /tags | 按标签统计 |
| GET | /heatmap | 打卡热力图 |
| GET | /insights | 效率洞察 |
| GET | /quote | 每日名言 |

### 成就 (`/api/achievements`)
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | / | 所有成就 |
| GET | /unlocked | 已解锁成就 |
| POST | /check | 检查新成就 |

### 导出 (`/api/export`)
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /tasks?format=json\|csv | 导出任务 |
| GET | /sessions?format=json\|csv | 导出番茄历史 |

## 成就徽章

| 徽章 | 条件 |
|------|------|
| 🌱 新手入门 | 完成第一个番茄钟 |
| ⭐ 专注达人 | 累计完成 50 个番茄钟 |
| 🏆 百番大师 | 累计完成 100 个番茄钟 |
| ✅ 任务杀手 | 完成 50 个任务 |
| 🔥 连续七天 | 连续 7 天使用番茄钟 |
| ⏰ 专注时光 | 累计专注 100 小时 |
| 👑 超级马拉松 | 累计完成 500 个番茄钟 |
| 🚀 效率大师 | 完成 200 个任务 |

## 环境变量

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/focusflow
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
COOKIE_EXPIRE=7
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

## 许可证

MIT License
