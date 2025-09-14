/**
 * 云夕AI平台 - 模块隔离装饰器和高阶组件
 * 提供完整的模块隔离、监控和故障恢复能力
 */

import React, { ComponentType, useEffect, useState, useRef } from 'react';
import {
  ModuleId,
  EnterpriseModuleIsolationManager,
  IsolationLevel,
} from './ModuleIsolationArchitecture';
import { moduleEventBus, EventType, EventPriority } from '../communication/ModuleEventBus';
import ModuleErrorBoundary from './ModuleErrorBoundary';
import ModuleLazyLoader from './ModuleLazyLoader';

// 隔离配置接口
interface IsolationConfig {
  moduleId: ModuleId;
  moduleName: string;
  isolationLevel?: IsolationLevel;
  enableErrorBoundary?: boolean;
  enableLazyLoading?: boolean;
  enablePerformanceMonitoring?: boolean;
  enableDependencyChecking?: boolean;
  fallbackComponent?: ComponentType;
  loadingComponent?: ComponentType;
  maxRetries?: number;
  retryDelay?: number;
}

// 性能监控Hook
const usePerformanceMonitoring = (moduleId: ModuleId, enabled: boolean) => {
  const mountTimeRef = useRef<number>(0);
  const renderCountRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled) return;

    mountTimeRef.current = performance.now();

    return () => {
      const unmountTime = performance.now();
      const totalMountTime = unmountTime - mountTimeRef.current;

      // 更新性能指标
      const moduleIsolationManager = EnterpriseModuleIsolationManager.getInstance();
      moduleIsolationManager.updateModulePerformance(moduleId, {
        renderTime: totalMountTime / renderCountRef.current || 0,
      });
    };
  }, [moduleId, enabled]);

  useEffect(() => {
    if (enabled) {
      renderCountRef.current++;
    }
  });
};

// 依赖检查Hook
const useDependencyChecking = (moduleId: ModuleId, enabled: boolean) => {
  useEffect(() => {
    if (!enabled) return;

    // 检查模块配置
    const moduleIsolationManager = EnterpriseModuleIsolationManager.getInstance();
    const config = moduleIsolationManager.getModuleConfig(moduleId);
    if (!config) {
      console.warn(`模块 ${moduleId} 未注册隔离配置`);
      return;
    }

    // 发送模块加载事件
    moduleEventBus.emit(EventType.MODULE_LOADED, {
      sourceModule: moduleId,
      targetModule: 'broadcast',
      priority: EventPriority.NORMAL,
      payload: {
        moduleId,
        timestamp: new Date(),
        config,
      },
    });

    return () => {
      // 发送模块卸载事件
      moduleEventBus.emit(EventType.MODULE_UNLOADED, {
        sourceModule: moduleId,
        targetModule: 'broadcast',
        priority: EventPriority.NORMAL,
        payload: {
          moduleId,
          timestamp: new Date(),
        },
      });
    };
  }, [moduleId, enabled]);
};

/**
 * 模块隔离容器组件
 */
const ModuleIsolationContainer: React.FC<{
  config: IsolationConfig;
  children: React.ReactNode;
}> = ({ config, children }) => {
  const {
    moduleId,
    moduleName,
    enablePerformanceMonitoring = true,
    enableDependencyChecking = true,
  } = config;

  // 启用性能监控
  usePerformanceMonitoring(moduleId, enablePerformanceMonitoring);

  // 启用依赖检查
  useDependencyChecking(moduleId, enableDependencyChecking);

  return (
    <div
      className="module-isolation-container"
      data-module-id={moduleId}
      data-module-name={moduleName}
      data-isolation-level={config.isolationLevel}
    >
      {children}

      <style jsx>{`
        .module-isolation-container {
          isolation: isolate;
          contain: layout style paint;
          position: relative;
        }

        .module-isolation-container::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          pointer-events: none;
          z-index: -1;
        }

        /* 开发环境下的可视化边界 */
        ${process.env.NODE_ENV === 'development'
          ? `
          .module-isolation-container {
            border: 1px dashed rgba(33, 150, 243, 0.3);
            position: relative;
          }

          .module-isolation-container::after {
            content: '${moduleName}';
            position: absolute;
            top: -1px;
            left: -1px;
            background: rgba(33, 150, 243, 0.8);
            color: white;
            font-size: 10px;
            padding: 2px 6px;
            border-radius: 0 0 4px 0;
            pointer-events: none;
            z-index: 1000;
          }
        `
          : ''}
      `}</style>
    </div>
  );
};

/**
 * 创建隔离模块的高阶组件
 */
export function withModuleIsolation<P extends object>(
  Component: ComponentType<P>,
  config: IsolationConfig
) {
  const IsolatedComponent = React.forwardRef<any, P>((props, ref) => {
    const {
      moduleId,
      moduleName,
      enableErrorBoundary = true,
      enableLazyLoading = false,
      fallbackComponent,
      loadingComponent,
      maxRetries = 3,
      retryDelay = 1000,
    } = config;

    // 如果启用懒加载，使用懒加载组件
    if (enableLazyLoading) {
      return (
        <ModuleLazyLoader
          moduleId={moduleId}
          moduleName={moduleName}
          fallbackComponent={fallbackComponent}
          loadingComponent={loadingComponent}
          retryAttempts={maxRetries}
          retryDelay={retryDelay}
        />
      );
    }

    // 包装组件
    let WrappedComponent = (
      <ModuleIsolationContainer config={config}>
        <Component {...(props as P)} ref={ref} />
      </ModuleIsolationContainer>
    );

    // 如果启用错误边界，使用错误边界包装
    if (enableErrorBoundary) {
      WrappedComponent = (
        <ModuleErrorBoundary
          moduleId={moduleId}
          moduleName={moduleName}
          fallbackComponent={fallbackComponent ? React.createElement(fallbackComponent) : undefined}
          enableRetry={true}
          maxRetries={maxRetries}
          retryDelay={retryDelay}
        >
          {WrappedComponent}
        </ModuleErrorBoundary>
      );
    }

    return WrappedComponent;
  });

  IsolatedComponent.displayName = `withModuleIsolation(${config.moduleName})`;
  return IsolatedComponent;
}

