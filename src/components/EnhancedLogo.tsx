/**
 * 云夕AI智能创作平台 - 增强LOGO组件
 * 高级感和科技感设计，与首页风格保持一致
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { NoSSR } from './NoSSR';
import { Sparkles, Zap, Brain } from 'lucide-react';

interface EnhancedLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  isScrolled?: boolean;
}

export const EnhancedLogo: React.FC<EnhancedLogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
  isScrolled = false,
}) => {
  const [glowIntensity, setGlowIntensity] = useState(0);

  // 动态光晕效果
  useEffect(() => {
    const interval = setInterval(() => {
      setGlowIntensity(prev => (prev + 1) % 100);
    }, 100);

    return () => clearInterval(interval);
  }, []);

  // 尺寸配置
  const sizeConfig = {
    sm: {
      iconSize: 'w-8 h-8',
      textSize: 'text-lg',
      spacing: 'gap-2',
    },
    md: {
      iconSize: 'w-10 h-10',
      textSize: 'text-xl',
      spacing: 'gap-3',
    },
    lg: {
      iconSize: 'w-12 h-12',
      textSize: 'text-2xl',
      spacing: 'gap-4',
    },
  };

  const config = sizeConfig[size];

  return (
    <motion.div
      className={`flex items-center ${config.spacing} ${className}`}
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {/* LOGO图标 */}
      <motion.div
        className={`relative ${config.iconSize} rounded-xl overflow-hidden`}
        style={{
          background: `linear-gradient(
            ${135 + glowIntensity * 2}deg,
            #FFD700 0%,
            #FFA500 30%,
            #FF8C00 60%,
            #FFD700 100%
          )`,
          boxShadow: `
            0 0 20px rgba(255, 215, 0, ${0.3 + Math.sin(glowIntensity * 0.1) * 0.2}),
            0 0 40px rgba(255, 165, 0, ${0.2 + Math.sin(glowIntensity * 0.1) * 0.1}),
            inset 0 1px 0 rgba(255, 255, 255, 0.3)
          `,
        }}
        animate={{
          boxShadow: [
            '0 0 20px rgba(255, 215, 0, 0.3), 0 0 40px rgba(255, 165, 0, 0.2)',
            '0 0 30px rgba(255, 215, 0, 0.5), 0 0 60px rgba(255, 165, 0, 0.3)',
            '0 0 20px rgba(255, 215, 0, 0.3), 0 0 40px rgba(255, 165, 0, 0.2)',
          ],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* 背景纹理 */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />

        {/* 主图标 - 云夕AI */}
        <div className="relative w-full h-full flex items-center justify-center">
          {/* 云朵元素 */}
          <motion.div
            className="absolute top-1 left-1 w-3 h-2 bg-white/40 rounded-full"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.4, 0.6, 0.4],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* AI大脑图标 */}
          <motion.div
            className="relative"
            animate={{
              rotate: [0, 5, -5, 0],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Brain
              size={size === 'sm' ? 16 : size === 'md' ? 20 : 24}
              className="text-white drop-shadow-lg"
            />
          </motion.div>

          {/* 闪烁粒子 */}
          <motion.div
            className="absolute top-0 right-0"
            animate={{
              scale: [0, 1, 0],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 0.5,
            }}
          >
            <Sparkles size={8} className="text-white/80" />
          </motion.div>

          {/* 能量闪电 */}
          <motion.div
            className="absolute bottom-0 left-0"
            animate={{
              opacity: [0, 1, 0],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 1,
            }}
          >
            <Zap size={6} className="text-white/60" />
          </motion.div>
        </div>
      </motion.div>

      {/* LOGO文字 */}
      {showText && (
        <motion.div
          className="flex flex-col"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {/* 主标题 */}
          <motion.span
            className={`font-black ${config.textSize} leading-tight`}
            style={{
              background: isScrolled
                ? 'linear-gradient(135deg, #1f2937 0%, #374151 100%)'
                : `linear-gradient(
                    ${135 + glowIntensity}deg,
                    #FFD700 0%,
                    #FFA500 50%,
                    #FFD700 100%
                  )`,
              backgroundSize: '200% 200%',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
              filter: isScrolled
                ? 'none'
                : `drop-shadow(0 0 10px rgba(255, 215, 0, ${0.3 + Math.sin(glowIntensity * 0.1) * 0.2}))`,
            }}
            animate={
              !isScrolled
                ? {
                    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                  }
                : {}
            }
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            云夕AI
          </motion.span>

          {/* 副标题 - 在小屏幕上隐藏 */}
          <motion.span
            className={`hidden sm:block text-xs font-medium tracking-wider ${
              isScrolled ? 'text-gray-600' : 'text-white/80'
            }`}
            style={{
              fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
            }}
            animate={
              !isScrolled
                ? {
                    opacity: [0.8, 1, 0.8],
                  }
                : {}
            }
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            智能创作平台
          </motion.span>
        </motion.div>
      )}
    </motion.div>
  );
};

// 用NoSSR包装以防止Hydration错误
const EnhancedLogoWithNoSSR: React.FC<EnhancedLogoProps> = (props) => (
  <NoSSR fallback={
    <div className={`flex items-center ${props.size === 'sm' ? 'gap-2' : props.size === 'lg' ? 'gap-4' : 'gap-3'} ${props.className || ''}`}>
      <div
        className={`${props.size === 'sm' ? 'w-8 h-8' : props.size === 'lg' ? 'w-12 h-12' : 'w-10 h-10'} bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex-shrink-0`}
      />
      {props.showText !== false && (
        <div className="flex flex-col">
          <span className={`font-bold ${props.size === 'sm' ? 'text-lg' : props.size === 'lg' ? 'text-2xl' : 'text-xl'} text-white`}>
            云夕AI
          </span>
          <span className="text-xs text-white/70">智能创作平台</span>
        </div>
      )}
    </div>
  }>
    <EnhancedLogo {...props} />
  </NoSSR>
);

export default EnhancedLogoWithNoSSR;
