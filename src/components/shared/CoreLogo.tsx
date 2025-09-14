/**
 * 云夕AI平台 - 核心LOGO组件
 *
 * 设计原则：
 * 1. 统一的LOGO设计，确保主页和工作台完全一致
 * 2. 独立的核心组件，避免模块间联动
 * 3. 可配置的尺寸和样式，适应不同使用场景
 * 4. 高性能渲染，优化动画效果
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

// 标准z-index系统
const Z_INDEX = {
  BACKGROUND: -1,
  CONTENT: 1,
  IMPORTANT: 10,
  CRITICAL: 50,
  MODAL: 100,
} as const;

// 核心LOGO样式配置
const CORE_LOGO_STYLES = {
  light: {
    primary: {
      color: '#FFFFFF',
      textShadow: `
        0 0 12px rgba(22, 93, 255, 1.0),
        0 0 24px rgba(22, 93, 255, 0.8),
        0 0 36px rgba(22, 93, 255, 0.6),
        0 0 48px rgba(255, 215, 0, 0.5),
        0 0 60px rgba(138, 43, 226, 0.4),
        0 0 72px rgba(0, 255, 127, 0.3),
        3px 3px 8px rgba(0, 0, 0, 0.9),
        0 0 84px rgba(22, 93, 255, 0.2),
        -1px -1px 2px rgba(0, 0, 0, 0.8),
        1px 1px 2px rgba(0, 0, 0, 0.8),
        0 0 96px rgba(22, 93, 255, 0.3)
      `,
    },
    secondary: {
      color: '#E0E7FF',
      textShadow: `
        0 0 8px rgba(22, 93, 255, 0.8),
        0 0 16px rgba(22, 93, 255, 0.6),
        0 0 24px rgba(255, 215, 0, 0.4),
        2px 2px 6px rgba(0, 0, 0, 0.8),
        0 0 32px rgba(22, 93, 255, 0.3),
        -1px -1px 1px rgba(0, 0, 0, 0.7),
        1px 1px 1px rgba(0, 0, 0, 0.7)
      `,
    },
  },
  dark: {
    primary: {
      color: '#FFFFFF',
      textShadow: `
        0 0 12px rgba(22, 93, 255, 1.0),
        0 0 24px rgba(22, 93, 255, 0.8),
        0 0 36px rgba(22, 93, 255, 0.6),
        0 0 48px rgba(255, 215, 0, 0.5),
        0 0 60px rgba(138, 43, 226, 0.4),
        0 0 72px rgba(0, 255, 127, 0.3),
        3px 3px 8px rgba(0, 0, 0, 0.9),
        0 0 84px rgba(22, 93, 255, 0.2),
        -1px -1px 2px rgba(0, 0, 0, 0.8),
        1px 1px 2px rgba(0, 0, 0, 0.8),
        0 0 96px rgba(22, 93, 255, 0.3)
      `,
    },
    secondary: {
      color: '#E0E7FF',
      textShadow: `
        0 0 8px rgba(22, 93, 255, 0.8),
        0 0 16px rgba(22, 93, 255, 0.6),
        0 0 24px rgba(255, 215, 0, 0.4),
        2px 2px 6px rgba(0, 0, 0, 0.8),
        0 0 32px rgba(22, 93, 255, 0.3),
        -1px -1px 1px rgba(0, 0, 0, 0.7),
        1px 1px 1px rgba(0, 0, 0, 0.7)
      `,
    },
  },
} as const;

// 尺寸配置
const SIZE_CONFIG = {
  small: {
    container: 'h-8',
    mainText: 'text-lg',
    subText: 'text-xs',
    iconSize: 16,
    spacing: 'gap-2',
  },
  medium: {
    container: 'h-10',
    mainText: 'text-xl',
    subText: 'text-sm',
    iconSize: 20,
    spacing: 'gap-3',
  },
  large: {
    container: 'h-12',
    mainText: 'text-2xl',
    subText: 'text-base',
    iconSize: 24,
    spacing: 'gap-4',
  },
} as const;

export interface CoreLogoProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'light' | 'dark';
  showIcon?: boolean;
  showSubtitle?: boolean;
  animated?: boolean;
  className?: string;
}

export const CoreLogo: React.FC<CoreLogoProps> = ({
  size = 'medium',
  variant = 'light',
  showIcon = true,
  showSubtitle = true,
  animated = true,
  className = '',
}) => {
  const [glowPhase, setGlowPhase] = useState(0);
  const config = SIZE_CONFIG[size];
  const styles = CORE_LOGO_STYLES[variant];

  // 动态光晕效果
  useEffect(() => {
    if (!animated) return;

    const interval = setInterval(() => {
      setGlowPhase(prev => (prev + 1) % 360);
    }, 50);

    return () => clearInterval(interval);
  }, [animated]);

  // 动态光晕强度计算
  const glowIntensity = animated ? 0.5 + 0.3 * Math.sin((glowPhase * Math.PI) / 180) : 0.5;

  // 图标组件
  const LogoIcon = () => (
    <motion.div
      className="relative flex items-center justify-center"
      style={{
        width: config.iconSize,
        height: config.iconSize,
        zIndex: Z_INDEX.CONTENT,
      }}
      animate={
        animated
          ? {
              rotate: [0, 360],
              scale: [1, 1.1, 1],
            }
          : {}
      }
      transition={{
        rotate: { duration: 20, repeat: Infinity, ease: 'linear' },
        scale: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
      }}
    >
      {/* 外层光环 */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(
            from 0deg,
            rgba(22, 93, 255, ${glowIntensity * 0.8}),
            rgba(255, 215, 0, ${glowIntensity * 0.6}),
            rgba(138, 43, 226, ${glowIntensity * 0.7}),
            rgba(0, 255, 127, ${glowIntensity * 0.5}),
            rgba(22, 93, 255, ${glowIntensity * 0.8})
          )`,
          filter: 'blur(2px)',
          zIndex: Z_INDEX.BACKGROUND,
        }}
      />

      {/* 内层核心 */}
      <div
        className="relative rounded-full flex items-center justify-center"
        style={{
          width: config.iconSize * 0.7,
          height: config.iconSize * 0.7,
          background: 'linear-gradient(135deg, #165DFF 0%, #FF6B35 50%, #8A2BE2 100%)',
          boxShadow: `
            0 0 ${config.iconSize * 0.5}px rgba(22, 93, 255, ${glowIntensity}),
            inset 0 0 ${config.iconSize * 0.3}px rgba(255, 255, 255, 0.3)
          `,
          zIndex: Z_INDEX.CONTENT,
        }}
      >
        <span
          className="font-bold"
          style={{
            fontSize: config.iconSize * 0.4,
            color: '#FFFFFF',
            textShadow: '0 0 4px rgba(0, 0, 0, 0.8)',
          }}
        >
          云
        </span>
      </div>
    </motion.div>
  );

  return (
    <motion.div
      className={`flex items-center ${config.spacing} ${config.container} ${className}`}
      initial={animated ? { opacity: 0, x: -20 } : { opacity: 1 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      style={{ zIndex: Z_INDEX.CONTENT }}
    >
      {/* LOGO图标 */}
      {showIcon && <LogoIcon />}

      {/* 文字部分 */}
      <div className="flex flex-col justify-center">
        {/* 主标题 */}
        <motion.h1
          className={`font-bold leading-none ${config.mainText}`}
          style={{
            ...styles.primary,
            zIndex: Z_INDEX.CONTENT,
            fontFamily: '"Microsoft YaHei", "PingFang SC", "Helvetica Neue", Arial, sans-serif',
            letterSpacing: '0.05em',
          }}
          animate={
            animated
              ? {
                  textShadow: [
                    styles.primary.textShadow,
                    styles.primary.textShadow.replace(
                      /rgba\(22, 93, 255, ([\d.]+)\)/g,
                      (match: string, opacity: string) =>
                        `rgba(22, 93, 255, ${parseFloat(opacity) * glowIntensity})`
                    ),
                  ],
                }
              : {}
          }
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          云夕AI
        </motion.h1>

        {/* 副标题 */}
        {showSubtitle && (
          <motion.p
            className={`leading-none ${config.subText}`}
            style={{
              ...styles.secondary,
              zIndex: Z_INDEX.CONTENT,
              fontFamily: '"Microsoft YaHei", "PingFang SC", "Helvetica Neue", Arial, sans-serif',
              letterSpacing: '0.1em',
              marginTop: '-2px',
            }}
            initial={animated ? { opacity: 0 } : { opacity: 1 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            智能创作平台
          </motion.p>
        )}
      </div>
    </motion.div>
  );
};

export default CoreLogo;
