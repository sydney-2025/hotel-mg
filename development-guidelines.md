# 酒店民宿智能管理系统 - 开发规范

## 概述

本文档定义了酒店民宿智能管理系统的开发规范和最佳实践，基于Node.js + Express + TypeScript技术栈，参考Flask开发模式进行架构设计。

## 核心原则

- 编写简洁、技术性强的代码，提供准确的TypeScript示例
- 使用函数式、声明式编程；避免不必要的类，除非用于业务实体和服务
- 优先选择迭代和模块化，避免代码重复
- 使用描述性变量名，包含辅助动词（如 `isActive`、`hasPermission`）
- 目录和文件使用小写字母和下划线（如 `routes/user_routes.ts`）
- 优先使用命名导出用于路由和工具函数
- 适当使用接收对象返回对象（RORO）模式

## 技术栈规范

### 前端技术栈
- **框架**：React 18 + TypeScript
- **UI组件库**：Ant Design 5.x
- **状态管理**：Redux Toolkit + RTK Query
- **路由**：React Router 6
- **构建工具**：Vite
- **代码规范**：ESLint + Prettier

### 后端技术栈
- **运行环境**：Node.js 18+
- **框架**：Express.js + TypeScript
- **数据库**：MySQL 8.0
- **ORM**：Prisma
- **身份验证**：JWT + bcrypt
- **参数验证**：Zod
- **API文档**：Swagger/OpenAPI

### 开发工具
- **包管理**：pnpm（推荐）或 npm
- **代码格式化**：Prettier
- **代码检查**：ESLint
- **类型检查**：TypeScript
- **测试框架**：Jest + Supertest

## TypeScript/Express 规范

### 函数定义
```typescript
// 使用函数声明，包含完整类型注解
function createUser(userData: CreateUserDto): Promise<User> {
  // 实现逻辑
}

// 箭头函数用于简短的工具函数
const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
```

### 文件结构
```
src/
├── app.ts                 # Express应用初始化
├── config/
│   ├── database.ts        # 数据库配置
│   ├── redis.ts          # Redis配置
│   └── app_config.ts     # 应用配置
├── routes/
│   ├── auth_routes.ts     # 认证路由
│   ├── user_routes.ts     # 用户路由
│   ├── room_routes.ts     # 房间路由
│   └── order_routes.ts    # 订单路由
├── controllers/
│   ├── auth_controller.ts
│   ├── user_controller.ts
│   └── room_controller.ts
├── services/
│   ├── auth_service.ts
│   ├── user_service.ts
│   └── payment_service.ts
├── middlewares/
│   ├── auth_middleware.ts
│   ├── validation_middleware.ts
│   └── error_middleware.ts
├── types/
│   ├── user_types.ts
│   ├── room_types.ts
│   └── order_types.ts
├── utils/
│   ├── password_utils.ts
│   ├── jwt_utils.ts
│   └── validation_utils.ts
└── prisma/
    ├── schema.prisma
    └── migrations/
```

### 条件语句规范
```typescript
// 简洁的单行条件语句
if (!user) return res.status(404).json({ error: 'User not found' });

// 避免不必要的大括号
if (isValidEmail(email)) 
  await sendVerificationEmail(email);

// 多行条件使用大括号
if (user.role === 'ADMIN') {
  await logAdminAction(user.id, action);
  return processAdminRequest(request);
}
```

## 错误处理和验证

### 优先处理错误和边界情况

```typescript
async function createOrder(orderData: CreateOrderDto): Promise<Order> {
  // 1. 输入验证 - 优先处理
  if (!orderData.customerId) {
    throw new ValidationError('Customer ID is required');
  }
  
  if (!orderData.roomId) {
    throw new ValidationError('Room ID is required');
  }
  
  // 2. 业务规则验证
  const room = await findRoomById(orderData.roomId);
  if (!room) {
    throw new NotFoundError('Room not found');
  }
  
  if (room.status !== 'AVAILABLE') {
    throw new BusinessError('Room is not available');
  }
  
  // 3. 检查日期冲突
  const hasConflict = await checkDateConflict(
    orderData.roomId, 
    orderData.checkInDate, 
    orderData.checkOutDate
  );
  
  if (hasConflict) {
    throw new ConflictError('Room is already booked for selected dates');
  }
  
  // 4. 快乐路径 - 最后执行
  const order = await prisma.order.create({
    data: orderData
  });
  
  await updateRoomStatus(orderData.roomId, 'RESERVED');
  return order;
}
```

### 早期返回模式
```typescript
// 使用守卫子句处理前置条件
function calculateOrderTotal(order: Order): number {
  if (!order) return 0;
  if (!order.roomPrice) return 0;
  if (order.nights <= 0) return 0;
  
  // 主要逻辑
  const baseAmount = order.roomPrice * order.nights;
  const discountAmount = calculateDiscount(order);
  return baseAmount - discountAmount;
}
```

