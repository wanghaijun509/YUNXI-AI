import { NextRequest, NextResponse } from 'next/server';
import { AIService, AIProvider, DeepSeekModel } from '@/services/AIService';
import { aiConfig } from '@/config/ai.config';

/**
 * 云夕AI平台 - AI服务状态API
 * 快速检查AI服务配置和可用性，不进行实际API调用
 */

interface AIStatusResponse {
  status: 'ready' | 'configured' | 'error';
  timestamp: string;
  configuration: {
    provider: string;
    model: string;
    apiConfigured: boolean;
    baseUrl: string;
  };
  models: {
    available: string[];
    default: string;
  };
  performance: {
    timeout: number;
    maxRetries: number;
    targetResponseTime: number;
  };
  features: {
    chatSupport: boolean;
    writingSupport: boolean;
    multiModel: boolean;
    fastResponse: boolean;
  };
}

/**
 * 处理GET请求 - 获取AI服务状态
 */
export async function GET(request: NextRequest) {
  try {
    // 检查配置
    const apiConfigured = !!(aiConfig.deepseek.apiKey && aiConfig.deepseek.baseUrl);

    // 初始化AI服务（不进行实际API调用）
    const aiService = AIService.getInstance();
    const availableModels = aiService.getAvailableModels();

    // 构建状态响应
    const statusResponse: AIStatusResponse = {
      status: apiConfigured ? 'ready' : 'configured',
      timestamp: new Date().toISOString(),
      configuration: {
        provider: aiConfig.defaults.provider,
        model: aiConfig.defaults.model,
        apiConfigured,
        baseUrl: aiConfig.deepseek.baseUrl,
      },
      models: {
        available: availableModels.deepseek || [],
        default: aiConfig.defaults.model,
      },
      performance: {
        timeout: aiConfig.performance.timeout,
        maxRetries: aiConfig.performance.maxRetries,
        targetResponseTime: aiConfig.performance.targetResponseTime,
      },
      features: {
        chatSupport: true,
        writingSupport: true,
        multiModel: true,
        fastResponse: true,
      },
    };

    // 设置响应头
    const headers = new Headers();
    headers.set('X-Service-Version', '1.0.0');
    headers.set('X-AI-Provider', aiConfig.defaults.provider);
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');

    return NextResponse.json(statusResponse, { headers });
  } catch (error) {
    console.error('AI服务状态检查错误:', error);

    const errorResponse = {
      status: 'error',
      error: error instanceof Error ? error.message : '未知错误',
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

/**
 * 处理POST请求 - 测试AI服务连接
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { testMessage = 'Hello' } = body;

    // 初始化AI服务
    const aiService = AIService.getInstance();

    // 进行快速测试
    const startTime = Date.now();
    const testResponse = await aiService.generateText({
      prompt: testMessage,
      provider: AIProvider.DEEPSEEK,
      model: DeepSeekModel.V3,
      maxTokens: 10,
      temperature: 0.1,
      timeout: 3000,
    });
    const responseTime = Date.now() - startTime;

    if (testResponse.error) {
      return NextResponse.json(
        {
          status: 'error',
          error: testResponse.error,
          responseTime,
          timestamp: new Date().toISOString(),
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      status: 'success',
      message: 'AI服务连接正常',
      testResponse: {
        content: testResponse.content,
        model: testResponse.model,
        responseTime: testResponse.responseTime,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('AI服务连接测试失败:', error);

    return NextResponse.json(
      {
        status: 'error',
        error: error instanceof Error ? error.message : '连接测试失败',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
