/**
 * 云夕AI平台 - 主题Hook
 * 提供主题切换和主题状态管理功能
 */

import { useState, useEffect, useCallback } from 'react';

export type ThemeMode = 'light' | 'dark' | 'auto';
export type DisplayMode = 'light' | 'dark';

interface ThemeState {
  mode: ThemeMode;
  displayMode: DisplayMode;
  isSystemDark: boolean;
}

interface UseThemeReturn extends ThemeState {
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  isDark: boolean;
  isLight: boolean;
}

/**
 * 主题Hook
 */
export const useTheme = (): UseThemeReturn => {
  const [themeState, setThemeState] = useState<ThemeState>(() => {
    // 服务端渲染时的默认值
    if (typeof window === 'undefined') {
      return {
        mode: 'light',
        displayMode: 'light',
        isSystemDark: false,
      };
    }

    // 客户端初始化
    const savedMode = (localStorage.getItem('theme-mode') as ThemeMode) || 'light';
    const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    let displayMode: DisplayMode;
    if (savedMode === 'auto') {
      displayMode = isSystemDark ? 'dark' : 'light';
    } else {
      displayMode = savedMode;
    }

    return {
      mode: savedMode,
      displayMode,
      isSystemDark,
    };
  });

  // 监听系统主题变化
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = (e: MediaQueryListEvent) => {
      setThemeState(prev => {
        const isSystemDark = e.matches;
        let displayMode = prev.displayMode;

        if (prev.mode === 'auto') {
          displayMode = isSystemDark ? 'dark' : 'light';
        }

        return {
          ...prev,
          isSystemDark,
          displayMode,
        };
      });
    };

    // 使用现代API，兼容旧版本浏览器
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else {
      // 兼容旧版本浏览器
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, []);

  // 应用主题到DOM
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const root = document.documentElement;

    // 移除所有主题类
    root.classList.remove('light', 'dark');

    // 添加当前主题类
    root.classList.add(themeState.displayMode);

    // 设置CSS变量
    if (themeState.displayMode === 'dark') {
      root.style.setProperty('--theme-bg', '#0f0f23');
      root.style.setProperty('--theme-text', '#ffffff');
      root.style.setProperty('--theme-primary', '#165dff');
    } else {
      root.style.setProperty('--theme-bg', '#ffffff');
      root.style.setProperty('--theme-text', '#000000');
      root.style.setProperty('--theme-primary', '#165dff');
    }
  }, [themeState.displayMode]);

  // 设置主题模式
  const setMode = useCallback((mode: ThemeMode) => {
    setThemeState(prev => {
      let displayMode: DisplayMode;

      if (mode === 'auto') {
        displayMode = prev.isSystemDark ? 'dark' : 'light';
      } else {
        displayMode = mode;
      }

      // 保存到localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('theme-mode', mode);
      }

      return {
        ...prev,
        mode,
        displayMode,
      };
    });
  }, []);

  // 切换主题模式
  const toggleMode = useCallback(() => {
    setThemeState(prev => {
      const newMode: ThemeMode = prev.mode === 'light' ? 'dark' : 'light';

      // 保存到localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('theme-mode', newMode);
      }

      return {
        ...prev,
        mode: newMode,
        displayMode: newMode,
      };
    });
  }, []);

  return {
    ...themeState,
    setMode,
    toggleMode,
    isDark: themeState.displayMode === 'dark',
    isLight: themeState.displayMode === 'light',
  };
};

export default useTheme;
