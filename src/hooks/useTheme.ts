/**
 * 云夕AI平台 - 主题管理Hook
 * 融合起点/番茄/息壤风格的主题切换系统
 */

'use client';

import { useState, useEffect, useCallback } from 'react';

// 主题类型定义
export type ThemeStyle = 'qidian' | 'fanqie' | 'xirang' | 'auto';
export type ColorMode = 'light' | 'dark' | 'low-saturation';
export type DisplayMode = 'light' | 'dark';

// 主题配置 - 融合三大平台的高级配色方案
export const THEME_CONFIGS = {
  qidian: {
    name: '起点风格',
    primary: '#E67E22',
    secondary: '#2C3E50',
    accent: '#3498DB',
    background: `
      radial-gradient(ellipse at top left, rgba(230, 126, 34, 0.15) 0%, transparent 50%),
      radial-gradient(ellipse at top right, rgba(52, 152, 219, 0.12) 0%, transparent 50%),
      radial-gradient(ellipse at bottom left, rgba(155, 89, 182, 0.08) 0%, transparent 50%),
      linear-gradient(135deg, #0f1419 0%, #1a1f2e 25%, #2c3e50 50%, #34495e 75%, #1a1f2e 100%)
    `,
    description: '专业创作，融合橙蓝紫三色',
    features: {
      dataVisualization: true,
      progressBars: true,
      charts: true,
      professionalUI: true,
    },
    effects: {
      glow: 'rgba(255, 107, 53, 0.3)',
      shadow: 'rgba(255, 107, 53, 0.2)',
      border: 'rgba(255, 107, 53, 0.4)',
    },
  },
  fanqie: {
    name: '番茄风格',
    primary: '#E74C3C',
    secondary: '#2C3E50',
    accent: '#F39C12',
    background: `
      radial-gradient(ellipse at top left, rgba(231, 76, 60, 0.15) 0%, transparent 50%),
      radial-gradient(ellipse at top right, rgba(243, 156, 18, 0.12) 0%, transparent 50%),
      radial-gradient(ellipse at bottom left, rgba(52, 152, 219, 0.08) 0%, transparent 50%),
      linear-gradient(135deg, #0f1419 0%, #1a1f2e 25%, #2c3e50 50%, #34495e 75%, #1a1f2e 100%)
    `,
    description: '简洁直接，融合红橙蓝三色',
    features: {
      minimalist: true,
      boldColors: true,
      directUI: true,
      highContrast: true,
    },
    effects: {
      glow: 'rgba(255, 71, 87, 0.3)',
      shadow: 'rgba(255, 71, 87, 0.2)',
      border: 'rgba(255, 71, 87, 0.4)',
    },
  },
  xirang: {
    name: '息壤风格',
    primary: '#9B59B6',
    secondary: '#2C3E50',
    accent: '#1ABC9C',
    background: `
      radial-gradient(ellipse at top left, rgba(155, 89, 182, 0.15) 0%, transparent 50%),
      radial-gradient(ellipse at top right, rgba(26, 188, 156, 0.12) 0%, transparent 50%),
      radial-gradient(ellipse at bottom left, rgba(230, 126, 34, 0.08) 0%, transparent 50%),
      linear-gradient(135deg, #0f1419 0%, #1a1f2e 25%, #2c3e50 50%, #34495e 75%, #1a1f2e 100%)
    `,
    description: '科技感强，融合紫绿橙三色',
    features: {
      holographic: true,
      glowEffects: true,
      geometricShapes: true,
      futuristic: true,
    },
    effects: {
      glow: 'rgba(139, 92, 246, 0.4)',
      shadow: 'rgba(139, 92, 246, 0.3)',
      border: 'rgba(139, 92, 246, 0.5)',
    },
  },
  auto: {
    name: '智能适配',
    primary: '#3498DB',
    secondary: '#2C3E50',
    accent: '#F1C40F',
    background: `
      radial-gradient(ellipse at top left, rgba(52, 152, 219, 0.15) 0%, transparent 50%),
      radial-gradient(ellipse at top right, rgba(241, 196, 15, 0.12) 0%, transparent 50%),
      radial-gradient(ellipse at bottom left, rgba(231, 76, 60, 0.08) 0%, transparent 50%),
      linear-gradient(135deg, #0f1419 0%, #1a1f2e 25%, #2c3e50 50%, #34495e 75%, #1a1f2e 100%)
    `,
    description: '智能响应，融合蓝金红三色',
    features: {
      adaptive: true,
      smartResponse: true,
      balanced: true,
      intelligent: true,
    },
    effects: {
      glow: 'rgba(22, 93, 255, 0.3)',
      shadow: 'rgba(22, 93, 255, 0.2)',
      border: 'rgba(22, 93, 255, 0.4)',
    },
  },
};

