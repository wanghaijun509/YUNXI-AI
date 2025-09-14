/**
 * 云夕AI平台 - 模块包装器组件
 * 提供模块的加载、错误处理、懒加载等功能
 */

'use client';

import React, {
  Suspense,
  useEffect,
  useState,
  useCallback,
  ErrorInfo,
  ReactNode,
  ComponentType,
} from 'react';
import { ModuleHOCProps, ModuleStatus } from '@/types/module';
import { globalModuleManager } from '@/utils/module-manager';
import { globalCommunication, MODULE_EVENTS } from '@/utils/module-communication';

// 默认加载组件
const DefaultLoadingComponent: React.FC = () => (
  <div className="flex items-center justify-center p-8">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
    <span className="ml-3 text-gray-600">模块加载中...</span>
  </div>
);

// 默认错误边界组件
const DefaultErrorBoundary: React.FC<{ error: Error; retry: () => void }> = ({ error, retry }) => (
  <div className="flex flex-col items-center justify-center p-8 bg-red-50 border border-red-200 rounded-lg">
    <div className="text-red-600 mb-4">
      <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d={`M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4
            c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z`}
        />
      </svg>
    </div>
    <h3 className="text-lg font-semibold text-red-800 mb-2">模块加载失败</h3>
    <p className="text-red-600 text-center mb-4">{error.message}</p>
    <button
      onClick={retry}
      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
    >
      重试
    </button>
  </div>
);

// 错误边界类组件
class ModuleErrorBoundary extends React.Component<
  {
    children: ReactNode;
    fallback: ComponentType<{ error: Error; retry: () => void }>;
    onError?: (error: Error) => void;
    moduleId: string;
  },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: {
    children: ReactNode;
    fallback: ComponentType<{ error: Error; retry: () => void }>;
    onError?: (error: Error) => void;
    moduleId: string;
  }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`模块 ${this.props.moduleId} 运行时错误:`, error, errorInfo);

    // 发送错误事件
    globalCommunication.emit({
      type: MODULE_EVENTS.ERROR,
      source: this.props.moduleId,
      data: { error: error.message, errorInfo },
      timestamp: Date.now(),
    });

    if (this.props.onError) {
      this.props.onError(error);
    }
  }

  retry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      const FallbackComponent = this.props.fallback;
      return <FallbackComponent error={this.state.error} retry={this.retry} />;
    }

    return this.props.children;
  }
}

/**
 * 模块包装器组件
 */
