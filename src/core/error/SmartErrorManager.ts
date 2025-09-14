/**
 * 云夕AI平台 - 智能错误状态管理系统
 * 统一管理错误状态，避免误报和持续显示无关错误
 */

import { EventEmitter } from 'events';

// 错误级别枚举
export enum ErrorLevel {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical',
}

// 错误类型枚举
export enum ErrorType {
  NETWORK = 'network',
  COMPONENT = 'component',
  MODULE = 'module',
  API = 'api',
  SYSTEM = 'system',
}

// 错误状态接口
export interface ErrorState {
  id: string;
  type: ErrorType;
  level: ErrorLevel;
  message: string;
  component?: string;
  timestamp: Date;
  count: number;
  resolved: boolean;
  autoResolve: boolean;
  ttl?: number; // 生存时间（毫秒）
  metadata?: Record<string, any>;
}

// 错误过滤器接口
export interface ErrorFilter {
  level?: ErrorLevel[];
  type?: ErrorType[];
  component?: string[];
  resolved?: boolean;
  maxAge?: number; // 最大年龄（毫秒）
}

/**
 * 智能错误状态管理器
 */
export class SmartErrorManager extends EventEmitter {
  private static instance: SmartErrorManager;
  private errors = new Map<string, ErrorState>();
  private cleanupInterval: NodeJS.Timeout | null = null;
  private maxErrors = 100; // 最大错误数量
  private defaultTTL = 5 * 60 * 1000; // 默认5分钟TTL

  private constructor() {
    super();
    this.startCleanup();
  }

  /**
   * 获取单例实例
   */
  static getInstance(): SmartErrorManager {
    if (!SmartErrorManager.instance) {
      SmartErrorManager.instance = new SmartErrorManager();
    }
    return SmartErrorManager.instance;
  }

