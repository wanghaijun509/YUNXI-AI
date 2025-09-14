/**
 * 云夕AI平台 - 错误边界组件
 * 捕获和处理React组件树中的JavaScript错误
 */

'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { container, SERVICE_IDENTIFIERS } from '@/core/di/Container';
import type { IBrowserService } from '@/core/services/BrowserService';
import type { IEnvironmentService } from '@/core/services/EnvironmentService';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  resetOnPropsChange?: boolean;
  resetKeys?: Array<string | number>;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
}

/**
 * 错误边界组件
 * 用于捕获子组件中的错误并显示友好的错误界面
 */
export class ErrorBoundary extends Component<Props, State> {
  private resetTimeoutId: number | null = null;
  private browserService: IBrowserService | null = null;
  private environmentService: IEnvironmentService | null = null;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    };

    // 初始化服务
    try {
      this.browserService = container.resolve<IBrowserService>(SERVICE_IDENTIFIERS.BROWSER_SERVICE);
      this.environmentService = container.resolve<IEnvironmentService>(
        SERVICE_IDENTIFIERS.ENVIRONMENT_SERVICE
      );
    } catch (error) {
      console.warn('Services not available in ErrorBoundary');
    }
  }

  componentWillUnmount() {
    // 清理定时器，防止内存泄漏
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
      this.resetTimeoutId = null;
    }
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // 更新state以显示错误UI
    return {
      hasError: true,
      error,
      errorId: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // 记录错误信息
    this.setState({
      error,
      errorInfo,
    });

    // 调用错误回调
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // 在开发环境中打印详细错误信息
    const isDevelopment = this.environmentService?.isDevelopment() ?? true;
    const isProduction = this.environmentService?.isProduction() ?? false;

    if (isDevelopment) {
      console.group('🚨 ErrorBoundary 捕获到错误');
      console.error('错误:', error);
      console.error('错误信息:', errorInfo);
      console.error('组件堆栈:', errorInfo.componentStack);
      console.groupEnd();
    }

    // 发送错误到监控服务（生产环境）
    if (isProduction) {
      this.reportErrorToService(error, errorInfo);
    }
  }

  componentDidUpdate(prevProps: Props) {
    const { resetOnPropsChange, resetKeys } = this.props;
    const { hasError } = this.state;

    // 如果有错误且启用了props变化重置
    if (hasError && resetOnPropsChange) {
      // 检查resetKeys是否发生变化
      if (resetKeys && prevProps.resetKeys) {
        const hasResetKeyChanged = resetKeys.some(
          (key, index) => key !== prevProps.resetKeys![index]
        );

        if (hasResetKeyChanged) {
          this.resetErrorBoundary();
        }
      }
    }
  }

  /**
   * 重置错误边界
   */
  resetErrorBoundary = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    });
  };

  /**
   * 自动重置错误边界（延迟执行）
   */
  autoResetErrorBoundary = (delay: number = 5000) => {
    if (this.resetTimeoutId) {
      this.browserService?.clearTimeout(this.resetTimeoutId);
    }

    if (this.browserService?.isBrowser()) {
      this.resetTimeoutId = this.browserService.setTimeout(() => {
        this.resetErrorBoundary();
      }, delay);
    }
  };

  /**
   * 报告错误到监控服务
   */
  private reportErrorToService(error: Error, errorInfo: ErrorInfo) {
    // 这里可以集成错误监控服务，如Sentry、LogRocket等
    const errorReport = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: this.browserService?.getUserAgent() ?? 'Unknown',
      url: this.browserService?.getCurrentUrl() ?? 'SSR',
      errorId: this.state.errorId,
    };

    // 发送到监控服务
    console.log('错误报告:', errorReport);

    // 示例：发送到API端点
    // fetch('/api/errors', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(errorReport),
    // }).catch(console.error);
  }

  render() {
    if (this.state.hasError) {
      // 如果提供了自定义fallback，使用它
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // 默认错误UI
      return (
        <div
          style={{
            padding: '2rem',
            margin: '1rem',
            border: '2px solid #ef4444',
            borderRadius: '8px',
            backgroundColor: '#fef2f2',
            color: '#dc2626',
            fontFamily: 'Arial, sans-serif',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <div
              style={{
                width: '24px',
                height: '24px',
                backgroundColor: '#ef4444',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                marginRight: '0.5rem',
              }}
            >
              !
            </div>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>组件渲染错误</h3>
          </div>

          <p style={{ margin: '0 0 1rem 0', lineHeight: '1.5' }}>
            抱歉，这个组件遇到了一个错误。我们已经记录了这个问题。
          </p>

          {(this.environmentService?.isDevelopment() ?? true) && this.state.error && (
            <details style={{ marginBottom: '1rem' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>
                错误详情 (开发模式)
              </summary>
              <pre
                style={{
                  marginTop: '0.5rem',
                  padding: '1rem',
                  backgroundColor: '#fee2e2',
                  borderRadius: '4px',
                  fontSize: '0.875rem',
                  overflow: 'auto',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {this.state.error.message}
                {'\n\n'}
                {this.state.error.stack}
              </pre>
            </details>
          )}

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={this.resetErrorBoundary}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#dc2626',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: 'bold',
              }}
            >
              重试
            </button>

            <button
              onClick={() => {
                this.browserService?.reloadPage();
              }}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: 'transparent',
                color: '#dc2626',
                border: '1px solid #dc2626',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.875rem',
              }}
            >
              刷新页面
            </button>
          </div>

          {(this.environmentService?.isDevelopment() ?? true) && (
            <p
              style={{
                marginTop: '1rem',
                fontSize: '0.75rem',
                color: '#6b7280',
                fontStyle: 'italic',
              }}
            >
              错误ID: {this.state.errorId}
            </p>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * 高阶组件：为组件添加错误边界
 */
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;

  return WrappedComponent;
}

/**
 * Hook：在函数组件中使用错误边界
 */
export function useErrorHandler() {
  return (error: Error) => {
    // 抛出错误让最近的错误边界捕获
    throw error;
  };
}

export default ErrorBoundary;