### 自定义错误类型
```typescript
// 错误类型定义
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class BusinessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BusinessError';
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}
```

## 依赖管理

### 核心依赖
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "prisma": "^5.0.0",
    "@prisma/client": "^5.0.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.0",
    "zod": "^3.21.4",
    "cors": "^2.8.5",
    "helmet": "^7.0.0",
    "morgan": "^1.10.0",
    "redis": "^4.6.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.17",
    "@types/bcryptjs": "^2.4.2",
    "@types/jsonwebtoken": "^9.0.2",
    "typescript": "^5.0.0",
    "ts-node": "^10.9.0",
    "nodemon": "^3.0.0",
    "jest": "^29.5.0",
    "supertest": "^6.3.0",
    "@types/jest": "^29.5.0",
    "@types/supertest": "^2.0.12"
  }
}
```

## Express 特定指南

### 应用工厂模式
```typescript
// app.ts
import express from 'express';
import { createApp } from './config/app_config';

export function createApplication(): express.Application {
  const app = express();
  
  // 中间件配置
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  
  // 路由注册
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/rooms', roomRoutes);
  app.use('/api/orders', orderRoutes);
  
  // 错误处理
  app.use(errorHandler);
  
  return app;
}
```

### 蓝图式路由组织
```typescript
// routes/room_routes.ts
import { Router } from 'express';
import { RoomController } from '../controllers/room_controller';
import { authMiddleware } from '../middlewares/auth_middleware';
import { validateRequest } from '../middlewares/validation_middleware';
import { createRoomSchema, updateRoomSchema } from '../schemas/room_schemas';

const router = Router();
const roomController = new RoomController();

// 获取房间列表
router.get('/', roomController.getRooms);

// 获取单个房间
router.get('/:id', roomController.getRoomById);

// 创建房间 (需要管理员权限)
router.post('/', 
  authMiddleware,
  validateRequest(createRoomSchema),
  roomController.createRoom
);

// 更新房间
router.put('/:id',
  authMiddleware,
  validateRequest(updateRoomSchema),
  roomController.updateRoom
);

export { router as roomRoutes };
```

### 中间件使用
```typescript
// middlewares/auth_middleware.ts
import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt_utils';

export async function authMiddleware(
  req: Request, 
  res: Response, 
  next: NextFunction
): Promise<void> {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }
  
  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
}
```

## 性能优化

### 数据库查询优化
```typescript
// 使用 Prisma 的包含和选择优化查询
async function getOrderWithDetails(orderId: string): Promise<OrderWithDetails> {
  return await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      customer: {
        select: {
          id: true,
          realName: true,
          email: true,
          phone: true
        }
      },
      room: {
        select: {
          id: true,
          roomNumber: true,
          roomType: true,
          currentPrice: true
        }
      },
      payments: true,
      checkIn: true
    }
  });
}
```

### Redis 缓存实现
```typescript
// utils/cache_utils.ts
import redis from '../config/redis';

export async function getCachedData<T>(key: string): Promise<T | null> {
  const cached = await redis.get(key);
  return cached ? JSON.parse(cached) : null;
}

export async function setCachedData<T>(
  key: string, 
  data: T, 
  ttl: number = 3600
): Promise<void> {
  await redis.setex(key, ttl, JSON.stringify(data));
}

// 使用示例
async function getAvailableRooms(checkIn: Date, checkOut: Date): Promise<Room[]> {
  const cacheKey = `available_rooms:${checkIn.toISOString()}:${checkOut.toISOString()}`;
  
  let rooms = await getCachedData<Room[]>(cacheKey);
  if (rooms) return rooms;
  
  rooms = await findAvailableRooms(checkIn, checkOut);
  await setCachedData(cacheKey, rooms, 300); // 缓存5分钟
  
  return rooms;
}
```

## 关键约定

### 1. 应用上下文管理
```typescript
// 使用依赖注入模式
export interface AppContext {
  db: PrismaClient;
  redis: RedisClient;
  config: AppConfig;
  logger: Logger;
}

export function createAppContext(): AppContext {
  return {
    db: new PrismaClient(),
    redis: createRedisClient(),
    config: loadConfig(),
    logger: createLogger()
  };
}
```

### 2. API 性能指标
- 响应时间目标：< 200ms (95th percentile)
- 延迟目标：< 100ms (平均)
- 吞吐量目标：> 1000 req/s
- 错误率：< 0.1%

### 3. 应用结构
```typescript
// 清晰的关注点分离
// Controller: 处理HTTP请求/响应
// Service: 业务逻辑
// Repository: 数据访问
// Middleware: 横切关注点

// 示例：用户注册流程
export class AuthController {
  constructor(private authService: AuthService) {}
  
