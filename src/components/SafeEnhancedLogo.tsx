/**
 * 云夕AI智能创作平台 - 安全增强LOGO组件 v2.0
 *
 * 设计原则：
 * 1. 安全的文字渲染：使用实体颜色 + 多层阴影，避免透明文字
 * 2. 统一层级管理：使用标准z-index系统，避免层级冲突
 * 3. 简化结构：扁平化组件架构，减少嵌套复杂度
 * 4. 浏览器兼容：避免WebKit特定属性，确保跨浏览器一致性
 * 5. 性能优化：简化动画，提升渲染性能
 *
 * 版本信息：
 * - 版本：2.0.0
 * - 更新日期：2024-01-27
 * - 主要改进：解决文字遮挡问题，提升视觉效果
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { NoSSR } from './NoSSR';

// 标准z-index系统
const Z_INDEX = {
  BACKGROUND: -1,
  CONTENT: 1,
  IMPORTANT: 10,
  CRITICAL: 50,
  MODAL: 100,
} as const;

// 安全的文字样式配置
const SAFE_TEXT_STYLES = {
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
      color: '#E8F4FD',
      textShadow: `
        0 0 10px rgba(22, 93, 255, 0.9),
        0 0 20px rgba(22, 93, 255, 0.7),
        0 0 30px rgba(255, 215, 0, 0.5),
        0 0 40px rgba(138, 43, 226, 0.4),
        0 0 50px rgba(0, 255, 127, 0.3),
        2px 2px 6px rgba(0, 0, 0, 0.8),
        -1px -1px 1px rgba(0, 0, 0, 0.7),
        1px 1px 1px rgba(0, 0, 0, 0.7),
        0 0 60px rgba(22, 93, 255, 0.4)
      `,
    },
  },
  scrolled: {
    primary: {
      color: '#1E3A8A',
      textShadow: `
        0 0 8px rgba(22, 93, 255, 0.8),
        0 0 16px rgba(22, 93, 255, 0.6),
        0 0 24px rgba(22, 93, 255, 0.4),
        0 0 32px rgba(255, 215, 0, 0.3),
        0 0 40px rgba(138, 43, 226, 0.2),
        2px 2px 4px rgba(0, 0, 0, 0.6),
        0 0 48px rgba(22, 93, 255, 0.1)
      `,
    },
    secondary: {
      color: '#1E40AF',
      textShadow: `
        0 0 6px rgba(22, 93, 255, 0.7),
        0 0 12px rgba(22, 93, 255, 0.5),
        0 0 18px rgba(255, 215, 0, 0.3),
        0 0 24px rgba(138, 43, 226, 0.2),
        1px 1px 3px rgba(0, 0, 0, 0.5)
      `,
    },
  },
  dark: {
    primary: {
      color: '#1A1A1A',
      textShadow: `
        0 0 12px rgba(255, 255, 255, 0.9),
        0 0 24px rgba(255, 255, 255, 0.7),
        0 0 36px rgba(200, 200, 200, 0.5),
        3px 3px 8px rgba(255, 255, 255, 0.4)
      `,
    },
    secondary: {
      color: '#2A2A2A',
      textShadow: `
        0 0 10px rgba(255, 255, 255, 0.7),
        0 0 20px rgba(255, 255, 255, 0.5),
        2px 2px 6px rgba(255, 255, 255, 0.3)
      `,
    },
  },
} as const;

interface SafeEnhancedLogoProps {
  className?: string;
  size?: 'small' | 'medium' | 'large';
  variant?: 'light' | 'dark' | 'scrolled';
  showIcon?: boolean;
  showSubtitle?: boolean;
  animated?: boolean;
}

export const SafeEnhancedLogo: React.FC<SafeEnhancedLogoProps> = ({
  className = '',
  size = 'medium',
  variant = 'light',
  showIcon = true,
  showSubtitle = true,
  animated = false, // 禁用动画以防止hydration错误
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [, setPulsePhase] = useState(0);

  // 尺寸配置
  const sizeConfig = {
    small: {
      iconSize: 36,
      titleSize: 'text-xl',
      subtitleSize: 'text-xs',
      spacing: 'gap-2',
    },
    medium: {
      iconSize: 52,
      titleSize: 'text-3xl',
      subtitleSize: 'text-sm',
      spacing: 'gap-3',
    },
    large: {
      iconSize: 72,
      titleSize: 'text-5xl',
      subtitleSize: 'text-lg',
      spacing: 'gap-4',
    },
  };

  const config = sizeConfig[size];
  const textStyle = SAFE_TEXT_STYLES[variant];

  // 组件挂载和动画控制
  useEffect(() => {
    setIsVisible(true);

    if (animated) {
      const interval = setInterval(() => {
        setPulsePhase(prev => (prev + 1) % 4);
      }, 1500);

      return () => clearInterval(interval);
    }
  }, [animated]);

  // 增强3D图标组件
  const Enhanced3DIcon = () => (
    <div
      className="flex-shrink-0 relative"
      style={{
        width: config.iconSize,
        height: config.iconSize,
        zIndex: Z_INDEX.CRITICAL,
        position: 'relative',
      }}
    >
      <motion.svg
        width={config.iconSize}
        height={config.iconSize}
        viewBox="0 0 72 72"
        fill="none"
        className="relative"
        style={{ zIndex: Z_INDEX.CRITICAL }}
        animate={
          animated
            ? {
                rotateY: [0, 8, 0, -8, 0],
                rotateX: [0, 2, 0, -2, 0],
                scale: [1, 1.08, 1],
              }
            : {}
        }
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* 外围能量环 */}
        <motion.circle
          cx="36"
          cy="36"
          r="34"
          stroke={variant === 'light' ? 'rgba(22, 93, 255, 0.3)' : 'rgba(255, 255, 255, 0.3)'}
          strokeWidth="1"
          fill="none"
          strokeDasharray="4 4"
          animate={
            animated
              ? {
                  rotate: [0, 360],
                  strokeDashoffset: [0, -8],
                }
              : {}
          }
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'linear',
          }}
        />

        {/* 3D立体Y字母 - 云 */}
        <g>
          {/* 主体路径 */}
          <path
            d="M10 16 L18 30 L26 16"
            stroke={variant === 'light' ? '#4FC3F7' : '#90CAF9'}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            filter="url(#glow)"
          />
          <path
            d="M18 30 L18 44"
            stroke={variant === 'light' ? '#4FC3F7' : '#90CAF9'}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            filter="url(#glow)"
          />
          {/* 3D深度效果 */}
          <path
            d="M12 18 L20 32 L28 18"
            stroke={variant === 'light' ? '#29B6F6' : '#64B5F6'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity="0.7"
          />
          <path
            d="M20 32 L20 46"
            stroke={variant === 'light' ? '#29B6F6' : '#64B5F6'}
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
          />
        </g>

        {/* 3D立体X字母 - 夕 */}
        <g>
          <path
            d="M32 20 L42 30 M32 30 L42 20"
            stroke={variant === 'light' ? '#FFD54F' : '#FFF176'}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            filter="url(#glow)"
          />
          {/* 3D深度效果 */}
          <path
            d="M34 22 L44 32 M34 32 L44 22"
            stroke={variant === 'light' ? '#FFC107' : '#FFEB3B'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity="0.7"
          />
        </g>

        {/* 3D立体AI字母 */}
        <g>
          <path
            d="M48 16 L52 36 L56 16 M50 28 L54 28"
            stroke={variant === 'light' ? '#AB47BC' : '#BA68C8'}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            filter="url(#glow)"
          />
          <circle
            cx="62"
            cy="26"
            r="10"
            stroke={variant === 'light' ? '#AB47BC' : '#BA68C8'}
            strokeWidth="3.5"
            fill="none"
            filter="url(#glow)"
          />
          {/* 3D深度效果 */}
          <path
            d="M50 18 L54 38 L58 18 M52 30 L56 30"
            stroke={variant === 'light' ? '#9C27B0' : '#CE93D8'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity="0.7"
          />
          <circle
            cx="64"
            cy="28"
            r="10"
            stroke={variant === 'light' ? '#9C27B0' : '#CE93D8'}
            strokeWidth="2.5"
            fill="none"
            opacity="0.7"
          />
        </g>

        {/* 中央能量核心 */}
        <motion.g>
          <motion.circle
            cx="36"
            cy="36"
            r="4"
            fill={variant === 'light' ? '#00E676' : '#69F0AE'}
            animate={
              animated
                ? {
                    scale: [1, 1.6, 1],
                    opacity: [0.8, 1, 0.8],
                  }
                : {}
            }
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            filter="url(#coreGlow)"
          />
          {/* 核心脉冲环 */}
          <motion.circle
            cx="36"
            cy="36"
            r="8"
            stroke={variant === 'light' ? '#00E676' : '#69F0AE'}
            strokeWidth="1"
            fill="none"
            opacity="0.6"
            animate={
              animated
                ? {
                    scale: [1, 2, 1],
                    opacity: [0.6, 0, 0.6],
                  }
                : {}
            }
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
        </motion.g>

        {/* 环绕能量粒子 */}
        {[0, 72, 144, 216, 288].map((angle, index) => (
          <motion.circle
            key={index}
            cx={36 + Math.cos((angle * Math.PI) / 180) * 24}
            cy={36 + Math.sin((angle * Math.PI) / 180) * 24}
            r="2"
            fill={variant === 'light' ? '#4FC3F7' : '#90CAF9'}
            animate={
              animated
                ? {
                    rotate: [0, 360],
                    scale: [0.8, 1.4, 0.8],
                    opacity: [0.6, 1, 0.6],
                  }
                : {}
            }
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: 'linear',
              delay: index * 0.3,
            }}
            style={{ transformOrigin: '36px 36px' }}
            filter="url(#particleGlow)"
          />
        ))}

        {/* SVG滤镜定义 */}
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="coreGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="particleGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </motion.svg>
    </div>
  );

  return (
    <motion.div
      className={`flex items-center ${config.spacing} ${className}`}
      style={{
        zIndex: Z_INDEX.CRITICAL,
        position: 'relative',
      }}
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{
        opacity: isVisible ? 1 : 0,
        y: isVisible ? 0 : 30,
        scale: isVisible ? 1 : 0.9,
      }}
      transition={{ duration: 1, ease: 'easeOut' }}
    >
      {/* 增强3D图标 */}
      {showIcon && <Enhanced3DIcon />}

      {/* 安全文字容器 */}
      <div
        className="flex flex-col justify-center items-start flex-shrink-0"
        style={{
          minWidth: '180px',
          zIndex: Z_INDEX.CRITICAL,
          position: 'relative',
        }}
      >
        {/* 主标题 - 云夕AI */}
        <motion.h1
          className={`font-black ${config.titleSize} leading-none tracking-wide block text-left`}
          style={{
            ...textStyle.primary,
            fontFamily: '"Microsoft YaHei", "PingFang SC", "Helvetica Neue", sans-serif',
            zIndex: Z_INDEX.CRITICAL,
            position: 'relative',
          }}
          animate={
            animated
              ? {
                  filter: [
                    'brightness(1) saturate(1)',
                    'brightness(1.2) saturate(1.1)',
                    'brightness(1) saturate(1)',
                  ],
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
        </motion.h1>

        {/* 副标题 - 智能创作平台 */}
        {showSubtitle && (
          <motion.p
            className={`${config.subtitleSize} font-semibold tracking-[0.15em] uppercase block text-left mt-1`}
            style={{
              ...textStyle.secondary,
              fontFamily: '"Inter", "SF Pro Display", sans-serif',
              fontWeight: '600',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              zIndex: Z_INDEX.CRITICAL,
              position: 'relative',
            }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: isVisible ? 1 : 0, x: isVisible ? 0 : -20 }}
            transition={{ duration: 1, delay: 0.4 }}
          >
            智能创作平台
          </motion.p>
        )}
      </div>
    </motion.div>
  );
};

