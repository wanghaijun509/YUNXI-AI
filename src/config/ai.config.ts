/**
 * 云夕AI平台 - AI服务配置
 * 统一管理所有AI模型配置和部署设置
 * 支持多云部署和模型切换
 */

import { AIProvider, DeepSeekModel } from '@/services/AIService';

// AI服务配置接口
export interface AIConfig {
  // DeepSeek配置
  deepseek: {
    apiKey: string;
    baseUrl: string;
    models: {
      v3: {
        name: string;
        maxTokens: number;
        temperature: number;
        description: string;
      };
      r1: {
        name: string;
        maxTokens: number;
        temperature: number;
        description: string;
      };
    };
  };

  // 性能配置
  performance: {
    timeout: number;
    maxRetries: number;
    enableStreaming: boolean;
    targetResponseTime: number;
    enableCaching?: boolean;
    cacheTimeout?: number;
  };

  // 部署配置
  deployment: {
    environment: 'development' | 'staging' | 'production';
    cloudProvider: 'aliyun' | 'aws' | 'azure' | 'local';
    region: string;
    enableLoadBalancing: boolean;
  };

  // 默认设置
  defaults: {
    provider: AIProvider;
    model: string;
    maxTokens: number;
    temperature: number;
  };
}

// 生产级AI配置
export const aiConfig: AIConfig = {
  // DeepSeek配置
  deepseek: {
    apiKey: 'sk-a4cdcbb2b4fb42edbbdfad0fddbbfb60',
    baseUrl: 'https://api.deepseek.com',
    models: {
      v3: {
        name: 'deepseek-chat',
        maxTokens: 4000,
        temperature: 0.7,
        description: 'DeepSeek V3 - 通用对话和创作模型，平衡性能与创造力',
      },
      r1: {
        name: 'deepseek-reasoner',
        maxTokens: 8000,
        temperature: 0.3,
        description: 'DeepSeek R1 - 推理专用模型，适合复杂逻辑和分析任务',
      },
    },
  },

  // 性能配置 - DeepSeek原生API，8秒内响应
  performance: {
    timeout: 8000, // 8秒超时，平衡速度和成功率
    maxRetries: 0, // 不重试，直接响应
    enableStreaming: false, // 禁用流式以确保快速响应
    targetResponseTime: 8000, // 目标响应时间8秒
    enableCaching: true, // 启用智能缓存
    cacheTimeout: 300000, // 缓存5分钟
  },

  // 阿里云部署配置
  deployment: {
    environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    cloudProvider: 'aliyun',
    region: 'cn-hangzhou',
    enableLoadBalancing: true,
  },

  // 默认设置 - DeepSeek原生API，保持回复质量
  defaults: {
    provider: AIProvider.DEEPSEEK,
    model: DeepSeekModel.V3,
    maxTokens: 2000, // 保持足够的token数以确保原生回复质量
    temperature: 0.7,
  },
};

// 环境变量配置映射
export const envConfig = {
  // DeepSeek配置
  DEEPSEEK_API_KEY: aiConfig.deepseek.apiKey,
  DEEPSEEK_BASE_URL: aiConfig.deepseek.baseUrl,

  // 性能配置
  AI_TIMEOUT: aiConfig.performance.timeout.toString(),
  AI_MAX_RETRIES: aiConfig.performance.maxRetries.toString(),
  AI_TARGET_RESPONSE_TIME: aiConfig.performance.targetResponseTime.toString(),

  // 默认模型配置
  DEFAULT_AI_PROVIDER: aiConfig.defaults.provider,
  DEFAULT_AI_MODEL: aiConfig.defaults.model,
  DEFAULT_MAX_TOKENS: aiConfig.defaults.maxTokens.toString(),
  DEFAULT_TEMPERATURE: aiConfig.defaults.temperature.toString(),
};

// 模型性能配置
export const modelPerformanceConfig = {
  [DeepSeekModel.V3]: {
    optimalTokens: 2000,
    optimalTemperature: 0.7,
    expectedResponseTime: 2000, // 2秒
    useCases: ['对话', '创作', '编辑', '续写'],
    strengths: ['创造力', '文学性', '对话自然度'],
  },
  [DeepSeekModel.R1]: {
    optimalTokens: 3000,
    optimalTemperature: 0.3,
    expectedResponseTime: 2500, // 2.5秒
    useCases: ['分析', '推理', '总结', '逻辑思考'],
    strengths: ['逻辑性', '准确性', '分析能力'],
  },
};

