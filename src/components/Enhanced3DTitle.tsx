/**
 * 云夕AI平台 - 全新无重影3D标题组件
 * 使用单层CSS技术实现炫彩效果，彻底消除重影
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface Enhanced3DTitleProps {
  className?: string;
}

export const Enhanced3DTitle: React.FC<Enhanced3DTitleProps> = ({ className = '' }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [gradientOffset, setGradientOffset] = useState(0);

  // 动态渐变动画
  useEffect(() => {
    const interval = setInterval(() => {
      setGradientOffset(prev => (prev + 1) % 100);
    }, 50);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className={`relative w-full flex justify-center items-center
        min-h-[200px] sm:min-h-[240px] md:min-h-[280px]
        lg:min-h-[320px] xl:min-h-[360px] ${className}`}
    >
      {/* 主标题容器 */}
      <motion.div
        className="relative select-none cursor-pointer w-auto inline-block px-8 py-6"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        whileHover={{ scale: 1.05 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        {/* 双层结构确保文字可见性 */}

        {/* 背景文字层 - 确保基础可见性 */}
        <motion.div
          className={`absolute text-4xl sm:text-5xl md:text-6xl
            lg:text-7xl xl:text-8xl 2xl:text-9xl font-black whitespace-nowrap`}
          style={{
            color: '#FFD700',
            fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
            filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))',
            letterSpacing: '0.02em',
            fontWeight: '900',
            zIndex: 1,
          }}
        >
          AI 赋能创作
        </motion.div>

        {/* 渐变文字层 - 炫彩效果 */}
        <motion.div
          className={`relative text-4xl sm:text-5xl md:text-6xl
            lg:text-7xl xl:text-8xl 2xl:text-9xl font-black whitespace-nowrap`}
          style={{
            background: `
              linear-gradient(
                ${135 + gradientOffset * 2}deg,
                #FF6B6B 0%,
                #FFD93D 20%,
                #6BCF7F 40%,
                #4ECDC4 60%,
                #45B7D1 80%,
                #96CEB4 100%
              )
            `,
            backgroundSize: '300% 300%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
            filter: 'drop-shadow(0 0 15px rgba(255,215,0,0.4))',
            letterSpacing: '0.02em',
            fontWeight: '900',
            zIndex: 2,
          }}
          animate={
            isHovered
              ? {
                  filter:
                    'drop-shadow(0 0 25px rgba(255,215,0,0.6)) drop-shadow(0 0 35px rgba(30,144,255,0.4))',
                  scale: 1.03,
                  letterSpacing: '0.04em',
                }
              : {
                  filter: 'drop-shadow(0 0 15px rgba(255,215,0,0.4))',
                  scale: 1,
                  letterSpacing: '0.02em',
                }
          }
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        >
          AI 赋能创作
        </motion.div>

        {/* 优化悬停光晕效果 */}
        <motion.div
          className="absolute inset-0 pointer-events-none rounded-xl"
          animate={
            isHovered
              ? {
                  boxShadow: `0 0 50px rgba(255, 215, 0, 0.4),
                    0 0 80px rgba(30, 144, 255, 0.25),
                    0 0 120px rgba(107, 207, 127, 0.15)`,
                }
              : {
                  boxShadow: '0 0 0px rgba(255, 215, 0, 0)',
                }
          }
          transition={{
            duration: 0.4,
            ease: 'easeInOut',
          }}
        />

        {/* 背景光环效果 */}
        <motion.div
          className="absolute inset-0 pointer-events-none rounded-xl"
          animate={
            isHovered
              ? {
                  background: `radial-gradient(ellipse at center,
                    rgba(255, 215, 0, 0.08) 0%, rgba(30, 144, 255, 0.04) 40%,
                    transparent 70%)`,
                }
              : {
                  background: 'transparent',
                }
          }
          transition={{
            duration: 0.6,
            ease: 'easeInOut',
          }}
        />
      </motion.div>

      {/* 精致装饰性光线 */}
      <motion.div
        className={`absolute -top-6 left-1/2 transform -translate-x-1/2 w-0.5 h-12
          bg-gradient-to-b from-yellow-300/70 via-yellow-400/50 to-transparent rounded-full`}
        animate={{
          opacity: [0.5, 0.9, 0.5],
          scaleY: [0.8, 1.2, 0.8],
          scaleX: [1, 1.5, 1],
        }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className={`absolute -bottom-6 left-1/2 transform -translate-x-1/2 w-0.5 h-12
          bg-gradient-to-t from-blue-300/70 via-blue-400/50 to-transparent rounded-full`}
        animate={{
          opacity: [0.5, 0.9, 0.5],
          scaleY: [0.8, 1.2, 0.8],
          scaleX: [1, 1.5, 1],
        }}
        transition={{
          duration: 2.5,
          repeat: Infinity,
          delay: 1.25,
          ease: 'easeInOut',
        }}
      />

      {/* 侧边装饰光点 */}
      <motion.div
        className={`absolute top-1/2 -left-4 transform -translate-y-1/2
          w-1 h-1 bg-yellow-400/80 rounded-full`}
        animate={{
          opacity: [0.3, 0.8, 0.3],
          scale: [0.5, 1.5, 0.5],
        }}
        transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
      />

      <motion.div
        className={`absolute top-1/2 -right-4 transform -translate-y-1/2
          w-1 h-1 bg-blue-400/80 rounded-full`}
        animate={{
          opacity: [0.3, 0.8, 0.3],
          scale: [0.5, 1.5, 0.5],
        }}
        transition={{ duration: 3, repeat: Infinity, delay: 2 }}
      />
    </div>
  );
};

export default Enhanced3DTitle;
