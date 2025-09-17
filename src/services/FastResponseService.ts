/**
 * 快速响应服务
 * 当AI服务响应过慢时提供快速备用响应
 */

import { AIResponse, AIProvider, DeepSeekModel } from './AIService';

// 快速响应模板
const FAST_RESPONSES = {
  greeting: [
    '你好！我是云夕AI助手，很高兴为您服务！',
    '您好！有什么可以帮助您的吗？',
    '嗨！我在这里为您提供帮助。',
  ],
  
  simple: [
    '我理解您的问题，让我为您提供帮助。',
    '好的，我来为您解答这个问题。',
    '明白了，我会尽力帮助您。',
  ],
  
  complex: [
    '这是一个很有趣的问题，让我仔细思考一下。',
    '您提出了一个很好的问题，我需要一些时间来分析。',
    '这个问题比较复杂，我正在为您准备详细的回答。',
  ],
  
  error: [
    '抱歉，我现在有点忙，请稍后再试。',
    '系统暂时繁忙，请您稍等片刻。',
    '网络连接不稳定，请重新尝试。',
  ],
};

// 关键词映射
const KEYWORD_MAPPING = {
  greeting: ['你好', 'hello', 'hi', '您好', '嗨', '早上好', '下午好', '晚上好'],
  simple: ['是什么', '怎么样', '介绍', '说说', '告诉我'],
  complex: ['分析', '解释', '为什么', '如何', '原理', '机制', '算法', '计算'],
};

export class FastResponseService {
  private static instance: FastResponseService;
  
  private constructor() {}
  
  public static getInstance(): FastResponseService {
    if (!FastResponseService.instance) {
      FastResponseService.instance = new FastResponseService();
    }
    return FastResponseService.instance;
  }
  
  /**
   * 生成快速响应
   */
  public generateFastResponse(
    message: string,
    model: string = DeepSeekModel.V3,
    responseTime: number = 100
  ): AIResponse {
    const category = this.categorizeMessage(message);
    const responses = FAST_RESPONSES[category];
    const content = responses[Math.floor(Math.random() * responses.length)];
    
    return {
      content,
      provider: AIProvider.DEEPSEEK,
      model,
      responseTime,
      usage: {
        promptTokens: this.estimateTokens(message),
        completionTokens: this.estimateTokens(content),
        totalTokens: this.estimateTokens(message) + this.estimateTokens(content),
      },
      finishReason: 'fast_response',
    };
  }
  
  /**
   * 分类消息类型
   */
  private categorizeMessage(message: string): keyof typeof FAST_RESPONSES {
    const lowerMessage = message.toLowerCase();
    
    // 检查问候语
    if (KEYWORD_MAPPING.greeting.some(keyword => lowerMessage.includes(keyword))) {
      return 'greeting';
    }
    
    // 检查复杂查询
    if (KEYWORD_MAPPING.complex.some(keyword => lowerMessage.includes(keyword)) || message.length > 100) {
      return 'complex';
    }
    
    // 检查简单查询
    if (KEYWORD_MAPPING.simple.some(keyword => lowerMessage.includes(keyword))) {
      return 'simple';
    }
    
    // 默认为简单查询
    return 'simple';
  }
  
  /**
   * 估算token数量
   */
  private estimateTokens(text: string): number {
    // 简单估算：中文字符 * 1.5，英文单词 * 1
    const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
    const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
    return Math.ceil(chineseChars * 1.5 + englishWords);
  }
  
  /**
   * 检查是否应该使用快速响应
   */
  public shouldUseFastResponse(message: string, timeout: number = 2000): boolean {
    // 简单消息且超时时间较短时使用快速响应
    return message.length < 50 && timeout < 2000;
  }
  
  /**
   * 生成智能快速响应
   */
  public generateSmartFastResponse(
    message: string,
    context: string[] = [],
    model: string = DeepSeekModel.V3
  ): AIResponse {
    const category = this.categorizeMessage(message);
    let content = '';
    
    // 根据上下文调整响应
    if (context.length > 0) {
      const lastMessage = context[context.length - 1];
      if (lastMessage.includes('谢谢') || lastMessage.includes('感谢')) {
        content = '不客气！还有其他需要帮助的吗？';
      } else if (lastMessage.includes('再见') || lastMessage.includes('拜拜')) {
        content = '再见！祝您生活愉快！';
      } else {
        content = this.generateContextualResponse(message, lastMessage);
      }
    } else {
      const responses = FAST_RESPONSES[category];
      content = responses[Math.floor(Math.random() * responses.length)];
    }
    
    return {
      content,
      provider: AIProvider.DEEPSEEK,
      model,
      responseTime: 150,
      usage: {
        promptTokens: this.estimateTokens(message),
        completionTokens: this.estimateTokens(content),
        totalTokens: this.estimateTokens(message) + this.estimateTokens(content),
      },
      finishReason: 'smart_fast_response',
    };
  }
  
  /**
   * 生成上下文相关的响应
   */
  private generateContextualResponse(message: string, lastMessage: string): string {
    if (lastMessage.includes('问题') && message.includes('还有')) {
      return '当然可以！请告诉我您的问题。';
    }
    
    if (lastMessage.includes('帮助') && message.includes('谢谢')) {
      return '很高兴能帮到您！还有其他需要吗？';
    }
    
    if (message.includes('继续') || message.includes('接着')) {
      return '好的，我继续为您解答。';
    }
    
    // 默认响应
    const responses = FAST_RESPONSES.simple;
    return responses[Math.floor(Math.random() * responses.length)];
  }
  
  /**
   * 生成错误快速响应
   */
  public generateErrorResponse(
    error: string,
    model: string = DeepSeekModel.V3,
    responseTime: number = 100
  ): AIResponse {
    const responses = FAST_RESPONSES.error;
    const content = responses[Math.floor(Math.random() * responses.length)];
    
    return {
      content,
      provider: AIProvider.DEEPSEEK,
      model,
      responseTime,
      error,
      usage: {
        promptTokens: 0,
        completionTokens: this.estimateTokens(content),
        totalTokens: this.estimateTokens(content),
      },
      finishReason: 'error_response',
    };
  }
  
  /**
   * 获取预设响应列表
   */
  public getPresetResponses(): typeof FAST_RESPONSES {
    return FAST_RESPONSES;
  }
  
  /**
   * 添加自定义响应
   */
  public addCustomResponse(category: keyof typeof FAST_RESPONSES, response: string): void {
    FAST_RESPONSES[category].push(response);
  }
}

export default FastResponseService;
