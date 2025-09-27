# HotelSmart - 酒店民宿智能管理系统

## 项目介绍

基于Node.js + React + TypeScript技术栈开发的酒店民宿管理系统，支持房间管理、客户管理、订单管理、在线支付等功能。

## 技术栈

### 后端
- Node.js 18+
- Express.js + TypeScript
- MySQL 8.0 + Prisma ORM
- JWT 认证
- Redis 缓存

### 前端
- React 18 + TypeScript
- Ant Design 5.x
- Redux Toolkit
- React Router 6
- Axios

## 快速开始

### 环境要求
- Node.js >= 18.0.0
- MySQL >= 8.0
- Redis >= 6.0

### 安装依赖
```bash
# 安装所有依赖
npm run install:all
```

### 开发模式
```bash
# 同时启动前后端开发服务器
npm run dev

# 或分别启动
npm run dev:backend  # 后端开发服务器
npm run dev:frontend # 前端开发服务器
```

### 生产构建
```bash
npm run build
```

## 项目结构

```
hotel-mg/
├── backend/          # 后端应用
├── frontend/         # 前端应用
├── docs/            # 项目文档
├── docker-compose.yml
├── .gitignore
├── README.md
└── package.json
```

## 开发规范

请参考 `docs/development-guidelines.md` 中的详细开发规范。

## 项目文档

- [需求方案](docs/requirements-discuss.md)
- [数据模型设计](docs/model-discuss.md)
- [关系设计](docs/relations-discuss.md)
- [开发规范](docs/development-guidelines.md)

## 许可证

MIT