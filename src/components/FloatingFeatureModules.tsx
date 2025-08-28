/**
 * 云夕AI平台 - 悬浮功能模块组件
 * 360px×280px 功能卡片，融合起点作家助手风格
 */

'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Users,
  BookOpen,
  ArrowRight,
  Star,
  Timer,
  CheckCircle,
} from 'lucide-react';

// 功能模块配置
const FEATURE_MODULES = [
  {
    id: 'ai-conception',
    title: 'AI智能构思',
    subtitle: '灵感枯竭？让AI为你点燃创作火花',
    icon: Brain,
    color: '#FF6B35',
    gradient: 'from-orange-500 to-red-500',
    stats: {
      todayUsers: 2358,
      avgTime: '15分钟',
      successRate: '96%',
    },
    features: ['智能题材推荐', '角色关系生成', '冲突设置建议', '世界观构建'],
    description: '基于海量小说数据训练的AI模型，为你提供个性化的创作建议',
  },
  {
    id: 'character-system',
    title: '角色塑造系统',
    subtitle: '打造立体鲜活的小说人物',
    icon: Users,
    color: '#4ECDC4',
    gradient: 'from-teal-500 to-cyan-500',
    stats: {
      todayUsers: 1847,
      avgTime: '23分钟',
      successRate: '94%',
    },
    features: ['性格特征分析', '背景故事生成', '对话风格定制', '成长弧线设计'],
    description: '多维度角色建模，让每个角色都有独特的灵魂',
  },
  {
    id: 'plot-flow',
    title: '流水式创作流程',
    subtitle: '从构思到成文，一站式创作体验',
    icon: BookOpen,
    color: '#45B7D1',
    gradient: 'from-blue-500 to-indigo-500',
    stats: {
      todayUsers: 3124,
      avgTime: '47分钟',
      successRate: '98%',
    },
    features: ['大纲智能生成', '章节结构优化', '情节节奏控制', '伏笔线索管理'],
    description: '科学的创作流程，让你的小说结构更加完整',
    workflow: [
      { step: '世界观构建', time: '47分钟', status: 'completed' },
      { step: '人物设定', time: '32分钟', status: 'completed' },
      { step: '大纲规划', time: '28分钟', status: 'current' },
      { step: '章节创作', time: '预计45分钟', status: 'pending' },
    ],
  },
];

interface FloatingFeatureModulesProps {
  className?: string;
  onModuleClick?: (moduleId: string) => void;
}

