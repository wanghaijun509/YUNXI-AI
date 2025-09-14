/**
 * 云夕AI平台 - 浏览器服务Hook
 * 提供浏览器相关功能的Hook
 */

import { useState, useEffect, useCallback } from 'react';

interface BrowserInfo {
  userAgent: string;
  platform: string;
  language: string;
  cookieEnabled: boolean;
  onLine: boolean;
  vendor: string;
  appName: string;
  appVersion: string;
}

interface ViewportInfo {
  width: number;
  height: number;
  devicePixelRatio: number;
  orientation?: string;
}

interface UseBrowserServiceReturn {
  browserInfo: BrowserInfo;
  viewportInfo: ViewportInfo;
  isOnline: boolean;
  isVisible: boolean;
  copyToClipboard: (text: string) => Promise<boolean>;
  openUrl: (url: string, target?: string) => void;
  downloadFile: (url: string, filename?: string) => void;
  getStorageInfo: () => { localStorage: number; sessionStorage: number };
  clearStorage: (type: 'local' | 'session' | 'both') => void;
}

/**
 * 浏览器服务Hook
 */
export const useBrowserService = (): UseBrowserServiceReturn => {
  const [browserInfo, setBrowserInfo] = useState<BrowserInfo>(() => {
    if (typeof window === 'undefined') {
      return {
        userAgent: '',
        platform: '',
        language: 'zh-CN',
        cookieEnabled: false,
        onLine: false,
        vendor: '',
        appName: '',
        appVersion: '',
      };
    }

    return {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine,
      vendor: navigator.vendor,
      appName: navigator.appName,
      appVersion: navigator.appVersion,
    };
  });

  const [viewportInfo, setViewportInfo] = useState<ViewportInfo>(() => {
    if (typeof window === 'undefined') {
      return {
        width: 1920,
        height: 1080,
        devicePixelRatio: 1,
      };
    }

    return {
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
      orientation: screen.orientation?.type,
    };
  });

  const [isOnline, setIsOnline] = useState(() => {
    return typeof window !== 'undefined' ? navigator.onLine : true;
  });

  const [isVisible, setIsVisible] = useState(() => {
    return typeof document !== 'undefined' ? !document.hidden : true;
  });

  // 监听网络状态变化
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // 监听页面可见性变化
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // 监听视口大小变化
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      setViewportInfo({
        width: window.innerWidth,
        height: window.innerHeight,
        devicePixelRatio: window.devicePixelRatio,
        orientation: screen.orientation?.type,
      });
    };

    const handleOrientationChange = () => {
      setTimeout(handleResize, 100); // 延迟以确保获取正确的尺寸
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  // 复制到剪贴板
  const copyToClipboard = useCallback(async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      } else {
        // 降级方案
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const result = document.execCommand('copy');
        document.body.removeChild(textArea);
        return result;
      }
    } catch (error) {
      console.error('复制到剪贴板失败:', error);
      return false;
    }
  }, []);

  // 打开URL
  const openUrl = useCallback((url: string, target: string = '_blank') => {
    try {
      window.open(url, target);
    } catch (error) {
      console.error('打开URL失败:', error);
    }
  }, []);

  // 下载文件
  const downloadFile = useCallback((url: string, filename?: string) => {
    try {
      const link = document.createElement('a');
      link.href = url;
      if (filename) {
        link.download = filename;
      }
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('下载文件失败:', error);
    }
  }, []);

  // 获取存储信息
  const getStorageInfo = useCallback(() => {
    try {
      const localStorageSize = new Blob(Object.values(localStorage)).size;
      const sessionStorageSize = new Blob(Object.values(sessionStorage)).size;

      return {
        localStorage: localStorageSize,
        sessionStorage: sessionStorageSize,
      };
    } catch (error) {
      console.error('获取存储信息失败:', error);
      return { localStorage: 0, sessionStorage: 0 };
    }
  }, []);

  // 清理存储
  const clearStorage = useCallback((type: 'local' | 'session' | 'both') => {
    try {
      if (type === 'local' || type === 'both') {
        localStorage.clear();
      }
      if (type === 'session' || type === 'both') {
        sessionStorage.clear();
      }
    } catch (error) {
      console.error('清理存储失败:', error);
    }
  }, []);

  return {
    browserInfo,
    viewportInfo,
    isOnline,
    isVisible,
    copyToClipboard,
    openUrl,
    downloadFile,
    getStorageInfo,
    clearStorage,
  };
};

export default useBrowserService;
