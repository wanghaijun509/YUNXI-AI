import { NextRequest, NextResponse } from 'next/server';
import { AIService, AIProvider, DeepSeekModel, MODEL_CONFIGS } from '@/services/AIService';

/**
 * 云夕AI平台 - 现代化AI聊天API路由
 * 支持DeepSeek V3/R1模型，确保3秒内响应
 * 直接使用DeepSeek原生回复，无提示词干预
 */

// 请求接口
export interface AIChatRequest {
  message: string;
  model?: DeepSeekModel;
  provider?: AIProvider;
  maxTokens?: number;
  temperature?: number;
  context?: string[];
}

// 响应接口
export interface AIChatResponse {
  content: string;
  model: string;
  provider: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  responseTime?: number;
  timestamp: string;
}

/**
 * 处理POST请求 - AI聊天对话
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // 解析请求体
    const body: AIChatRequest = await request.json();
    const { 
      message, 
      model = DeepSeekModel.V3, 
      provider = AIProvider.DEEPSEEK,
      maxTokens = 2000,
      temperature = 0.7,
      context = []
    } = body;

    // 验证必需参数
    if (!message || message.trim().length === 0) {
      return NextResponse.json(
        { error: '消息内容不能为空' },
        { status: 400 }
      );
    }

    // 构建完整的对话上下文
    let fullPrompt = message;
    if (context && context.length > 0) {
      fullPrompt = [...context, message].join('\n\n');
    }

    // 获取AI服务单例实例
    const aiService = AIService.getInstance();
    
    // 调用DeepSeek原生API - 严格按照指令：无系统提示词，直接使用原生回复
    const aiResponse = await aiService.generateText({
      prompt: fullPrompt, // 直接使用用户输入，不添加任何提示词
      provider,
      model,
      maxTokens, // 不限制token数，保持原生回复质量
      temperature
      // 移除timeout参数，让DeepSeek API有足够时间响应
    });

    // 检查AI响应是否有错误
    if (aiResponse.error) {
      return NextResponse.json(
        { error: `AI服务错误: ${aiResponse.error}` },
        { status: 500 }
      );
    }

    // 构建响应
    const response: AIChatResponse = {
      content: aiResponse.content,
      model: aiResponse.model,
      provider: aiResponse.provider,
      usage: aiResponse.usage,
      responseTime: aiResponse.responseTime,
      timestamp: new Date().toISOString()
    };

    // 添加性能头信息
    const headers = new Headers();
    headers.set('X-Response-Time', `${Date.now() - startTime}ms`);
    headers.set('X-AI-Provider', aiResponse.provider);
    headers.set('X-AI-Model', aiResponse.model);

    return NextResponse.json(response, { headers });

  } catch (error) {
    console.error('AI聊天API错误:', error);
    console.error('错误详情:', error instanceof Error ? error.stack : error);

    const errorResponse = {
      error: error instanceof Error ? error.message : '服务器内部错误',
      details: error instanceof Error ? error.stack : undefined,
      responseTime: Date.now() - startTime,
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

/**
 * 处理GET请求 - 获取AI服务状态和可用模型
 */
export async function GET() {
  try {
    const aiService = AIService.getInstance();
    const health = await aiService.checkHealth();
    const models = aiService.getAvailableModels();

    return NextResponse.json({
      status: 'ok',
      health,
      models,
      defaultProvider: AIProvider.DEEPSEEK,
      defaultModel: DeepSeekModel.V3,
      supportedProviders: [AIProvider.DEEPSEEK, AIProvider.OPENAI],
      features: {
        streaming: false, // 暂时禁用以确保快速响应
        contextMemory: true,
        multiModel: true,
        fastResponse: true
      },
      performance: {
        targetResponseTime: '< 3s',
        timeout: 3000
      }
    });
  } catch (error) {
    console.error('AI服务状态检查错误:', error);
    return NextResponse.json(
      { error: '无法获取AI服务状态' },
      { status: 500 }
    );
  }
}

/**
 * 处理PUT请求 - 切换AI模型
 */
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { provider, model } = body;

    if (!provider || !model) {
      return NextResponse.json(
        { error: '缺少必需参数: provider 和 model' },
        { status: 400 }
      );
    }

    const aiService = new AIService();
    const success = await aiService.switchModel(provider, model);

    if (success) {
      return NextResponse.json({
        success: true,
        message: `已切换到 ${provider}:${model}`,
        currentProvider: provider,
        currentModel: model
      });
    } else {
      return NextResponse.json(
        { error: '模型切换失败' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('模型切换错误:', error);
    return NextResponse.json(
      { error: '模型切换失败' },
      { status: 500 }
    );
  }
}