export const FloatingFeatureModules: React.FC<FloatingFeatureModulesProps> = ({
  className = '',
  onModuleClick,
}) => {
  const [hoveredModule, setHoveredModule] = useState<string | null>(null);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);

  const handleModuleClick = (moduleId: string) => {
    setExpandedModule(expandedModule === moduleId ? null : moduleId);
    onModuleClick?.(moduleId);
  };

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto px-4 ${className}`}
    >
      {FEATURE_MODULES.map((module, index) => {
        const IconComponent = module.icon;
        const isHovered = hoveredModule === module.id;
        const isExpanded = expandedModule === module.id;

        return (
          <motion.div
            key={module.id}
            className="relative"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.2 }}
            onMouseEnter={() => setHoveredModule(module.id)}
            onMouseLeave={() => setHoveredModule(null)}
          >
            {/* 主卡片 */}
            <motion.div
              className={`w-full max-w-[360px] h-[280px] mx-auto bg-white/95 backdrop-blur-xl
                rounded-2xl shadow-2xl border border-white/30 overflow-hidden cursor-pointer relative`}
              whileHover={{
                scale: 1.02,
                y: -8,
                boxShadow: '0 32px 64px rgba(0,0,0,0.2)',
                zIndex: 45,
              }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleModuleClick(module.id)}
              style={{
                boxShadow: isHovered
                  ? '0 32px 64px rgba(0,0,0,0.2)'
                  : '0 20px 40px rgba(0,0,0,0.1)',
                zIndex: isHovered ? 45 : 'auto',
              }}
            >
              {/* 渐变背景头部 */}
              <div className={`h-20 bg-gradient-to-r ${module.gradient} relative overflow-hidden`}>
                <motion.div
                  className="absolute inset-0 bg-white/20"
                  animate={
                    isHovered
                      ? {
                          x: ['-100%', '100%'],
                        }
                      : {}
                  }
                  transition={{ duration: 1.5, ease: 'easeInOut' }}
                />

                {/* 图标和标题 */}
                <div className="relative z-10 flex items-center justify-between h-full px-6">
                  <div className="flex items-center gap-3">
                    <motion.div
                      className="p-2 bg-white/20 rounded-xl"
                      animate={isHovered ? { rotate: 360 } : {}}
                      transition={{ duration: 0.8 }}
                    >
                      <IconComponent className="text-white" size={24} />
                    </motion.div>
                    <div>
                      <h3 className="text-white font-bold text-lg">{module.title}</h3>
                    </div>
                  </div>

                  {/* 今日使用数据 */}
                  <div className="text-right">
                    <div className="text-white/90 text-xs">今日使用</div>
                    <div className="text-white font-bold text-sm">
                      {module.stats.todayUsers.toLocaleString()}人
                    </div>
                  </div>
                </div>
              </div>

              {/* 内容区域 */}
              <div className="p-6 h-[200px] flex flex-col">
                {/* 副标题 */}
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{module.subtitle}</p>

                {/* 统计数据 */}
                <div className="flex justify-between mb-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Timer size={14} className="text-blue-500" />
                    <span className="text-gray-600">平均耗时</span>
                    <span className="font-bold text-gray-800">{module.stats.avgTime}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star size={14} className="text-yellow-500" />
                    <span className="text-gray-600">成功率</span>
                    <span className="font-bold text-gray-800">{module.stats.successRate}</span>
                  </div>
                </div>

                {/* 特性列表 */}
                <div className="flex-1">
                  <div className="grid grid-cols-2 gap-2">
                    {module.features.map((feature, idx) => (
                      <motion.div
                        key={idx}
                        className="flex items-center gap-2 text-sm"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                      >
                        <CheckCircle size={12} style={{ color: module.color }} />
                        <span className="text-gray-700">{feature}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* 立即体验按钮 */}
                <motion.button
                  className={`mt-4 w-full py-2 bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg
                    text-gray-700 font-medium text-sm hover:from-gray-200 hover:to-gray-300
                    transition-all duration-300 flex items-center justify-center gap-2`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    background: isHovered
                      ? `linear-gradient(to right, ${module.color}20, ${module.color}30)`
                      : undefined,
                    color: isHovered ? module.color : undefined,
                  }}
                >
                  立即体验
                  <ArrowRight size={14} />
                </motion.button>
              </div>
            </motion.div>

            {/* 展开详情面板 */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  transition={{ duration: 0.3 }}
                  className={`absolute top-full mt-4 left-0 w-full max-w-[360px] bg-white/95 backdrop-blur-xl
                    rounded-2xl shadow-2xl border border-white/30 p-6 z-50`}
                >
                  <h4 className="font-bold text-gray-800 mb-3">功能详情</h4>
                  <p className="text-gray-600 text-sm mb-4 leading-relaxed">{module.description}</p>

                  {/* 工作流程（仅流水式创作显示） */}
                  {module.workflow && (
                    <div>
                      <h5 className="font-medium text-gray-700 mb-3">创作流程</h5>
                      <div className="space-y-2">
                        {module.workflow.map((step, idx) => (
                          <div key={idx} className="flex items-center gap-3 text-sm">
                            <div
                              className={`w-3 h-3 rounded-full ${
                                step.status === 'completed'
                                  ? 'bg-green-500'
                                  : step.status === 'current'
                                    ? 'bg-blue-500'
                                    : 'bg-gray-300'
                              }`}
                            />
                            <span className="flex-1 text-gray-700">{step.step}</span>
                            <span className="text-gray-500">{step.time}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
};

export default FloatingFeatureModules;
