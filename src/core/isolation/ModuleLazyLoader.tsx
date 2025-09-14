/**
 * 云夕AI平台 - 模块懒加载系统
 * 提供模块级别的代码分割和懒加载能力
 */

import React, { Suspense, lazy, ComponentType, useState, useEffect } from 'react';
import { ModuleId, moduleIsolationManager, ModuleStatus } from './ModuleIsolationArchitecture';
import { moduleEventBus, EventType, EventPriority } from '../communication/ModuleEventBus';
import ModuleErrorBoundary from './ModuleErrorBoundary';

// 模块加载状态枚举
enum LoadingStatus {
  IDLE = 'idle',
  LOADING = 'loading',
  LOADED = 'loaded',
  ERROR = 'error',
  TIMEOUT = 'timeout',
}

// 模块加载配置接口
interface ModuleLoadConfig {
  moduleId: ModuleId;
  moduleName: string;
  loadTimeout?: number;
  retryAttempts?: number;
  retryDelay?: number;
  preload?: boolean;
  fallbackComponent?: ComponentType;
  loadingComponent?: ComponentType;
  onLoadStart?: () => void;
  onLoadSuccess?: () => void;
  onLoadError?: (error: Error) => void;
  onLoadTimeout?: () => void;
}

// 模块加载统计接口
interface ModuleLoadStats {
  moduleId: ModuleId;
  loadTime: number;
  retryCount: number;
  lastLoadTime: Date;
  totalLoads: number;
  errorCount: number;
  averageLoadTime: number;
}

/**
 * 模块懒加载管理器
 */
class ModuleLazyLoadManager {
  private static instance: ModuleLazyLoadManager;
  private loadedModules = new Map<ModuleId, ComponentType<any>>();
  private loadingPromises = new Map<ModuleId, Promise<ComponentType<any>>>();
  private loadStats = new Map<ModuleId, ModuleLoadStats>();
  private preloadQueue: ModuleId[] = [];

  private constructor() {
    this.startPreloadProcessor();
  }

  static getInstance(): ModuleLazyLoadManager {
    if (!ModuleLazyLoadManager.instance) {
      ModuleLazyLoadManager.instance = new ModuleLazyLoadManager();
    }
    return ModuleLazyLoadManager.instance;
  }

