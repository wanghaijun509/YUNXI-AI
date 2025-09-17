/**
 * 云夕AI平台 - 云服务器部署配置
 * 专为阿里云服务器部署优化，支持多模型云服务
 */

// 阿里云部署配置
export interface AliyunDeploymentConfig {
  region: string;
  zone: string;
  instanceType: string;
  enableECS: boolean;
  enableSLB: boolean; // 负载均衡
  enableRDS: boolean; // 数据库
  enableOSS: boolean; // 对象存储
  enableCDN: boolean; // 内容分发网络
  enableACK: boolean; // 容器服务
}

// 性能优化配置
export interface PerformanceConfig {
  // AI服务性能
  aiService: {
    maxConcurrentRequests: number;
    requestTimeout: number;
    enableCaching: boolean;
    cacheTimeout: number;
    enableRequestQueue: boolean;
    queueMaxSize: number;
  };
  
  // 网络优化
  network: {
    enableGzip: boolean;
    enableBrotli: boolean;
    enableHTTP2: boolean;
    enableKeepAlive: boolean;
    connectionTimeout: number;
  };
  
  // 缓存策略
  cache: {
    enableRedis: boolean;
    redisCluster: boolean;
    enableMemoryCache: boolean;
    staticCacheTTL: number;
    apiCacheTTL: number;
  };
}

// 监控配置
export interface MonitoringConfig {
  enableAPM: boolean; // 应用性能监控
  enableLogging: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  enableMetrics: boolean;
  enableTracing: boolean;
  enableAlerts: boolean;
  alertThresholds: {
    responseTime: number;
    errorRate: number;
    cpuUsage: number;
    memoryUsage: number;
  };
}

// 安全配置
export interface SecurityConfig {
  enableWAF: boolean; // Web应用防火墙
  enableDDoSProtection: boolean;
  enableSSL: boolean;
  sslCertificate: string;
  enableRateLimit: boolean;
  rateLimitConfig: {
    windowMs: number;
    maxRequests: number;
    skipSuccessfulRequests: boolean;
  };
  enableCORS: boolean;
  corsOrigins: string[];
}

// 完整的云部署配置
export interface CloudDeploymentConfig {
  environment: 'development' | 'staging' | 'production';
  aliyun: AliyunDeploymentConfig;
  performance: PerformanceConfig;
  monitoring: MonitoringConfig;
  security: SecurityConfig;
  ai: {
    deepseek: {
      apiKey: string;
      baseUrl: string;
      models: {
        v3: {
          enabled: boolean;
          isDefault: boolean;
          maxTokens: number;
          temperature: number;
        };
        r1: {
          enabled: boolean;
          maxTokens: number;
          temperature: number;
        };
      };
    };
  };
}

