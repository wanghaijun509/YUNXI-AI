/**
 * 云夕AI平台 - 主题特定UI元素
 * 根据不同主题显示特定的视觉元素
 */

'use client';

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/hooks/useTheme';
import { BarChart3, TrendingUp, Cpu } from 'lucide-react';
// import { Zap, Sparkles } from 'lucide-react'; // 图标备用

interface ThemeSpecificElementsProps {
  className?: string;
}

export const ThemeSpecificElements: React.FC<ThemeSpecificElementsProps> = ({ className = '' }) => {
  const { currentTheme } = useTheme();

  // 起点风格：专业数据可视化
  const QidianElements = () => (
    <div className="absolute inset-0 pointer-events-none">
      {/* 数据进度条 */}
      <motion.div
        className="absolute top-20 left-8"
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
      >
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-orange-400/30">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 size={16} className="text-orange-400" />
            <span className="text-white text-sm font-medium">创作数据</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-white/80">
              <span>今日完成</span>
              <span>78%</span>
            </div>
            <div className="w-32 h-2 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: '78%' }}
                transition={{ duration: 2, delay: 1 }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* 统计图表 */}
      <motion.div
        className="absolute bottom-32 right-8"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, delay: 1 }}
      >
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-orange-400/30">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={16} className="text-orange-400" />
            <span className="text-white text-sm font-medium">趋势分析</span>
          </div>
          <div className="flex items-end gap-1 h-12">
            {[40, 65, 45, 80, 60, 90, 75].map((height, i) => (
              <motion.div
                key={i}
                className="w-2 bg-gradient-to-t from-orange-600 to-orange-400 rounded-t"
                style={{ height: `${height}%` }}
                initial={{ height: 0 }}
                animate={{ height: `${height}%` }}
                transition={{ duration: 0.5, delay: 1.5 + i * 0.1 }}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );

  // 番茄风格：简洁几何元素
  const FanqieElements = () => (
    <div className="absolute inset-0 pointer-events-none">
      {/* 简洁图形 */}
      <motion.div
        className="absolute top-1/4 left-12"
        initial={{ opacity: 0, rotate: -90 }}
        animate={{ opacity: 1, rotate: 0 }}
        transition={{ duration: 1, delay: 0.3 }}
      >
        <div className="w-16 h-16 bg-red-500 rounded-lg transform rotate-45 shadow-lg shadow-red-500/30" />
      </motion.div>

      <motion.div
        className="absolute top-2/3 right-16"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.6 }}
      >
        <div className="w-12 h-12 bg-white rounded-full shadow-lg shadow-white/30" />
      </motion.div>

      <motion.div
        className="absolute bottom-1/4 left-1/3"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.9 }}
      >
        <div className="w-6 h-20 bg-red-400 rounded-full shadow-lg shadow-red-400/30" />
      </motion.div>

      {/* 高对比度装饰线 */}
      <motion.div
        className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white to-transparent"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 2, delay: 1.2 }}
      />
    </div>
  );

  // 息壤风格：科技全息效果
  const XirangElements = () => (
    <div className="absolute inset-0 pointer-events-none">
      {/* 全息边框 */}
      <motion.div
        className="absolute top-16 right-16 w-40 h-40"
        initial={{ opacity: 0, rotate: 0 }}
        animate={{ opacity: 1, rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      >
        <div className="w-full h-full border-2 border-purple-400/50 rounded-lg relative">
          <div className="absolute inset-4 border border-purple-300/30 rounded transform rotate-45" />
          <div className="absolute inset-8 border border-purple-500/40 rounded-full" />
          <motion.div
            className="absolute inset-0 border-2 border-purple-400 rounded-lg"
            animate={{
              boxShadow: [
                '0 0 20px rgba(139, 92, 246, 0.3)',
                '0 0 40px rgba(139, 92, 246, 0.6)',
                '0 0 20px rgba(139, 92, 246, 0.3)',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>
      </motion.div>

      {/* 几何图形网格 */}
      <motion.div
        className="absolute bottom-20 left-16 w-32 h-32"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.5 }}
      >
        <div className="w-full h-full border-2 border-purple-400/40 relative">
          <div className="absolute inset-4 border border-purple-300/30 transform rotate-45" />
          <motion.div
            className={`absolute top-1/2 left-1/2 w-2 h-2 bg-purple-400 rounded-full
              transform -translate-x-1/2 -translate-y-1/2`}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [1, 0.5, 1],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>
      </motion.div>

      {/* 发光线条 */}
      <motion.div
        className="absolute top-1/3 left-0 w-full h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.8), transparent)',
          boxShadow: '0 0 10px rgba(139, 92, 246, 0.5)',
        }}
        animate={{
          opacity: [0.3, 1, 0.3],
        }}
        transition={{ duration: 3, repeat: Infinity }}
      />

      <motion.div
        className="absolute top-0 left-2/3 w-px h-full"
        style={{
          background: 'linear-gradient(180deg, transparent, rgba(139, 92, 246, 0.8), transparent)',
          boxShadow: '0 0 10px rgba(139, 92, 246, 0.5)',
        }}
        animate={{
          opacity: [0.3, 1, 0.3],
        }}
        transition={{ duration: 4, repeat: Infinity, delay: 1 }}
      />
    </div>
  );

  // 智能适配：混合效果
  const AutoElements = () => (
    <div className="absolute inset-0 pointer-events-none">
      {/* 智能指示器 */}
      <motion.div
        className="absolute top-24 left-1/4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
      >
        <div className="bg-white/10 backdrop-blur-sm rounded-full p-3 border border-blue-400/30">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          >
            <Cpu size={24} className="text-blue-400" />
          </motion.div>
        </div>
      </motion.div>

      {/* 适应性装饰 */}
      <motion.div
        className="absolute bottom-1/3 right-1/4 w-24 h-24"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, delay: 1 }}
      >
        <div className="w-full h-full border-2 border-blue-400/40 rounded-full relative">
          <motion.div
            className="absolute inset-2 border border-yellow-400/40 rounded-full"
            animate={{ rotate: -360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          />
          <div
            className={`absolute top-1/2 left-1/2 w-3 h-3 bg-gradient-to-r from-blue-400 to-yellow-400
            rounded-full transform -translate-x-1/2 -translate-y-1/2`}
          />
        </div>
      </motion.div>

      {/* 注意：智能粒子已移除，避免与主页面的ParticleGatherAnimation冲突 */}
    </div>
  );

  const renderThemeElements = useMemo(() => {
    switch (currentTheme) {
      case 'qidian':
        return <QidianElements />;
      case 'fanqie':
        return <FanqieElements />;
      case 'xirang':
        return <XirangElements />;
      case 'auto':
        return <AutoElements />;
      default:
        return <AutoElements />;
    }
  }, [currentTheme]);

  return (
    <div className={`fixed inset-0 ${className}`} style={{ zIndex: 15 }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentTheme}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
        >
          {renderThemeElements}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default ThemeSpecificElements;