// 阿里云部署配置
export const aliyunDeploymentConfig = {
  // ECS配置
  ecs: {
    instanceType: 'ecs.g6.large', // 2vCPU 8GB内存
    region: 'cn-hangzhou',
    zone: 'cn-hangzhou-h',
    imageId: 'ubuntu_20_04_x64_20G_alibase_20210420.vhd',
    securityGroupId: 'sg-bp1bdue7vv8vkqj7****',
  },

  // SLB负载均衡配置
  slb: {
    loadBalancerName: 'yunxi-ai-lb',
    addressType: 'internet',
    internetChargeType: 'paybytraffic',
    bandwidth: 100,
  },

  // RDS数据库配置
  rds: {
    engine: 'MySQL',
    engineVersion: '8.0',
    dbInstanceClass: 'mysql.n2.medium.1',
    dbInstanceStorage: 100,
    connectionMode: 'Standard',
  },

  // Redis缓存配置
  redis: {
    instanceClass: 'redis.master.small.default',
    capacity: 1024, // 1GB
    evictionPolicy: 'allkeys-lru',
  },

  // CDN配置
  cdn: {
    domainName: 'ai.yunxi-platform.com',
    sources: [
      {
        content: 'yunxi-ai-origin.oss-cn-hangzhou.aliyuncs.com',
        type: 'oss',
        priority: 20,
      },
    ],
  },
};

// API接口配置
export const apiConfig = {
  // 基础路径
  basePath: '/api/ai',

  // 端点配置
  endpoints: {
    chat: '/chat',
    writing: '/writing',
    health: '/health',
    models: '/models',
    switch: '/switch',
  },

  // 请求配置
  request: {
    timeout: aiConfig.performance.timeout,
    retries: aiConfig.performance.maxRetries,
    headers: {
      'Content-Type': 'application/json',
      'X-API-Version': '1.0',
      'X-Client': 'yunxi-ai-platform',
    },
  },

  // 响应配置
  response: {
    maxSize: 10 * 1024 * 1024, // 10MB
    compression: true,
    caching: {
      enabled: true,
      ttl: 300, // 5分钟
    },
  },
};

// 监控和日志配置
export const monitoringConfig = {
  // 性能监控
  performance: {
    enableMetrics: true,
    metricsInterval: 30000, // 30秒
    alertThresholds: {
      responseTime: 3000, // 3秒
      errorRate: 0.05, // 5%
      throughput: 100, // 每分钟100请求
    },
  },

  // 日志配置
  logging: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    enableRequestLogging: true,
    enableErrorLogging: true,
    enablePerformanceLogging: true,
    logFormat: 'json',
  },

  // 健康检查
  healthCheck: {
    enabled: true,
    interval: 60000, // 1分钟
    timeout: 5000, // 5秒
    endpoints: ['/api/health', '/api/ai/health'],
  },
};

// 安全配置
export const securityConfig = {
  // API密钥管理
  apiKeys: {
    rotation: {
      enabled: true,
      interval: 30 * 24 * 60 * 60 * 1000, // 30天
      notificationDays: 7, // 提前7天通知
    },
    encryption: {
      algorithm: 'aes-256-gcm',
      keyDerivation: 'pbkdf2',
    },
  },

  // 访问控制
  accessControl: {
    enableRateLimit: true,
    rateLimit: {
      windowMs: 60 * 1000, // 1分钟
      max: 100, // 每分钟最多100请求
      message: '请求过于频繁，请稍后再试',
    },
    enableCORS: true,
    allowedOrigins: ['https://yunxi-ai.com', 'https://www.yunxi-ai.com', 'http://localhost:3000'],
  },

  // 数据保护
  dataProtection: {
    enableEncryption: true,
    enableAuditLog: true,
    dataRetention: 90, // 90天
    enableAnonymization: true,
  },
};

// 导出配置验证函数
export function validateConfig(): boolean {
  try {
    // 验证必需的配置项
    if (!aiConfig.deepseek.apiKey) {
      throw new Error('DeepSeek API密钥未配置');
    }

    if (!aiConfig.deepseek.baseUrl) {
      throw new Error('DeepSeek API基础URL未配置');
    }

    if (aiConfig.performance.timeout < 1000) {
      throw new Error('超时时间不能少于1秒');
    }

    console.log('✅ AI配置验证通过');
    return true;
  } catch (error) {
    console.error('❌ AI配置验证失败:', error);
    return false;
  }
}

// 导出默认配置
export default aiConfig;
