import { NextRequest, NextResponse } from 'next/server';
import { AIService, AIProvider, DeepSeekModel } from '@/services/AIService';
import { aiConfig, validateConfig } from '@/config/ai.config';

/**
 * 云夕AI平台 - AI服务健康检查API
 * 提供AI服务状态监控和性能指标
 */

interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  services: {
    deepseek: {
      status: 'healthy' | 'unhealthy';
      models: string[];
      responseTime?: number;
      lastCheck: string;
    };
    openai?: {
      status: 'healthy' | 'unhealthy';
      models: string[];
      responseTime?: number;
      lastCheck: string;
    };
  };
  performance: {
    averageResponseTime: number;
    successRate: number;
    totalRequests: number;
    errorCount: number;
  };
  configuration: {
    defaultProvider: string;
    defaultModel: string;
    timeout: number;
    maxRetries: number;
  };
  deployment: {
    environment: string;
    cloudProvider: string;
    region: string;
  };
}

// 性能统计（简单内存存储，生产环境应使用Redis）
let performanceStats = {
  totalRequests: 0,
  successfulRequests: 0,
  totalResponseTime: 0,
  errorCount: 0,
  lastReset: Date.now()
};

/**
 * 处理GET请求 - 健康检查
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // 验证配置
    const configValid = validateConfig();
    if (!configValid) {
      return NextResponse.json({
        status: 'unhealthy',
        error: 'AI配置验证失败',
        timestamp: new Date().toISOString()
      }, { status: 503 });
    }

    // 初始化AI服务
    const aiService = new AIService();
    
    // 检查DeepSeek服务
    const deepseekHealth = await checkDeepSeekHealth(aiService);
    
    // 检查OpenAI服务（如果配置了）
    const openaiHealth = await checkOpenAIHealth(aiService);
    
    // 计算整体状态
    const overallStatus = calculateOverallStatus(deepseekHealth, openaiHealth);
    
    // 计算性能指标
    const performance = calculatePerformanceMetrics();
    
    // 构建健康检查结果
    const healthResult: HealthCheckResult = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      services: {
        deepseek: deepseekHealth,
        ...(openaiHealth && { openai: openaiHealth })
      },
      performance,
      configuration: {
        defaultProvider: aiConfig.defaults.provider,
        defaultModel: aiConfig.defaults.model,
        timeout: aiConfig.performance.timeout,
        maxRetries: aiConfig.performance.maxRetries
      },
      deployment: {
        environment: aiConfig.deployment.environment,
        cloudProvider: aiConfig.deployment.cloudProvider,
        region: aiConfig.deployment.region
      }
    };

    // 设置响应头
    const headers = new Headers();
    headers.set('X-Health-Check-Time', `${Date.now() - startTime}ms`);
    headers.set('X-Service-Version', '1.0.0');
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');

    const statusCode = overallStatus === 'healthy' ? 200 : 
                      overallStatus === 'degraded' ? 200 : 503;

    return NextResponse.json(healthResult, { 
      status: statusCode,
      headers 
    });

  } catch (error) {
    console.error('健康检查失败:', error);
    
    const errorResult = {
      status: 'unhealthy',
      error: error instanceof Error ? error.message : '未知错误',
      timestamp: new Date().toISOString(),
      responseTime: Date.now() - startTime
    };

    return NextResponse.json(errorResult, { status: 503 });
  }
}

/**
 * 检查DeepSeek服务健康状态
 */
async function checkDeepSeekHealth(aiService: AIService) {
  const startTime = Date.now();
  
  try {
    // 发送测试请求 - 使用更短的超时时间
    const testResponse = await aiService.generateText({
      prompt: 'Hi',
      provider: AIProvider.DEEPSEEK,
      model: DeepSeekModel.V3,
      maxTokens: 5,
      temperature: 0.1,
      timeout: 3000
    });

    const responseTime = Date.now() - startTime;
    
    if (testResponse.error) {
      throw new Error(testResponse.error);
    }

    return {
      status: 'healthy' as const,
      models: [DeepSeekModel.V3, DeepSeekModel.R1],
      responseTime,
      lastCheck: new Date().toISOString()
    };

  } catch (error) {
    console.error('DeepSeek健康检查失败:', error);
    
    return {
      status: 'unhealthy' as const,
      models: [DeepSeekModel.V3, DeepSeekModel.R1],
      responseTime: Date.now() - startTime,
      lastCheck: new Date().toISOString(),
      error: error instanceof Error ? error.message : '未知错误'
    };
  }
}

