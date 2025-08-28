/**
 * 云夕AI平台 - 布局组件
 * 提供统一的布局容器和间距系统
 */

'use client';

import React from 'react';

// 间距类型定义
type SpacingSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
type MaxWidth =
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl'
  | '4xl'
  | '5xl'
  | '6xl'
  | '7xl'
  | '8xl'
  | 'full'
  | 'screen';

// 间距映射
const SPACING_MAP: Record<SpacingSize, string> = {
  xs: 'py-4',
  sm: 'py-8',
  md: 'py-12',
  lg: 'py-16',
  xl: 'py-20',
  '2xl': 'py-24',
  '3xl': 'py-32',
};

// 最大宽度映射
const MAX_WIDTH_MAP: Record<MaxWidth, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
  '7xl': 'max-w-7xl',
  '8xl': 'max-w-none',
  full: 'max-w-full',
  screen: 'max-w-screen-2xl',
};

// Section 组件接口
interface SectionProps {
  children: React.ReactNode;
  spacing?: SpacingSize;
  className?: string;
  id?: string;
}

// GridContainer 组件接口
interface GridContainerProps {
  children: React.ReactNode;
  maxWidth?: MaxWidth;
  className?: string;
}

/**
 * Section 组件 - 提供统一的区域间距
 */
export const Section: React.FC<SectionProps> = ({
  children,
  spacing = 'lg',
  className = '',
  id,
}) => {
  const spacingClass = SPACING_MAP[spacing];

  return (
    <section id={id} className={`${spacingClass} ${className}`}>
      {children}
    </section>
  );
};

/**
 * GridContainer 组件 - 提供响应式容器
 */
export const GridContainer: React.FC<GridContainerProps> = ({
  children,
  maxWidth = '6xl',
  className = '',
}) => {
  const maxWidthClass = MAX_WIDTH_MAP[maxWidth];

  return (
    <div className={`${maxWidthClass} mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>
  );
};

const LayoutComponents = { Section, GridContainer };
export default LayoutComponents;
