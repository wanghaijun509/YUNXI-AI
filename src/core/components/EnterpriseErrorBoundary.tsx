/**
 * 云夕AI平台 - 企业级错误边界组件
 * 捕获并处理组件错误，防止整个应用崩溃
 */

'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCw, Home, Bug, Copy } from 'lucide-react';
import { eventBus, ErrorOccurredEvent } from '@/core/events/EventBus';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  componentName?: string;
  isolationLevel?: 'component' | 'section' | 'page';
  enableRecovery?: boolean;
  maxRetries?: number;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  retryCount: number;
  errorId: string;
}

export class EnterpriseErrorBoundary extends Component<Props, State> {
  private errorReportingEnabled = process.env.NODE_ENV === 'production';

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      retryCount: 0,
      errorId: '',
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    const errorId = `ERR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return {
      hasError: true,
      error,
      errorId,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('EnterpriseErrorBoundary caught an error:', error, errorInfo);

    this.setState({
      error,
      errorInfo,
    });

    // 发送错误事件到事件总线
    eventBus.emit(
      new ErrorOccurredEvent(
        error,
        this.props.componentName,
        `ErrorBoundary-${this.props.componentName || 'Unknown'}`
      )
    );

    // 调用外部错误处理函数
    this.props.onError?.(error, errorInfo);

    // 错误上报（生产环境）
    if (this.errorReportingEnabled) {
      this.reportError(error, errorInfo);
    }
  }

  private reportError = async (error: Error, errorInfo: ErrorInfo) => {
    try {
      const errorReport = {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        componentName: this.props.componentName,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        errorId: this.state.errorId,
      };

      console.log('Error report:', errorReport);
    } catch (reportingError) {
      console.error('Failed to report error:', reportingError);
    }
  };

  handleRetry = () => {
    const maxRetries = this.props.maxRetries || 3;

    if (this.state.retryCount < maxRetries) {
      this.setState(prevState => ({
        hasError: false,
        error: undefined,
        errorInfo: undefined,
        retryCount: prevState.retryCount + 1,
      }));
    }
  };

  handleReset = () => {
    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      retryCount: 0,
      errorId: '',
    });
  };

  copyErrorDetails = () => {
    if (this.state.error && this.state.errorInfo) {
      const errorDetails = `
错误ID: ${this.state.errorId}
组件: ${this.props.componentName || 'Unknown'}
错误信息: ${this.state.error.message}
错误堆栈: ${this.state.error.stack}
组件堆栈: ${this.state.errorInfo.componentStack}
时间: ${new Date().toISOString()}
      `.trim();

      navigator.clipboard.writeText(errorDetails);
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const maxRetries = this.props.maxRetries || 3;
      const canRetry = this.props.enableRecovery !== false && this.state.retryCount < maxRetries;

      const containerClass =
        this.props.isolationLevel === 'component'
          ? 'p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800'
          : 'min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20';

      return (
        <div className={containerClass}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`max-w-md w-full mx-4 p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl ${
              this.props.isolationLevel === 'component' ? 'max-w-sm p-4' : ''
            }`}
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2 }}
                className="w-16 h-16 mx-auto mb-4 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center"
              >
                <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
              </motion.div>

              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {this.props.isolationLevel === 'component' ? '组件错误' : '出现了一些问题'}
              </h2>

              <p className="text-gray-600 dark:text-gray-300 mb-4">
                {this.props.componentName && `${this.props.componentName} 组件`}
                遇到了意外错误。
                {canRetry ? '请尝试重试。' : '已达到最大重试次数。'}
              </p>

              <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">
                错误ID: {this.state.errorId}
              </p>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mb-6 text-left">
                  <summary className="cursor-pointer text-sm text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-2">
                    <Bug className="w-4 h-4" />
                    错误详情 (开发模式)
                  </summary>
                  <div className="relative">
                    <pre className="text-xs bg-gray-100 dark:bg-gray-700 p-3 rounded overflow-auto max-h-32">
                      {this.state.error.toString()}
                      {this.state.errorInfo?.componentStack}
                    </pre>
                    <button
                      onClick={this.copyErrorDetails}
                      className="absolute top-2 right-2 p-1 bg-gray-200 dark:bg-gray-600 rounded hover:bg-gray-300 dark:hover:bg-gray-500"
                      title="复制错误详情"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </details>
              )}

              <div className="flex gap-3 justify-center">
                {canRetry && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={this.handleRetry}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                    重试 ({maxRetries - this.state.retryCount})
                  </motion.button>
                )}

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={this.handleReset}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  重置
                </motion.button>

                {this.props.isolationLevel !== 'component' && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => (window.location.href = '/')}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                  >
                    <Home className="w-4 h-4" />
                    返回首页
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}
