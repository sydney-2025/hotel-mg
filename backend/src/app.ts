import express, { Application, Request, Response, NextFunction } from 'express';

interface AppConfig {
  nodeEnv: string;
  corsOrigins: string[];
}

function loadConfig(): AppConfig {
  return {
    nodeEnv: process.env['NODE_ENV'] || 'development',
    corsOrigins: ['http://localhost:3000']
  };
}

export function createApp(): Application {
  const app = express();
  const config = loadConfig();

  // 基础中间件
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // 健康检查端点
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      service: 'hotel-mg-backend',
      version: '1.0.0',
      environment: config.nodeEnv
    });
  });

  // API路由占位符
  app.get('/api', (_req: Request, res: Response) => {
    res.status(200).json({
      message: 'HotelSmart API is running',
      version: '1.0.0',
      endpoints: {
        health: '/health',
        api: '/api'
      }
    });
  });

  // 404处理
  app.use('*', (req: Request, res: Response) => {
    res.status(404).json({
      error: 'Not Found',
      message: `Route ${req.originalUrl} not found`,
      timestamp: new Date().toISOString()
    });
  });

  // 基础错误处理
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Error:', err);
    res.status(500).json({
      status: 'error',
      message: 'Internal Server Error',
      timestamp: new Date().toISOString()
    });
  });

  return app;
}