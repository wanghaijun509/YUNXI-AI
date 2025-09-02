/**
 * 云夕AI平台 - 创作指引模块
 * 用户进入工作台时默认显示的页面
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Target, 
  Users, 
  Zap, 
  Award, 
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Lightbulb,
  PenTool
} from 'lucide-react';

// 创作步骤配置
const creationSteps = [
  {
    id: 1,
    title: '确定创作方向',
    description: '选择您感兴趣的题材和类型',
    icon: Target,
    color: 'from-red-500 to-pink-500',
    tips: ['选择熟悉的领域', '考虑读者喜好', '分析市场趋势']
  },
  {
    id: 2,
    title: '构建故事框架',
    description: '设计主线剧情和人物关系',
    icon: BookOpen,
    color: 'from-blue-500 to-cyan-500',
    tips: ['明确主题思想', '设计冲突点', '规划故事节奏']
  },
  {
    id: 3,
    title: 'AI辅助创作',
    description: '利用AI工具提升创作效率',
    icon: Zap,
    color: 'from-yellow-500 to-orange-500',
    tips: ['使用AI生成器', '优化文字表达', '检查逻辑连贯']
  },
  {
    id: 4,
    title: '完善和发布',
    description: '修改润色后发布作品',
    icon: Award,
    color: 'from-green-500 to-emerald-500',
    tips: ['多次修改润色', '征求读者意见', '选择发布平台']
  }
];

// 热门创作类型
const popularGenres = [
  { name: '都市言情', count: '2.3万', trend: '+15%', color: 'bg-pink-500' },
  { name: '玄幻修仙', count: '1.8万', trend: '+12%', color: 'bg-purple-500' },
  { name: '科幻未来', count: '1.2万', trend: '+20%', color: 'bg-blue-500' },
  { name: '历史穿越', count: '0.9万', trend: '+8%', color: 'bg-yellow-500' },
  { name: '悬疑推理', count: '0.7万', trend: '+25%', color: 'bg-red-500' },
  { name: '校园青春', count: '0.6万', trend: '+10%', color: 'bg-green-500' }
];

export const CreationGuide: React.FC = () => {
  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        {/* 页面标题 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-white mb-4">
            创作指引
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            从零开始，掌握AI辅助创作的核心技巧，让您的创作之路更加高效
          </p>
        </motion.div>

        {/* 创作步骤指南 */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-16"
        >
          <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
            <PenTool className="text-blue-400" />
            创作流程指南
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {creationSteps.map((step, index) => {
              const Icon = step.icon;
              
              return (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 + index * 0.1 }}
                  className="relative group"
                >
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300 h-full">
                    {/* 步骤编号 */}
                    <div className="flex items-center gap-4 mb-4">
                      <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${step.color} flex items-center justify-center text-white font-bold text-lg`}>
                        {step.id}
                      </div>
                      <Icon className="text-white" size={24} />
                    </div>

                    {/* 标题和描述 */}
                    <h3 className="text-lg font-bold text-white mb-2">
                      {step.title}
                    </h3>
                    <p className="text-white/70 mb-4 text-sm">
                      {step.description}
                    </p>

                    {/* 创作技巧 */}
                    <div className="space-y-2">
                      {step.tips.map((tip, tipIndex) => (
                        <div key={tipIndex} className="flex items-center gap-2 text-xs text-white/60">
                          <CheckCircle size={12} className="text-green-400 flex-shrink-0" />
                          <span>{tip}</span>
                        </div>
                      ))}
                    </div>

                    {/* 连接线 */}
                    {index < creationSteps.length - 1 && (
                      <div className="hidden lg:block absolute top-1/2 -right-3 transform -translate-y-1/2">
                        <ArrowRight className="text-white/30" size={20} />
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* 热门创作类型 */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mb-16"
        >
          <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
            <TrendingUp className="text-green-400" />
            热门创作类型
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {popularGenres.map((genre, index) => (
              <motion.div
                key={genre.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.1 + index * 0.05 }}
                className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20 hover:border-white/40 transition-all duration-300 cursor-pointer group"
                whileHover={{ scale: 1.05 }}
              >
                <div className="text-center">
                  <div className={`w-8 h-8 ${genre.color} rounded-full mx-auto mb-3 opacity-80 group-hover:opacity-100 transition-opacity`} />
                  <h3 className="font-bold text-white text-sm mb-1">{genre.name}</h3>
                  <p className="text-white/60 text-xs mb-1">{genre.count}部作品</p>
                  <p className="text-green-400 text-xs font-medium">{genre.trend}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* 快速开始 */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-center"
        >
          <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-8 border border-white/20">
            <Lightbulb className="text-yellow-400 mx-auto mb-4" size={48} />
            <h2 className="text-2xl font-bold text-white mb-4">
              准备好开始创作了吗？
            </h2>
            <p className="text-white/80 mb-6 max-w-2xl mx-auto">
              选择适合您的创作工具，开始您的创作之旅。我们的AI助手将全程陪伴，让创作变得更加简单高效。
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 transition-all duration-300 flex items-center gap-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Zap size={20} />
                流水式创作
              </motion.button>
              
              <motion.button
                className="px-8 py-3 bg-white/10 text-white rounded-lg font-medium hover:bg-white/20 transition-all duration-300 border border-white/20 flex items-center gap-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <PenTool size={20} />
                AI写短篇
              </motion.button>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
};

export default CreationGuide;
