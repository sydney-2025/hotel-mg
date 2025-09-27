import { createApp } from './app';

interface Config {
  port: number;
  nodeEnv: string;
}

function loadConfig(): Config {
  return {
    port: parseInt(process.env['PORT'] || '3001', 10),
    nodeEnv: process.env['NODE_ENV'] || 'development'
  };
}

async function startServer(): Promise<void> {
  try {
    // 加载配置
    const config = loadConfig();
    
    // 创建Express应用
    const app = createApp();
    
    const PORT = config.port || 3001;
    
    // 启动服务器
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📋 Environment: ${config.nodeEnv}`);
      console.log(`🌍 Server URL: http://localhost:${PORT}`);
      console.log(`📊 Health Check: http://localhost:${PORT}/health`);
    });

    // 优雅关闭处理
    process.on('SIGTERM', () => {
      console.log('👋 SIGTERM received, shutting down gracefully');
      server.close(() => {
        console.log('💻 Process terminated');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      console.log('👋 SIGINT received, shutting down gracefully');
      server.close(() => {
        console.log('💻 Process terminated');
        process.exit(0);
      });
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// 启动服务器
startServer();