// 设备亮度检测 - 优化：保持适当亮度，避免过度暗淡
const getBrightness = (): number => {
  if (typeof window === 'undefined') return 100;

  // 优化亮度检测：保持更高的基础亮度，确保视觉效果
  const hour = new Date().getHours();
  if (hour >= 23 || hour <= 5) return 85; // 深夜模式：保持85%亮度
  if (hour >= 19 || hour <= 7) return 90; // 黄昏/清晨：保持90%亮度
  return 100; // 白天：100%亮度
};

// 主题Hook
export const useTheme = () => {
  const [currentTheme, setCurrentTheme] = useState<ThemeStyle>('auto');
  const [colorMode, setColorMode] = useState<ColorMode>('light');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('light');
  const [brightness, setBrightness] = useState<number>(100);

  // 检测设备亮度 - 优化：减少暗淡模式的触发
  const detectBrightness = useCallback(() => {
    const detectedBrightness = getBrightness();
    setBrightness(detectedBrightness);

    // 优化智能响应：提高阈值，减少暗淡效果
    if (detectedBrightness < 70) {
      setColorMode('light'); // 保持明亮模式，不启用低饱和度
    } else if (detectedBrightness < 85) {
      setColorMode('light'); // 保持明亮模式，不启用暗黑模式
    } else {
      setColorMode('light'); // 始终保持明亮模式
    }
  }, []);

  // 获取当前主题配置
  const getThemeConfig = useCallback(() => {
    const baseConfig = THEME_CONFIGS[currentTheme];

    // 根据颜色模式调整主题
    if (colorMode === 'low-saturation') {
      return {
        ...baseConfig,
        primary: adjustSaturation(baseConfig.primary, 0.3),
        secondary: adjustSaturation(baseConfig.secondary, 0.3),
        accent: adjustSaturation(baseConfig.accent, 0.3),
      };
    }

    if (colorMode === 'dark') {
      return {
        ...baseConfig,
        primary: darkenColor(baseConfig.primary, 0.2),
        secondary: darkenColor(baseConfig.secondary, 0.2),
        accent: darkenColor(baseConfig.accent, 0.2),
      };
    }

    return baseConfig;
  }, [currentTheme, colorMode]);

  // 切换主题
  const switchTheme = useCallback((theme: ThemeStyle) => {
    setCurrentTheme(theme);
    localStorage.setItem('yunxi-theme', theme);
  }, []);

  // 切换暗黑模式
  const toggleDarkMode = useCallback(() => {
    const newMode = displayMode === 'light' ? 'dark' : 'light';
    setDisplayMode(newMode);
    localStorage.setItem('yunxi-display-mode', newMode);
  }, [displayMode]);

  // 初始化
  useEffect(() => {
    // 从localStorage恢复主题
    const savedTheme = localStorage.getItem('yunxi-theme') as ThemeStyle;
    if (savedTheme && THEME_CONFIGS[savedTheme]) {
      setCurrentTheme(savedTheme);
    }

    // 检测亮度
    detectBrightness();

    // 定期检测亮度变化
    const interval = setInterval(detectBrightness, 30000); // 30秒检测一次

    return () => clearInterval(interval);
  }, [detectBrightness]);

  // 应用主题到CSS变量
  useEffect(() => {
    const config = getThemeConfig();
    const root = document.documentElement;

    root.style.setProperty('--theme-primary', config.primary);
    root.style.setProperty('--theme-secondary', config.secondary);
    root.style.setProperty('--theme-accent', config.accent);
    root.style.setProperty('--theme-background', config.background);
    root.style.setProperty('--brightness-level', brightness.toString());

    // 添加主题类名
    root.className = root.className.replace(/theme-\w+/g, '');
    root.classList.add(`theme-${currentTheme}`, `mode-${colorMode}`);
  }, [currentTheme, colorMode, brightness, getThemeConfig]);

  return {
    currentTheme,
    colorMode,
    displayMode,
    brightness,
    themeConfig: getThemeConfig(),
    switchTheme,
    toggleDarkMode,
    detectBrightness,
    availableThemes: Object.keys(THEME_CONFIGS) as ThemeStyle[],
  };
};

// 工具函数：调整饱和度
function adjustSaturation(color: string, factor: number): string {
  // 简化版饱和度调整
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  const gray = (r + g + b) / 3;
  const newR = Math.round(gray + (r - gray) * factor);
  const newG = Math.round(gray + (g - gray) * factor);
  const newB = Math.round(gray + (b - gray) * factor);

  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}

// 工具函数：调暗颜色
function darkenColor(color: string, factor: number): string {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  const newR = Math.round(r * (1 - factor));
  const newG = Math.round(g * (1 - factor));
  const newB = Math.round(b * (1 - factor));

  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}

export default useTheme;