  /**
   * 启动预加载处理器
   */
  private startPreloadProcessor() {
    // 在空闲时间处理预加载队列
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const processPreload = () => {
        if (this.preloadQueue.length > 0) {
          const moduleId = this.preloadQueue.shift();
          if (moduleId) {
            this.preloadModule(moduleId);
          }
        }
        window.requestIdleCallback(processPreload);
      };
      window.requestIdleCallback(processPreload);
    }
  }

  /**
   * 预加载模块
   */
  private async preloadModule(moduleId: ModuleId) {
    if (this.loadedModules.has(moduleId) || this.loadingPromises.has(moduleId)) {
      return;
    }

    try {
      const moduleComponent = await this.loadModuleComponent(moduleId);
      this.loadedModules.set(moduleId, moduleComponent);
    } catch (error) {
      console.warn(`预加载模块 ${moduleId} 失败:`, error);
    }
  }

  /**
   * 加载模块组件
   */
  async loadModuleComponent(moduleId: ModuleId): Promise<ComponentType<any>> {
    const startTime = performance.now();

    try {
      let moduleComponent: ComponentType<any>;

      // 根据模块ID动态导入
      switch (moduleId) {
        case 'writing-tools':
          const writingToolsModule = await import('@/modules/writing-tools/WritingToolsModule');
          moduleComponent = writingToolsModule.default;
          break;
        case 'writing-guide':
          const writingGuideModule = await import('@/modules/writing-guide/WritingGuideModule');
          moduleComponent = writingGuideModule.default;
          break;
        case 'works-showcase':
          const worksShowcaseModule = await import('@/modules/works-showcase/WorksShowcaseModule');
          moduleComponent = worksShowcaseModule.default;
          break;
        case 'community':
          const communityModule = await import('@/modules/community/CommunityModule');
          moduleComponent = communityModule.default;
          break;
        case 'pricing':
          const pricingModule = await import('@/modules/pricing/PricingModule');
          moduleComponent = pricingModule.default;
          break;
        default:
          throw new Error(`未知的模块ID: ${moduleId}`);
      }

      // 记录加载统计
      const loadTime = performance.now() - startTime;
      this.updateLoadStats(moduleId, loadTime, false);

      // 发送加载成功事件
      moduleEventBus.emit(EventType.MODULE_LOADED, {
        sourceModule: moduleId,
        targetModule: 'broadcast',
        priority: EventPriority.NORMAL,
        payload: {
          moduleId,
          loadTime,
          timestamp: new Date(),
        },
      });

      return moduleComponent;
    } catch (error) {
      // 记录加载错误
      this.updateLoadStats(moduleId, performance.now() - startTime, true);

      // 发送加载错误事件
      moduleEventBus.emit(EventType.MODULE_ERROR, {
        sourceModule: moduleId,
        targetModule: 'broadcast',
        priority: EventPriority.HIGH,
        payload: {
          moduleId,
          error: error instanceof Error ? error.message : String(error),
          timestamp: new Date(),
        },
      });

      throw error;
    }
  }

  /**
   * 更新加载统计
   */
  private updateLoadStats(moduleId: ModuleId, loadTime: number, isError: boolean) {
    let stats = this.loadStats.get(moduleId);

    if (!stats) {
      stats = {
        moduleId,
        loadTime: 0,
        retryCount: 0,
        lastLoadTime: new Date(),
        totalLoads: 0,
        errorCount: 0,
        averageLoadTime: 0,
      };
      this.loadStats.set(moduleId, stats);
    }

    stats.lastLoadTime = new Date();
    stats.totalLoads++;

    if (isError) {
      stats.errorCount++;
    } else {
      stats.loadTime = loadTime;
      stats.averageLoadTime =
        (stats.averageLoadTime * (stats.totalLoads - 1) + loadTime) / stats.totalLoads;
    }

    // 更新模块健康状态
    const health = moduleIsolationManager.getModuleHealth(moduleId);
    if (health) {
      health.performance.loadTime = loadTime;
      health.lastCheck = new Date();

      if (isError) {
        health.errorCount++;
        health.status = ModuleStatus.ERROR;
      } else {
        health.status = ModuleStatus.HEALTHY;
      }
    }
  }

  /**
   * 获取模块加载统计
   */
  getLoadStats(moduleId: ModuleId): ModuleLoadStats | undefined {
    return this.loadStats.get(moduleId);
  }

  /**
   * 获取所有加载统计
   */
  getAllLoadStats(): Map<ModuleId, ModuleLoadStats> {
    return new Map(this.loadStats);
  }

  /**
   * 添加到预加载队列
   */
  addToPreloadQueue(moduleId: ModuleId) {
    if (!this.preloadQueue.includes(moduleId)) {
      this.preloadQueue.push(moduleId);
    }
  }

  /**
   * 清理缓存
   */
  clearCache(moduleId?: ModuleId) {
    if (moduleId) {
      this.loadedModules.delete(moduleId);
      this.loadingPromises.delete(moduleId);
    } else {
      this.loadedModules.clear();
      this.loadingPromises.clear();
    }
  }
}

// 单例实例
const moduleLazyLoadManager = ModuleLazyLoadManager.getInstance();

/**
 * 默认加载组件
 */
const DefaultLoadingComponent: React.FC = () => (
  <div className="module-loading">
    <div className="loading-spinner"></div>
    <p>模块加载中...</p>

    <style jsx>{`
      .module-loading {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 200px;
        padding: 2rem;
        color: white;
      }

      .loading-spinner {
        width: 40px;
        height: 40px;
        border: 4px solid rgba(255, 255, 255, 0.3);
        border-top: 4px solid #4caf50;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-bottom: 1rem;
      }

      @keyframes spin {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }

      .module-loading p {
        margin: 0;
        color: rgba(255, 255, 255, 0.8);
      }
    `}</style>
  </div>
);

/**
 * 模块懒加载组件
 */
