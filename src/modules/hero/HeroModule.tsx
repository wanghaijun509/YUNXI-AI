/**
 * 云夕AI平台 - Hero模块
 * 首页主要展示区域，融合起点/番茄/息壤风格
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PenTool,
  Sparkles,
  BookOpen,
  Zap,
  ArrowRight,
  Play,
  Star,
  Users,
  TrendingUp,
} from 'lucide-react';

// Hero模块配置
export const heroModuleConfig = {
  id: 'hero',
  name: '首页Hero区域',
  version: '1.0.0',
  description: '主要展示区域，包含品牌介绍、核心功能展示和CTA按钮',
  priority: 0, // 关键模块
  dependencies: [],
  enabled: true,
};

// 注意：粒子背景效果已移除，避免与主页面的ParticleGatherAnimation冲突

// 统计数据组件
const StatsSection: React.FC = () => {
  const stats = [
    { icon: Users, label: '活跃作者', value: '10,000+', color: 'text-qidian-primary' },
    { icon: BookOpen, label: '创作作品', value: '50,000+', color: 'text-tomato-primary' },
    { icon: Star, label: '用户评分', value: '4.9', color: 'text-xirang-primary' },
    { icon: TrendingUp, label: '完成率', value: '95%', color: 'text-accent-500' },
  ];

  return (
    <div
      className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12 animate-fade-in"
      style={{ animationDelay: '0.8s' }}
    >
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className="text-center animate-fade-in"
          style={{ animationDelay: `${0.9 + index * 0.1}s` }}
        >
          <div
            className={`inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm mb-3 ${stat.color}`}
          >
            <stat.icon className="w-6 h-6" />
          </div>
          <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
          <div className="text-sm text-gray-300">{stat.label}</div>
        </div>
      ))}
    </div>
  );
};

// 特色功能卡片
const FeatureCard: React.FC<{
  icon: React.ElementType;
  title: string;
  description: string;
  color: string;
  delay: number;
}> = ({ icon: Icon, title, description, color, delay }) => (
  <div
    className="animate-fade-in hover:scale-105 hover:-translate-y-1 transition-transform bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300"
    style={{ animationDelay: `${delay}s` }}
  >
    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg ${color} mb-4`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
    <p className="text-gray-300 text-sm leading-relaxed">{description}</p>
  </div>
);

// 主Hero组件
export const HeroModule: React.FC = () => {
  const [currentSlogan, setCurrentSlogan] = useState(0);

  const slogans = [
    'AI赋能创作，让灵感无限延伸',
    '智能辅助写作，创作从未如此简单',
    '云夕AI，您的专属创作伙伴',
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlogan(prev => (prev + 1) % slogans.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [slogans.length]);

  const features = [
    {
      icon: Sparkles,
      title: 'AI智能创作',
      description: '基于先进的AI技术，提供情节构思、人物塑造、对话生成等全方位创作支持',
      color: 'bg-gradient-to-br from-qidian-primary to-qidian-secondary',
    },
    {
      icon: PenTool,
      title: '流水式创作',
      description: '革命性的创作流程，从大纲到完稿，AI全程陪伴，让创作变得轻松高效',
      color: 'bg-gradient-to-br from-tomato-primary to-tomato-secondary',
    },
    {
      icon: Zap,
      title: '实时优化',
      description: '智能分析文本质量，提供实时修改建议，持续提升作品水准',
      color: 'bg-gradient-to-br from-xirang-primary to-xirang-secondary',
    },
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary-900 via-secondary-900 to-accent-900">
      {/* 背景装饰 */}
      <div className="absolute inset-0 bg-[url('/images/hero-pattern.svg')] opacity-10"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* 主标题区域 */}
        <div
          className="mb-8 animate-fade-in"
          style={{ animationDuration: '0.8s' }}
        >
          <h1
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 animate-fade-in"
            style={{ animationDelay: '0.2s', animationDuration: '1s' }}
          >
            <span className="bg-gradient-to-r from-primary-400 via-secondary-400 to-accent-400 bg-clip-text text-transparent">
              云夕AI
            </span>
            <br />
            <span className="text-white">网络小说创作平台</span>
          </h1>

          {/* 动态标语 */}
          <div className="h-16 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <p
                key={currentSlogan}
                className="text-xl md:text-2xl text-gray-300 max-w-3xl animate-fade-in"
              >
                {slogans[currentSlogan]}
              </p>
            </AnimatePresence>
          </div>
        </div>

        {/* CTA按钮组 */}
        <div
          className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-fade-in"
          style={{ animationDelay: '0.6s', animationDuration: '0.6s' }}
        >
          <button
            className="group bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center hover:scale-105 active:scale-95"
          >
            开始创作
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            className="group bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-full font-semibold text-lg border border-white/30 hover:border-white/50 transition-all duration-300 flex items-center justify-center hover:scale-105 active:scale-95"
          >
            <Play className="mr-2 w-5 h-5" />
            观看演示
          </button>
        </div>

        {/* 特色功能展示 */}
        <div
          className="grid md:grid-cols-3 gap-6 mb-16 animate-fade-in"
          style={{ animationDelay: '1s', animationDuration: '0.8s' }}
        >
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} {...feature} delay={1.2 + index * 0.2} />
          ))}
        </div>

        {/* 统计数据 */}
        <StatsSection />
      </div>

      {/* 底部渐变 */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent"></div>
    </section>
  );
};

// 模块接口实现
export const heroModule = {
  config: heroModuleConfig,
  component: HeroModule,
  initialize: async () => {
    // 模块初始化逻辑 - 待实现
  },
  destroy: async () => {
    // 模块销毁逻辑 - 待实现
  },
};

export default HeroModule;
