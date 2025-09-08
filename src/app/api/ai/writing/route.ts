import { NextRequest, NextResponse } from 'next/server';
import { AIService, AIProvider, DeepSeekModel } from '@/services/AIService';

/**
 * 云夕AI平台 - AI写作API路由
 * 专门用于小说创作，支持DeepSeek V3/R1模型
 * 直接使用DeepSeek原生回复，确保高质量创作内容
 */

// 写作类型枚举
export enum WritingType {
  CONTINUE = 'continue',
  REWRITE = 'rewrite', 
  EXPAND = 'expand',
  SUMMARIZE = 'summarize',
  CREATIVE = 'creative',
  DIALOGUE = 'dialogue',
  DESCRIPTION = 'description',
  PLOT = 'plot'
}

// 请求接口
export interface AIWritingRequest {
  prompt: string;
  type: WritingType;
  context?: string;
  style?: string;
  length?: 'short' | 'medium' | 'long';
  model?: DeepSeekModel;
  provider?: AIProvider;
}

// 响应接口
export interface AIWritingResponse {
  content: string;
  type: WritingType;
  model: string;
  provider: string;
  metadata: {
    wordCount: number;
    characterCount: number;
    estimatedReadingTime: number;
    responseTime: number;
  };
  timestamp: string;
}

/**
 * 处理POST请求 - AI写作生成
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // 解析请求体
    const body: AIWritingRequest = await request.json();
    const { 
      prompt, 
      type, 
      context, 
      style = '网络小说', 
      length = 'medium',
      model = DeepSeekModel.V3,
      provider = AIProvider.DEEPSEEK
    } = body;

    // 验证必需参数
    if (!prompt || !type) {
      return NextResponse.json(
        { error: '缺少必需参数: prompt 和 type' },
        { status: 400 }
      );
    }

    // 验证写作类型
    if (!Object.values(WritingType).includes(type)) {
      return NextResponse.json(
        { error: `不支持的写作类型: ${type}` },
        { status: 400 }
      );
    }

    // 严格按照指令：禁止添加任何提示词，直接使用用户原始输入
    let fullPrompt = prompt; // 直接使用用户输入，不做任何修改

    // 如果有上下文，仅作为信息提供，不添加指导性文字
    if (context) {
      fullPrompt = `${context}\n\n${prompt}`;
    }

    // 根据长度设置token限制 - 保持原生回复质量
    const maxTokensMap = {
      short: 1000,
      medium: 2000,
      long: 4000
    };

    // 获取AI服务单例实例
    const aiService = AIService.getInstance();
    
    // 调用DeepSeek原生API - 严格按照指令：保持原生回复质量
    const aiResponse = await aiService.generateText({
      prompt: fullPrompt, // 直接使用用户输入，无任何提示词干预
      provider,
      model,
      maxTokens: maxTokensMap[length], // 保持足够的token数以确保回复质量
      temperature: 0.8, // 创作需要一定的创造性
      timeout: 10000 // 10秒超时，确保DeepSeek API连接成功
    });

    // 检查AI响应是否有错误
    if (aiResponse.error) {
      return NextResponse.json(
        { error: `AI服务错误: ${aiResponse.error}` },
        { status: 500 }
      );
    }

    // 计算内容元数据
    const content = aiResponse.content;
    const wordCount = content.length;
    const characterCount = content.replace(/\s/g, '').length;
    const estimatedReadingTime = Math.ceil(characterCount / 300); // 每分钟约300字

    // 构建响应
    const response: AIWritingResponse = {
      content,
      type,
      model: aiResponse.model,
      provider: aiResponse.provider,
      metadata: {
        wordCount,
        characterCount,
        estimatedReadingTime,
        responseTime: aiResponse.responseTime || (Date.now() - startTime)
      },
      timestamp: new Date().toISOString()
    };

    // 添加性能头信息
    const headers = new Headers();
    headers.set('X-Response-Time', `${Date.now() - startTime}ms`);
    headers.set('X-AI-Provider', aiResponse.provider);
    headers.set('X-AI-Model', aiResponse.model);
    headers.set('X-Writing-Type', type);

    return NextResponse.json(response, { headers });

  } catch (error) {
    console.error('AI写作API错误:', error);
    
    const errorResponse = {
      error: '服务器内部错误',
      responseTime: Date.now() - startTime,
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

/**
 * 处理GET请求 - 获取写作功能状态
 */
export async function GET() {
  try {
    const aiService = AIService.getInstance();
    const health = await aiService.checkHealth();

    return NextResponse.json({
      status: 'ok',
      health,
      supportedTypes: Object.values(WritingType),
      supportedLengths: ['short', 'medium', 'long'],
      supportedModels: {
        [AIProvider.DEEPSEEK]: [DeepSeekModel.V3, DeepSeekModel.R1]
      },
      defaultSettings: {
        provider: AIProvider.DEEPSEEK,
        model: DeepSeekModel.V3,
        temperature: 0.8,
        maxTokens: 1500
      },
      features: {
        contextSupport: true,
        styleCustomization: true,
        lengthControl: true,
        fastResponse: true,
        noSystemPrompts: true // 强调不使用系统提示词
      }
    });
  } catch (error) {
    console.error('AI写作服务状态检查错误:', error);
    return NextResponse.json(
      { error: '无法获取AI写作服务状态' },
      { status: 500 }
    );
  }
}