export const ModuleLazyLoader: React.FC<ModuleLoadConfig> = ({
  moduleId,
  moduleName,
  loadTimeout = 10000,
  retryAttempts = 3,
  retryDelay = 1000,
  preload = false,
  fallbackComponent,
  loadingComponent: LoadingComponent = DefaultLoadingComponent,
  onLoadStart,
  onLoadSuccess,
  onLoadError,
  onLoadTimeout,
}) => {
  const [loadingStatus, setLoadingStatus] = useState<LoadingStatus>(LoadingStatus.IDLE);
  const [retryCount, setRetryCount] = useState(0);
  const [LazyComponent, setLazyComponent] = useState<ComponentType<any> | null>(null);

  useEffect(() => {
    // 如果启用预加载，添加到预加载队列
    if (preload) {
      moduleLazyLoadManager.addToPreloadQueue(moduleId);
    }
  }, [moduleId, preload]);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    let isCancelled = false;

    const loadModule = async () => {
      if (isCancelled) return;

      setLoadingStatus(LoadingStatus.LOADING);
      onLoadStart?.();

      // 设置加载超时
      timeoutId = setTimeout(() => {
        if (!isCancelled) {
          setLoadingStatus(LoadingStatus.TIMEOUT);
          onLoadTimeout?.();
        }
      }, loadTimeout);

      try {
        const moduleComponent = await moduleLazyLoadManager.loadModuleComponent(moduleId);

        if (!isCancelled) {
          clearTimeout(timeoutId);
          setLazyComponent(() => moduleComponent);
          setLoadingStatus(LoadingStatus.LOADED);
          onLoadSuccess?.();
        }
      } catch (error) {
        if (!isCancelled) {
          clearTimeout(timeoutId);
          setLoadingStatus(LoadingStatus.ERROR);
          onLoadError?.(error as Error);

          // 自动重试
          if (retryCount < retryAttempts) {
            setTimeout(
              () => {
                if (!isCancelled) {
                  setRetryCount(prev => prev + 1);
                  loadModule();
                }
              },
              retryDelay * Math.pow(2, retryCount)
            ); // 指数退避
          }
        }
      }
    };

    loadModule();

    return () => {
      isCancelled = true;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [moduleId, retryCount]);

  // 渲染加载状态
  if (loadingStatus === LoadingStatus.LOADING) {
    return <LoadingComponent />;
  }

  // 渲染错误状态
  if (loadingStatus === LoadingStatus.ERROR || loadingStatus === LoadingStatus.TIMEOUT) {
    const errorMessage =
      loadingStatus === LoadingStatus.TIMEOUT
        ? `模块 ${moduleName} 加载超时`
        : `模块 ${moduleName} 加载失败`;

    return (
      <div className="module-load-error">
        <div className="error-content">
          <div className="error-icon">⚠️</div>
          <h3>{errorMessage}</h3>
          <p>
            重试次数: {retryCount}/{retryAttempts}
          </p>

          {retryCount >= retryAttempts && (
            <button
              onClick={() => {
                setRetryCount(0);
                setLoadingStatus(LoadingStatus.IDLE);
              }}
              className="retry-button"
            >
              重新加载
            </button>
          )}
        </div>

        <style jsx>{`
          .module-load-error {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 200px;
            padding: 2rem;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 12px;
            backdrop-filter: blur(10px);
          }

          .error-content {
            text-align: center;
            color: white;
          }

          .error-icon {
            font-size: 3rem;
            margin-bottom: 1rem;
          }

          .error-content h3 {
            margin: 0 0 0.5rem 0;
            color: #ff6b6b;
          }

          .error-content p {
            margin: 0 0 1rem 0;
            color: rgba(255, 255, 255, 0.8);
          }

          .retry-button {
            padding: 0.5rem 1rem;
            background: #4caf50;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            transition: background 0.2s;
          }

          .retry-button:hover {
            background: #45a049;
          }
        `}</style>
      </div>
    );
  }

  // 渲染加载成功的组件
  if (loadingStatus === LoadingStatus.LOADED && LazyComponent) {
    return (
      <ModuleErrorBoundary
        moduleId={moduleId}
        moduleName={moduleName}
        fallbackComponent={fallbackComponent ? React.createElement(fallbackComponent) : undefined}
        enableRetry={true}
        maxRetries={3}
        retryDelay={1000}
      >
        <LazyComponent />
      </ModuleErrorBoundary>
    );
  }

  return <LoadingComponent />;
};

export default ModuleLazyLoader;
