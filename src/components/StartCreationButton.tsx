/**
 * 云夕AI平台 - 开始创作按钮组件
 * 低门槛引导，多层次转化路径
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, Clock, Star, Gift, Zap, BookOpen } from 'lucide-react';

// 实时数据模拟
const REAL_TIME_DATA = {
  todayCreations: 1247,
  onlineUsers: 3856,
  avgTime: '15分钟',
  satisfaction: 4.8,
};

// 引导路径配置
const GUIDANCE_PATHS = [
  {
    id: 'beginner',
    title: '新手引导',
    subtitle: '零基础也能轻松上手',
    icon: Gift,
    color: '#4ECDC4',
    steps: ['选择题材', '设定角色', '生成大纲', '开始创作'],
    time: '约10分钟',
    difficulty: '简单',
  },
  {
    id: 'quick',
    title: '快速创作',
    subtitle: '3分钟生成完整大纲',
    icon: Zap,
    color: '#FF6B35',
    steps: ['输入想法', 'AI分析', '大纲生成', '开始写作'],
    time: '约3分钟',
    difficulty: '极简',
  },
  {
    id: 'professional',
    title: '专业模式',
    subtitle: '深度定制，精细打磨',
    icon: BookOpen,
    color: '#8B5CF6',
    steps: ['世界观构建', '人物关系', '情节设计', '细节完善'],
    time: '约30分钟',
    difficulty: '进阶',
  },
];

interface StartCreationButtonProps {
  className?: string;
  onPathSelect?: (pathId: string) => void;
  onStartCreation?: () => void;
}

export const StartCreationButton: React.FC<StartCreationButtonProps> = ({
  className = '',
  onPathSelect,
  onStartCreation,
}) => {
  const [showPaths, setShowPaths] = useState(false);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [realTimeData, setRealTimeData] = useState(REAL_TIME_DATA);

  // 模拟实时数据更新
  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeData(prev => ({
        ...prev,
        todayCreations: prev.todayCreations + Math.floor(Math.random() * 3),
        onlineUsers: prev.onlineUsers + Math.floor(Math.random() * 10 - 5),
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleMainButtonClick = () => {
    setShowPaths(true);
  };

  const handlePathSelect = (pathId: string) => {
    setSelectedPath(pathId);
    onPathSelect?.(pathId);

    // 延迟跳转，显示选择效果
    setTimeout(() => {
      onStartCreation?.();
    }, 1000);
  };

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {/* 实时数据展示 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-center"
      >
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="text-2xl font-bold text-white">
            {realTimeData.todayCreations.toLocaleString()}
          </div>
          <div className="text-white/80 text-sm">今日创作</div>
        </div>
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="text-2xl font-bold text-white">
            {realTimeData.onlineUsers.toLocaleString()}
          </div>
          <div className="text-white/80 text-sm">在线用户</div>
        </div>
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="text-2xl font-bold text-white">{realTimeData.avgTime}</div>
          <div className="text-white/80 text-sm">平均耗时</div>
        </div>
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="text-2xl font-bold text-white flex items-center justify-center gap-1">
            {realTimeData.satisfaction}
            <Star size={16} className="text-yellow-400 fill-current" />
          </div>
          <div className="text-white/80 text-sm">用户评分</div>
        </div>
      </motion.div>

      {/* 主按钮 */}
      <motion.button
        onClick={handleMainButtonClick}
        className="relative group"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        {/* 按钮背景 */}
        <div
          className={`relative px-12 py-6 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800
          rounded-2xl shadow-2xl overflow-hidden`}
        >
          {/* 动态光效 */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            animate={{
              x: ['-100%', '100%'],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'linear',
            }}
          />

          {/* 按钮内容 */}
          <div className="relative z-10 flex items-center gap-4">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            >
              <Sparkles className="text-white" size={32} />
            </motion.div>

            <div className="text-left">
              <div className="text-white text-2xl font-bold">开始创作</div>
              <div className="text-white/90 text-sm">免费体验，无需注册</div>
            </div>

            <motion.div
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowRight className="text-white" size={24} />
            </motion.div>
          </div>
        </div>

        {/* 悬浮粒子效果 */}
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full"
              animate={{
                y: [0, -30, 0],
                opacity: [0, 1, 0],
                scale: [0, 1, 0],
              }}
              transition={{
                duration: 2,
                delay: i * 0.2,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              style={{
                left: `${10 + i * 10}%`,
                top: '100%',
              }}
            />
          ))}
        </div>
      </motion.button>

      {/* 路径选择面板 */}
      <AnimatePresence>
        {showPaths && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ duration: 0.4 }}
            className="absolute top-full mt-8 w-full max-w-4xl"
          >
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 p-8">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-2">选择你的创作路径</h3>
                <p className="text-gray-600">根据你的需求和经验，选择最适合的创作方式</p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {GUIDANCE_PATHS.map((path, index) => {
                  const IconComponent = path.icon;
                  const isSelected = selectedPath === path.id;

                  return (
                    <motion.div
                      key={path.id}
                      className={`relative p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => handlePathSelect(path.id)}
                      whileHover={{ scale: 1.02, y: -5 }}
                      whileTap={{ scale: 0.98 }}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                    >
                      {/* 选中效果 */}
                      {isSelected && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        />
                      )}

                      {/* 图标和标题 */}
                      <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                          <div
                            className="p-3 rounded-xl"
                            style={{ backgroundColor: `${path.color}20` }}
                          >
                            <IconComponent size={24} style={{ color: path.color }} />
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-800">{path.title}</h4>
                            <p className="text-sm text-gray-600">{path.subtitle}</p>
                          </div>
                        </div>

                        {/* 步骤预览 */}
                        <div className="mb-4">
                          <div className="text-sm text-gray-600 mb-2">创作步骤：</div>
                          <div className="space-y-1">
                            {path.steps.map((step, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-sm">
                                <div
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: path.color }}
                                />
                                <span className="text-gray-700">{step}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 时间和难度 */}
                        <div className="flex justify-between text-sm">
                          <div className="flex items-center gap-1 text-gray-600">
                            <Clock size={14} />
                            <span>{path.time}</span>
                          </div>
                          <div
                            className="px-2 py-1 rounded-full text-xs font-medium"
                            style={{
                              backgroundColor: `${path.color}20`,
                              color: path.color,
                            }}
                          >
                            {path.difficulty}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* 关闭按钮 */}
              <div className="text-center mt-8">
                <button
                  onClick={() => setShowPaths(false)}
                  className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  稍后选择
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 点击外部关闭 */}
      {showPaths && <div className="fixed inset-0 z-[-1]" onClick={() => setShowPaths(false)} />}
    </div>
  );
};

export default StartCreationButton;
