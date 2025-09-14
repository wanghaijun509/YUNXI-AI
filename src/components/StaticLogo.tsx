/**
 * 云夕AI平台 - 静态LOGO组件
 * 专门用于解决Hydration错误的静态版本
 */

'use client';

import React from 'react';

interface StaticLogoProps {
  className?: string;
  size?: 'small' | 'medium' | 'large';
  variant?: 'light' | 'dark' | 'scrolled';
  showIcon?: boolean;
  showSubtitle?: boolean;
}

export const StaticLogo: React.FC<StaticLogoProps> = ({
  className = '',
  size = 'medium',
  variant = 'light',
  showIcon = true,
  showSubtitle = true,
}) => {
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

  // 文字样式
  const textStyle = variant === 'light' ? {
    primary: {
      color: '#FFFFFF',
      textShadow: '0 0 12px rgba(22, 93, 255, 1.0), 3px 3px 8px rgba(0, 0, 0, 0.9)',
    },
    secondary: {
      color: '#E3F2FD',
      textShadow: '0 0 8px rgba(22, 93, 255, 0.8), 2px 2px 6px rgba(0, 0, 0, 0.7)',
    },
  } : {
    primary: {
      color: '#1A1A1A',
      textShadow: '0 0 12px rgba(255, 255, 255, 0.9), 3px 3px 8px rgba(255, 255, 255, 0.4)',
    },
    secondary: {
      color: '#2A2A2A',
      textShadow: '0 0 10px rgba(255, 255, 255, 0.7), 2px 2px 6px rgba(255, 255, 255, 0.3)',
    },
  };

  // 静态图标组件
  const StaticIcon = () => (
    <div
      className="flex-shrink-0 relative"
      style={{
        width: config.iconSize,
        height: config.iconSize,
        position: 'relative',
      }}
    >
      <svg
        width={config.iconSize}
        height={config.iconSize}
        viewBox="0 0 72 72"
        fill="none"
        className="relative"
      >
        {/* 外围能量环 - 静态版本 */}
        <circle
          cx="36"
          cy="36"
          r="34"
          stroke={variant === 'light' ? 'rgba(22, 93, 255, 0.3)' : 'rgba(255, 255, 255, 0.3)'}
          strokeWidth="1"
          fill="none"
          strokeDasharray="4 4"
        />

        {/* 主要能量环 */}
        <circle
          cx="36"
          cy="36"
          r="28"
          stroke={variant === 'light' ? '#1976D2' : '#90CAF9'}
          strokeWidth="2"
          fill="none"
          opacity="0.8"
        />

        {/* 内部能量环 */}
        <circle
          cx="36"
          cy="36"
          r="22"
          stroke={variant === 'light' ? '#2196F3' : '#64B5F6'}
          strokeWidth="1.5"
          fill="none"
          opacity="0.6"
        />

        {/* 中央能量核心 */}
        <circle
          cx="36"
          cy="36"
          r="4"
          fill={variant === 'light' ? '#00E676' : '#69F0AE'}
        />

        {/* 核心脉冲环 */}
        <circle
          cx="36"
          cy="36"
          r="8"
          stroke={variant === 'light' ? '#00E676' : '#69F0AE'}
          strokeWidth="1"
          fill="none"
          opacity="0.6"
        />

        {/* 静态能量粒子 - 固定位置 */}
        <circle cx="60" cy="36" r="2" fill={variant === 'light' ? '#4FC3F7' : '#90CAF9'} />
        <circle cx="51" cy="51" r="2" fill={variant === 'light' ? '#4FC3F7' : '#90CAF9'} />
        <circle cx="21" cy="51" r="2" fill={variant === 'light' ? '#4FC3F7' : '#90CAF9'} />
        <circle cx="12" cy="36" r="2" fill={variant === 'light' ? '#4FC3F7' : '#90CAF9'} />
        <circle cx="21" cy="21" r="2" fill={variant === 'light' ? '#4FC3F7' : '#90CAF9'} />

        {/* 3D立体AI字母 - 静态版本 */}
        <g>
          <path
            d="M48 16 L52 36 L56 16 M50 28 L54 28"
            stroke={variant === 'light' ? '#AB47BC' : '#BA68C8'}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle
            cx="62"
            cy="26"
            r="10"
            stroke={variant === 'light' ? '#AB47BC' : '#BA68C8'}
            strokeWidth="3.5"
            fill="none"
          />
        </g>
      </svg>
    </div>
  );

  return (
    <div
      className={`flex items-center ${config.spacing} ${className}`}
      style={{
        position: 'relative',
      }}
    >
      {/* 静态图标 */}
      {showIcon && <StaticIcon />}

      {/* 文字容器 */}
      <div
        className="flex flex-col justify-center items-start flex-shrink-0"
        style={{
          minWidth: '180px',
          position: 'relative',
        }}
      >
        {/* 主标题 - 云夕AI */}
        <h1
          className={`font-black ${config.titleSize} leading-none tracking-wide block text-left`}
          style={{
            ...textStyle.primary,
            fontFamily: '"Microsoft YaHei", "PingFang SC", "Helvetica Neue", sans-serif',
            position: 'relative',
          }}
        >
          云夕AI
        </h1>

        {/* 副标题 - 智能创作平台 */}
        {showSubtitle && (
          <p
            className={`${config.subtitleSize} font-semibold tracking-[0.15em] uppercase block text-left mt-1`}
            style={{
              ...textStyle.secondary,
              fontFamily: '"Inter", "SF Pro Display", sans-serif',
              fontWeight: '600',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              position: 'relative',
            }}
          >
            智能创作平台
          </p>
        )}
      </div>
    </div>
  );
};

export default StaticLogo;
