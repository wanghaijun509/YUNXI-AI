/**
 * 云夕AI平台 - 简单可靠的标题组件
 * 避免复杂结构，确保文字始终可见
 */

'use client';

import React, { useState, useEffect } from 'react';
// import { motion } from 'framer-motion';

interface SimpleTitleProps {
  className?: string;
}

export const SimpleTitle: React.FC<SimpleTitleProps> = ({ className = '' }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [, setGradientOffset] = useState(0);

  // 动态渐变动画
  useEffect(() => {
    const interval = setInterval(() => {
      setGradientOffset(prev => (prev + 1) % 100);
    }, 80);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`relative w-full flex justify-center items-center py-8 ${className}`}>
      <h1
        className={`text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl
          font-black whitespace-nowrap select-none cursor-pointer transition-all duration-300 ease-in-out ${
            isHovered ? 'scale-105' : 'scale-100'
          }`}
        style={{
          color: '#FFD700',
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
          letterSpacing: isHovered ? '0.04em' : '0.02em',
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        AI 赋能创作
      </h1>
    </div>
  );
};

export default SimpleTitle;
