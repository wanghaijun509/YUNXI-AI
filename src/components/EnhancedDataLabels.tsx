'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Zap, Sparkles } from 'lucide-react';

interface DataLabel {
  id: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  progress: number;
  color: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

const dataLabels: DataLabel[] = [
  {
    id: 'outline',
    icon: <Clock size={24} />,
    title: '3分钟出大纲',
    subtitle: '智能构思，快速成型',
    progress: 85,
    color: {
      primary: 'from-red-500 to-red-600',
      secondary: 'from-red-500/20 to-red-600/20',
      accent: 'border-red-500/30',
    },
  },
  {
    id: 'chapters',
    icon: <Zap size={24} />,
    title: '1小时写3章',
    subtitle: 'AI辅助，高效创作',
    progress: 78,
    color: {
      primary: 'from-yellow-500 to-yellow-600',
      secondary: 'from-yellow-500/20 to-yellow-600/20',
      accent: 'border-yellow-500/30',
    },
  },
  {
    id: 'polish',
    icon: <Sparkles size={24} />,
    title: '智能优化润色',
    subtitle: '专业算法，内容优质',
    progress: 92,
    color: {
      primary: 'from-blue-500 to-blue-600',
      secondary: 'from-blue-500/20 to-blue-600/20',
      accent: 'border-blue-500/30',
    },
  },
];

const EnhancedDataLabels: React.FC = () => {
  const [animatedProgress, setAnimatedProgress] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    const timer = setTimeout(() => {
      const newProgress: { [key: string]: number } = {};
      dataLabels.forEach(label => {
        newProgress[label.id] = label.progress;
      });
      setAnimatedProgress(newProgress);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col lg:flex-row gap-8 justify-center items-center max-w-6xl mx-auto px-4">
      {dataLabels.map((label, index) => {
        const currentProgress = animatedProgress[label.id] || 0;

        return (
          <motion.div
            key={label.id}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.8,
              delay: index * 0.2,
              type: 'spring',
              stiffness: 100,
              damping: 15,
            }}
            whileHover={{
              scale: 1.05,
              y: -10,
              transition: { duration: 0.3 },
            }}
            className="group relative"
          >
            {/* 主容器 */}
            <div
              className={`
              relative w-72 h-40 rounded-2xl border ${label.color.accent}
              bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80
              backdrop-blur-xl shadow-2xl overflow-hidden
              transition-all duration-500 group-hover:shadow-3xl
            `}
            >
              {/* 背景渐变效果 */}
              <div
                className={`
                absolute inset-0 bg-gradient-to-br ${label.color.secondary}
                opacity-0 group-hover:opacity-100 transition-opacity duration-500
              `}
              />

              {/* 顶部光效 */}
              <div
                className={`
                absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${label.color.primary}
                opacity-60 group-hover:opacity-100 transition-opacity duration-500
              `}
              />

              {/* 内容区域 */}
              <div className="relative z-10 p-6 h-full flex flex-col justify-between">
                {/* 顶部：图标和标题 */}
                <div className="flex items-start gap-4">
                  <motion.div
                    className={`
                      p-3 rounded-xl bg-gradient-to-br ${label.color.primary}
                      shadow-lg group-hover:shadow-xl transition-all duration-300
                    `}
                    whileHover={{
                      rotate: 360,
                      scale: 1.1,
                      transition: { duration: 0.6 },
                    }}
                  >
                    <div className="text-white">{label.icon}</div>
                  </motion.div>

                  <div className="flex-1">
                    <motion.h3
                      className={`text-xl font-bold text-white mb-1
                        group-hover:text-gray-100 transition-colors duration-300`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.2 + 0.3 }}
                    >
                      {label.title}
                    </motion.h3>
                    <motion.p
                      className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors duration-300"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.2 + 0.4 }}
                    >
                      {label.subtitle}
                    </motion.p>
                  </div>
                </div>

                {/* 底部：进度条和数据 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">AI生成进度</span>
                    <motion.span
                      className="text-lg font-bold text-white"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.2 + 0.8 }}
                    >
                      {Math.round(currentProgress)}%
                    </motion.span>
                  </div>

                  {/* 进度条 */}
                  <div className="relative">
                    <div className="w-full h-2 bg-slate-700/50 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full bg-gradient-to-r ${label.color.primary} rounded-full relative`}
                        initial={{ width: 0 }}
                        animate={{ width: `${currentProgress}%` }}
                        transition={{
                          duration: 2,
                          delay: index * 0.2 + 1,
                          ease: 'easeOut',
                        }}
                      >
                        {/* 注意：移除了闪烁的进度条光效 */}
                      </motion.div>
                    </div>

                    {/* 进度条发光效果 */}
                    <AnimatePresence>
                      {currentProgress > 0 && (
                        <motion.div
                          className={`absolute inset-0 bg-gradient-to-r
                            ${label.color.primary} rounded-full blur-sm opacity-50`}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 0.5, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{ duration: 0.5 }}
                        />
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* 注意：移除了闪烁的悬停边框光效 */}
            </div>

            {/* 注意：移除了闪烁的外部光环效果 */}
          </motion.div>
        );
      })}
    </div>
  );
};

export default EnhancedDataLabels;