export const ModuleWrapper: React.FC<ModuleHOCProps & { children?: ReactNode }> = ({
  moduleId,
  fallback,
  errorBoundary: ErrorBoundaryComponent = DefaultErrorBoundary,
  loadingComponent: LoadingComponent = DefaultLoadingComponent,
  onLoad,
  onError,
  children,
}) => {
  const [moduleStatus, setModuleStatus] = useState<ModuleStatus>(ModuleStatus.UNLOADED);
  const [ModuleComponent, setModuleComponent] = useState<ComponentType<
    Record<string, unknown>
  > | null>(null);
  const [error, setError] = useState<Error | null>(null);

  // 加载模块
  const loadModule = useCallback(async () => {
    try {
      setModuleStatus(ModuleStatus.LOADING);
      setError(null);

      const instance = await globalModuleManager.loadModule(moduleId);

      if (instance && instance.component) {
        setModuleComponent(() => instance.component!);
        setModuleStatus(ModuleStatus.LOADED);
        onLoad?.();
      } else {
        throw new Error(`模块 ${moduleId} 没有提供组件或加载失败`);
      }
    } catch (err) {
      const error = err as Error;
      setError(error);
      setModuleStatus(ModuleStatus.ERROR);
      onError?.(error);
    }
  }, [moduleId, onLoad, onError]);

  // 重试加载
  const retryLoad = useCallback(() => {
    loadModule();
  }, [loadModule]);

  // 监听模块状态变化
  useEffect(() => {
    const handleModuleEvent = (event: {
      type: string;
      data?: { moduleId: string; error?: string };
    }) => {
      if (event.data?.moduleId === moduleId) {
        switch (event.type) {
          case MODULE_EVENTS.LOADED:
            setModuleStatus(ModuleStatus.LOADED);
            break;
          case MODULE_EVENTS.UNLOADED:
            setModuleStatus(ModuleStatus.UNLOADED);
            setModuleComponent(null);
            break;
          case MODULE_EVENTS.ERROR:
            setModuleStatus(ModuleStatus.ERROR);
            setError(new Error(event.data.error));
            break;
        }
      }
    };

    globalCommunication.on(MODULE_EVENTS.LOADED, handleModuleEvent);
    globalCommunication.on(MODULE_EVENTS.UNLOADED, handleModuleEvent);
    globalCommunication.on(MODULE_EVENTS.ERROR, handleModuleEvent);

    return () => {
      globalCommunication.off(MODULE_EVENTS.LOADED, handleModuleEvent);
      globalCommunication.off(MODULE_EVENTS.UNLOADED, handleModuleEvent);
      globalCommunication.off(MODULE_EVENTS.ERROR, handleModuleEvent);
    };
  }, [moduleId]);

  // 初始化时检查模块状态
  useEffect(() => {
    const currentStatus = globalModuleManager.getModuleStatus(moduleId);
    setModuleStatus(currentStatus);

    if (currentStatus === ModuleStatus.LOADED) {
      const instance = globalModuleManager.registry.get(moduleId);
      if (instance?.component) {
        setModuleComponent(() => instance.component!);
      }
    } else if (currentStatus === ModuleStatus.UNLOADED) {
      loadModule();
    }
  }, [moduleId, loadModule]);

  // 渲染逻辑
  const renderContent = () => {
    switch (moduleStatus) {
      case ModuleStatus.LOADING:
        return <LoadingComponent />;

      case ModuleStatus.ERROR:
        if (error) {
          return <ErrorBoundaryComponent error={error} retry={retryLoad} />;
        }
        return <ErrorBoundaryComponent error={new Error('未知错误')} retry={retryLoad} />;

      case ModuleStatus.LOADED:
        if (ModuleComponent) {
          return <ModuleComponent />;
        }
        return <ErrorBoundaryComponent error={new Error('模块组件未找到')} retry={retryLoad} />;

      case ModuleStatus.DISABLED:
        return fallback || <div className="p-4 text-gray-500">模块已禁用</div>;

      default:
        return <LoadingComponent />;
    }
  };

  return (
    <ModuleErrorBoundary moduleId={moduleId} fallback={ErrorBoundaryComponent} onError={onError}>
      <Suspense fallback={<LoadingComponent />}>
        {renderContent()}
        {children}
      </Suspense>
    </ModuleErrorBoundary>
  );
};

/**
 * 创建懒加载模块的HOC
 */
export function withLazyModule<P extends object>(
  moduleId: string,
  options?: {
    fallback?: ReactNode;
    errorBoundary?: ComponentType<{ error: Error; retry: () => void }>;
    loadingComponent?: ComponentType;
  }
) {
  return function LazyModuleHOC(WrappedComponent: ComponentType<P>) {
    const LazyModuleComponent: React.FC<P> = props => {
      return (
        <ModuleWrapper
          moduleId={moduleId}
          fallback={options?.fallback}
          errorBoundary={options?.errorBoundary}
          loadingComponent={options?.loadingComponent}
        >
          <WrappedComponent {...props} />
        </ModuleWrapper>
      );
    };

    LazyModuleComponent.displayName = `LazyModule(${moduleId})`;
    return LazyModuleComponent;
  };
}

/**
 * 模块容器组件
 */
export const ModuleContainer: React.FC<{
  modules: string[];
  layout?: 'grid' | 'flex' | 'stack';
  spacing?: number;
  className?: string;
  fallback?: ReactNode;
  errorBoundary?: ComponentType<{ error: Error; retry: () => void }>;
}> = ({ modules, layout = 'stack', spacing = 4, className = '', fallback, errorBoundary }) => {
  const layoutClasses = {
    grid: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    flex: 'flex flex-wrap',
    stack: 'space-y-4',
  };

  const spacingClass = `gap-${spacing}`;

  return (
    <div className={`${layoutClasses[layout]} ${spacingClass} ${className}`}>
      {modules.map(moduleId => (
        <ModuleWrapper
          key={moduleId}
          moduleId={moduleId}
          fallback={fallback}
          errorBoundary={errorBoundary}
        />
      ))}
    </div>
  );
};

export default ModuleWrapper;