  /**
   * 启动清理任务
   */
  private startCleanup() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }

    this.cleanupInterval = setInterval(() => {
      this.cleanupExpiredErrors();
    }, 60000); // 每分钟清理一次
  }

  /**
   * 清理过期错误
   */
  private cleanupExpiredErrors() {
    const now = Date.now();
    const toDelete: string[] = [];

    this.errors.forEach((error, id) => {
      // 清理已解决的错误（超过1分钟）
      if (error.resolved && now - error.timestamp.getTime() > 60000) {
        toDelete.push(id);
        return;
      }

      // 清理过期的错误
      if (error.ttl && now - error.timestamp.getTime() > error.ttl) {
        toDelete.push(id);
        return;
      }

      // 自动解决某些类型的错误
      if (error.autoResolve && now - error.timestamp.getTime() > this.defaultTTL) {
        error.resolved = true;
        this.emit('error:auto-resolved', error);
      }
    });

    toDelete.forEach(id => {
      this.errors.delete(id);
    });

    // 如果错误数量超过限制，删除最旧的错误
    if (this.errors.size > this.maxErrors) {
      const sortedErrors = Array.from(this.errors.entries()).sort(
        ([, a], [, b]) => a.timestamp.getTime() - b.timestamp.getTime()
      );

      const toRemove = sortedErrors.slice(0, this.errors.size - this.maxErrors);
      toRemove.forEach(([id]) => {
        this.errors.delete(id);
      });
    }
  }

  /**
   * 报告错误
   */
  reportError(error: Omit<ErrorState, 'id' | 'timestamp' | 'count' | 'resolved'>): string {
    const errorId = this.generateErrorId(error);
    const existingError = this.errors.get(errorId);

    if (existingError) {
      // 更新现有错误
      existingError.count++;
      existingError.timestamp = new Date();
      existingError.resolved = false;
      this.emit('error:updated', existingError);
      return errorId;
    }

    // 创建新错误
    const newError: ErrorState = {
      ...error,
      id: errorId,
      timestamp: new Date(),
      count: 1,
      resolved: false,
      autoResolve: error.autoResolve ?? true,
      ttl: error.ttl ?? this.defaultTTL,
    };

    this.errors.set(errorId, newError);
    this.emit('error:reported', newError);

    // 在开发环境中输出错误信息
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        `🚨 [${error.level.toUpperCase()}] ${error.type}: ${error.message}`,
        error.metadata
      );
    }

    return errorId;
  }

  /**
   * 解决错误
   */
  resolveError(errorId: string): boolean {
    const error = this.errors.get(errorId);
    if (error && !error.resolved) {
      error.resolved = true;
      this.emit('error:resolved', error);
      return true;
    }
    return false;
  }

  /**
   * 解决所有错误
   */
  resolveAllErrors(filter?: ErrorFilter): number {
    let resolvedCount = 0;
    const errors = this.getErrors(filter);

    errors.forEach(error => {
      if (!error.resolved) {
        error.resolved = true;
        resolvedCount++;
        this.emit('error:resolved', error);
      }
    });

    return resolvedCount;
  }

  /**
   * 获取错误列表
   */
  getErrors(filter?: ErrorFilter): ErrorState[] {
    let errors = Array.from(this.errors.values());

    if (filter) {
      errors = errors.filter(error => {
        // 级别过滤
        if (filter.level && !filter.level.includes(error.level)) {
          return false;
        }

        // 类型过滤
        if (filter.type && !filter.type.includes(error.type)) {
          return false;
        }

        // 组件过滤
        if (filter.component && error.component && !filter.component.includes(error.component)) {
          return false;
        }

        // 解决状态过滤
        if (filter.resolved !== undefined && error.resolved !== filter.resolved) {
          return false;
        }

        // 年龄过滤
        if (filter.maxAge && Date.now() - error.timestamp.getTime() > filter.maxAge) {
          return false;
        }

        return true;
      });
    }

    return errors.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  /**
   * 获取错误统计
   */
  getErrorStats(): {
    total: number;
    unresolved: number;
    byLevel: Record<ErrorLevel, number>;
    byType: Record<ErrorType, number>;
  } {
    const errors = Array.from(this.errors.values());
    const unresolved = errors.filter(e => !e.resolved);

    const byLevel = {
      [ErrorLevel.INFO]: 0,
      [ErrorLevel.WARNING]: 0,
      [ErrorLevel.ERROR]: 0,
      [ErrorLevel.CRITICAL]: 0,
    };

    const byType = {
      [ErrorType.NETWORK]: 0,
      [ErrorType.COMPONENT]: 0,
      [ErrorType.MODULE]: 0,
      [ErrorType.API]: 0,
      [ErrorType.SYSTEM]: 0,
    };

    unresolved.forEach(error => {
      byLevel[error.level]++;
      byType[error.type]++;
    });

    return {
      total: errors.length,
      unresolved: unresolved.length,
      byLevel,
      byType,
    };
  }

  /**
   * 生成错误ID
   */
  private generateErrorId(
    error: Omit<ErrorState, 'id' | 'timestamp' | 'count' | 'resolved'>
  ): string {
    const key = `${error.type}:${error.component || 'global'}:${error.message}`;
    return Buffer.from(key)
      .toString('base64')
      .replace(/[^a-zA-Z0-9]/g, '')
      .substring(0, 16);
  }

  /**
   * 清除所有错误
   */
  clearAllErrors(): void {
    this.errors.clear();
    this.emit('errors:cleared');
  }

  /**
   * 销毁管理器
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.removeAllListeners();
    this.errors.clear();
  }
}

// 导出单例实例
export const smartErrorManager = SmartErrorManager.getInstance();

// 便捷函数
export const reportError = (error: Omit<ErrorState, 'id' | 'timestamp' | 'count' | 'resolved'>) =>
  smartErrorManager.reportError(error);

export const resolveError = (errorId: string) => smartErrorManager.resolveError(errorId);

export const getErrorStats = () => smartErrorManager.getErrorStats();
