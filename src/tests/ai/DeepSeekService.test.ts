import { AIService, AIProvider, DeepSeekModel } from '@/services/AIService';
import { aiConfig } from '@/config/ai.config';

/**
 * 云夕AI平台 - DeepSeek AI服务测试
 * 验证DeepSeek V3/R1模型的功能和性能
 */

describe('DeepSeek AI服务测试', () => {
  let aiService: AIService;

  beforeEach(() => {
    aiService = new AIService();
  });

  describe('服务初始化', () => {
    test('应该成功初始化DeepSeek客户端', () => {
      expect(aiService).toBeDefined();
    });

    test('应该正确加载配置', () => {
      expect(aiConfig.deepseek.apiKey).toBeDefined();
      expect(aiConfig.deepseek.baseUrl).toBe('https://api.deepseek.com');
      expect(aiConfig.defaults.provider).toBe(AIProvider.DEEPSEEK);
    });
  });

  describe('健康检查', () => {
    test('应该返回健康状态', async () => {
      const health = await aiService.checkHealth();
      
      expect(health.status).toBeDefined();
      expect(health.providers).toContain('DeepSeek');
      expect(health.models.deepseek).toContain(DeepSeekModel.V3);
      expect(health.models.deepseek).toContain(DeepSeekModel.R1);
    });
  });

  describe('DeepSeek V3模型测试', () => {
    test('应该成功生成文本内容', async () => {
      const request = {
        prompt: '写一个关于春天的短句',
        provider: AIProvider.DEEPSEEK,
        model: DeepSeekModel.V3,
        maxTokens: 100,
        temperature: 0.7
      };

      const response = await aiService.generateText(request);
      
      expect(response.content).toBeDefined();
      expect(response.content.length).toBeGreaterThan(0);
      expect(response.provider).toBe(AIProvider.DEEPSEEK);
      expect(response.model).toBe(DeepSeekModel.V3);
      expect(response.error).toBeUndefined();
    }, 10000); // 10秒超时

    test('应该在3秒内响应', async () => {
      const startTime = Date.now();
      
      const request = {
        prompt: '测试响应时间',
        provider: AIProvider.DEEPSEEK,
        model: DeepSeekModel.V3,
        maxTokens: 50,
        temperature: 0.5
      };

      const response = await aiService.generateText(request);
      const responseTime = Date.now() - startTime;
      
      expect(responseTime).toBeLessThan(3000); // 3秒内响应
      expect(response.responseTime).toBeDefined();
      expect(response.responseTime).toBeLessThan(3000);
    }, 5000);
  });

  describe('DeepSeek R1模型测试', () => {
    test('应该成功使用R1模型进行推理', async () => {
      const request = {
        prompt: '分析以下数据的趋势：1, 3, 5, 7, 9',
        provider: AIProvider.DEEPSEEK,
        model: DeepSeekModel.R1,
        maxTokens: 200,
        temperature: 0.3
      };

      const response = await aiService.generateText(request);
      
      expect(response.content).toBeDefined();
      expect(response.content.length).toBeGreaterThan(0);
      expect(response.provider).toBe(AIProvider.DEEPSEEK);
      expect(response.model).toBe(DeepSeekModel.R1);
      expect(response.error).toBeUndefined();
    }, 10000);
  });

  describe('模型切换功能', () => {
    test('应该成功切换到V3模型', async () => {
      const success = await aiService.switchModel(AIProvider.DEEPSEEK, DeepSeekModel.V3);
      expect(success).toBe(true);
    });

    test('应该成功切换到R1模型', async () => {
      const success = await aiService.switchModel(AIProvider.DEEPSEEK, DeepSeekModel.R1);
      expect(success).toBe(true);
    });

    test('应该拒绝无效的模型', async () => {
      const success = await aiService.switchModel(AIProvider.DEEPSEEK, 'invalid-model' as any);
      expect(success).toBe(false);
    });
  });

  describe('错误处理', () => {
    test('应该处理超时错误', async () => {
      const request = {
        prompt: '测试超时',
        provider: AIProvider.DEEPSEEK,
        model: DeepSeekModel.V3,
        maxTokens: 100,
        timeout: 100 // 100ms超时
      };

      const response = await aiService.generateText(request);
      expect(response.error).toBeDefined();
      expect(response.error).toContain('超时');
    });

    test('应该处理空提示词', async () => {
      const request = {
        prompt: '',
        provider: AIProvider.DEEPSEEK,
        model: DeepSeekModel.V3
      };

      const response = await aiService.generateText(request);
      expect(response.error).toBeDefined();
    });
  });

  describe('性能测试', () => {
    test('应该在高并发下保持稳定', async () => {
      const requests = Array.from({ length: 5 }, (_, i) => ({
        prompt: `并发测试 ${i + 1}`,
        provider: AIProvider.DEEPSEEK,
        model: DeepSeekModel.V3,
        maxTokens: 50
      }));

      const promises = requests.map(req => aiService.generateText(req));
      const responses = await Promise.all(promises);

      responses.forEach((response, index) => {
        expect(response.content).toBeDefined();
        expect(response.error).toBeUndefined();
        console.log(`请求 ${index + 1} 响应时间: ${response.responseTime}ms`);
      });
    }, 15000);

    test('应该正确计算token使用量', async () => {
      const request = {
        prompt: '计算token使用量测试',
        provider: AIProvider.DEEPSEEK,
        model: DeepSeekModel.V3,
        maxTokens: 100
      };

      const response = await aiService.generateText(request);
      
      if (response.usage) {
        expect(response.usage.promptTokens).toBeGreaterThan(0);
        expect(response.usage.completionTokens).toBeGreaterThan(0);
        expect(response.usage.totalTokens).toBe(
          response.usage.promptTokens + response.usage.completionTokens
        );
      }
    });
  });

  describe('创作功能测试', () => {
    test('应该生成高质量的小说内容', async () => {
      const request = {
        prompt: '写一个关于未来科技的小说开头',
        provider: AIProvider.DEEPSEEK,
        model: DeepSeekModel.V3,
        maxTokens: 500,
        temperature: 0.8
      };

      const response = await aiService.generateText(request);
      
      expect(response.content).toBeDefined();
      expect(response.content.length).toBeGreaterThan(100);
      expect(response.error).toBeUndefined();
      
      // 检查内容质量（简单检查）
      expect(response.content).not.toMatch(/^(抱歉|对不起|我不能)/);
    }, 10000);

    test('应该支持续写功能', async () => {
      const context = '在一个遥远的星球上，有一座神秘的城市。';
      const request = {
        prompt: `续写以下内容：${context}`,
        provider: AIProvider.DEEPSEEK,
        model: DeepSeekModel.V3,
        maxTokens: 300,
        temperature: 0.7
      };

      const response = await aiService.generateText(request);
      
      expect(response.content).toBeDefined();
      expect(response.content.length).toBeGreaterThan(50);
      expect(response.error).toBeUndefined();
    }, 10000);
  });

  describe('配置验证', () => {
    test('应该验证必需的配置项', () => {
      expect(aiConfig.deepseek.apiKey).toBeTruthy();
      expect(aiConfig.deepseek.baseUrl).toBeTruthy();
      expect(aiConfig.performance.timeout).toBeGreaterThan(0);
      expect(aiConfig.performance.maxRetries).toBeGreaterThan(0);
    });

    test('应该有正确的默认设置', () => {
      expect(aiConfig.defaults.provider).toBe(AIProvider.DEEPSEEK);
      expect(aiConfig.defaults.model).toBe(DeepSeekModel.V3);
      expect(aiConfig.defaults.maxTokens).toBeGreaterThan(0);
      expect(aiConfig.defaults.temperature).toBeGreaterThanOrEqual(0);
      expect(aiConfig.defaults.temperature).toBeLessThanOrEqual(1);
    });
  });
});

// 集成测试
describe('AI服务集成测试', () => {
  test('应该完整测试聊天流程', async () => {
    const aiService = new AIService();
    
    // 1. 健康检查
    const health = await aiService.checkHealth();
    expect(health.status).toBe('healthy');
    
    // 2. 发送消息
    const response = await aiService.generateText({
      prompt: '你好，请介绍一下你自己',
      provider: AIProvider.DEEPSEEK,
      model: DeepSeekModel.V3,
      maxTokens: 200
    });
    
    expect(response.content).toBeDefined();
    expect(response.error).toBeUndefined();
    expect(response.responseTime).toBeLessThan(3000);
    
    console.log('AI响应:', response.content);
    console.log('响应时间:', response.responseTime, 'ms');
  }, 15000);
});
