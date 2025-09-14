import { NextResponse } from 'next/server';
import { MODEL_CONFIGS, DeepSeekModel } from '@/services/AIService';

/**
 * 获取可用的AI模型信息
 */
export async function GET() {
  try {
    const models = Object.entries(MODEL_CONFIGS).map(([key, config]) => ({
      id: key,
      name: config.name,
      description: config.description,
      maxTokens: config.maxTokens,
      temperature: config.temperature,
      features: config.features,
      recommendedFor: config.recommendedFor,
      isDefault: key === DeepSeekModel.V3,
    }));

    return NextResponse.json({
      success: true,
      models,
      defaultModel: DeepSeekModel.V3,
    });
  } catch (error) {
    console.error('获取模型信息失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取模型信息失败',
      },
      { status: 500 }
    );
  }
}