// 默认配置
export const defaultCloudConfig: CloudDeploymentConfig = {
  environment: (process.env.NODE_ENV as any) || 'development',
  
  aliyun: {
    region: process.env.DEPLOYMENT_REGION || 'cn-hangzhou',
    zone: process.env.DEPLOYMENT_ZONE || 'cn-hangzhou-h',
    instanceType: process.env.INSTANCE_TYPE || 'ecs.c6.large',
    enableECS: true,
    enableSLB: process.env.NODE_ENV === 'production',
    enableRDS: process.env.NODE_ENV === 'production',
    enableOSS: true,
    enableCDN: process.env.NODE_ENV === 'production',
    enableACK: process.env.ENABLE_KUBERNETES === 'true',
  },
  
  performance: {
    aiService: {
      maxConcurrentRequests: parseInt(process.env.AI_MAX_CONCURRENT || '10'),
      requestTimeout: parseInt(process.env.AI_TIMEOUT || '3000'),
      enableCaching: process.env.ENABLE_AI_CACHING === 'true',
      cacheTimeout: parseInt(process.env.AI_CACHE_TTL || '300'),
      enableRequestQueue: true,
      queueMaxSize: 100,
    },
    
    network: {
      enableGzip: true,
      enableBrotli: true,
      enableHTTP2: true,
      enableKeepAlive: true,
      connectionTimeout: 30000,
    },
    
    cache: {
      enableRedis: process.env.NODE_ENV === 'production',
      redisCluster: process.env.REDIS_CLUSTER === 'true',
      enableMemoryCache: true,
      staticCacheTTL: 86400, // 24小时
      apiCacheTTL: 300, // 5分钟
    },
  },
  
  monitoring: {
    enableAPM: process.env.NODE_ENV === 'production',
    enableLogging: true,
    logLevel: (process.env.LOG_LEVEL as any) || 'info',
    enableMetrics: true,
    enableTracing: process.env.NODE_ENV === 'production',
    enableAlerts: process.env.NODE_ENV === 'production',
    alertThresholds: {
      responseTime: 5000, // 5秒
      errorRate: 0.05, // 5%
      cpuUsage: 0.8, // 80%
      memoryUsage: 0.85, // 85%
    },
  },
  
  security: {
    enableWAF: process.env.NODE_ENV === 'production',
    enableDDoSProtection: process.env.NODE_ENV === 'production',
    enableSSL: process.env.NODE_ENV === 'production',
    sslCertificate: process.env.SSL_CERTIFICATE || '',
    enableRateLimit: process.env.ENABLE_RATE_LIMITING === 'true',
    rateLimitConfig: {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '60000'),
      maxRequests: parseInt(process.env.RATE_LIMIT_MAX || '100'),
      skipSuccessfulRequests: false,
    },
    enableCORS: true,
    corsOrigins: process.env.CORS_ORIGINS?.split(',') || ['*'],
  },
  
  ai: {
    deepseek: {
      apiKey: process.env.DEEPSEEK_API_KEY || 'sk-a4cdcbb2b4fb42edbbdfad0fddbbfb60',
      baseUrl: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
      models: {
        v3: {
          enabled: true,
          isDefault: true, // 优先默认使用V3模型
          maxTokens: 2000,
          temperature: 0.7,
        },
        r1: {
          enabled: true, // 可选择调用R1模型
          maxTokens: 3000,
          temperature: 0.6,
        },
      },
    },
  },
};

/**
 * 获取当前环境的云部署配置
 */
export function getCloudConfig(): CloudDeploymentConfig {
  return defaultCloudConfig;
}

/**
 * 验证云部署配置
 */
export function validateCloudConfig(config: CloudDeploymentConfig): boolean {
  // 验证必需的配置项
  if (!config.ai.deepseek.apiKey) {
    console.error('DeepSeek API密钥未配置');
    return false;
  }
  
  if (!config.aliyun.region) {
    console.error('阿里云区域未配置');
    return false;
  }
  
  if (config.performance.aiService.requestTimeout > 5000) {
    console.warn('AI请求超时时间过长，建议设置为3秒以内');
  }
  
  return true;
}

/**
 * 获取针对阿里云优化的配置
 */
export function getAliyunOptimizedConfig(): Partial<CloudDeploymentConfig> {
  return {
    aliyun: {
      region: 'cn-hangzhou', // 杭州节点，国内访问速度最佳
      zone: 'cn-hangzhou-h',
      instanceType: 'ecs.c6.xlarge', // 计算优化型，适合AI服务
      enableECS: true,
      enableSLB: true, // 启用负载均衡
      enableRDS: true, // 启用云数据库
      enableOSS: true, // 启用对象存储
      enableCDN: true, // 启用CDN加速
      enableACK: false, // 暂不启用容器服务
    },
    performance: {
      aiService: {
        maxConcurrentRequests: 20, // 提高并发数
        requestTimeout: 3000, // 严格3秒超时
        enableCaching: true,
        cacheTimeout: 600, // 10分钟缓存
        enableRequestQueue: true,
        queueMaxSize: 200,
      },
    },
  };
}

export default defaultCloudConfig;
