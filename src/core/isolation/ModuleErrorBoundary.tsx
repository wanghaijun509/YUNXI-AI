/**
 * 云夕AI平台 - 模块错误边界组件
 * 提供模块级别的错误隔离和故障恢复能力
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ModuleId, moduleIsolationManager, ModuleStatus } from './ModuleIsolationArchitecture';
import { moduleEventBus, EventType, EventPriority } from '../communication/ModuleEventBus';

// 错误边界属性接口
interface ModuleErrorBoundaryProps {
  moduleId: ModuleId;
  moduleName: string;
  fallbackComponent?: ReactNode;
  enableRetry?: boolean;
  maxRetries?: number;
  retryDelay?: number;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  onRecovery?: () => void;
  children: ReactNode;
}

// 错误边界状态接口
interface ModuleErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  retryCount: number;
  isRetrying: boolean;
  lastErrorTime: Date | null;
}

// 错误类型枚举
enum ErrorType {
  RENDER_ERROR = 'render_error',
  ASYNC_ERROR = 'async_error',
  DEPENDENCY_ERROR = 'dependency_error',
  TIMEOUT_ERROR = 'timeout_error'
}

/**
 * 模块错误边界组件
 */
export class ModuleErrorBoundary extends Component<ModuleErrorBoundaryProps, ModuleErrorBoundaryState> {
  private retryTimer: NodeJS.Timeout | null = null;
  private errorReportTimer: NodeJS.Timeout | null = null;

  constructor(props: ModuleErrorBoundaryProps) {
    super(props);

    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0,
      isRetrying: false,
      lastErrorTime: null
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ModuleErrorBoundaryState> {
    return {
      hasError: true,
      error,
      lastErrorTime: new Date()
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      errorInfo
    });

    // 记录错误信息
    this.recordError(error, errorInfo);

    // 更新模块健康状态
    this.updateModuleHealth(error);

    // 发送错误事件
    this.sendErrorEvent(error, errorInfo);

    // 调用外部错误处理器
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // 启动自动重试（如果启用）
    if (this.props.enableRetry && this.state.retryCount < (this.props.maxRetries || 3)) {
      this.scheduleRetry();
    }
  }

  /**
   * 记录错误信息
   */
  private recordError(error: Error, errorInfo: ErrorInfo) {
    const errorType = this.classifyError(error);
    
    moduleIsolationManager.recordViolation({
      moduleId: this.props.moduleId,
      violationType: 'build',
      severity: this.getErrorSeverity(error),
      description: `模块 ${this.props.moduleName} 发生${errorType}错误: ${error.message}`,
      stackTrace: error.stack
    });

    // 在开发环境中输出详细错误信息
    if (process.env.NODE_ENV === 'development') {
      console.group(`🚨 模块错误边界捕获错误 [${this.props.moduleId}]`);
      console.error('错误:', error);
      console.error('错误信息:', errorInfo);
      console.error('组件堆栈:', errorInfo.componentStack);
      console.groupEnd();
    }
  }

  /**
   * 分类错误类型
   */
  private classifyError(error: Error): ErrorType {
    if (error.message.includes('timeout')) {
      return ErrorType.TIMEOUT_ERROR;
    }
    if (error.message.includes('Cannot resolve module') || error.message.includes('Module not found')) {
      return ErrorType.DEPENDENCY_ERROR;
    }
    if (error.name === 'ChunkLoadError' || error.message.includes('Loading chunk')) {
      return ErrorType.ASYNC_ERROR;
    }
    return ErrorType.RENDER_ERROR;
  }

  /**
   * 获取错误严重程度
   */
  private getErrorSeverity(error: Error): 'low' | 'medium' | 'high' | 'critical' {
    const errorType = this.classifyError(error);
    
    switch (errorType) {
      case ErrorType.DEPENDENCY_ERROR:
        return 'critical';
      case ErrorType.TIMEOUT_ERROR:
        return 'high';
      case ErrorType.ASYNC_ERROR:
        return 'medium';
      case ErrorType.RENDER_ERROR:
      default:
        return 'medium';
    }
  }

  /**
   * 更新模块健康状态
   */
  private updateModuleHealth(error: Error) {
    const health = moduleIsolationManager.getModuleHealth(this.props.moduleId);
    if (health) {
      health.errorCount++;
      health.status = ModuleStatus.ERROR;
      health.lastCheck = new Date();
    }
  }