  async register(req: Request, res: Response): Promise<void> {
    try {
      const user = await this.authService.registerUser(req.body);
      res.status(201).json({ user, message: 'User created successfully' });
    } catch (error) {
      next(error);
    }
  }
}
```

## 数据交互

### Prisma ORM 使用
```typescript
// 事务处理
async function createOrderWithPayment(
  orderData: CreateOrderDto, 
  paymentData: CreatePaymentDto
): Promise<{ order: Order; payment: Payment }> {
  return await prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: orderData
    });
    
    const payment = await tx.payment.create({
      data: {
        ...paymentData,
        orderId: order.id
      }
    });
    
    await tx.room.update({
      where: { id: orderData.roomId },
      data: { status: 'RESERVED' }
    });
    
    return { order, payment };
  });
}
```

## 序列化和验证

### Zod 模式验证
```typescript
// schemas/order_schemas.ts
import { z } from 'zod';

export const createOrderSchema = z.object({
  customerId: z.string().uuid(),
  roomId: z.string().uuid(),
  checkInDate: z.string().datetime(),
  checkOutDate: z.string().datetime(),
  adults: z.number().min(1).max(10),
  children: z.number().min(0).max(10),
  specialRequests: z.string().optional()
}).refine(
  (data) => new Date(data.checkOutDate) > new Date(data.checkInDate),
  {
    message: "Check-out date must be after check-in date",
    path: ["checkOutDate"]
  }
);

export type CreateOrderDto = z.infer<typeof createOrderSchema>;
```

## 身份验证和授权

### JWT 实现
```typescript
// utils/jwt_utils.ts
import jwt from 'jsonwebtoken';

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, process.env.JWT_SECRET!, { 
    expiresIn: '24h' 
  });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
}

// 角色权限装饰器
export function requireRole(roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}
```

## 测试

### 单元测试
```typescript
// tests/services/auth_service.test.ts
import { AuthService } from '../../src/services/auth_service';
import { prismaMock } from '../__mocks__/prisma';

describe('AuthService', () => {
  let authService: AuthService;
  
  beforeEach(() => {
    authService = new AuthService(prismaMock);
  });
  
  describe('registerUser', () => {
    it('should create new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        realName: 'Test User'
      };
      
      prismaMock.customer.findUnique.mockResolvedValue(null);
      prismaMock.customer.create.mockResolvedValue({
        id: '123',
        ...userData,
        password: 'hashed_password'
      });
      
      const result = await authService.registerUser(userData);
      
      expect(result.email).toBe(userData.email);
      expect(prismaMock.customer.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          email: userData.email,
          realName: userData.realName
        })
      });
    });
  });
});
```

### 集成测试
```typescript
// tests/routes/auth_routes.test.ts
import request from 'supertest';
import { createApplication } from '../../src/app';

describe('POST /api/auth/register', () => {
  const app = createApplication();
  
  it('should register new user', async () => {
    const userData = {
      email: 'newuser@example.com',
      password: 'password123',
      realName: 'New User'
    };
    
    const response = await request(app)
      .post('/api/auth/register')
      .send(userData)
      .expect(201);
    
    expect(response.body.user.email).toBe(userData.email);
    expect(response.body.user.password).toBeUndefined();
  });
});
```

## API 文档

### Swagger 集成
```typescript
// 使用 swagger-jsdoc 和 swagger-ui-express
/**
 * @swagger
 * /api/rooms:
 *   get:
 *     summary: Get available rooms
 *     parameters:
 *       - in: query
 *         name: checkIn
 *         schema:
 *           type: string
 *           format: date
 *         description: Check-in date
 *       - in: query
 *         name: checkOut
 *         schema:
 *           type: string
 *           format: date
 *         description: Check-out date
 *     responses:
 *       200:
 *         description: List of available rooms
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Room'
 */
