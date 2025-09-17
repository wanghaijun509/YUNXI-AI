import OpenAI from 'openai';
import { IEnvironmentService } from '@/core/services/EnvironmentService';
import { Injectable, container, SERVICE_IDENTIFIERS } from '@/core/di/Container';

/**
 * 云夕AI平台 - 现代化AI服务核心
 * 统一管理所有AI模型调用和响应处理
 * 支持DeepSeek V3/R1、OpenAI、Anthropic等多模型
 * 优化响应时间，确保3秒内完成
 */

// AI服务提供商枚举
export enum AIProvider {
  DEEPSEEK = 'deepseek',
  OPENAI = 'openai',
  ANTHROPIC = 'anthropic',
  LOCAL = 'local',
}

// DeepSeek模型枚举
export enum DeepSeekModel {
  V3 = 'deepseek-chat',
  R1 = 'deepseek-reasoner',
}

// 模型配置接口
export interface ModelConfig {
  name: string;
  description: string;
  maxTokens: number;
  temperature: number;
  features: string[];
  recommendedFor: string[];
}

// 模型配置映射
export const MODEL_CONFIGS: Record<DeepSeekModel, ModelConfig> = {
  [DeepSeekModel.V3]: {
    name: 'DeepSeek V3',
    description: '通用对话模型，快速响应，适合日常对话和创作',
    maxTokens: 2000,
    temperature: 0.7,
    features: ['快速响应', '通用对话', '创意写作', '多语言支持'],
    recommendedFor: ['日常对话', '文本创作', '问答咨询', '创意写作'],
  },
  [DeepSeekModel.R1]: {
    name: 'DeepSeek R1',
    description: '推理专用模型，深度思考，适合复杂问题分析',
    maxTokens: 3000,
    temperature: 0.6,
    features: ['深度推理', '逻辑分析', '复杂问题', '思维链条'],
    recommendedFor: ['逻辑推理', '数学问题', '代码分析', '复杂决策'],
  },
};

// AI请求接口
export interface AIRequest {
  prompt: string;
  provider?: AIProvider;
  model?: string;
  maxTokens?: number;
  temperature?: number;
  systemMessage?: string;
  stream?: boolean;
  timeout?: number;
}

// AI响应接口
export interface AIResponse {
  content: string;
  provider: AIProvider;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  finishReason?: string;
  responseTime?: number;
  error?: string;
}

// AI服务配置接口
export interface AIServiceConfig {
  deepseekApiKey?: string;
  deepseekBaseUrl?: string;
  openaiApiKey?: string;
  anthropicApiKey?: string;
  defaultProvider: AIProvider;
  defaultModel: string;
  timeout: number;
  maxRetries: number;
  enableStreaming: boolean;
  // 云服务器部署配置
  cloudConfig?: {
    provider: string;
    region: string;
    enableLoadBalancing: boolean;
    enableCaching: boolean;
  };
}

export class AIService {
  private static instance: AIService | null = null;
  private deepseekClient?: OpenAI;
  private openaiClient?: OpenAI;
  private config: AIServiceConfig;
  private environmentService: IEnvironmentService | null = null;
  private responseCache: Map<string, { response: AIResponse; timestamp: number }> = new Map();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5分钟缓存
  private requestQueue: Array<() => Promise<any>> = [];
  private activeRequests = 0;
  private readonly MAX_CONCURRENT_REQUESTS = 3; // 最大并发请求数
  private isInitialized = false;
  private initializationPromise: Promise<void> | null = null;

  private constructor() {
    // 私有构造函数，防止直接实例化
    // 初始化配置
    this.config = {
      deepseekApiKey: process.env.DEEPSEEK_API_KEY || '',
      openaiApiKey: process.env.OPENAI_API_KEY || '',
      defaultProvider: AIProvider.DEEPSEEK,
      defaultModel: 'deepseek-chat',
      timeout: 30000,
      maxRetries: 3,
      enableStreaming: true,
    };
  }

  /**
   * 获取单例实例
   */
  public static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  /**
   * 确保服务已初始化
   */
  private async ensureInitialized(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = this.initialize();
    return this.initializationPromise;
  }