/**
 * 严格隔离装饰器
 */
export function withStrictIsolation<P extends object>(
  Component: ComponentType<P>,
  moduleId: ModuleId,
  moduleName: string
) {
  return withModuleIsolation(Component, {
    moduleId,
    moduleName,
    isolationLevel: IsolationLevel.STRICT,
    enableErrorBoundary: true,
    enableLazyLoading: false,
    enablePerformanceMonitoring: true,
    enableDependencyChecking: true,
    maxRetries: 3,
    retryDelay: 1000,
  });
}

/**
 * 懒加载隔离装饰器
 */
export function withLazyIsolation<P extends object>(
  Component: ComponentType<P>,
  moduleId: ModuleId,
  moduleName: string
) {
  return withModuleIsolation(Component, {
    moduleId,
    moduleName,
    isolationLevel: IsolationLevel.MODERATE,
    enableErrorBoundary: true,
    enableLazyLoading: true,
    enablePerformanceMonitoring: true,
    enableDependencyChecking: true,
    maxRetries: 3,
    retryDelay: 1000,
  });
}

/**
 * 模块隔离Hook
 */
export function useModuleIsolation(moduleId: ModuleId) {
  const moduleIsolationManager = EnterpriseModuleIsolationManager.getInstance();
  const [moduleHealth, setModuleHealth] = useState(() =>
    moduleIsolationManager.getModuleHealth(moduleId)
  );
  const [violations, setViolations] = useState<any[]>([]);

  useEffect(() => {
    // 监听模块健康状态更新
    const handleHealthUpdate = (data: any) => {
      if (data.moduleId === moduleId) {
        setModuleHealth(data.health);
      }
    };

    // 监听隔离违规
    const handleViolation = (violation: any) => {
      if (violation.moduleId === moduleId) {
        setViolations(prev => [...prev, violation]);
      }
    };

    moduleIsolationManager.on('module:health:update', handleHealthUpdate);
    moduleIsolationManager.on('isolation:violation', handleViolation);

    return () => {
      moduleIsolationManager.off('module:health:update', handleHealthUpdate);
      moduleIsolationManager.off('isolation:violation', handleViolation);
    };
  }, [moduleId, moduleIsolationManager]);

  // 发送模块事件
  const sendEvent = (eventType: EventType, payload: any, targetModule?: ModuleId | 'broadcast') => {
    return moduleEventBus.emit(eventType, {
      sourceModule: moduleId,
      targetModule: targetModule || 'broadcast',
      payload,
      priority: EventPriority.NORMAL,
    });
  };

  // 监听模块事件
  const addEventListener = (eventType: EventType, handler: (event: any) => void) => {
    return moduleEventBus.addModuleListener({
      moduleId,
      eventType,
      handler,
    });
  };

  // 移除事件监听器
  const removeEventListener = (listenerId: string) => {
    return moduleEventBus.removeModuleListener(listenerId);
  };

  // 检查依赖访问权限
  const checkDependencyAccess = (dependencyPath: string) => {
    return moduleIsolationManager.checkDependencyAccess(moduleId, dependencyPath);
  };

  // 检查通信权限
  const checkCommunicationPermission = (targetModule: ModuleId) => {
    return moduleIsolationManager.checkCommunicationPermission(moduleId, targetModule);
  };

  return {
    moduleHealth,
    violations,
    sendEvent,
    addEventListener,
    removeEventListener,
    checkDependencyAccess,
    checkCommunicationPermission,
  };
}

/**
 * 模块通信Hook
 */
export function useModuleCommunication(moduleId: ModuleId) {
  const { sendEvent, addEventListener, removeEventListener } = useModuleIsolation(moduleId);

  // 发送数据请求
  const requestData = (targetModule: ModuleId, requestType: string, data?: any) => {
    return sendEvent(
      EventType.DATA_REQUEST,
      {
        requestType,
        data,
        timestamp: new Date(),
      },
      targetModule
    );
  };

  // 发送数据响应
  const respondData = (targetModule: ModuleId, responseType: string, data: any) => {
    return sendEvent(
      EventType.DATA_RESPONSE,
      {
        responseType,
        data,
        timestamp: new Date(),
      },
      targetModule
    );
  };

  // 发送UI更新通知
  const notifyUIUpdate = (updateType: string, data: any) => {
    return sendEvent(EventType.UI_UPDATE, {
      updateType,
      data,
      timestamp: new Date(),
    });
  };

  // 发送用户操作事件
  const notifyUserAction = (actionType: string, data: any) => {
    return sendEvent(EventType.USER_ACTION, {
      actionType,
      data,
      timestamp: new Date(),
    });
  };

  return {
    requestData,
    respondData,
    notifyUIUpdate,
    notifyUserAction,
    addEventListener,
    removeEventListener,
  };
}

export default {
  withModuleIsolation,
  withStrictIsolation,
  withLazyIsolation,
  useModuleIsolation,
  useModuleCommunication,
};