```

## 部署

### 生产环境配置
```typescript
// config/production.ts
export const productionConfig = {
  port: process.env.PORT || 3000,
  database: {
    url: process.env.DATABASE_URL!,
    ssl: true,
    pool: {
      min: 2,
      max: 10
    }
  },
  redis: {
    url: process.env.REDIS_URL!,
    tls: process.env.NODE_ENV === 'production'
  },
  jwt: {
    secret: process.env.JWT_SECRET!,
    expiresIn: '24h'
  },
  logging: {
    level: 'info',
    format: 'json'
  }
};
```

### Docker 配置
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

---

# 酒店民宿智能管理系统 - 项目实施计划

## 项目概述

**项目名称**：HotelSmart - 酒店民宿智能管理系统  
**项目目标**：开发一个基于CRUD的酒店民宿管理系统，管理房间、客户、订单和系统用户，通过基础自动化提升运营效率  
**目标用户**：酒店/民宿管理员和员工进行运营管理；客户端功能（如预订界面）  
**项目范围**：四个核心实体（房间、客户、订单、系统用户）的完整CRUD功能及关系管理，专注于简单性和小规模运营的可用性  
**技术假设**：开发阶段本地部署，具备云端托管潜力；数据隐私遵循基本合规（如客户数据安全存储）

## 技术栈详细配置

### 后端技术栈
- **框架**：Express.js (Node.js) + TypeScript
- **数据库**：MySQL 8.0 (通过Prisma ORM)
- **核心库**：
  - Prisma（数据库ORM和迁移）
  - JWT（身份验证）
  - bcryptjs（密码加密）
  - Zod（参数验证）
  - helmet（安全中间件）
  - cors（跨域支持）

### 前端技术栈
- **框架**：React 18 + TypeScript
- **UI组件库**：Ant Design 5.x
- **状态管理**：Redux Toolkit + RTK Query
- **HTTP客户端**：Axios
- **构建工具**：Vite
- **路由**：React Router 6

### 开发工具
- **代码编辑器**：VS Code
- **版本控制**：Git
- **包管理器**：pnpm（推荐）或 npm
- **API测试**：Postman 或 Thunder Client
- **数据库管理**：Prisma Studio

### 部署方案
- **开发环境**：本地服务器（Express + Vite dev server）
- **生产环境**：Docker容器化部署
- **数据库**：MySQL独立服务器或容器
- **前端静态文件**：Nginx服务器

## 功能模块详细设计

系统分为四个核心模块，每个对应一个关键实体，具备完整CRUD操作和明确的关系定义。

### 1. 房间管理模块

**核心功能**：
- 创建、读取、更新、删除房间信息（如类型、价格、状态）
- 房间属性管理：房间ID、类型（单人间、双人间等）、价格、状态（可用、占用、清洁中、维护中）、设施（WiFi、空调等）
- 房间关系：一个房间可以关联多个订单（不同时间）

**API端点设计**：
```typescript
// 房间路由
GET    /api/rooms          // 获取房间列表（支持筛选）
POST   /api/rooms          // 创建新房间
GET    /api/rooms/:id      // 获取单个房间详情
PUT    /api/rooms/:id      // 更新房间信息
DELETE /api/rooms/:id      // 删除房间（软删除）
GET    /api/rooms/available // 查询可用房间（按日期）
```

**前端组件**：
- `RoomList.tsx` - 房间列表视图，支持状态筛选
- `RoomForm.tsx` - 添加/编辑房间表单
- `RoomCard.tsx` - 房间卡片组件
- `RoomAvailability.tsx` - 房间可用性日历

### 2. 客户管理模块

**核心功能**：
- 创建、读取、更新、删除客户记录
- 客户属性：客户ID、姓名、联系方式（电话/邮箱）、身份证号（可选）、预订历史、会员等级
- 客户关系：一个客户可以有多个订单

**API端点设计**：
```typescript
// 客户路由
GET    /api/customers         // 获取客户列表
POST   /api/customers         // 创建新客户
GET    /api/customers/:id     // 获取客户详情
PUT    /api/customers/:id     // 更新客户信息
DELETE /api/customers/:id     // 删除客户（软删除）
GET    /api/customers/:id/orders // 获取客户订单历史
GET    /api/customers/search  // 按姓名搜索客户
```

**前端组件**：
- `CustomerList.tsx` - 客户列表，支持搜索
- `CustomerForm.tsx` - 客户信息表单
- `CustomerProfile.tsx` - 客户详情页
- `CustomerHistory.tsx` - 客户预订历史

### 3. 订单管理模块

**核心功能**：
- 创建、读取、更新、删除订单，包含基础自动化（如可用性检查）
- 订单属性：订单ID、客户ID、房间ID、入住/退房日期、状态（已预订、已入住、已取消、已完成）、总价
- 订单关系：一个订单关联一个客户和一个房间；一个房间/客户可以关联多个订单

**API端点设计**：
```typescript
// 订单路由
GET    /api/orders           // 获取订单列表
POST   /api/orders           // 创建新订单
GET    /api/orders/:id       // 获取订单详情
PUT    /api/orders/:id       // 更新订单信息
DELETE /api/orders/:id       // 取消订单
GET    /api/orders/calendar  // 获取房间占用日历
POST   /api/orders/:id/checkin  // 办理入住
POST   /api/orders/:id/checkout // 办理退房
```

**前端组件**：
- `OrderList.tsx` - 订单列表，支持状态筛选
- `OrderForm.tsx` - 创建/编辑订单表单
- `OrderCalendar.tsx` - 房间占用日历视图
- `CheckInForm.tsx` - 入住办理表单
- `CheckOutForm.tsx` - 退房办理表单

### 4. 系统用户管理模块

**核心功能**：
- 创建、读取、更新、删除管理员账号，管理身份验证
- 用户属性：用户ID、用户名、密码（加密）、角色（管理员/员工）、权限列表
- 用户关系：可选关联到订单（用于跟踪处理的订单）

**API端点设计**：
```typescript
// 用户认证路由
POST   /api/auth/login       // 用户登录
POST   /api/auth/logout      // 用户登出
GET    /api/auth/profile     // 获取当前用户信息
PUT    /api/auth/profile     // 更新用户信息

