/**
 * 云夕AI平台 - 增强功能卡片组件
 * 磨砂玻璃效果 + 金色描边 + 动态徽章 + 液态金属按钮
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Users,
  BookOpen,
  // Zap,
  // Clock,
  // TrendingUp,
  ArrowRight,
  Star,
  Timer,
  CheckCircle,
  // Flame,
  // Award,
  // Sparkles,
} from 'lucide-react';

// 功能卡片配置
const FEATURE_CARDS = [
  {
    id: 'ai-conception',
    title: 'AI智能构思',
    subtitle: '灵感枯竭？让AI为你点燃创作火花',
    icon: Brain,
    gradient: 'from-orange-500 to-red-500',
    badge: { type: 'hot', text: '热门', color: '#FF4757' },
    stats: {
      todayUsers: 2358,
      avgTime: '15分钟',
      successRate: '96%',
    },
    features: ['智能题材推荐', '角色关系生成', '冲突设置建议', '世界观构建'],
    description: '基于海量小说数据训练的AI模型，为你提供个性化的创作建议',
    dynamicData: {
      base: 2358,
      variance: 5,
    },
  },
  {
    id: 'character-system',
    title: '角色塑造系统',
    subtitle: '打造立体鲜活的小说人物',
    icon: Users,
    gradient: 'from-teal-500 to-cyan-500',
    badge: { type: 'recommended', text: '推荐', color: '#10B981' },
    stats: {
      todayUsers: 1847,
      avgTime: '23分钟',
      successRate: '94%',
    },
    features: ['性格特征分析', '背景故事生成', '对话风格定制', '成长弧线设计'],
    description: '多维度角色建模，让每个角色都有独特的灵魂',
    dynamicData: {
      base: 1847,
      variance: 3,
    },
  },
  {
    id: 'plot-flow',
    title: '流水式创作流程',
    subtitle: '从构思到成文，一站式创作体验',
    icon: BookOpen,
    gradient: 'from-blue-500 to-indigo-500',
    badge: { type: 'new', text: '新功能', color: '#8B5CF6' },
    stats: {
      todayUsers: 3124,
      avgTime: '47分钟',
      successRate: '98%',
    },
    features: ['大纲智能生成', '章节结构优化', '情节节奏控制', '伏笔线索管理'],
    description: '科学的创作流程，让你的小说结构更加完整',
    dynamicData: {
      base: 3124,
      variance: 8,
    },
  },
];

interface EnhancedFeatureCardsProps {
  className?: string;
  onCardClick?: (cardId: string) => void;
}

export const EnhancedFeatureCards: React.FC<EnhancedFeatureCardsProps> = React.memo(
  ({ className = '', onCardClick }) => {
    const [hoveredCard, setHoveredCard] = useState<string | null>(null);
    const [dynamicStats, setDynamicStats] = useState<{ [key: string]: number }>({});

    // 初始化动态数据
    useEffect(() => {
      const initialStats: { [key: string]: number } = {};
      FEATURE_CARDS.forEach(card => {
        initialStats[card.id] = card.dynamicData.base;
      });
      setDynamicStats(initialStats);
    }, []);

    // 动态数据更新
    useEffect(() => {
      const interval = setInterval(() => {
        setDynamicStats(prev => {
          const newStats = { ...prev };
          FEATURE_CARDS.forEach(card => {
            const variance = card.dynamicData.variance;
            const change = Math.floor(Math.random() * variance * 2) - variance;
            newStats[card.id] = Math.max(0, (prev[card.id] || card.dynamicData.base) + change);
          });
          return newStats;
        });
      }, 10000); // 每10秒更新一次

      return () => clearInterval(interval);
    }, []);

    const handleCardClick = (cardId: string) => {
      onCardClick?.(cardId);
    };

    return (
      <div
        className={`grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8 xl:gap-10
        max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 ${className}`}
      >
        {FEATURE_CARDS.map((card, index) => {
          const IconComponent = card.icon;
          const isHovered = hoveredCard === card.id;
          const currentUsers = dynamicStats[card.id] || card.stats.todayUsers;

          return (
            <div
              key={card.id}
              className="relative group w-full"
              onMouseEnter={() => setHoveredCard(card.id)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              {/* 主卡片 */}
              <div
                className={`relative w-full min-h-[380px] sm:min-h-[420px]
                lg:min-h-[450px] xl:min-h-[480px] overflow-hidden cursor-pointer`}
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: '24px',
                  border: '1px solid transparent',
                  backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.08)),
                  linear-gradient(135deg, #FFD700, transparent)`,
                  backgroundOrigin: 'border-box',
                  backgroundClip: 'content-box, border-box',
                  boxShadow: '0 12px 24px rgba(0, 0, 0, 0.08)',
                }}
                onClick={() => handleCardClick(card.id)}
              >
                {/* 动态徽章 */}
                <div
                  className="absolute top-4 right-4 z-10"
                >
                  <div
                    className="px-4 py-2 rounded-full text-sm font-bold text-white relative overflow-hidden"
                    style={{ backgroundColor: card.badge.color }}
                  >
                    {/* 徽章背景脉冲动画 */}
                    <div
                      className="absolute inset-0"
                      style={{ backgroundColor: card.badge.color }}
                    />

                    {/* 徽章文字 */}
                    <span
                      className="relative z-10"
                      style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
                    >
                      {card.badge.text}
                    </span>

                    {/* 徽章图标 */}
                    <span className="ml-1 text-base">
                      {card.badge.type === 'hot' && '🔥'}
                      {card.badge.type === 'recommended' && '⭐'}
                      {card.badge.type === 'new' && '✨'}
                    </span>
                  </div>
                </div>

                {/* 渐变背景头部 */}
                <div
                  className={`h-24 sm:h-28 lg:h-32 bg-gradient-to-r ${card.gradient} relative overflow-hidden`}
                >
                  <div
                    className="absolute inset-0 bg-white/20"
                  />

                  {/* 图标和标题 */}
                  <div className="relative z-10 flex items-center justify-between h-full px-6 lg:px-8">
                    <div className="flex items-center gap-4">
                      <div
                        className="p-3 lg:p-4 bg-white/20 rounded-xl"
                      >
                        <IconComponent className="text-white" size={32} />
                      </div>
                      <div>
                        <h3 className="text-white font-bold text-xl lg:text-2xl">{card.title}</h3>
                      </div>
                    </div>

                    {/* 今日使用数据 */}
                    <div className="text-right">
                      <div className="text-white/90 text-sm">今日使用</div>
                      <div
                        className="text-white font-bold text-lg"
                        key={currentUsers}
                      >
                        {currentUsers.toLocaleString()}人
                      </div>
                    </div>
                  </div>
                </div>

                {/* 内容区域 */}
                <div className="p-6 lg:p-8 flex-1 flex flex-col">
                  {/* 副标题 */}
                  <p className="text-white/80 text-base lg:text-lg mb-6 leading-relaxed">
                    {card.subtitle}
                  </p>

                  {/* 统计数据 */}
                  <div className="flex justify-between mb-6 text-base">
                    <div className="flex items-center gap-2">
                      <Timer size={16} className="text-blue-400" />
                      <span className="text-white/70">平均耗时</span>
                      <span className="font-bold text-white">{card.stats.avgTime}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star size={16} className="text-yellow-400" />
                      <span className="text-white/70">成功率</span>
                      <span className="font-bold text-white">{card.stats.successRate}</span>
                    </div>
                  </div>

                  {/* 特性列表 */}
                  <div className="flex-1 mb-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      {card.features.map((feature, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 text-base"
                        >
                          <CheckCircle size={16} className="text-green-400 flex-shrink-0" />
                          <span className="text-white/80">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 液态金属风格按钮 */}
                  <button
                    className="relative w-full py-4 lg:py-5 rounded-xl font-semibold text-lg text-white overflow-hidden"
                    style={{
                      background: 'linear-gradient(135deg, #165DFF 0%, #0E3CAE 100%)',
                    }}
                  >
                    {/* 波纹扩散动画背景 */}
                    <div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    />

                    {/* 按钮内容 */}
                    <div className="relative z-10 flex items-center justify-center gap-3">
                      <span>立即体验</span>
                      <div>
                        <ArrowRight size={20} />
                      </div>
                    </div>
                  </button>
                </div>

                {/* 悬停时的底部隐藏信息 */}
                {isHovered && (
                  <div
                    className="absolute bottom-0 left-0 right-0 bg-black/80 backdrop-blur-sm p-4"
                  >
                    <p className="text-white/90 text-xs leading-relaxed">{card.description}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);

EnhancedFeatureCards.displayName = 'EnhancedFeatureCards';

export default EnhancedFeatureCards;
