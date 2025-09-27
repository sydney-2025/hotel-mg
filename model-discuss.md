# 酒店民宿智能管理系统 - 数据模型设计

## 概述

本文档定义了酒店民宿智能管理系统的核心数据实体和关系模型，基于MySQL数据库设计，使用Prisma ORM进行数据访问。

## 核心实体设计

### 1. 房间（Room）

**含义**：代表酒店或民宿中的一个物理房间或房源单位。

**属性设计**：
```typescript
interface Room {
  id: string              // 房间唯一标识 (UUID)
  roomNumber: string      // 房间号 (如: "101", "A-205")
  roomType: RoomType      // 房间类型枚举
  floor: number           // 楼层
  area: number           // 房间面积 (平方米)
  capacity: number        // 最大入住人数
  basePrice: number       // 基础价格 (每晚)
  currentPrice: number    // 当前价格 (考虑季节调整)
  status: RoomStatus      // 房间状态枚举
  facilities: string[]    // 设施列表 (JSON数组)
  images: string[]        // 房间图片URL列表
  description: string     // 房间描述
  isActive: boolean       // 是否启用
  createdAt: Date         // 创建时间
  updatedAt: Date         // 更新时间
}

enum RoomType {
  SINGLE = "SINGLE"       // 单人间
  DOUBLE = "DOUBLE"       // 双人间
  TWIN = "TWIN"          // 标准双床间
  SUITE = "SUITE"        // 套房
  FAMILY = "FAMILY"      // 家庭房
  DELUXE = "DELUXE"      // 豪华房
}

enum RoomStatus {
  AVAILABLE = "AVAILABLE"     // 可预订
  OCCUPIED = "OCCUPIED"       // 已入住
  RESERVED = "RESERVED"       // 已预订
  CLEANING = "CLEANING"       // 清洁中
  MAINTENANCE = "MAINTENANCE" // 维护中
  OUT_OF_ORDER = "OUT_OF_ORDER" // 故障停用
}
```

**CRUD操作示例**：
- **增**：添加新房间到系统
- **删**：软删除不再使用的房间（设置isActive为false）
- **改**：更新房间价格、状态、设施信息
- **查**：根据类型、价格范围、入住日期查询可用房间

### 2. 客户（Customer）

**含义**：代表入住或预订的客人，包括会员和普通客户。

**属性设计**：
```typescript
interface Customer {
  id: string              // 客户唯一标识 (UUID)
  email: string           // 邮箱 (登录账号)
  password: string        // 密码 (加密存储)
  realName: string        // 真实姓名
  phone: string           // 手机号
  idCard: string          // 身份证号 (可选)
  gender: Gender          // 性别
  birthDate: Date         // 出生日期 (可选)
  memberLevel: MemberLevel // 会员等级
  points: number          // 积分
  totalSpent: number      // 累计消费金额
  isVip: boolean          // 是否VIP客户
  isBlacklisted: boolean  // 是否黑名单
  preferences: string     // 客户偏好 (JSON)
  emergencyContact: string // 紧急联系人信息 (JSON)
  avatar: string          // 头像URL
  lastLoginAt: Date       // 最后登录时间
  createdAt: Date         // 注册时间
  updatedAt: Date         // 更新时间
}

enum Gender {
  MALE = "MALE"
  FEMALE = "FEMALE"
  OTHER = "OTHER"
}

enum MemberLevel {
  BRONZE = "BRONZE"       // 青铜会员
  SILVER = "SILVER"       // 白银会员
  GOLD = "GOLD"          // 黄金会员
  PLATINUM = "PLATINUM"   // 铂金会员
  DIAMOND = "DIAMOND"     // 钻石会员
}
```

**CRUD操作示例**：
- **增**：客户注册账号、前台登记新客户
- **删**：软删除客户记录（保留历史数据，符合隐私法规）
- **改**：更新客户联系方式、会员等级、偏好设置
- **查**：查找客户入住记录、搜索客户信息

### 3. 系统用户（User）

**含义**：管理系统的工作人员，包括管理员、前台等不同角色。

