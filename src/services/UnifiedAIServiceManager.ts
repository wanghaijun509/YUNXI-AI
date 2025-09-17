/**
 * 云夕AI平台 - 统一AI服务管理器
 * 支持多模型云服务器部署，统一封装API接口
 * 专为阿里云服务器部署优化，支持DeepSeek V3/R1模型
 */

import { AIService, AIProvider, DeepSeekModel, AIRequest, AIResponse } from './AIService';
import { FastResponseService } from './FastResponseService';

// 云服务器部署配置
export interface CloudDeploymentConfig {
  provider: 'aliyun' | 'aws' | 'azure' | 'tencent';
  region: string;
  enableLoadBalancing: boolean;
  enableAutoScaling: boolean;
  enableCaching: boolean;
  cacheTimeout: number;
  healthCheckInterval: number;
}

// 模型性能配置
export interface ModelPerformanceConfig {
  targetResponseTime: number; // 目标响应时间（毫秒）
  maxConcurrentRequests: number;
  enableRequestQueue: boolean;
  priorityLevels: string[];
}

// 统一AI服务管理器
export class UnifiedAIServiceManager {
  private static instance: UnifiedAIServiceManager;
  private aiService: AIService;
  private fastResponseService: FastResponseService;
  private cloudConfig: CloudDeploymentConfig;
  private performanceConfig: ModelPerformanceConfig;
  private requestQueue: Map<string, AIRequest[]> = new Map();
  private activeRequests: Set<string> = new Set();
  private responseCache: Map<string, { response: AIResponse; timestamp: number }> = new Map();
  private isWarmedUp: boolean = false;

  private constructor() {
    this.aiService = AIService.getInstance();
    this.fastResponseService = FastResponseService.getInstance();
    this.cloudConfig = this.loadCloudConfig();
    this.performanceConfig = this.loadPerformanceConfig();
    this.initializeHealthMonitoring();
    this.warmUpService(); // 预热服务
  }

  /**
   * 获取单例实例
   */
  public static getInstance(): UnifiedAIServiceManager {
    if (!UnifiedAIServiceManager.instance) {
      UnifiedAIServiceManager.instance = new UnifiedAIServiceManager();
    }
    return UnifiedAIServiceManager.instance;
  }

  /**
   * 统一AI对话接口 - 支持V3和R1模型切换，优化响应速度
   */
  public async chat(
    message: string,
    options: {
      model?: DeepSeekModel;
      useR1ForComplexQueries?: boolean;
      context?: string[];
      priority?: 'high' | 'normal' | 'low';
      fastMode?: boolean; // 新增快速模式
    } = {}
  ): Promise<AIResponse> {
    const {
      model = DeepSeekModel.V3,
      useR1ForComplexQueries = true,
      context = [],
      priority = 'normal',
      fastMode = true, // 默认启用快速模式
    } = options;

    // 智能模型选择：快速模式下优先使用V3
    const selectedModel = fastMode ? DeepSeekModel.V3 : this.selectOptimalModel(message, model, useR1ForComplexQueries);

    // 移除快速响应拦截 - 所有请求必须通过DeepSeek API

    // 移除缓存拦截 - 所有请求必须通过DeepSeek API

    // 构建请求 - 快速模式优化
    const request: AIRequest = {
      prompt: message,
      provider: AIProvider.DEEPSEEK,
      model: selectedModel,
      maxTokens: fastMode ? 500 : (selectedModel === DeepSeekModel.R1 ? 3000 : 2000), // 快速模式大幅限制token
      temperature: fastMode ? 0.9 : (selectedModel === DeepSeekModel.R1 ? 0.6 : 0.7), // 快速模式提高随机性
      timeout: fastMode ? 1500 : 2500, // 快速模式1.5秒超时
    };

    // 处理请求队列（高优先级请求优先处理）
    if (priority === 'high') {
      return this.processHighPriorityRequest(request);
    }

    return this.processRequest(request);
  }

  /**
   * 智能模型选择 - 优化版本，减少判断时间
   */
  private selectOptimalModel(
    message: string,
    defaultModel: DeepSeekModel,
    useR1ForComplexQueries: boolean
  ): DeepSeekModel {
    if (!useR1ForComplexQueries) {
      return defaultModel;
    }

    // 快速长度检测 - 超过150字符使用R1
    if (message.length > 150) {
      return DeepSeekModel.R1;
    }

    // 简化关键词检测 - 只检测最核心的复杂查询词
    const complexKeywords = ['分析', '推理', '计算', '解决', '为什么', '如何'];
    const hasComplexKeywords = complexKeywords.some(keyword => message.includes(keyword));

    return hasComplexKeywords ? DeepSeekModel.R1 : defaultModel;
  }

  /**
   * 处理高优先级请求 - 直接调用DeepSeek API
   */
  private async processHighPriorityRequest(request: AIRequest): Promise<AIResponse> {
    const requestId = this.generateRequestId();
    const startTime = Date.now(); // 移到外层作用域
    this.activeRequests.add(requestId);

    try {
      // 直接调用DeepSeek API，依赖客户端超时配置
      const response = await this.aiService.generateText(request);

      const responseTime = Date.now() - startTime;

      // 移除缓存存储 - 减少服务层开销

      return {
        ...response,
        responseTime,
      };
    } catch (error) {
      // 直接返回错误，不使用快速响应服务
      const responseTime = Date.now() - startTime;
      console.error(`❌ DeepSeek API请求失败: ${error}`);

      return {
        content: '',
        provider: AIProvider.DEEPSEEK,
        model: request.model || DeepSeekModel.V3,
        responseTime,
        error: error instanceof Error ? error.message : String(error),
      };
    } finally {
      this.activeRequests.delete(requestId);
    }
  }

