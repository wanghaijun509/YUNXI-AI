/**
 * 云夕AI平台 - 完全隔离的增强背景组件
 * 支持依赖注入和完全解耦
 */

'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { container, SERVICE_IDENTIFIERS } from '@/core/di/Container';
import { IThemeService, ThemeConfig } from '@/core/services/ThemeService';
import { eventBus, ComponentMountedEvent } from '@/core/events/EventBus';

interface IsolatedEnhancedBackgroundProps {
  className?: string;
  themeConfig?: ThemeConfig;
  fallbackBackground?: string;
  themeService?: IThemeService;
  componentId?: string;
  enableAutoTheme?: boolean;
}

export const IsolatedEnhancedBackground: React.FC<IsolatedEnhancedBackgroundProps> = ({
  className = '',
  themeConfig: externalThemeConfig,
  fallbackBackground = 'linear-gradient(135deg, #0f1419 0%, #1a1f2e 100%)',
  themeService: externalThemeService,
  componentId = 'enhanced-background',
  enableAutoTheme = true,
}) => {
  const [currentThemeConfig, setCurrentThemeConfig] = useState<ThemeConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 获取主题服务实例（依赖注入）
  const getThemeService = useCallback((): IThemeService | null => {
    if (externalThemeService) {
      return externalThemeService;
    }

    if (enableAutoTheme) {
      try {
        return container.resolve<IThemeService>(SERVICE_IDENTIFIERS.THEME_SERVICE);
      } catch (error) {
        console.warn('ThemeService not available in DI container, using fallback');
        return null;
      }
    }

    return null;
  }, [externalThemeService, enableAutoTheme]);

  // 初始化主题配置
  const initializeTheme = useCallback(() => {
    if (externalThemeConfig) {
      setCurrentThemeConfig(externalThemeConfig);
      setIsLoading(false);
      return;
    }

    const themeService = getThemeService();
    if (themeService) {
      const config = themeService.getThemeConfig();
      setCurrentThemeConfig(config);
      setIsLoading(false);

      // 订阅主题变更
      const unsubscribe = themeService.subscribe((theme, config) => {
        setCurrentThemeConfig(config);
      });

      return unsubscribe;
    } else {
      // 使用默认配置
      setCurrentThemeConfig({
        name: '默认主题',
        primary: '#3498DB',
        secondary: '#2C3E50',
        accent: '#F1C40F',
        background: fallbackBackground,
        description: '默认背景配置',
      });
      setIsLoading(false);
    }
  }, [externalThemeConfig, getThemeService, fallbackBackground]);

  // 组件挂载时初始化
  useEffect(() => {
    const cleanup = initializeTheme();

    // 发送组件挂载事件
    eventBus.emit(
      new ComponentMountedEvent(
        'IsolatedEnhancedBackground',
        componentId,
        'IsolatedEnhancedBackground'
      )
    );

    return cleanup;
  }, [initializeTheme, componentId]);

  // 获取最终背景样式
  const getBackgroundStyle = useCallback((): string => {
    if (currentThemeConfig?.background) {
      return currentThemeConfig.background;
    }
    return fallbackBackground;
  }, [currentThemeConfig, fallbackBackground]);

  // 加载状态
  if (isLoading) {
    return (
      <div
        className={`fixed inset-0 enhanced-background ${className}`}
        style={{
          zIndex: -10,
          background: fallbackBackground,
          width: '100vw',
          height: '100vh',
          minHeight: '100dvh',
        }}
      />
    );
  }

  const backgroundStyle = getBackgroundStyle();

  return (
    <div
      className={`fixed inset-0 enhanced-background ${className}`}
      style={{
        zIndex: -10,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        minHeight: '100dvh',
      }}
    >
      {/* 主背景层 */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background: backgroundStyle,
          minHeight: '100dvh',
          minWidth: '100vw',
          width: '100%',
          height: '100%',
        }}
      />

      {/* 动态光效层 - 增加高级感 */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            radial-gradient(circle at 15% 25%, rgba(230, 126, 34, 0.12) 0%, transparent 40%),
            radial-gradient(circle at 85% 15%, rgba(52, 152, 219, 0.10) 0%, transparent 45%),
            radial-gradient(circle at 25% 85%, rgba(155, 89, 182, 0.08) 0%, transparent 40%),
            radial-gradient(circle at 75% 75%, rgba(231, 76, 60, 0.06) 0%, transparent 35%),
            radial-gradient(circle at 50% 50%, rgba(26, 188, 156, 0.05) 0%, transparent 50%)
          `,
          minHeight: '100dvh',
          minWidth: '100vw',
        }}
      />

      {/* 微妙纹理层 - 增加质感 */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            radial-gradient(circle at 30% 40%, rgba(243, 156, 18, 0.04) 0%, transparent 60%),
            radial-gradient(circle at 70% 30%, rgba(46, 204, 113, 0.03) 0%, transparent 55%),
            radial-gradient(circle at 40% 70%, rgba(142, 68, 173, 0.03) 0%, transparent 50%)
          `,
          minHeight: '100dvh',
          minWidth: '100vw',
        }}
      />

      {/* 精细网格纹理层 - 科技感 */}
      <div
        className="absolute inset-0 w-full h-full opacity-[0.015]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(52, 152, 219, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(155, 89, 182, 0.2) 1px, transparent 1px),
            linear-gradient(45deg, rgba(241, 196, 15, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px, 60px 60px, 120px 120px',
          minHeight: '100dvh',
          minWidth: '100vw',
        }}
      />

      {/* 光晕装饰层 - 增强视觉层次 */}
      <div
        className="absolute inset-0 w-full h-full opacity-[0.6]"
        style={{
          background: `
            conic-gradient(from 0deg at 20% 30%, 
              transparent 0deg, 
              rgba(230, 126, 34, 0.05) 60deg, 
              transparent 120deg,
              rgba(52, 152, 219, 0.04) 180deg,
              transparent 240deg,
              rgba(155, 89, 182, 0.03) 300deg,
              transparent 360deg),
            conic-gradient(from 180deg at 80% 70%, 
              transparent 0deg, 
              rgba(231, 76, 60, 0.04) 90deg, 
              transparent 180deg,
              rgba(26, 188, 156, 0.03) 270deg,
              transparent 360deg)
          `,
          minHeight: '100dvh',
          minWidth: '100vw',
        }}
      />

      {/* 内容可读性遮罩 - 确保文字清晰 */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            linear-gradient(180deg, 
              rgba(15, 20, 25, 0.4) 0%, 
              rgba(15, 20, 25, 0.1) 15%, 
              transparent 25%, 
              transparent 75%, 
              rgba(15, 20, 25, 0.1) 85%, 
              rgba(15, 20, 25, 0.4) 100%),
            radial-gradient(ellipse at center, 
              transparent 30%, 
              rgba(15, 20, 25, 0.05) 70%)
          `,
          minHeight: '100dvh',
          minWidth: '100vw',
        }}
      />

      {/* 开发模式信息 */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-20 left-4 bg-black/80 text-white text-xs px-3 py-2 rounded-lg font-mono z-50">
          <div>主题: {currentThemeConfig?.name || '未知'}</div>
          <div>组件ID: {componentId}</div>
          <div>依赖注入: {getThemeService() ? '✅' : '❌'}</div>
        </div>
      )}
    </div>
  );
};

export default IsolatedEnhancedBackground;
