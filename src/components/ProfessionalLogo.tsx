/**
 * 云夕AI智能创作平台 - 专业LOGO组件
 * 按照设计规范实现：Y-X-AI字母融合 + 创作符号 + 科技元素
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ProfessionalLogoProps {
  className?: string;
  size?: 'favicon' | 'nav' | 'poster';
  isDarkMode?: boolean;
  isScrolled?: boolean;
  showText?: boolean;
  showLoadingAnimation?: boolean;
}

export const ProfessionalLogo: React.FC<ProfessionalLogoProps> = ({
  className = '',
  size = 'nav',
  isDarkMode = false,
  isScrolled: _isScrolled = false,
  showText = true,
  showLoadingAnimation: _showLoadingAnimation = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [, setParticlePhase] = useState(0);
  const [, setDataFlowPhase] = useState(0);

  // 尺寸配置
  const sizeConfig = {
    favicon: { logoSize: 16, textSize: 'text-xs', spacing: 'gap-1' },
    nav: { logoSize: 48, textSize: 'text-lg', spacing: 'gap-1' },
    poster: { logoSize: 200, textSize: 'text-2xl', spacing: 'gap-4' },
  };

  const config = sizeConfig[size];

  // 色彩系统
  const colors = {
    primary: isDarkMode ? '#E0E0E0' : '#165DFF',
    primaryGradient: isDarkMode ? 'from-gray-200 to-gray-300' : 'from-blue-600 to-blue-800',
    accent: isDarkMode ? '#D4AF37' : '#FFD700',
    circuit: '#E0E0E0',
    dataFlow: isDarkMode ? 'rgba(224, 224, 224, 0.8)' : 'rgba(22, 93, 255, 0.8)',
  };

  // 粒子浮动动画
  useEffect(() => {
    const interval = setInterval(() => {
      setParticlePhase(prev => (prev + 1) % 100);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // 数据流闪烁动画
  useEffect(() => {
    const interval = setInterval(() => {
      setDataFlowPhase(prev => (prev + 1) % 100);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // 简化版本（Favicon）
  if (size === 'favicon') {
    return (
      <div className={`relative ${className}`} style={{ width: 16, height: 16 }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          {/* 简化的Y-X字母轮廓 */}
          <path
            d="M2 2 L6 8 L10 2 M6 8 L6 14 M10 6 L14 2 M10 10 L14 14"
            stroke={colors.primary}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* 白色光点 */}
          <circle cx="6" cy="8" r="1" fill="white" />
        </svg>
      </div>
    );
  }

  return (
    <motion.div
      className={`relative flex items-center ${config.spacing} ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{
        y: -3,
        filter: 'drop-shadow(0 10px 30px rgba(22, 93, 255, 0.2))',
      }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      style={{
        filter: isHovered
          ? 'drop-shadow(0 10px 30px rgba(22, 93, 255, 0.3))'
          : 'drop-shadow(0 2px 8px rgba(0, 0, 0, 0.1))',
        marginLeft: 0,
        paddingLeft: 0,
        zIndex: 10000,
        position: 'relative',
      }}
    >
      {/* LOGO图标主体 */}
      <motion.div
        className="relative"
        style={{
          width: config.logoSize,
          height: config.logoSize,
          zIndex: 1,
        }}
        whileHover={{
          filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.12))',
        }}
      >
        <svg
          width={config.logoSize}
          height={config.logoSize}
          viewBox="0 0 48 48"
          fill="none"
          className="relative"
          style={{ zIndex: 1 }}
        >
          {/* 电路板纹理背景 */}
          <defs>
            <pattern id="circuit" patternUnits="userSpaceOnUse" width="6" height="6">
              <path d="M0 3h6M3 0v6" stroke={colors.circuit} strokeWidth="0.5" opacity="0.3" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="12" height="48" fill="url(#circuit)" />

          {/* Y字母主体 - 云 */}
          <path
            d="M6 8 L12 18 L18 8"
            stroke={colors.primary}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M12 18 L12 28"
            stroke={colors.primary}
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* X字母主体 - 夕 */}
          <path
            d="M22 12 L28 18 M22 18 L28 12"
            stroke={colors.primary}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* AI字母融合 */}
          <path
            d="M32 12 L35 18 L38 12 M33.5 16 L36.5 16"
            stroke={colors.accent}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M40 12 L40 18"
            stroke={colors.accent}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />

          {/* 渐变定义 */}
          <defs>
            <linearGradient id="yGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colors.primary} />
              <stop offset="100%" stopColor={isDarkMode ? '#333' : '#0E3CAE'} />
            </linearGradient>
            <linearGradient id="xGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colors.primary} />
              <stop offset="100%" stopColor={isDarkMode ? '#333' : '#0E3CAE'} />
            </linearGradient>
            <linearGradient id="aiGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colors.accent} />
              <stop offset="100%" stopColor={colors.primary} />
            </linearGradient>
          </defs>

          {/* 笔尖轮廓（在Y-X交汇处） */}
          <path
            d="M24 15 L26 17 L24 19 L22 17 Z"
            fill={colors.primary}
            stroke={colors.accent}
            strokeWidth="0.5"
          />

          {/* 笔尖金色光点 */}
          <motion.circle
            cx="24"
            cy="17"
            r="1.2"
            fill={colors.accent}
            animate={{
              opacity: [0.8, 1, 0.8],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* 数据流 - 从右到左流动 */}
          <g opacity={0.6}>
            <motion.path
              d="M12 32 Q16 34 20 32 Q24 30 28 32"
              stroke={colors.dataFlow}
              strokeWidth="1"
              fill="none"
              strokeDasharray="2,2"
              animate={{
                strokeDashoffset: [0, -8],
                opacity: [0.8, 0.2, 0.8],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
            <motion.path
              d="M12 36 Q18 38 24 36 Q30 34 36 36"
              stroke={colors.dataFlow}
              strokeWidth="1"
              fill="none"
              strokeDasharray="2,2"
              animate={{
                strokeDashoffset: [0, -8],
                opacity: [0.6, 0.2, 0.6],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'linear',
                delay: 0.5,
              }}
            />
            <motion.path
              d="M12 40 Q20 42 28 40 Q36 38 44 40"
              stroke={colors.dataFlow}
              strokeWidth="1"
              fill="none"
              strokeDasharray="2,2"
              animate={{
                strokeDashoffset: [0, -8],
                opacity: [0.4, 0.2, 0.4],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'linear',
                delay: 1,
              }}
            />
          </g>

          {/* 粒子浮动效果 - 在Y字母顶部 */}
          {(size === 'nav' || size === 'poster') && (
            <g>
              <motion.circle
                cx="12"
                cy="6"
                r="1"
                fill={colors.accent}
                animate={{
                  y: [-3, 0, -3],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
              <motion.circle
                cx="15"
                cy="4"
                r="0.8"
                fill={colors.accent}
                animate={{
                  y: [-3, 0, -3],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.7,
                }}
              />
              <motion.circle
                cx="9"
                cy="5"
                r="0.6"
                fill={colors.accent}
                animate={{
                  y: [-3, 0, -3],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 1.3,
                }}
              />
            </g>
          )}
        </svg>

        {/* Hover光点扩散效果 */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: 3, opacity: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              <div
                className="w-5 h-5 rounded-full border-2"
                style={{ borderColor: colors.accent }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* 震撼科技文字组合 */}
      {showText && (size === 'nav' || size === 'poster') && (
        <motion.div
          className="flex flex-col justify-center items-start"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          style={{
            minWidth: '140px',
            zIndex: 10001,
            position: 'relative',
          }}
        >
          {/* 主品牌名称 - 云夕AI */}
          <motion.div
            className="relative w-full"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
            style={{ zIndex: 10002, position: 'relative' }}
          >
            <motion.span
              className={`font-black ${config.textSize} leading-none tracking-wide block text-left`}
              style={{
                background: isDarkMode
                  ? 'linear-gradient(135deg, #E0E0E0 0%, #B0B0B0 50%, #E0E0E0 100%)'
                  : `linear-gradient(
                      135deg,
                      #165DFF 0%,
                      #4F8EFF 25%,
                      #FFD700 50%,
                      #4F8EFF 75%,
                      #165DFF 100%
                    )`,
                backgroundSize: '300% 300%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontFamily: '"Microsoft YaHei", "PingFang SC", "Helvetica Neue", sans-serif',
                textShadow: isDarkMode
                  ? '0 0 20px rgba(224, 224, 224, 0.3)'
                  : '0 0 20px rgba(22, 93, 255, 0.4), 0 0 40px rgba(255, 215, 0, 0.2)',
                filter: `drop-shadow(0 2px 8px ${isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(22, 93, 255, 0.3)'})`,
                width: '100%',
                textAlign: 'left',
                zIndex: 10003,
                position: 'relative',
              }}
              animate={
                !isDarkMode
                  ? {
                      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                    }
                  : {}
              }
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              云夕AI
            </motion.span>

            {/* 主标题光晕效果 */}
            <motion.div
              className="absolute inset-0 -z-10"
              style={{
                background: isDarkMode
                  ? 'radial-gradient(ellipse at center, rgba(224, 224, 224, 0.1) 0%, transparent 70%)'
                  : `radial-gradient(ellipse at center, rgba(22, 93, 255, 0.15) 0%,
                     rgba(255, 215, 0, 0.1) 50%, transparent 70%)`,
                filter: 'blur(8px)',
              }}
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [0.95, 1.05, 0.95],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </motion.div>

          {/* 副标题 - 智能创作平台 */}
          <motion.div
            className="relative mt-1 w-full"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            style={{ zIndex: 10002, position: 'relative' }}
          >
            <motion.span
              className="text-sm font-semibold tracking-[0.15em] uppercase block text-left"
              style={{
                background: isDarkMode
                  ? 'linear-gradient(90deg, #999 0%, #CCC 50%, #999 100%)'
                  : 'linear-gradient(90deg, #666 0%, #165DFF 30%, #FFD700 50%, #165DFF 70%, #666 100%)',
                backgroundSize: '200% 100%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontFamily: '"Inter", "SF Pro Display", sans-serif',
                fontWeight: '600',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                filter: `drop-shadow(0 1px 3px ${isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.3)'})`,
                width: '100%',
                textAlign: 'left',
                zIndex: 10003,
                position: 'relative',
              }}
              animate={
                !isDarkMode
                  ? {
                      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                    }
                  : {}
              }
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 1,
              }}
            >
              智能创作平台
            </motion.span>

            {/* 副标题装饰线 */}
            <motion.div
              className="absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r from-transparent via-current to-transparent"
              style={{
                background: isDarkMode
                  ? 'linear-gradient(90deg, transparent 0%, #999 50%, transparent 100%)'
                  : 'linear-gradient(90deg, transparent 0%, #FFD700 50%, transparent 100%)',
                width: '100%',
              }}
              animate={{
                opacity: [0.3, 0.8, 0.3],
                scaleX: [0.8, 1, 0.8],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </motion.div>

          {/* 科技感装饰元素组 */}
          <div className="absolute inset-0 pointer-events-none" style={{ zIndex: -1 }}>
            {/* 右侧能量条 */}
            <motion.div
              className="absolute -right-3 top-0 w-1 h-full rounded-full"
              style={{
                background: isDarkMode
                  ? 'linear-gradient(180deg, transparent 0%, #666 50%, transparent 100%)'
                  : 'linear-gradient(180deg, transparent 0%, #165DFF 30%, #FFD700 50%, #165DFF 70%, transparent 100%)',
              }}
              animate={{
                opacity: [0.3, 0.8, 0.3],
                scaleY: [0.6, 1, 0.6],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 0.5,
              }}
            />

            {/* 左侧数据点 */}
            <motion.div
              className="absolute -left-2 top-1/4 w-1 h-1 rounded-full"
              style={{
                backgroundColor: colors.accent,
                boxShadow: `0 0 8px ${colors.accent}`,
              }}
              animate={{
                opacity: [0.4, 1, 0.4],
                scale: [0.8, 1.2, 0.8],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* 底部扫描线 */}
            <motion.div
              className="absolute -bottom-1 left-0 right-0 h-0.5"
              style={{
                background: isDarkMode
                  ? 'linear-gradient(90deg, transparent 0%, #999 50%, transparent 100%)'
                  : 'linear-gradient(90deg, transparent 0%, #165DFF 20%, #FFD700 50%, #165DFF 80%, transparent 100%)',
              }}
              animate={{
                opacity: [0.2, 0.7, 0.2],
                scaleX: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 1,
              }}
            />

            {/* 顶部光束 */}
            <motion.div
              className="absolute -top-1 left-1/4 right-1/4 h-0.5"
              style={{
                background: isDarkMode
                  ? 'radial-gradient(ellipse at center, #CCC 0%, transparent 70%)'
                  : 'radial-gradient(ellipse at center, #FFD700 0%, #165DFF 50%, transparent 70%)',
              }}
              animate={{
                opacity: [0.1, 0.5, 0.1],
                scaleX: [0.3, 1, 0.3],
              }}
              transition={{
                duration: 3.5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 2,
              }}
            />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ProfessionalLogo;