  /**
   * 发送错误事件
   */
  private sendErrorEvent(error: Error, errorInfo: ErrorInfo) {
    moduleEventBus.emit(EventType.MODULE_ERROR, {
      sourceModule: this.props.moduleId,
      targetModule: 'broadcast',
      priority: EventPriority.HIGH,
      payload: {
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack
        },
        errorInfo,
        moduleId: this.props.moduleId,
        moduleName: this.props.moduleName,
        timestamp: new Date()
      }
    });
  }

  /**
   * 安排重试
   */
  private scheduleRetry() {
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
    }

    this.setState({ isRetrying: true });

    const delay = (this.props.retryDelay || 1000) * Math.pow(2, this.state.retryCount); // 指数退避

    this.retryTimer = setTimeout(() => {
      this.retry();
    }, delay);
  }

  /**
   * 执行重试
   */
  private retry() {
    this.setState(prevState => ({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: prevState.retryCount + 1,
      isRetrying: false
    }));

    // 发送恢复事件
    moduleEventBus.emit(EventType.MODULE_LOADED, {
      sourceModule: this.props.moduleId,
      targetModule: 'broadcast',
      priority: EventPriority.NORMAL,
      payload: {
        moduleId: this.props.moduleId,
        moduleName: this.props.moduleName,
        retryCount: this.state.retryCount + 1,
        timestamp: new Date()
      }
    });

    // 调用恢复回调
    if (this.props.onRecovery) {
      this.props.onRecovery();
    }
  }

  /**
   * 手动重试
   */
  public manualRetry = () => {
    if (this.state.hasError && !this.state.isRetrying) {
      this.retry();
    }
  };

  /**
   * 重置错误状态
   */
  public reset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0,
      isRetrying: false,
      lastErrorTime: null
    });
  };

  componentWillUnmount() {
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
    }
    if (this.errorReportTimer) {
      clearTimeout(this.errorReportTimer);
    }
  }

  render() {
    if (this.state.hasError) {
      // 如果正在重试，显示加载状态
      if (this.state.isRetrying) {
        return (
          <div className="module-error-boundary retrying">
            <div className="error-content">
              <div className="loading-spinner"></div>
              <h3>模块恢复中...</h3>
              <p>正在尝试恢复 {this.props.moduleName} 模块</p>
              <p>重试次数: {this.state.retryCount}/{this.props.maxRetries || 3}</p>
            </div>
          </div>
        );
      }

      // 如果有自定义降级组件，使用它
      if (this.props.fallbackComponent) {
        return (
          <div className="module-error-boundary custom-fallback">
            {this.props.fallbackComponent}
          </div>
        );
      }

      // 默认错误界面
      return (
        <div className="module-error-boundary error">
          <div className="error-content">
            <div className="error-icon">⚠️</div>
            <h3>模块暂时不可用</h3>
            <p>{this.props.moduleName} 模块遇到了问题</p>
            
            {process.env.NODE_ENV === 'development' && (
              <details className="error-details">
                <summary>错误详情</summary>
                <pre>{this.state.error?.message}</pre>
                <pre>{this.state.error?.stack}</pre>
              </details>
            )}

            <div className="error-actions">
              {this.props.enableRetry && this.state.retryCount < (this.props.maxRetries || 3) && (
                <button 
                  onClick={this.manualRetry}
                  className="retry-button"
                >
                  重试 ({this.state.retryCount}/{this.props.maxRetries || 3})
                </button>
              )}
              
              <button 
                onClick={this.reset}
                className="reset-button"
              >
                重置模块
              </button>
            </div>

            <div className="error-info">
              <small>
                错误时间: {this.state.lastErrorTime?.toLocaleString()}
              </small>
            </div>
          </div>

          <style jsx>{`
            .module-error-boundary {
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
              max-width: 400px;
            }

            .error-icon {
              font-size: 3rem;
              margin-bottom: 1rem;
            }

            .error-content h3 {
              margin: 0 0 0.5rem 0;
              font-size: 1.5rem;
              color: #ff6b6b;
            }

            .error-content p {
              margin: 0 0 1rem 0;
              color: rgba(255, 255, 255, 0.8);
            }

            .error-details {
              margin: 1rem 0;
              text-align: left;
            }

            .error-details pre {
              background: rgba(0, 0, 0, 0.3);
              padding: 0.5rem;
              border-radius: 4px;
              font-size: 0.8rem;
              overflow-x: auto;
            }

            .error-actions {
              display: flex;
              gap: 0.5rem;
              justify-content: center;
              margin: 1rem 0;
            }

            .retry-button, .reset-button {
              padding: 0.5rem 1rem;
              border: none;
              border-radius: 6px;
              cursor: pointer;
              font-size: 0.9rem;
              transition: all 0.2s;
            }

            .retry-button {
              background: #4CAF50;
              color: white;
            }

            .retry-button:hover {
              background: #45a049;
            }

            .reset-button {
              background: #2196F3;
              color: white;
            }

            .reset-button:hover {
              background: #1976D2;
            }

            .error-info {
              margin-top: 1rem;
              color: rgba(255, 255, 255, 0.6);
            }

            .loading-spinner {
              width: 40px;
              height: 40px;
              border: 4px solid rgba(255, 255, 255, 0.3);
              border-top: 4px solid #4CAF50;
              border-radius: 50%;
              animation: spin 1s linear infinite;
              margin: 0 auto 1rem auto;
            }

            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }

            .retrying .error-content h3 {
              color: #4CAF50;
            }
          `}</style>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ModuleErrorBoundary;