// 用户管理路由（需要管理员权限）
GET    /api/users           // 获取用户列表
POST   /api/users           // 创建新用户
GET    /api/users/:id       // 获取用户详情
PUT    /api/users/:id       // 更新用户信息
DELETE /api/users/:id       // 删除用户（软删除）
```

**前端组件**：
- `LoginForm.tsx` - 登录页面
- `UserList.tsx` - 用户管理列表
- `UserForm.tsx` - 用户创建/编辑表单
- `UserProfile.tsx` - 用户个人资料页
- `Dashboard.tsx` - 管理员仪表板

### 5. 基础自动化功能

**价格计算**：
- 基于房间类型和入住天数自动计算总价
- 支持会员折扣和季节性价格调整
- 押金计算（通常为房间单价的1-2倍）

**房间可用性检查**：
- 订单创建时自动检查房间可用性
- 防止同一房间在同一时间段被重复预订
- 实时更新房间状态

**简单仪表板**：
- 入住率统计（当日/当月）
- 收入统计（日/月/年）
- 热门房间类型分析
- 客户满意度追踪

## 项目目录结构

```
hotel-mg/
├── backend/                    # 后端应用
│   ├── src/
│   │   ├── app.ts             # Express应用入口
│   │   ├── server.ts          # HTTP服务器启动
│   │   ├── config/
│   │   │   ├── database.ts    # 数据库配置
│   │   │   ├── redis.ts       # Redis配置
│   │   │   └── app_config.ts  # 应用配置
│   │   ├── routes/
│   │   │   ├── auth_routes.ts    # 认证路由
│   │   │   ├── room_routes.ts    # 房间路由
│   │   │   ├── customer_routes.ts # 客户路由
│   │   │   ├── order_routes.ts   # 订单路由
│   │   │   └── user_routes.ts    # 用户路由
│   │   ├── controllers/
│   │   │   ├── auth_controller.ts
│   │   │   ├── room_controller.ts
│   │   │   ├── customer_controller.ts
│   │   │   ├── order_controller.ts
│   │   │   └── user_controller.ts
│   │   ├── services/
│   │   │   ├── auth_service.ts
│   │   │   ├── room_service.ts
│   │   │   ├── customer_service.ts
│   │   │   ├── order_service.ts
│   │   │   ├── payment_service.ts
│   │   │   └── notification_service.ts
│   │   ├── middlewares/
│   │   │   ├── auth_middleware.ts
│   │   │   ├── validation_middleware.ts
│   │   │   ├── error_middleware.ts
│   │   │   └── rate_limit_middleware.ts
│   │   ├── types/
│   │   │   ├── auth_types.ts
│   │   │   ├── room_types.ts
│   │   │   ├── customer_types.ts
│   │   │   ├── order_types.ts
│   │   │   └── common_types.ts
│   │   ├── schemas/
│   │   │   ├── auth_schemas.ts
│   │   │   ├── room_schemas.ts
│   │   │   ├── customer_schemas.ts
│   │   │   └── order_schemas.ts
│   │   ├── utils/
│   │   │   ├── password_utils.ts
│   │   │   ├── jwt_utils.ts
│   │   │   ├── validation_utils.ts
│   │   │   ├── date_utils.ts
│   │   │   └── price_utils.ts
│   │   └── tests/
│   │       ├── unit/
│   │       ├── integration/
│   │       └── __mocks__/
│   ├── prisma/
│   │   ├── schema.prisma      # Prisma数据模型
│   │   ├── migrations/        # 数据库迁移文件
│   │   └── seed.ts           # 数据库种子数据
│   ├── uploads/              # 文件上传目录
│   ├── logs/                 # 日志文件目录
│   ├── package.json          # Node.js依赖
│   ├── tsconfig.json         # TypeScript配置
│   ├── .env.example          # 环境变量示例
│   └── Dockerfile            # Docker配置
├── frontend/                  # 前端应用
│   ├── src/
│   │   ├── App.tsx           # React应用主组件
│   │   ├── main.tsx          # 应用入口点
│   │   ├── components/       # 可复用组件
│   │   │   ├── common/
│   │   │   │   ├── Layout.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── Loading.tsx
│   │   │   ├── rooms/
│   │   │   │   ├── RoomList.tsx
│   │   │   │   ├── RoomCard.tsx
│   │   │   │   ├── RoomForm.tsx
│   │   │   │   └── RoomAvailability.tsx
│   │   │   ├── customers/
│   │   │   │   ├── CustomerList.tsx
│   │   │   │   ├── CustomerForm.tsx
│   │   │   │   ├── CustomerProfile.tsx
│   │   │   │   └── CustomerHistory.tsx
│   │   │   ├── orders/
│   │   │   │   ├── OrderList.tsx
│   │   │   │   ├── OrderForm.tsx
│   │   │   │   ├── OrderCalendar.tsx
│   │   │   │   ├── CheckInForm.tsx
│   │   │   │   └── CheckOutForm.tsx
│   │   │   └── users/
│   │   │       ├── LoginForm.tsx
│   │   │       ├── UserList.tsx
│   │   │       ├── UserForm.tsx
│   │   │       └── UserProfile.tsx
│   │   ├── pages/            # 页面组件
│   │   │   ├── HomePage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── RoomsPage.tsx
│   │   │   ├── CustomersPage.tsx
│   │   │   ├── OrdersPage.tsx
│   │   │   └── UsersPage.tsx
│   │   ├── store/            # Redux状态管理
│   │   │   ├── index.ts
│   │   │   ├── auth_slice.ts
│   │   │   ├── room_slice.ts
│   │   │   ├── customer_slice.ts
│   │   │   └── order_slice.ts
│   │   ├── services/         # API调用服务
│   │   │   ├── api.ts
│   │   │   ├── auth_api.ts
│   │   │   ├── room_api.ts
│   │   │   ├── customer_api.ts
│   │   │   └── order_api.ts
│   │   ├── hooks/            # 自定义React Hooks
│   │   │   ├── useAuth.ts
│   │   │   ├── useRooms.ts
│   │   │   └── useOrders.ts
│   │   ├── types/            # TypeScript类型定义
│   │   │   ├── auth.ts
│   │   │   ├── room.ts
│   │   │   ├── customer.ts
│   │   │   └── order.ts
│   │   ├── utils/            # 工具函数
│   │   │   ├── date_utils.ts
│   │   │   ├── format_utils.ts
│   │   │   └── validation_utils.ts
│   │   └── styles/           # 样式文件
│   │       ├── index.css
│   │       └── components.css
│   ├── public/               # 静态资源
│   │   ├── index.html
│   │   └── favicon.ico
│   ├── package.json          # 前端依赖
│   ├── tsconfig.json         # TypeScript配置
│   ├── vite.config.ts        # Vite构建配置
│   └── tailwind.config.js    # Tailwind CSS配置（可选）
├── docs/                     # 项目文档
│   ├── requirements-discuss.md
│   ├── model-discuss.md
│   ├── relations-discuss.md
│   ├── development-guidelines.md
│   ├── api_documentation.md
│   └── deployment_guide.md
├── docker-compose.yml        # Docker编排配置
├── .gitignore               # Git忽略文件
├── README.md                # 项目说明文档
└── package.json             # 项目根依赖
```

## 开发阶段计划

### 第一阶段：项目基础搭建（第1-2周）

**目标**：完成开发环境搭建和基础架构

**后端任务**：
1. ✅ 初始化Node.js + Express + TypeScript项目
2. ✅ 配置Prisma ORM和MySQL数据库连接
3. ✅ 设置基础中间件（cors、helmet、morgan）
4. ✅ 创建基础项目结构和配置文件
5. ✅ 设置开发环境（nodemon、ts-node）

**前端任务**：
1. ✅ 初始化React + TypeScript + Vite项目
2. ✅ 配置Ant Design UI组件库
3. ✅ 设置Redux Toolkit状态管理
4. ✅ 配置React Router路由
5. ✅ 创建基础布局组件

**数据库任务**：
1. ✅ 设计Prisma schema文件
2. ✅ 创建数据库迁移文件
3. ✅ 编写种子数据脚本
4. ✅ 配置数据库索引和约束

**交付物**：
- 完整的开发环境
- 基础项目架构
- 数据库模型和迁移
- 基础UI布局

### 第二阶段：认证和用户管理（第3周）

**目标**：实现用户认证系统和权限管理

**后端任务**：
1. 🔄 实现JWT认证机制
2. 🔄 创建用户注册/登录API
3. 🔄 实现密码加密和验证
4. 🔄 设置权限中间件
5. 🔄 创建用户管理CRUD接口

**前端任务**：
1. 🔄 开发登录/注册表单
2. 🔄 实现用户状态管理
3. 🔄 创建权限保护的路由
4. 🔄 开发用户管理界面
5. 🔄 实现自动登录和token刷新

**API端点**：
```typescript
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/profile
PUT  /api/auth/profile
GET  /api/users
POST /api/users
GET  /api/users/:id
PUT  /api/users/:id
DELETE /api/users/:id
```

**交付物**：
- 完整的认证系统
- 用户管理功能
- 权限控制机制
- 登录/注册界面

### 第三阶段：房间管理模块（第4周）

**目标**：实现房间信息管理和状态控制

**后端任务**：
1. 🔄 创建房间CRUD API
2. 🔄 实现房间状态管理
3. 🔄 添加房间可用性查询
4. 🔄 实现房间图片上传
5. 🔄 添加房间筛选和搜索

**前端任务**：
1. 🔄 开发房间列表组件
2. 🔄 创建房间添加/编辑表单
3. 🔄 实现房间状态指示器
4. 🔄 开发房间可用性日历
5. 🔄 添加房间图片管理

**特殊功能**：
- 房间状态实时更新
- 可用性日历视图
- 房间类型管理
- 设施管理

**交付物**：
- 房间管理完整功能
- 房间状态控制
- 可用性查询系统
- 房间管理界面

### 第四阶段：客户管理模块（第5周）

**目标**：实现客户信息管理和历史记录

**后端任务**：
1. 🔄 创建客户CRUD API
2. 🔄 实现客户搜索功能
3. 🔄 添加客户历史记录查询
4. 🔄 实现会员等级管理
5. 🔄 添加客户统计功能

**前端任务**：
1. 🔄 开发客户列表和搜索
2. 🔄 创建客户信息表单
3. 🔄 实现客户详情页面
4. 🔄 开发客户历史记录
5. 🔄 添加客户统计图表

**特殊功能**：
- 客户快速搜索
- 入住历史追踪
- 会员等级管理
- 客户偏好记录

**交付物**：
- 客户管理完整功能
- 客户搜索系统
- 历史记录查询
- 客户管理界面

### 第五阶段：订单管理核心（第6周）

**目标**：实现订单创建、管理和状态控制

**后端任务**：
1. 🔄 创建订单CRUD API
2. 🔄 实现订单状态流转
3. 🔄 添加房间冲突检测
4. 🔄 实现价格自动计算
5. 🔄 创建订单查询和统计

**前端任务**：
1. 🔄 开发订单创建表单
2. 🔄 实现订单列表和筛选
3. 🔄 创建订单详情页面
4. 🔄 开发订单状态管理
5. 🔄 实现订单日历视图

**自动化功能**：
- 房间可用性自动检查
- 价格自动计算
- 状态自动流转
- 冲突自动检测

**交付物**：
- 订单管理完整功能
- 自动化业务逻辑
- 冲突检测机制
- 订单管理界面

### 第六阶段：入住/退房流程（第7周）

**目标**：实现客户入住办理和退房结算流程

**后端任务**：
1. 🔄 创建入住记录API
2. 🔄 实现押金管理系统
3. 🔄 添加额外费用计算
4. 🔄 创建退房结算功能
5. 🔄 实现房卡管理系统

**前端任务**：
1. 🔄 开发入住办理表单
2. 🔄 创建退房结算界面
3. 🔄 实现押金管理功能
4. 🔄 添加额外费用录入
5. 🔄 开发房卡管理功能

**业务流程**：
- 入住身份验证
- 押金收取和管理
- 房卡分配和激活
- 退房检查和结算
- 押金退还流程

**交付物**：
- 入住/退房完整流程
- 押金管理系统
- 房卡管理功能
- 入住退房界面

### 第七阶段：支付系统集成（第8周）

**目标**：集成在线支付功能和支付记录管理

**后端任务**：
1. 🔄 集成微信支付SDK
2. 🔄 集成支付宝SDK
3. 🔄 创建支付记录管理
4. 🔄 实现退款处理功能
5. 🔄 添加支付安全验证

**前端任务**：
1. 🔄 开发支付方式选择
2. 🔄 集成支付组件
3. 🔄 实现支付状态跟踪
4. 🔄 创建支付记录查询
5. 🔄 添加退款申请功能

**支付功能**：
- 多种支付方式支持
- 支付状态实时跟踪
- 自动对账功能
- 退款处理流程
- 支付安全保障

**交付物**：
- 完整支付系统
- 多渠道支付支持
- 支付记录管理
- 支付相关界面

### 第八阶段：客户自助预订（第9周）

**目标**：实现客户端自助预订功能

**后端任务**：
1. 🔄 创建客户端API
2. 🔄 实现房间展示接口
3. 🔄 添加在线预订功能
4. 🔄 创建订单确认流程
5. 🔄 实现预订通知系统

**前端任务**：
1. 🔄 开发客户注册/登录
2. 🔄 创建房间浏览界面
3. 🔄 实现在线预订流程
4. 🔄 添加订单管理功能
5. 🔄 开发个人中心页面

**客户功能**：
- 房间信息浏览
- 在线预订下单
- 订单状态查询
- 个人信息管理
- 预订历史查看

**交付物**：
- 客户自助预订系统
- 客户端完整界面
- 订单管理功能
- 通知提醒系统

### 第九阶段：数据分析和报表（第10周）

**目标**：实现数据统计分析和报表生成

**后端任务**：
1. 🔄 创建统计分析API
2. 🔄 实现报表生成功能
3. 🔄 添加数据导出功能
4. 🔄 创建仪表板数据接口
5. 🔄 实现定时任务统计

**前端任务**：
1. 🔄 开发数据仪表板
2. 🔄 创建报表查看界面
3. 🔄 实现图表数据展示
4. 🔄 添加数据筛选功能
5. 🔄 开发报表导出功能

**分析功能**：
- 入住率统计
- 收入趋势分析
- 房间热度排行
- 客户行为分析
- 运营数据报表

**交付物**：
- 数据分析系统
- 可视化报表
- 运营仪表板
- 数据导出功能

### 第十阶段：系统优化和测试（第11-12周）

**目标**：系统性能优化、全面测试和部署准备

**性能优化任务**：
1. 🔄 数据库查询优化
2. 🔄 添加Redis缓存层
3. 🔄 实现API响应缓存
4. 🔄 前端代码分割优化
5. 🔄 图片压缩和CDN配置

**测试任务**：
1. 🔄 单元测试覆盖
2. 🔄 集成测试验证
3. 🔄 端到端测试
4. 🔄 性能压力测试
5. 🔄 安全漏洞扫描

**部署任务**：
1. 🔄 Docker容器化配置
2. 🔄 生产环境部署
3. 🔄 监控和日志系统
4. 🔄 备份恢复机制
5. 🔄 用户培训文档

**交付物**：
- 优化后的完整系统
- 全面测试报告
- 部署配置文档
- 用户操作手册

## 验收标准

### 功能验收
1. ✅ 所有CRUD操作正常工作
2. ✅ 用户认证和权限控制有效
3. ✅ 房间管理和状态控制准确
4. ✅ 订单流程完整无误
5. ✅ 支付功能安全可靠
6. ✅ 客户自助预订流畅
7. ✅ 数据统计分析准确

### 性能验收
1. ✅ API响应时间 < 200ms (95th percentile)
2. ✅ 页面加载时间 < 2秒
3. ✅ 并发用户支持 > 100
4. ✅ 数据库查询优化到位
5. ✅ 缓存命中率 > 80%

### 安全验收
1. ✅ 用户密码安全加密
2. ✅ JWT token安全管理
3. ✅ 支付数据加密传输
4. ✅ SQL注入防护
5. ✅ XSS攻击防护
6. ✅ CSRF攻击防护

### 可用性验收
1. ✅ 用户界面友好易用
2. ✅ 操作流程简单明了
3. ✅ 错误提示清晰准确
4. ✅ 数据备份恢复正常
5. ✅ 系统监控告警有效

## 风险管理

### 技术风险
1. **数据库性能瓶颈**
   - 风险：1000房间数据量可能导致查询缓慢
   - 缓解：提前设计索引，使用Redis缓存

2. **支付安全风险**
   - 风险：支付数据泄露或篡改
   - 缓解：使用HTTPS，数据加密，第三方SDK

3. **并发冲突风险**
   - 风险：同时预订同一房间
   - 缓解：数据库锁，乐观锁机制

### 项目风险
1. **需求变更风险**
   - 风险：开发过程中需求频繁变更
   - 缓解：详细需求文档，变更控制流程

2. **进度延期风险**
   - 风险：技术难题导致进度延期
   - 缓解：预留缓冲时间，关键路径管理

3. **人员风险**
   - 风险：关键开发人员离职
   - 缓解：代码文档化，知识共享

## 后续迭代计划

### 第二期功能（未来3个月）
1. **移动端适配**
   - 响应式设计优化
   - 移动端专用界面
   - PWA应用支持

2. **高级功能**
   - 智能推荐系统
   - 客户行为分析
   - 营销活动管理
   - 会员积分商城

3. **集成扩展**
   - 财务系统集成
   - 第三方OTA平台对接
   - 短信/邮件通知
   - 智能设备控制

### 第三期功能（未来6个月）
1. **人工智能**
   - 价格智能调整
   - 需求预测分析
   - 客户服务机器人
   - 图像识别系统

2. **大数据分析**
   - 实时数据分析
   - 预测性维护
   - 市场趋势分析
   - 竞品价格监控

## 项目成功指标

### 业务指标
1. **运营效率提升**
   - 订单处理时间减少50%
   - 房间利用率提升20%
   - 客户满意度 > 4.5/5

2. **收入增长**
   - 在线预订比例 > 60%
   - 平均房价提升15%
   - 重复客户比例 > 40%

### 技术指标
1. **系统稳定性**
   - 系统可用性 > 99.5%
   - 错误率 < 0.1%
   - 数据一致性 100%

2. **用户体验**
   - 页面响应时间 < 2秒
   - 用户操作成功率 > 95%
   - 移动端适配完善

---

*本项目实施计划基于敏捷开发方法制定，将根据开发进度和用户反馈动态调整优化。每个阶段结束后进行回顾总结，确保项目按时按质完成。*