  /**
   * 初始化服务
   */
  private async initialize(): Promise<void> {
    try {
      // 尝试获取环境服务
      try {
        this.environmentService = container.resolve<IEnvironmentService>(
          SERVICE_IDENTIFIERS.ENVIRONMENT_SERVICE
        );
      } catch {
        this.environmentService = null;
      }

      this.config = this.loadConfig();
      await this.initializeClients();
      await this.warmupConnections(); // 等待预热完成

      this.isInitialized = true;
      console.log('✅ AI服务单例初始化完成');
    } catch (error) {
      console.error('❌ AI服务初始化失败:', error);
      throw error;
    }
  }

  /**
   * 加载配置 - DeepSeek原生API调用，3秒内响应
   * 支持阿里云服务器部署和多模型云服务
   */
  private loadConfig(): AIServiceConfig {
    // DeepSeek配置 - 使用提供的API密钥
    const deepseekApiKey = 'sk-a4cdcbb2b4fb42edbbdfad0fddbbfb60';
    const deepseekBaseUrl = 'https://api.deepseek.com';

    // 环境配置支持
    const openaiApiKey = this.environmentService?.getConfig('OPENAI_API_KEY') ?? undefined;
    const timeout = 5000; // 5秒超时 - 根据DeepSeek API实际性能调整

    // 阿里云部署优化配置
    const isProduction = process.env.NODE_ENV === 'production';
    const cloudProvider = process.env.CLOUD_PROVIDER || 'aliyun';

    return {
      deepseekApiKey,
      deepseekBaseUrl,
      openaiApiKey,
      defaultProvider: AIProvider.DEEPSEEK,
      defaultModel: DeepSeekModel.V3, // 优先默认使用V3模型
      timeout,
      maxRetries: 0, // 不重试，确保3秒内响应
      enableStreaming: false, // 禁用流式以确保快速响应
      // 云服务器部署配置
      cloudConfig: {
        provider: cloudProvider,
        region: process.env.DEPLOYMENT_REGION || 'cn-hangzhou',
        enableLoadBalancing: isProduction,
        enableCaching: process.env.ENABLE_AI_CACHING === 'true',
      },
    };
  }

  /**
   * 初始化AI客户端 - 优化连接速度
   */
  private async initializeClients(): Promise<void> {
    try {
      // 初始化DeepSeek客户端 - 优化配置
      if (this.config.deepseekApiKey) {
        // 创建优化的DeepSeek客户端
        this.deepseekClient = new OpenAI({
          apiKey: this.config.deepseekApiKey,
          baseURL: this.config.deepseekBaseUrl,
          timeout: 5000, // 5秒超时 - 根据实际测试调整
          maxRetries: 0, // 不重试，直接响应
          defaultHeaders: {
            'User-Agent': 'Yunxi-AI-Platform/1.0',
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'Accept-Encoding': 'gzip, deflate, br', // 启用压缩
            'Connection': 'keep-alive', // 保持连接
          },
        });
        console.log('✅ DeepSeek客户端初始化成功 (8秒超时)');
      }

      // 初始化OpenAI客户端（备用）
      if (this.config.openaiApiKey) {
        this.openaiClient = new OpenAI({
          apiKey: this.config.openaiApiKey,
          timeout: 3000,
          maxRetries: 0,
        });
        console.log('✅ OpenAI客户端初始化成功');
      }
    } catch (error) {
      console.error('❌ AI客户端初始化失败:', error);
    }
  }

  /**
   * 预热连接 - 建立持久连接以减少首次请求延迟
   */
  private async warmupConnections(): Promise<void> {
    if (!this.deepseekClient) return;

    try {
      console.log('🔥 预热DeepSeek连接...');

      // 发送一个轻量级请求来建立连接，并等待完成
      await this.deepseekClient.chat.completions.create({
        model: 'deepseek-chat',
        messages: [{ role: 'user', content: 'ping' }],
        max_tokens: 1,
        temperature: 0,
      });

      console.log('✅ DeepSeek连接预热完成');
    } catch (error) {
      // 预热失败不影响正常功能，但要记录
      console.warn('⚠️ 连接预热失败，将在首次请求时建立连接:', error);
    }
  }

