/**
 * 云夕AI平台 - 现代网格布局系统
 * 解决层级冲突，建立清晰视觉层次
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface ModernLayoutProps {
  children: React.ReactNode;
  className?: string;
}

// 布局区域定义
export const LayoutZones = {
  BACKGROUND: 'z-0', // 背景层
  PARTICLES: 'z-10', // 粒子层
  BARRAGE: 'z-20', // 弹幕层
  CONTENT: 'z-30', // 主要内容层
  FLOATING: 'z-40', // 悬浮元素层
  MODAL: 'z-50', // 模态框层
  TOOLTIP: 'z-60', // 提示层
} as const;

// 网格系统配置
export const GridConfig = {
  // 容器最大宽度
  maxWidth: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  // 间距系统
  spacing: {
    xs: '0.5rem', // 8px
    sm: '1rem', // 16px
    md: '1.5rem', // 24px
    lg: '2rem', // 32px
    xl: '3rem', // 48px
    '2xl': '4rem', // 64px
    '3xl': '6rem', // 96px
  },

  // 断点系统
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
} as const;

/**
 * 主布局容器
 */
export const ModernLayout: React.FC<ModernLayoutProps> = ({ children, className = '' }) => {
  return (
    <div
      className={`min-h-screen relative overflow-hidden bg-transparent ${className}`}
      style={{
        background: 'transparent',
        minHeight: '100dvh',
      }}
    >
      {children}
    </div>
  );
};

/**
 * 内容区域容器
 */
interface ContentZoneProps {
  children: React.ReactNode;
  zone: keyof typeof LayoutZones;
  className?: string;
}

export const ContentZone: React.FC<ContentZoneProps> = ({ children, zone, className = '' }) => {
  return <div className={`${LayoutZones[zone]} ${className}`}>{children}</div>;
};

/**
 * 网格容器
 */
interface GridContainerProps {
  children: React.ReactNode;
  maxWidth?: keyof typeof GridConfig.maxWidth;
  padding?: keyof typeof GridConfig.spacing;
  className?: string;
}

export const GridContainer: React.FC<GridContainerProps> = ({
  children,
  maxWidth = 'xl',
  padding = 'lg',
  className = '',
}) => {
  return (
    <div
      className={`mx-auto px-4 ${className}`}
      style={{
        maxWidth: GridConfig.maxWidth[maxWidth],
        padding: `0 ${GridConfig.spacing[padding]}`,
      }}
    >
      {children}
    </div>
  );
};

/**
 * 响应式网格
 */
interface ResponsiveGridProps {
  children: React.ReactNode;
  cols?: {
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  gap?: keyof typeof GridConfig.spacing;
  className?: string;
}

export const ResponsiveGrid: React.FC<ResponsiveGridProps> = ({
  children,
  cols = { sm: 1, md: 2, lg: 3 },
  gap = 'lg',
  className = '',
}) => {
  const gridClasses = [
    `grid`,
    `gap-${gap}`,
    cols.sm && `grid-cols-${cols.sm}`,
    cols.md && `md:grid-cols-${cols.md}`,
    cols.lg && `lg:grid-cols-${cols.lg}`,
    cols.xl && `xl:grid-cols-${cols.xl}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <div className={gridClasses}>{children}</div>;
};

/**
 * 分区布局
 */
interface SectionProps {
  children: React.ReactNode;
  spacing?: keyof typeof GridConfig.spacing;
  className?: string;
}

export const Section: React.FC<SectionProps> = ({ children, spacing = 'xl', className = '' }) => {
  return (
    <section
      className={`${className}`}
      style={{
        paddingTop: GridConfig.spacing[spacing],
        paddingBottom: GridConfig.spacing[spacing],
      }}
    >
      {children}
    </section>
  );
};

/**
 * 卡片容器
 */
interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'glass' | 'elevated' | 'outlined';
  padding?: keyof typeof GridConfig.spacing;
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'lg',
  className = '',
}) => {
  const variantClasses = {
    default: 'bg-slate-900/80 backdrop-blur-xl shadow-lg border border-slate-700/50',
    glass: 'bg-slate-800/20 backdrop-blur-md border border-slate-600/30',
    elevated: 'bg-slate-900/90 shadow-2xl border border-slate-700/50',
    outlined: 'bg-transparent border-2 border-slate-600/40',
  };

  return (
    <motion.div
      className={`rounded-2xl ${variantClasses[variant]} ${className}`}
      style={{
        padding: GridConfig.spacing[padding],
      }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
};

/**
 * 悬浮元素容器
 */
interface FloatingElementProps {
  children: React.ReactNode;
  position: {
    top?: string;
    bottom?: string;
    left?: string;
    right?: string;
  };
  className?: string;
}

export const FloatingElement: React.FC<FloatingElementProps> = ({
  children,
  position,
  className = '',
}) => {
  return (
    <div className={`fixed ${LayoutZones.FLOATING} ${className}`} style={position}>
      {children}
    </div>
  );
};

/**
 * 视觉层次分隔器
 */
interface VisualSeparatorProps {
  height?: keyof typeof GridConfig.spacing;
  className?: string;
}

export const VisualSeparator: React.FC<VisualSeparatorProps> = ({
  height = 'xl',
  className = '',
}) => {
  return (
    <div
      className={`w-full ${className}`}
      style={{
        height: GridConfig.spacing[height],
      }}
    />
  );
};

/**
 * 响应式间距
 */
interface ResponsiveSpacingProps {
  children: React.ReactNode;
  y?: {
    sm?: keyof typeof GridConfig.spacing;
    md?: keyof typeof GridConfig.spacing;
    lg?: keyof typeof GridConfig.spacing;
  };
  x?: {
    sm?: keyof typeof GridConfig.spacing;
    md?: keyof typeof GridConfig.spacing;
    lg?: keyof typeof GridConfig.spacing;
  };
  className?: string;
}

export const ResponsiveSpacing: React.FC<ResponsiveSpacingProps> = ({
  children,
  y,
  x,
  className = '',
}) => {
  const spacingStyle: React.CSSProperties = {};

  if (y) {
    if (y.sm) spacingStyle.paddingTop = spacingStyle.paddingBottom = GridConfig.spacing[y.sm];
  }

  if (x) {
    if (x.sm) spacingStyle.paddingLeft = spacingStyle.paddingRight = GridConfig.spacing[x.sm];
  }

  return (
    <div className={className} style={spacingStyle}>
      {children}
    </div>
  );
};

export default ModernLayout;
