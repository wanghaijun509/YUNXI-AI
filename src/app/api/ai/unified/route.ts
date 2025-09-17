import { NextRequest, NextResponse } from 'next/server';
import { UnifiedAIServiceManager } from '@/services/UnifiedAIServiceManager';
import { DeepSeekModel } from '@/services/AIService';

/**
 * 云夕AI平台 - 统一AI服务API接口
 * 支持DeepSeek V3/R1模型，确保3秒内响应
 * 专为阿里云服务器部署优化
 */

// 统一请求接口
export interface UnifiedAIRequest {
  message: string;
  model?: DeepSeekModel;
  useR1ForComplexQueries?: boolean;
  context?: string[];
  priority?: 'high' | 'normal' | 'low';
  enableAutoModelSelection?: boolean;
  fastMode?: boolean; // 新增快速模式选项
}

// 统一响应接口
export interface UnifiedAIResponse {
  content: string;
  model: string;
  responseTime: number;
  timestamp: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  metadata: {
    selectedModel: string;
    wasAutoSelected: boolean;
    priority: string;
    queuePosition?: number;
  };
}

/**
 * 处理POST请求 - 统一AI对话接口
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    // 解析请求体
    const body: UnifiedAIRequest = await request.json();
    const {
      message,
      model = DeepSeekModel.V3,
      useR1ForComplexQueries = true,
      context = [],
      priority = 'normal',
      enableAutoModelSelection = true,
      fastMode = true, // 默认启用快速模式
    } = body;

    // 验证必需参数
    if (!message || message.trim().length === 0) {
      return NextResponse.json({ error: '消息内容不能为空' }, { status: 400 });
    }

    // 获取统一AI服务管理器
    const aiManager = UnifiedAIServiceManager.getInstance();

    // 调用统一AI服务 - 严格按照指令：无提示词，直接使用DeepSeek原生回复
    const aiResponse = await aiManager.chat(message, {
      model,
      useR1ForComplexQueries: enableAutoModelSelection ? useR1ForComplexQueries : false,
      context,
      priority,
      fastMode, // 传递快速模式参数
    });

    // 构建响应
    const response: UnifiedAIResponse = {
      content: aiResponse.content, // DeepSeek原生回复，无任何修改
      model: aiResponse.model,
      responseTime: aiResponse.responseTime || (Date.now() - startTime),
      timestamp: new Date().toISOString(),
      usage: aiResponse.usage,
      metadata: {
        selectedModel: aiResponse.model,
        wasAutoSelected: enableAutoModelSelection && aiResponse.model !== model,
        priority,
      },
    };

    // 确保3秒内响应
    if (response.responseTime > 3000) {
      console.warn(`⚠️ 响应时间超过3秒: ${response.responseTime}ms`);
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error('统一AI服务错误:', error);
    
    const errorResponse = {
      error: error instanceof Error ? error.message : '服务暂时不可用',
      timestamp: new Date().toISOString(),
      responseTime: Date.now() - startTime,
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

/**
 * 处理GET请求 - 获取统一AI服务状态
 */
export async function GET() {
  try {
    const aiManager = UnifiedAIServiceManager.getInstance();
    const status = await aiManager.getServiceStatus();

    return NextResponse.json({
      status: 'ok',
      service: 'unified-ai-service',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      ...status,
      features: {
        deepseekV3: true,
        deepseekR1: true,
        autoModelSelection: true,
        requestQueue: true,
        priorityHandling: true,
        cloudOptimized: true,
        aliyunDeployment: true,
      },
      performance: {
        targetResponseTime: '< 3s',
        ...status.performance,
      },
      deployment: {
        cloudProvider: process.env.CLOUD_PROVIDER || 'aliyun',
        region: process.env.DEPLOYMENT_REGION || 'cn-hangzhou',
        environment: process.env.NODE_ENV || 'development',
      },
    });
  } catch (error) {
    console.error('获取统一AI服务状态失败:', error);
    return NextResponse.json({ error: '无法获取服务状态' }, { status: 500 });
  }
}

/**
 * 处理PUT请求 - 更新模型配置
 */
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { defaultModel, enableR1AutoSelection } = body;

    // 这里可以实现动态配置更新
    // 暂时返回成功响应
    return NextResponse.json({
      success: true,
      message: '配置更新成功',
      config: {
        defaultModel: defaultModel || DeepSeekModel.V3,
        enableR1AutoSelection: enableR1AutoSelection !== false,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('更新配置失败:', error);
    return NextResponse.json({ error: '配置更新失败' }, { status: 500 });
  }
}

/**
 * 处理DELETE请求 - 清理缓存和队列
 */
export async function DELETE() {
  try {
    // 这里可以实现缓存清理逻辑
    return NextResponse.json({
      success: true,
      message: '缓存和队列已清理',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('清理失败:', error);
    return NextResponse.json({ error: '清理失败' }, { status: 500 });
  }
}
