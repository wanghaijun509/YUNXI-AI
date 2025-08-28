/**
 * 云夕AI平台 - 服务访问Hook
 * 提供组件访问各种服务的便捷方式
 */

import { useCallback, useMemo } from 'react';
import { container, SERVICE_IDENTIFIERS } from '@/core/di/Container';
import type { IBrowserService } from '@/core/services/BrowserService';
import type { IEnvironmentService } from '@/core/services/EnvironmentService';

/**
 * 浏览器服务Hook
 */
export function useBrowserService(): IBrowserService {
  return useMemo(() => {
    try {
      return container.resolve<IBrowserService>(SERVICE_IDENTIFIERS.BROWSER_SERVICE);
    } catch (error) {
      console.warn('BrowserService not available, using fallback');

      // 创建一个功能完整的fallback实现
      const fallbackService: IBrowserService = {
        getWindowSize: () => {
          if (typeof window !== 'undefined') {
            return { width: window.innerWidth, height: window.innerHeight };
          }
          return { width: 1920, height: 1080 };
        },

        addEventListener: (event: string, handler: EventListener) => {
          if (typeof window !== 'undefined') {
            window.addEventListener(event, handler);
          }
        },

        removeEventListener: (event: string, handler: EventListener) => {
          if (typeof window !== 'undefined') {
            window.removeEventListener(event, handler);
          }
        },

        getElementById: (id: string) => {
          if (typeof document !== 'undefined') {
            return document.getElementById(id);
          }
          return null;
        },

        querySelector: (selector: string) => {
          if (typeof document !== 'undefined') {
            return document.querySelector(selector);
          }
          return null;
        },

        querySelectorAll: (selector: string) => {
          if (typeof document !== 'undefined') {
            return document.querySelectorAll(selector);
          }
          return ({}) as NodeListOf<Element>;
        },

        getScrollPosition: () => {
          if (typeof window !== 'undefined') {
            return { x: window.scrollX, y: window.scrollY };
          }
          return { x: 0, y: 0 };
        },

        scrollTo: (x: number, y: number) => {
          if (typeof window !== 'undefined') {
            window.scrollTo(x, y);
          }
        },

        getLocalStorage: (key: string) => {
          if (typeof localStorage !== 'undefined') {
            return localStorage.getItem(key);
          }
          return null;
        },

        setLocalStorage: (key: string, value: string) => {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem(key, value);
          }
        },

        removeLocalStorage: (key: string) => {
          if (typeof localStorage !== 'undefined') {
            localStorage.removeItem(key);
          }
        },

        isBrowser: () => typeof window !== 'undefined' && typeof document !== 'undefined',

        getUserAgent: () => {
          if (typeof navigator !== 'undefined') {
            return navigator.userAgent;
          }
          return 'SSR';
        },

        getMousePosition: () => ({ x: 0, y: 0 }), // 这个方法在fallback中无法实现真实的鼠标位置

        setTimeout: (callback: () => void, delay: number) => {
          if (typeof window !== 'undefined') {
            return window.setTimeout(callback, delay);
          }
          return 0;
        },

        clearTimeout: (timeoutId: number) => {
          if (typeof window !== 'undefined') {
            window.clearTimeout(timeoutId);
          }
        },

        getCurrentUrl: () => {
          if (typeof window !== 'undefined') {
            return window.location.href;
          }
          return 'SSR';
        },

        reloadPage: () => {
          if (typeof window !== 'undefined') {
            window.location.reload();
          }
        },
      };

      return fallbackService;
    }
  }, []);
}

/**
 * 环境配置服务Hook
 */
export function useEnvironmentService(): IEnvironmentService {
  return useMemo(() => {
    try {
      return container.resolve<IEnvironmentService>(SERVICE_IDENTIFIERS.ENVIRONMENT_SERVICE);
    } catch (error) {
      console.warn('EnvironmentService not available, using fallback');
      // 返回一个基本的fallback实现
      return {
        isDevelopment: () => true,
        isProduction: () => false,
        isTest: () => false,
        getApiUrl: () => 'http://localhost:3001/api',
        getAppVersion: () => '1.0.0',
        getNodeEnv: () => 'development',
        isDebugEnabled: () => true,
        isAnalyticsEnabled: () => false,
        getConfig: () => undefined,
        getAllConfig: () => ({}),
      };
    }
  }, []);
}

/**
 * 窗口尺寸Hook
 */
export function useWindowSize() {
  const browserService = useBrowserService();

  const getSize = useCallback(() => {
    return browserService.getWindowSize();
  }, [browserService]);

  return getSize();
}

/**
 * 鼠标位置Hook
 */
export function useMousePosition() {
  const browserService = useBrowserService();

  const getPosition = useCallback(() => {
    return browserService.getMousePosition();
  }, [browserService]);

  return getPosition();
}

/**
 * 滚动位置Hook
 */
export function useScrollPosition() {
  const browserService = useBrowserService();

  const getPosition = useCallback(() => {
    return browserService.getScrollPosition();
  }, [browserService]);

  return getPosition();
}

/**
 * 本地存储Hook
 */
export function useLocalStorage() {
  const browserService = useBrowserService();

  const get = useCallback(
    (key: string) => {
      return browserService.getLocalStorage(key);
    },
    [browserService]
  );

  const set = useCallback(
    (key: string, value: string) => {
      browserService.setLocalStorage(key, value);
    },
    [browserService]
  );

  const remove = useCallback(
    (key: string) => {
      browserService.removeLocalStorage(key);
    },
    [browserService]
  );

  return { get, set, remove };
}

/**
 * 环境检测Hook
 */
export function useEnvironment() {
  const envService = useEnvironmentService();

  return useMemo(
    () => ({
      isDevelopment: envService.isDevelopment(),
      isProduction: envService.isProduction(),
      isTest: envService.isTest(),
      isDebugEnabled: envService.isDebugEnabled(),
      isAnalyticsEnabled: envService.isAnalyticsEnabled(),
      apiUrl: envService.getApiUrl(),
      appVersion: envService.getAppVersion(),
      nodeEnv: envService.getNodeEnv(),
    }),
    [envService]
  );
}