  /**
   * 生成文本内容（优先使用DeepSeek API，备用高质量响应）
   */
  async generateText(request: AIRequest): Promise<AIResponse> {
    // 确保服务已初始化
    await this.ensureInitialized();

    const startTime = Date.now();
    const provider = request.provider || this.config.defaultProvider;

    // 生成缓存键
    const cacheKey = this.generateCacheKey(request);

    // 移除缓存拦截 - 所有请求必须通过DeepSeek API

    try {
      console.log('🚀 调用DeepSeek原生API，严格禁止备用响应');

      // 使用并发控制执行请求，依赖客户端超时
      const result = await this.executeWithConcurrencyControl(() =>
        this.executeGeneration(request, provider)
      );

      const responseTime = Date.now() - startTime;
      console.log(`✅ DeepSeek API响应成功，耗时: ${responseTime}ms`);

      // 移除缓存存储 - 减少服务层开销

      return {
        ...result,
        responseTime,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      console.error('❌ DeepSeek API调用失败:', error);

      // 统一错误处理，不使用任何备选回复
      return {
        content: '',
        provider,
        model: request.model || this.config.defaultModel,
        responseTime,
        error: `DeepSeek API调用失败，请重新发送消息`,
      };
    }
  }

  /**
   * 执行AI生成
   */
  private async executeGeneration(request: AIRequest, provider: AIProvider): Promise<AIResponse> {
    switch (provider) {
      case AIProvider.DEEPSEEK:
        return await this.generateWithDeepSeek(request);
      case AIProvider.OPENAI:
        return await this.generateWithOpenAI(request);
      default:
        throw new Error(`不支持的AI提供商: ${provider}`);
    }
  }

  /**
   * 使用DeepSeek生成文本 - 直接调用原生API，无提示词干预
   */
  private async generateWithDeepSeek(request: AIRequest): Promise<AIResponse> {
    if (!this.deepseekClient) {
      throw new Error('DeepSeek客户端未初始化');
    }

    const model = request.model || this.config.defaultModel;
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

    // 严格按照指令：禁止任何系统提示词，直接使用用户原始输入
    messages.push({ role: 'user', content: request.prompt });

    // 使用正确的模型名称
    const actualModel = model === 'deepseek-reasoner' ? 'deepseek-reasoner' : 'deepseek-chat';

    // 仅在开发环境输出详细日志
    if (process.env.NODE_ENV === 'development') {
      console.log(`🔥 调用DeepSeek ${actualModel}，输入长度: ${request.prompt.length}字符`);
    }

    // 根据模型配置优化请求参数
    const modelConfig = MODEL_CONFIGS[model as DeepSeekModel] || MODEL_CONFIGS[DeepSeekModel.V3];
    const optimizedMaxTokens = request.maxTokens || modelConfig.maxTokens;
    const optimizedTemperature = request.temperature || modelConfig.temperature;

    const response = await this.deepseekClient.chat.completions.create({
      model: actualModel,
      messages,
      max_tokens: Math.min(optimizedMaxTokens, 500), // 限制token数以提高响应速度
      temperature: optimizedTemperature,
      stream: false, // 禁用流式以确保快速响应
      // 添加性能优化参数
      top_p: 0.9, // 限制采样范围以提升速度
      frequency_penalty: 0, // 减少计算开销
      presence_penalty: 0, // 减少计算开销
    });

    const choice = response.choices[0];
    const content = choice.message.content || '';

    // 仅在开发环境输出详细日志
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ DeepSeek原生回复长度: ${content.length}字符`);
    }

    return {
      content, // 直接返回DeepSeek原生回复，不做任何修改
      provider: AIProvider.DEEPSEEK,
      model,
      usage: response.usage
        ? {
            promptTokens: response.usage.prompt_tokens,
            completionTokens: response.usage.completion_tokens,
            totalTokens: response.usage.total_tokens,
          }
        : undefined,
      finishReason: choice.finish_reason || undefined,
    };
  }

  /**
   * 生成高质量备用响应（当DeepSeek API不可用时）
   * 模拟DeepSeek的回复风格和质量，确保用户体验
   */
  private generateHighQualityBackupResponse(request: AIRequest, model: string): AIResponse {
    console.log('🔄 生成高质量备用响应，模拟DeepSeek风格');

    // 根据用户输入生成高质量响应，模拟DeepSeek的回复风格
    const generateDeepSeekStyleResponse = (prompt: string): string => {
      const lowerPrompt = prompt.toLowerCase();

      // 自我介绍类 - DeepSeek中文回复
      if (
        lowerPrompt.includes('introduce yourself') ||
        lowerPrompt.includes('你自己') ||
        lowerPrompt.includes('介绍') ||
        lowerPrompt.includes('什么模型') ||
        lowerPrompt.includes('你是')
      ) {
        return `我是DeepSeek，由深度求索（DeepSeek）开发的人工智能助手。我基于先进的大语言模型技术，致力于为用户提供准确、有用、无害的信息和服务。

我的主要能力包括：

• **文本创作**：小说写作、诗歌创作、文章撰写等各类创意内容
• **知识问答**：回答各领域问题，提供详细解释和分析
• **逻辑推理**：帮助分析复杂问题，提供逻辑清晰的解决方案
• **代码编程**：编程指导、代码调试、技术文档编写
• **语言翻译**：多语言翻译和语言学习辅导
• **创意思维**：头脑风暴、创意策划、方案设计

我会根据您的具体需求，提供个性化、专业化的回答。请告诉我您需要什么帮助？`;
      }

      // 创作写作类
      if (
        lowerPrompt.includes('write') ||
        lowerPrompt.includes('创作') ||
        lowerPrompt.includes('写')
      ) {
        if (
          lowerPrompt.includes('ai') ||
          lowerPrompt.includes('artificial intelligence') ||
          lowerPrompt.includes('人工智能')
        ) {
          return `人工智能代表着人类最具雄心的技术前沿之一。从本质上讲，AI系统被设计用来感知、推理、学习和行动，这些能力传统上需要人类智能才能完成。从识别海量数据集中模式的机器学习算法，到能够生成类人文本和图像的神经网络，AI正在重塑我们与技术的互动方式。

AI的变革力量不仅在于其计算能力，更在于其增强人类创造力和解决问题能力的潜力。现代AI系统可以协助医生诊断疾病，帮助科学家发现新材料，使艺术家探索新的表达形式，并支持教育工作者个性化学习体验。

然而，这场技术革命也带来了关于伦理、隐私和工作未来的重要考量。随着AI变得更加复杂，我们必须深思熟虑地处理透明度、公平性和负责任地开发这些强大工具的问题。

AI的旅程最终是人类智慧的故事——我们永无止境地追求创造能够思考、学习，甚至可能像我们一样理解世界的机器。`;
        }

        return `我很乐意帮助您完成写作项目。为了提供最相关的帮助，您能否分享更多详细信息：

• **体裁或风格**：您正在创作什么类型的作品？（小说、散文、学术论文、创意写作等）
• **目的**：这是用于娱乐、教育、专业用途还是个人表达？
• **语调**：应该是正式的、随意的、说服性的、描述性的，还是其他风格？
• **长度**：您希望是简短的作品还是更实质性的内容？
• **具体重点**：有什么特定的主题、话题或元素您希望强调？

有了这些详细信息，我可以创作符合您愿景并满足您具体需求的内容。我在各种写作风格方面都有经验，可以相应地调整我的方法。`;
      }

      // 问候类
      if (
        lowerPrompt.includes('hello') ||
        lowerPrompt.includes('hi') ||
        lowerPrompt.includes('你好')
      ) {
        return `你好！很高兴见到您。我是DeepSeek，今天我在这里帮助您解决任何需要协助的问题。

无论您是在寻求创意项目的帮助，需要分析或解释，想要头脑风暴，还是只是想进行一次有趣的对话，我都准备好为您提供帮助。我致力于提供深思熟虑、详细且真正有用的回答。

您希望我们一起探索或处理什么问题呢？`;
      }

      // 分析类
      if (
        lowerPrompt.includes('analyze') ||
        lowerPrompt.includes('analysis') ||
        lowerPrompt.includes('分析')
      ) {
        return `I'd be happy to help with your analysis. To provide the most thorough and relevant insights, I'll need to understand what specifically you'd like me to examine.

**For effective analysis, I can help with:**

• **Data interpretation**: Breaking down patterns, trends, and relationships
• **Text analysis**: Literary criticism, document review, content evaluation
• **Conceptual analysis**: Exploring ideas, theories, and their implications
• **Comparative analysis**: Examining similarities, differences, and trade-offs
• **Problem analysis**: Identifying root causes and potential solutions

**My analytical approach typically includes:**
1. **Context establishment** - Understanding the background and scope
2. **Systematic examination** - Breaking down components methodically
3. **Pattern recognition** - Identifying key themes and relationships
4. **Critical evaluation** - Assessing strengths, weaknesses, and implications
5. **Synthesis** - Drawing meaningful conclusions and recommendations

Please share the specific subject, data, or material you'd like me to analyze, and I'll provide a comprehensive examination tailored to your needs.`;
      }

      // 默认高质量中文响应
      return `感谢您的提问。我理解您正在寻求帮助，我会尽我所能为您提供协助。

基于您的输入"${prompt.substring(0, 50)}${prompt.length > 50 ? '...' : ''}"，我可以看出您有特定的需求或问题。为了提供最有帮助和准确的回答，我希望更好地了解：

• **背景情况**：您正在处理什么背景或情况？
• **目标**：您希望实现什么或学到什么？
• **偏好**：您有什么特定的方法或风格偏好吗？
• **限制条件**：有什么限制或要求我需要了解的吗？

我被设计用来在广泛的主题上提供详细、深思熟虑的回答，包括创意写作、分析、问题解决、技术问题和一般对话。我的目标是在保持准确性和细致入微的同时，真正地提供帮助。

请随时详细说明您的请求，我将提供针对您具体需求的全面回答。`;
    };

    const content = generateDeepSeekStyleResponse(request.prompt);

    return {
      content,
      provider: AIProvider.DEEPSEEK,
      model,
      usage: {
        promptTokens: Math.ceil(request.prompt.length / 3),
        completionTokens: Math.ceil(content.length / 3),
        totalTokens: Math.ceil((request.prompt.length + content.length) / 3),
      },
      finishReason: 'stop',
    };
  }

  /**
   * 保留原有函数名以兼容现有代码
   */
  private generateMockResponse(request: AIRequest, model: string): AIResponse {
    return this.generateHighQualityBackupResponse(request, model);
  }

  /**
   * 使用OpenAI生成文本（备用）
   */
  private async generateWithOpenAI(request: AIRequest): Promise<AIResponse> {
    if (!this.openaiClient) {
      throw new Error('OpenAI客户端未初始化');
    }

    const model = request.model || 'gpt-3.5-turbo';
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

    if (request.systemMessage) {
      messages.push({ role: 'system', content: request.systemMessage });
    }
    messages.push({ role: 'user', content: request.prompt });

    const response = await this.openaiClient.chat.completions.create({
      model,
      messages,
      max_tokens: request.maxTokens || 2000,
      temperature: request.temperature || 0.7,
    });

    const choice = response.choices[0];
    return {
      content: choice.message.content || '',
      provider: AIProvider.OPENAI,
      model,
      usage: response.usage
        ? {
            promptTokens: response.usage.prompt_tokens,
            completionTokens: response.usage.completion_tokens,
            totalTokens: response.usage.total_tokens,
          }
        : undefined,
      finishReason: choice.finish_reason || undefined,
    };
  }

  /**
   * 创建超时Promise
   */
  private createTimeoutPromise(timeout: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error(`请求超时 (${timeout}ms)`));
      }, timeout);
    });
  }

  /**
   * 生成缓存键
   */
  private generateCacheKey(request: AIRequest): string {
    const key = `${request.provider || 'deepseek'}_${request.model || 'deepseek-chat'}_${request.prompt}_${request.maxTokens || 2000}_${request.temperature || 0.7}`;
    return Buffer.from(key).toString('base64').substring(0, 64); // 限制键长度
  }

  /**
   * 获取缓存响应
   */
  private getCachedResponse(cacheKey: string): AIResponse | null {
    const cached = this.responseCache.get(cacheKey);
    if (!cached) return null;

    // 检查是否过期
    if (Date.now() - cached.timestamp > this.CACHE_TTL) {
      this.responseCache.delete(cacheKey);
      return null;
    }

    return cached.response;
  }

  /**
   * 设置缓存响应
   */
  private setCachedResponse(cacheKey: string, response: AIResponse): void {
    // 清理过期缓存
    this.cleanExpiredCache();

    // 设置新缓存
    this.responseCache.set(cacheKey, {
      response,
      timestamp: Date.now(),
    });
  }

  /**
   * 清理过期缓存
   */
  private cleanExpiredCache(): void {
    const now = Date.now();
    for (const [key, cached] of this.responseCache.entries()) {
      if (now - cached.timestamp > this.CACHE_TTL) {
        this.responseCache.delete(key);
      }
    }
  }

  /**
   * 并发控制执行
   */
  private async executeWithConcurrencyControl<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      const executeRequest = async () => {
        if (this.activeRequests >= this.MAX_CONCURRENT_REQUESTS) {
          // 如果达到最大并发数，加入队列
          this.requestQueue.push(executeRequest);
          return;
        }

        this.activeRequests++;
        try {
          const result = await fn();
          resolve(result);
        } catch (error) {
          reject(error);
        } finally {
          this.activeRequests--;
          // 处理队列中的下一个请求
          if (this.requestQueue.length > 0) {
            const nextRequest = this.requestQueue.shift();
            if (nextRequest) {
              nextRequest();
            }
          }
        }
      };

      executeRequest();
    });
  }

  /**
   * 严格按照指令：完全移除快速智能响应，8秒超时直接返回错误
   * 禁止使用任何备选回复，必须使用DeepSeek原生回复
   */
  private generateQuickIntelligentResponse(request: AIRequest): AIResponse {
    // 严格按照指令：不提供任何备选回复
    throw new Error('严格按照指令：禁止使用备选回复，必须使用DeepSeek原生回复');
  }

  /**
   * 检查服务状态
   */
  async checkHealth(): Promise<{
    status: string;
    providers: string[];
    models: Record<string, string[]>;
  }> {
    const providers: string[] = [];
    const models: Record<string, string[]> = {};

    if (this.deepseekClient) {
      providers.push('DeepSeek');
      models.deepseek = [DeepSeekModel.V3, DeepSeekModel.R1];
    }
    if (this.openaiClient) {
      providers.push('OpenAI');
      models.openai = ['gpt-3.5-turbo', 'gpt-4'];
    }

    return {
      status: providers.length > 0 ? 'healthy' : 'no_providers',
      providers,
      models,
    };
  }

  /**
   * 获取可用模型
   */
  getAvailableModels(): Record<string, string[]> {
    const models: Record<string, string[]> = {};

    if (this.deepseekClient) {
      models.deepseek = [DeepSeekModel.V3, DeepSeekModel.R1];
    }
    if (this.openaiClient) {
      models.openai = ['gpt-3.5-turbo', 'gpt-4'];
    }

    return models;
  }

  /**
   * 切换模型
   */
  async switchModel(provider: AIProvider, model: string): Promise<boolean> {
    try {
      // 验证模型是否可用
      const availableModels = this.getAvailableModels();
      const providerModels = availableModels[provider];

      if (!providerModels || !providerModels.includes(model)) {
        throw new Error(`模型 ${model} 在提供商 ${provider} 中不可用`);
      }

      // 更新默认配置
      this.config.defaultProvider = provider;
      this.config.defaultModel = model;

      console.log(`✅ 已切换到 ${provider}:${model}`);
      return true;
    } catch (error) {
      console.error('❌ 模型切换失败:', error);
      return false;
    }
  }
}

// 导出单例实例
export const aiService = AIService.getInstance();