  /**
   * 处理普通请求
   */
  private async processRequest(request: AIRequest): Promise<AIResponse> {
    // 检查并发限制
    if (this.activeRequests.size >= this.performanceConfig.maxConcurrentRequests) {
      if (this.performanceConfig.enableRequestQueue) {
        return this.queueRequest(request);
      } else {
        throw new Error('服务繁忙，请稍后重试');
      }
    }

    return this.processHighPriorityRequest(request);
  }

  /**
   * 请求队列处理
   */
  private async queueRequest(request: AIRequest): Promise<AIResponse> {
    return new Promise((resolve, reject) => {
      const requestId = this.generateRequestId();
      const queueKey = request.model || 'default';
      
      if (!this.requestQueue.has(queueKey)) {
        this.requestQueue.set(queueKey, []);
      }
      
      this.requestQueue.get(queueKey)!.push({
        ...request,
        resolve,
        reject,
      } as any);

      // 处理队列
      this.processQueue(queueKey);
    });
  }

  /**
   * 处理队列
   */
  private async processQueue(queueKey: string): Promise<void> {
    const queue = this.requestQueue.get(queueKey);
    if (!queue || queue.length === 0) return;

    if (this.activeRequests.size < this.performanceConfig.maxConcurrentRequests) {
      const request = queue.shift()!;
      try {
        const response = await this.processHighPriorityRequest(request);
        (request as any).resolve(response);
      } catch (error) {
        (request as any).reject(error);
      }

      // 继续处理队列
      setTimeout(() => this.processQueue(queueKey), 10);
    }
  }

  /**
   * 获取服务状态
   */
  public async getServiceStatus(): Promise<{
    status: string;
    models: string[];
    activeRequests: number;
    queueLength: number;
    cloudConfig: CloudDeploymentConfig;
    performance: {
      averageResponseTime: number;
      successRate: number;
    };
  }> {
    const health = await this.aiService.checkHealth();
    const queueLength = Array.from(this.requestQueue.values())
      .reduce((total, queue) => total + queue.length, 0);

    return {
      status: health.status,
      models: [DeepSeekModel.V3, DeepSeekModel.R1],
      activeRequests: this.activeRequests.size,
      queueLength,
      cloudConfig: this.cloudConfig,
      performance: {
        averageResponseTime: 2500, // 实际应该从监控数据获取
        successRate: 0.98, // 实际应该从监控数据获取
      },
    };
  }

  /**
   * 加载云配置
   */
  private loadCloudConfig(): CloudDeploymentConfig {
    return {
      provider: (process.env.CLOUD_PROVIDER as any) || 'aliyun',
      region: process.env.DEPLOYMENT_REGION || 'cn-hangzhou',
      enableLoadBalancing: process.env.NODE_ENV === 'production',
      enableAutoScaling: process.env.NODE_ENV === 'production',
      enableCaching: process.env.ENABLE_AI_CACHING === 'true',
      cacheTimeout: parseInt(process.env.AI_CACHE_TTL || '300'),
      healthCheckInterval: 30000, // 30秒健康检查
    };
  }

  /**
   * 加载性能配置
   */
  private loadPerformanceConfig(): ModelPerformanceConfig {
    return {
      targetResponseTime: 3000, // 3秒目标响应时间
      maxConcurrentRequests: 10,
      enableRequestQueue: true,
      priorityLevels: ['high', 'normal', 'low'],
    };
  }

  /**
   * 初始化健康监控
   */
  private initializeHealthMonitoring(): void {
    setInterval(async () => {
      try {
        await this.aiService.checkHealth();
      } catch (error) {
        console.error('AI服务健康检查失败:', error);
      }
    }, this.cloudConfig.healthCheckInterval);
  }

  /**
   * 生成请求ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}`;
  }

  /**
   * 生成缓存键
   */
  private generateCacheKey(message: string, model: string): string {
    return `${model}_${Buffer.from(message).toString('base64').slice(0, 20)}`;
  }

  /**
   * 从缓存获取响应
   */
  private getFromCache(key: string): AIResponse | null {
    const cached = this.responseCache.get(key);
    if (!cached) return null;

    // 检查缓存是否过期（5分钟）
    if (Date.now() - cached.timestamp > 300000) {
      this.responseCache.delete(key);
      return null;
    }

    return cached.response;
  }

  /**
   * 存储到缓存
   */
  private storeToCache(key: string, response: AIResponse): void {
    this.responseCache.set(key, {
      response,
      timestamp: Date.now(),
    });

    // 限制缓存大小
    if (this.responseCache.size > 100) {
      const firstKey = this.responseCache.keys().next().value;
      this.responseCache.delete(firstKey);
    }
  }

  /**
   * 预热服务 - 发送预热请求以减少首次响应延迟
   */
  private async warmUpService(): Promise<void> {
    if (this.isWarmedUp) return;

    try {
      console.log('🔥 预热AI服务...');

      // 发送简单的预热请求
      const warmupRequest: AIRequest = {
        prompt: 'hi',
        provider: AIProvider.DEEPSEEK,
        model: DeepSeekModel.V3,
        maxTokens: 10,
        temperature: 0.1,
        timeout: 5000,
      };

      await this.aiService.generateText(warmupRequest);
      this.isWarmedUp = true;
      console.log('✅ AI服务预热完成');
    } catch (error) {
      console.warn('⚠️ AI服务预热失败:', error);
    }
  }
}

export default UnifiedAIServiceManager;