**属性设计**：
```typescript
interface User {
  id: string              // 用户唯一标识 (UUID)
  username: string        // 用户名 (登录账号)
  password: string        // 密码 (加密存储)
  realName: string        // 真实姓名
  email: string           // 邮箱
  phone: string           // 手机号
  role: UserRole          // 用户角色
  permissions: string[]   // 权限列表
  avatar: string          // 头像URL
  isActive: boolean       // 是否启用
  lastLoginAt: Date       // 最后登录时间
  lastLoginIp: string     // 最后登录IP
  createdBy: string       // 创建者ID
  createdAt: Date         // 创建时间
  updatedAt: Date         // 更新时间
}

enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN"   // 超级管理员
  ADMIN = "ADMIN"               // 管理员
  MANAGER = "MANAGER"           // 经理
  RECEPTIONIST = "RECEPTIONIST" // 前台
  CLEANER = "CLEANER"          // 清洁员
  MAINTENANCE = "MAINTENANCE"   // 维护员
}
```

**CRUD操作示例**：
- **增**：添加新员工账号、分配角色权限
- **删**：禁用离职员工账号（软删除）
- **改**：更新员工权限、密码重置、角色调整
- **查**：查看员工列表、登录记录、操作日志

### 4. 房间订单（Order）

**含义**：代表客户预订房间的完整记录，连接客户和房间的核心业务实体。

**属性设计**：
```typescript
interface Order {
  id: string              // 订单唯一标识 (UUID)
  orderNumber: string     // 订单号 (业务编号)
  customerId: string      // 客户ID (外键)
  roomId: string          // 房间ID (外键)
  checkInDate: Date       // 入住日期
  checkOutDate: Date      // 退房日期
  nights: number          // 入住天数
  adults: number          // 成人数量
  children: number        // 儿童数量
  
  // 价格信息
  roomPrice: number       // 房间单价
  totalAmount: number     // 订单总金额
  discountAmount: number  // 折扣金额
  actualAmount: number    // 实际支付金额
  deposit: number         // 押金金额
  
  // 状态管理
  status: OrderStatus     // 订单状态
  paymentStatus: PaymentStatus // 支付状态
  
  // 客户信息快照
  guestName: string       // 主要入住人姓名
  guestPhone: string      // 联系电话
  guestIdCard: string     // 身份证号
  
  // 特殊需求
  specialRequests: string // 特殊要求
  remarks: string         // 备注信息
  
  // 操作记录
  createdBy: string       // 创建者 (客户ID或员工ID)
  createdByType: string   // 创建者类型 (CUSTOMER/USER)
  cancelledAt: Date       // 取消时间
  cancelledBy: string     // 取消者ID
  cancelReason: string    // 取消原因
  
  createdAt: Date         // 创建时间
  updatedAt: Date         // 更新时间
}

enum OrderStatus {
  PENDING = "PENDING"         // 待确认
  CONFIRMED = "CONFIRMED"     // 已确认
  CHECKED_IN = "CHECKED_IN"   // 已入住
  CHECKED_OUT = "CHECKED_OUT" // 已退房
  CANCELLED = "CANCELLED"     // 已取消
  NO_SHOW = "NO_SHOW"        // 未到店
}

enum PaymentStatus {
  UNPAID = "UNPAID"           // 未支付
  PARTIAL_PAID = "PARTIAL_PAID" // 部分支付
  PAID = "PAID"               // 已支付
  REFUNDED = "REFUNDED"       // 已退款
  REFUNDING = "REFUNDING"     // 退款中
}
```

**CRUD操作示例**：
- **增**：创建新预订（在线预订或前台预订）
- **删**：取消订单（软删除，保留记录）
- **改**：修改入住日期、房间类型、客人信息
- **查**：查询时间段订单、客户订单历史、房间入住情况

### 5. 支付记录（Payment）

**含义**：记录所有支付交易信息，支持多种支付方式。

**属性设计**：
```typescript
interface Payment {
  id: string              // 支付记录ID (UUID)
  orderId: string         // 关联订单ID
  paymentNumber: string   // 支付流水号
  amount: number          // 支付金额
  paymentMethod: PaymentMethod // 支付方式
  paymentStatus: PaymentStatus // 支付状态
  
  // 第三方支付信息
  thirdPartyOrderId: string    // 第三方订单号
  thirdPartyTransactionId: string // 第三方交易号
  
  // 支付详情
  paidAt: Date            // 支付时间
  refundedAt: Date        // 退款时间
  refundAmount: number    // 退款金额
  refundReason: string    // 退款原因
  
  // 操作信息
  operatorId: string      // 操作员ID
  operatorType: string    // 操作员类型 (CUSTOMER/USER)
  
  createdAt: Date         // 创建时间
  updatedAt: Date         // 更新时间
}

enum PaymentMethod {
  CASH = "CASH"           // 现金
  BANK_CARD = "BANK_CARD" // 银行卡
  WECHAT_PAY = "WECHAT_PAY" // 微信支付
  ALIPAY = "ALIPAY"       // 支付宝
  CREDIT_CARD = "CREDIT_CARD" // 信用卡
}
```