// 用NoSSR包装以防止Hydration错误
const SafeEnhancedLogoWithNoSSR: React.FC<SafeEnhancedLogoProps> = (props) => (
  <NoSSR fallback={
    <div className={`flex items-center gap-3 ${props.className || ''}`}>
      <div
        style={{
          width: props.size === 'small' ? 36 : props.size === 'large' ? 72 : 52,
          height: props.size === 'small' ? 36 : props.size === 'large' ? 72 : 52,
          background: 'linear-gradient(135deg, #4FC3F7, #29B6F6)',
          borderRadius: '12px',
          flexShrink: 0,
        }}
      />
      {props.showIcon !== false && (
        <div className="flex flex-col">
          <h1 className={`font-black ${props.size === 'small' ? 'text-xl' : props.size === 'large' ? 'text-5xl' : 'text-3xl'} text-white`}>
            云夕AI
          </h1>
          {props.showSubtitle !== false && (
            <p className={`${props.size === 'small' ? 'text-xs' : props.size === 'large' ? 'text-lg' : 'text-sm'} text-white/80`}>
              智能创作平台
            </p>
          )}
        </div>
      )}
    </div>
  }>
    <SafeEnhancedLogo {...props} />
  </NoSSR>
);

export default SafeEnhancedLogoWithNoSSR;
