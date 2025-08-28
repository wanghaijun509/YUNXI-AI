/**
 * 完全隔离的LOGO组件 - 解决字体遮挡问题
 * 将图标和文字完全分离，避免容器内层级冲突
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface IsolatedLogoProps {
  className?: string;
  size?: 'favicon' | 'nav' | 'poster';
  isDarkMode?: boolean;
  showText?: boolean;
}

export const IsolatedLogo: React.FC<IsolatedLogoProps> = ({
  className = '',
  size = 'nav',
  isDarkMode = false,
  showText = true,
}) => {
  // 尺寸配置
  const sizeConfig = {
    favicon: { logoSize: 16, textSize: 'text-xs' },
    nav: { logoSize: 48, textSize: 'text-lg' },
    poster: { logoSize: 200, textSize: 'text-2xl' },
  };

  const config = sizeConfig[size];

  // 色彩系统
  const colors = {
    primary: isDarkMode ? '#E0E0E0' : '#165DFF',
    accent: isDarkMode ? '#D4AF37' : '#FFD700',
    circuit: '#E0E0E0',
    dataFlow: isDarkMode ? 'rgba(224, 224, 224, 0.8)' : 'rgba(22, 93, 255, 0.8)',
  };

  return (
    <div
      className={`flex items-center gap-1 z-50 ${className}`}
      style={{
        zIndex: 50,
        position: 'relative',
      }}
    >
      {/* 图标容器 - 简化结构 */}
      <div
        className="flex-shrink-0 z-50"
        style={{
          width: config.logoSize,
          height: config.logoSize,
          zIndex: 50,
          position: 'relative',
        }}
      >
        <svg
          width={config.logoSize}
          height={config.logoSize}
          viewBox="0 0 48 48"
          fill="none"
          className="z-50"
        >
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

          {/* AI字母主体 */}
          <path
            d="M32 8 L36 20 L40 8 M34 16 L38 16"
            stroke={colors.primary}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="44" cy="14" r="6" stroke={colors.primary} strokeWidth="2" fill="none" />
          <path
            d="M42 12 L46 16 M42 16 L46 12"
            stroke={colors.primary}
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* 能量核心 */}
          <motion.circle
            cx="24"
            cy="24"
            r="2"
            fill={colors.accent}
            animate={{
              opacity: [0.6, 1, 0.6],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </svg>
      </div>

      {/* 文字容器 - 简化结构 */}
      {showText && size !== 'favicon' && (
        <div
          className="flex flex-col justify-center items-start flex-shrink-0 z-50"
          style={{
            minWidth: '140px',
            zIndex: 50,
            position: 'relative',
          }}
        >
          {/* 主标题 - 云夕AI - 简化渲染 */}
          <span
            className={`font-black ${config.textSize} leading-none tracking-wide block text-left z-50`}
            style={{
              color: '#FFFFFF',
              fontFamily: '"Microsoft YaHei", "PingFang SC", "Helvetica Neue", sans-serif',
              textShadow: `
                0 0 10px rgba(22, 93, 255, 0.8),
                0 0 20px rgba(22, 93, 255, 0.6),
                0 0 30px rgba(22, 93, 255, 0.4),
                0 0 40px rgba(255, 215, 0, 0.3),
                2px 2px 4px rgba(0, 0, 0, 0.5)
              `,
              width: '100%',
              textAlign: 'left',
              zIndex: 50,
              position: 'relative',
            }}
          >
            云夕AI
          </span>

          {/* 副标题 - 智能创作平台 - 简化渲染 */}
          <span
            className="text-sm font-semibold tracking-[0.15em] uppercase block text-left mt-1 z-50"
            style={{
              color: '#FFFFFF',
              fontFamily: '"Inter", "SF Pro Display", sans-serif',
              fontWeight: '600',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              textShadow: `
                0 0 8px rgba(22, 93, 255, 0.6),
                0 0 16px rgba(22, 93, 255, 0.4),
                0 0 24px rgba(255, 215, 0, 0.3),
                1px 1px 2px rgba(0, 0, 0, 0.7)
              `,
              width: '100%',
              textAlign: 'left',
              zIndex: 50,
              position: 'relative',
            }}
          >
            智能创作平台
          </span>
        </div>
      )}
    </div>
  );
};

export default IsolatedLogo;