/**
 * 检查OpenAI服务健康状态
 */
async function checkOpenAIHealth(aiService: AIService) {
  const startTime = Date.now();
  
  try {
    // 检查是否配置了OpenAI
    const health = await aiService.checkHealth();
    if (!health.providers.includes('OpenAI')) {
      return null; // 未配置OpenAI
    }

    // 发送测试请求
    const testResponse = await aiService.generateText({
      prompt: '测试',
      provider: AIProvider.OPENAI,
      model: 'gpt-3.5-turbo',
      maxTokens: 10,
      temperature: 0.1,
      timeout: 5000
    });

    const responseTime = Date.now() - startTime;
    
    if (testResponse.error) {
      throw new Error(testResponse.error);
    }

    return {
      status: 'healthy' as const,
      models: ['gpt-3.5-turbo', 'gpt-4'],
      responseTime,
      lastCheck: new Date().toISOString()
    };

  } catch (error) {
    console.error('OpenAI健康检查失败:', error);
    
    return {
      status: 'unhealthy' as const,
      models: ['gpt-3.5-turbo', 'gpt-4'],
      responseTime: Date.now() - startTime,
      lastCheck: new Date().toISOString(),
      error: error instanceof Error ? error.message : '未知错误'
    };
  }
}

/**
 * 计算整体健康状态
 */
function calculateOverallStatus(deepseekHealth: any, openaiHealth: any) {
  const healthyServices = [];
  const unhealthyServices = [];

  if (deepseekHealth.status === 'healthy') {
    healthyServices.push('deepseek');
  } else {
    unhealthyServices.push('deepseek');
  }

  if (openaiHealth) {
    if (openaiHealth.status === 'healthy') {
      healthyServices.push('openai');
    } else {
      unhealthyServices.push('openai');
    }
  }

  // 如果主要服务（DeepSeek）健康，则整体健康
  if (deepseekHealth.status === 'healthy') {
    return unhealthyServices.length > 0 ? 'degraded' : 'healthy';
  } else {
    return 'unhealthy';
  }
}

/**
 * 计算性能指标
 */
function calculatePerformanceMetrics() {
  const now = Date.now();
  const timeSinceReset = now - performanceStats.lastReset;
  
  // 如果超过1小时，重置统计
  if (timeSinceReset > 60 * 60 * 1000) {
    performanceStats = {
      totalRequests: 0,
      successfulRequests: 0,
      totalResponseTime: 0,
      errorCount: 0,
      lastReset: now
    };
  }

  const averageResponseTime = performanceStats.totalRequests > 0 
    ? performanceStats.totalResponseTime / performanceStats.totalRequests 
    : 0;
    
  const successRate = performanceStats.totalRequests > 0 
    ? performanceStats.successfulRequests / performanceStats.totalRequests 
    : 1;

  return {
    averageResponseTime: Math.round(averageResponseTime),
    successRate: Math.round(successRate * 100) / 100,
    totalRequests: performanceStats.totalRequests,
    errorCount: performanceStats.errorCount
  };
}

/**
 * 更新性能统计（供其他API调用）
 */
export function updatePerformanceStats(responseTime: number, success: boolean) {
  performanceStats.totalRequests++;
  performanceStats.totalResponseTime += responseTime;
  
  if (success) {
    performanceStats.successfulRequests++;
  } else {
    performanceStats.errorCount++;
  }
}

/**
 * 处理HEAD请求 - 简单健康检查
 */
export async function HEAD(request: NextRequest) {
  try {
    const aiService = new AIService();
    const health = await aiService.checkHealth();
    
    const isHealthy = health.status === 'healthy' && health.providers.length > 0;
    const statusCode = isHealthy ? 200 : 503;
    
    return new NextResponse(null, { 
      status: statusCode,
      headers: {
        'X-Service-Status': health.status,
        'X-Providers': health.providers.join(','),
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    });
  } catch (error) {
    return new NextResponse(null, { 
      status: 503,
      headers: {
        'X-Service-Status': 'unhealthy',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    });
  }
}
