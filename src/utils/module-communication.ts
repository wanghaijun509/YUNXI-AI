/**
 * 云夕AI平台 - 模块通信系统
 * 实现模块间的松耦合通信机制
 */

import { ModuleEvent, ModuleCommunication } from '@/types/module';

// 事件处理器类型
type EventHandler = (event: ModuleEvent) => void;

// 请求响应处理器类型
type RequestHandler = (data: any) => Promise<any> | any;

/**
 * 模块通信管理器
 * 提供事件发布订阅、请求响应等通信机制
 */
export class ModuleCommunicationManager implements ModuleCommunication {
  private eventHandlers: Map<string, Set<EventHandler>> = new Map();
  private requestHandlers: Map<string, RequestHandler> = new Map();
  private pendingRequests: Map<
    string,
    { resolve: Function; reject: Function; timeout: NodeJS.Timeout }
  > = new Map();
  private requestTimeout = 5000; // 5秒超时

  /**
   * 发送事件
   */
  emit(event: ModuleEvent): void {
    const handlers = this.eventHandlers.get(event.type);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(event);
        } catch (error) {
          console.error(`模块通信事件处理错误 [${event.type}]:`, error);
        }
      });
    }

    // 如果是广播事件，记录日志
    if (!event.target) {
      console.debug(`模块事件广播 [${event.type}] 来自 ${event.source}:`, event.data);
    }
  }

  /**
   * 监听事件
   */
  on(eventType: string, handler: EventHandler): void {
    if (!this.eventHandlers.has(eventType)) {
      this.eventHandlers.set(eventType, new Set());
    }
    this.eventHandlers.get(eventType)!.add(handler);
  }

  /**
   * 取消监听事件
   */
  off(eventType: string, handler?: EventHandler): void {
    if (!handler) {
      // 移除所有处理器
      this.eventHandlers.delete(eventType);
    } else {
      // 移除特定处理器
      const handlers = this.eventHandlers.get(eventType);
      if (handlers) {
        handlers.delete(handler);
        if (handlers.size === 0) {
          this.eventHandlers.delete(eventType);
        }
      }
    }
  }

  /**
   * 发送请求并等待响应
   */
  async request(target: string, data: any): Promise<any> {
    const requestId = this.generateRequestId();
    const requestEvent: ModuleEvent = {
      type: 'module:request',
      source: 'system',
      target,
      data: {
        requestId,
        payload: data,
      },
      timestamp: Date.now(),
    };

    return new Promise((resolve, reject) => {
      // 设置超时
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(requestId);
        reject(new Error(`模块请求超时: ${target}`));
      }, this.requestTimeout);

      // 存储请求信息
      this.pendingRequests.set(requestId, { resolve, reject, timeout });

      // 发送请求事件
      this.emit(requestEvent);
    });
  }

  /**
   * 响应请求
   */
  respond(requestId: string, data: any): void {
    const responseEvent: ModuleEvent = {
      type: 'module:response',
      source: 'system',
      data: {
        requestId,
        payload: data,
      },
      timestamp: Date.now(),
    };

    this.emit(responseEvent);
  }

  /**
   * 注册请求处理器
   */
  registerRequestHandler(moduleId: string, handler: RequestHandler): void {
    this.requestHandlers.set(moduleId, handler);

    // 监听针对该模块的请求
    this.on('module:request', async event => {
      if (event.target === moduleId && event.data?.requestId) {
        try {
          const result = await handler(event.data.payload);
          this.respond(event.data.requestId, result);
        } catch (err) {
          const error = err instanceof Error ? err : new Error(String(err));
          this.respond(event.data.requestId, { error: error.message });
        }
      }
    });
  }

  /**
   * 处理响应事件
   */
  private handleResponse = (event: ModuleEvent): void => {
    if (event.type === 'module:response' && event.data?.requestId) {
      const pendingRequest = this.pendingRequests.get(event.data.requestId);
      if (pendingRequest) {
        clearTimeout(pendingRequest.timeout);
        this.pendingRequests.delete(event.data.requestId);

        if (event.data.payload?.error) {
          pendingRequest.reject(new Error(event.data.payload.error));
        } else {
          pendingRequest.resolve(event.data.payload);
        }
      }
    }
  };

  /**
   * 生成请求ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 初始化通信管理器
   */
  initialize(): void {
    // 监听响应事件
    this.on('module:response', this.handleResponse);
  }

  /**
   * 销毁通信管理器
   */
  destroy(): void {
    // 清理所有事件处理器
    this.eventHandlers.clear();
    this.requestHandlers.clear();

    // 清理待处理的请求
    this.pendingRequests.forEach(({ timeout, reject }) => {
      clearTimeout(timeout);
      reject(new Error('通信管理器已销毁'));
    });
    this.pendingRequests.clear();
  }

  /**
   * 获取统计信息
   */
  getStats(): {
    eventTypes: number;
    totalHandlers: number;
    pendingRequests: number;
    requestHandlers: number;
  } {
    let totalHandlers = 0;
    this.eventHandlers.forEach(handlers => {
      totalHandlers += handlers.size;
    });

    return {
      eventTypes: this.eventHandlers.size,
      totalHandlers,
      pendingRequests: this.pendingRequests.size,
      requestHandlers: this.requestHandlers.size,
    };
  }
}

// 创建全局通信管理器实例
export const globalCommunication = new ModuleCommunicationManager();

// 初始化
globalCommunication.initialize();

// 导出工具函数
export const createModuleCommunication = (): ModuleCommunication => {
  return new ModuleCommunicationManager();
};

// 事件类型常量
export const MODULE_EVENTS = {
  LOADED: 'module:loaded',
  UNLOADED: 'module:unloaded',
  ERROR: 'module:error',
  STATE_CHANGED: 'module:state-changed',
  CONFIG_UPDATED: 'module:config-updated',
  DEPENDENCY_RESOLVED: 'module:dependency-resolved',
  PERFORMANCE_METRIC: 'module:performance-metric',
} as const;

// 系统事件类型
export const SYSTEM_EVENTS = {
  STARTUP: 'system:startup',
  SHUTDOWN: 'system:shutdown',
  THEME_CHANGED: 'system:theme-changed',
  USER_LOGIN: 'system:user-login',
  USER_LOGOUT: 'system:user-logout',
  ROUTE_CHANGED: 'system:route-changed',
} as const;
