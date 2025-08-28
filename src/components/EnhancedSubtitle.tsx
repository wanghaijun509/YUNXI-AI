/**
 * 云夕AI平台 - 增强副标题组件
 * 优雅的副标题展示，配合主标题使用
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface EnhancedSubtitleProps {
  className?: string;
  delay?: number;
}

export const EnhancedSubtitle: React.FC<EnhancedSubtitleProps> = ({
  className = '',
  delay = 0.8,
}) => {
  return (
    <motion.div
      className={`text-center ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay }}
    >
      {/* 主副标题 */}
      <p
        className="text-xl md:text-2xl lg:text-3xl text-white/90 font-medium mb-4"
        style={{
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
          textShadow: '1px 1px 3px rgba(0,0,0,0.3)',
        }}
      >
        让灵感无限延伸，让创作更加简单
      </p>

      {/* 装饰性分割线 */}
      <motion.div
        className="w-32 h-0.5 bg-gradient-to-r from-transparent via-white/50 to-transparent mx-auto mb-6"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1, delay: delay + 0.3 }}
      />

      {/* 辅助说明文字 */}
      <motion.div
        className="text-base md:text-lg text-white/70 font-light max-w-2xl mx-auto leading-relaxed"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: delay + 0.6 }}
      >
        <span className="inline-block mr-2">🎯</span>
        <span className="bg-gradient-to-r from-blue-200 to-purple-200 bg-clip-text text-transparent">
          AI全程辅助创作
        </span>
        <span className="mx-3 text-white/40">•</span>
        <span className="inline-block mr-2">⚡</span>
        <span className="bg-gradient-to-r from-green-200 to-blue-200 bg-clip-text text-transparent">
          高效智能写作
        </span>
        <span className="mx-3 text-white/40">•</span>
        <span className="inline-block mr-2">✨</span>
        <span className="bg-gradient-to-r from-purple-200 to-pink-200 bg-clip-text text-transparent">
          专业品质保障
        </span>
      </motion.div>

      {/* 注意：移除了闪烁的底部光效装饰 */}
    </motion.div>
  );
};

export default EnhancedSubtitle;