### 6. 入住记录（CheckIn）

**含义**：详细记录客户入住和退房的具体信息。

**属性设计**：
```typescript
interface CheckIn {
  id: string              // 入住记录ID
  orderId: string         // 关联订单ID
  roomId: string          // 房间ID
  customerId: string      // 客户ID
  
  // 入住信息
  actualCheckInTime: Date // 实际入住时间
  expectedCheckOutTime: Date // 预计退房时间
  actualCheckOutTime: Date   // 实际退房时间
  
  // 房卡信息
  keyCardNumber: string   // 房卡号
  keyCardStatus: string   // 房卡状态
  
  // 押金信息
  depositAmount: number   // 押金金额
  depositRefunded: number // 已退押金
  depositDeducted: number // 扣除押金
  
  // 额外费用
  extraCharges: ExtraCharge[] // 额外收费项
  
  // 房间状态
  checkInCondition: string    // 入住时房间状态
  checkOutCondition: string   // 退房时房间状态
  
  // 操作员
  checkInBy: string       // 办理入住的员工ID
  checkOutBy: string      // 办理退房的员工ID
  
  remarks: string         // 备注
  createdAt: Date
  updatedAt: Date
}

interface ExtraCharge {
  id: string
  name: string            // 收费项名称
  amount: number          // 金额
  quantity: number        // 数量
  description: string     // 描述
}
```

## 关系设计

### 主要关系
1. **Customer** 1:N **Order** - 一个客户可以有多个订单
2. **Room** 1:N **Order** - 一个房间可以有多个订单（不同时间）
3. **Order** 1:N **Payment** - 一个订单可能有多次支付记录
4. **Order** 1:1 **CheckIn** - 一个订单对应一个入住记录
5. **User** 1:N **Order** - 员工可以创建多个订单

### 数据库索引建议
```sql
-- 订单表索引
CREATE INDEX idx_order_customer_id ON orders(customer_id);
CREATE INDEX idx_order_room_id ON orders(room_id);
CREATE INDEX idx_order_dates ON orders(check_in_date, check_out_date);
CREATE INDEX idx_order_status ON orders(status);

-- 房间表索引
CREATE INDEX idx_room_type_status ON rooms(room_type, status);
CREATE INDEX idx_room_price ON rooms(current_price);

-- 客户表索引
CREATE INDEX idx_customer_email ON customers(email);
CREATE INDEX idx_customer_phone ON customers(phone);

-- 支付表索引
CREATE INDEX idx_payment_order_id ON payments(order_id);
CREATE INDEX idx_payment_status ON payments(payment_status);
```

## 业务规则

### 1. 房间预订规则
- 同一房间在同一时间段只能被一个订单预订
- 入住日期不能早于当前日期
- 退房日期必须晚于入住日期
- 最长连续入住不超过30天

### 2. 价格计算规则
- 订单总金额 = 房间单价 × 入住天数
- 实际支付金额 = 订单总金额 - 折扣金额
- 押金一般为房间单价的1-2倍

### 3. 状态流转规则
- 订单状态：PENDING → CONFIRMED → CHECKED_IN → CHECKED_OUT
- 房间状态：AVAILABLE → RESERVED → OCCUPIED → CLEANING → AVAILABLE
- 支付状态：UNPAID → PAID（可能经过PARTIAL_PAID）

### 4. 权限控制规则
- SUPER_ADMIN：所有权限
- ADMIN：除系统配置外的所有权限
- MANAGER：业务管理权限，不能管理员工
- RECEPTIONIST：前台业务权限
- 客户：只能管理自己的订单和信息

---

*本数据模型设计基于业务需求制定，在开发过程中可能根据实际情况进行调整和优化。*