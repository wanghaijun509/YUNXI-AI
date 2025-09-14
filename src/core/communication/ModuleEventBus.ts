/**
 * 云夕AI平台 - 模块间通信事件总线
 * 提供安全、可监控的模块间通信机制
 */

import { EventEmitter } from 'events';
import {
  ModuleId,
  EnterpriseModuleIsolationManager,
} from '../isolation/ModuleIsolationArchitecture';

// 事件类型枚举
export enum EventType {
  MODULE_LOADED = 'module:loaded',
  MODULE_UNLOADED = 'module:unloaded',
  MODULE_ERROR = 'module:error',
  MODULE_WARNING = 'module:warning',
  DATA_REQUEST = 'data:request',
  DATA_RESPONSE = 'data:response',
  UI_UPDATE = 'ui:update',
  USER_ACTION = 'user:action',
  SYSTEM_NOTIFICATION = 'system:notification',
}

// 事件优先级枚举
export enum EventPriority {
  LOW = 0,
  NORMAL = 1,
  HIGH = 2,
  CRITICAL = 3,
}

// 模块事件接口
export interface ModuleEvent {
  id: string;
  type: EventType;
  sourceModule: ModuleId;
  targetModule?: ModuleId | 'broadcast';
  priority: EventPriority;
  payload: any;
  timestamp: Date;
  ttl?: number; // 生存时间（毫秒）
  retryCount?: number;
  maxRetries?: number;
}

// 事件监听器接口
export interface EventListener {
  id: string;
  moduleId: ModuleId;
  eventType: EventType;
  handler: (event: ModuleEvent) => void | Promise<void>;
  once?: boolean;
}

// 事件过滤器接口
export interface EventFilter {
  sourceModule?: ModuleId[];
  targetModule?: ModuleId[];
  eventType?: EventType[];
  priority?: EventPriority[];
  timeRange?: {
    start: Date;
    end: Date;
  };
}

/**
 * 模块事件总线
 */
export class ModuleEventBus extends EventEmitter {
  private static instance: ModuleEventBus;
  private moduleListeners = new Map<string, EventListener>();
  private eventHistory: ModuleEvent[] = [];
  private eventQueue: ModuleEvent[] = [];
  private isProcessing = false;
  private maxHistorySize = 1000;
  private maxQueueSize = 100;

  private constructor() {
    super();
    this.setMaxListeners(50); // 增加最大监听器数量
    this.startEventProcessing();
  }

  static getInstance(): ModuleEventBus {
    if (!ModuleEventBus.instance) {
      ModuleEventBus.instance = new ModuleEventBus();
    }
    return ModuleEventBus.instance;
  }

  /**
   * 启动事件处理
   */
  private startEventProcessing() {
    setInterval(() => {
      this.processEventQueue();
      this.cleanupExpiredEvents();
    }, 100); // 每100ms处理一次队列
  }

  /**
   * 处理事件队列
   */
  private async processEventQueue() {
    if (this.isProcessing || this.eventQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    try {
      // 按优先级排序
      this.eventQueue.sort((a, b) => b.priority - a.priority);

      while (this.eventQueue.length > 0) {
        const event = this.eventQueue.shift();
        if (event) {
          await this.processEvent(event);
        }
      }
    } catch (error) {
      console.error('事件处理错误:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * 处理单个事件
   */
  private async processEvent(event: ModuleEvent) {
    try {
      // 检查事件是否过期
      if (event.ttl && Date.now() - event.timestamp.getTime() > event.ttl) {
        return;
      }

      // 记录事件历史
      this.addToHistory(event);

      // 查找匹配的监听器
      const matchingListeners = this.findMatchingListeners(event);

      // 执行监听器
      for (const listener of matchingListeners) {
        try {
          await listener.handler(event);

          // 如果是一次性监听器，移除它
          if (listener.once) {
            this.removeModuleListener(listener.id);
          }
        } catch (error) {
          console.error(`监听器执行错误 [${listener.id}]:`, error);

          // 记录违规
          const moduleIsolationManager = EnterpriseModuleIsolationManager.getInstance();
          moduleIsolationManager.recordViolation({
            moduleId: listener.moduleId,
            violationType: 'communication',
            severity: 'medium',
            description: `模块 ${listener.moduleId} 的事件监听器执行失败: ${error}`,
          });
        }
      }

      // 发出事件处理完成通知（使用EventEmitter的原生emit）
      super.emit('event:processed', event);
    } catch (error) {
      console.error('事件处理失败:', error);

      // 重试机制
      if (event.retryCount !== undefined && event.maxRetries !== undefined) {
        if (event.retryCount < event.maxRetries) {
          event.retryCount++;
          setTimeout(() => {
            this.eventQueue.push(event);
          }, 1000 * event.retryCount); // 指数退避
        }
      }
    }
  }

  /**
   * 查找匹配的监听器
   */
  private findMatchingListeners(event: ModuleEvent): EventListener[] {
    const listeners: EventListener[] = [];

    for (const listener of this.moduleListeners.values()) {
      // 检查事件类型匹配
      if (listener.eventType !== event.type) {
        continue;
      }

      // 检查目标模块匹配
      if (
        event.targetModule &&
        event.targetModule !== 'broadcast' &&
        event.targetModule !== listener.moduleId
      ) {
        continue;
      }

      // 检查模块隔离权限
      if (!this.checkCommunicationPermission(event.sourceModule, listener.moduleId)) {
        continue;
      }

      listeners.push(listener);
    }

    return listeners;
  }

  /**
   * 检查通信权限
   */
  private checkCommunicationPermission(sourceModule: ModuleId, targetModule: ModuleId): boolean {
    // 同一模块内部通信总是允许的
    if (sourceModule === targetModule) {
      return true;
    }

    // 检查目标模块的配置
    const moduleIsolationManager = EnterpriseModuleIsolationManager.getInstance();
    const targetConfig = moduleIsolationManager.getModuleConfig(targetModule);
    if (!targetConfig) {
      return false;
    }

    // 检查是否在阻止列表中
    const isBlocked = targetConfig.blockedDependencies.some(blocked =>
      blocked.includes(sourceModule)
    );

    if (isBlocked) {
      // 记录违规
      moduleIsolationManager.recordViolation({
        moduleId: sourceModule,
        violationType: 'communication',
        severity: 'high',
        description: `模块 ${sourceModule} 尝试与被阻止的模块 ${targetModule} 通信`,
      });
      return false;
    }

    return true;
  }

  /**
   * 发送模块事件
   */
  emitModuleEvent(
    eventType: EventType,
    data: {
      sourceModule: ModuleId;
      targetModule?: ModuleId | 'broadcast';
      payload: any;
      priority?: EventPriority;
      ttl?: number;
      maxRetries?: number;
    }
  ): string {
    const event: ModuleEvent = {
      id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: eventType,
      sourceModule: data.sourceModule,
      targetModule: data.targetModule,
      priority: data.priority || EventPriority.NORMAL,
      payload: data.payload,
      timestamp: new Date(),
      ttl: data.ttl,
      retryCount: 0,
      maxRetries: data.maxRetries || 0,
    };

    // 检查队列大小
    if (this.eventQueue.length >= this.maxQueueSize) {
      console.warn('事件队列已满，丢弃最旧的事件');
      this.eventQueue.shift();
    }

    // 添加到队列
    this.eventQueue.push(event);

    return event.id;
  }

  /**
   * 添加模块事件监听器
   */
  addModuleListener(data: {
    moduleId: ModuleId;
    eventType: EventType;
    handler: (event: ModuleEvent) => void | Promise<void>;
    once?: boolean;
  }): string {
    const listener: EventListener = {
      id: `listener_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      moduleId: data.moduleId,
      eventType: data.eventType,
      handler: data.handler,
      once: data.once || false,
    };

    this.moduleListeners.set(listener.id, listener);
    return listener.id;
  }

  /**
   * 移除模块事件监听器
   */
  removeModuleListener(listenerId: string): boolean {
    return this.moduleListeners.delete(listenerId);
  }

  /**
   * 移除模块的所有监听器
   */
  removeModuleListeners(moduleId: ModuleId): number {
    let removedCount = 0;
    for (const [id, listener] of this.moduleListeners) {
      if (listener.moduleId === moduleId) {
        this.moduleListeners.delete(id);
        removedCount++;
      }
    }
    return removedCount;
  }

  /**
   * 添加到历史记录
   */
  private addToHistory(event: ModuleEvent) {
    this.eventHistory.push(event);

    // 限制历史记录大小
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }
  }

  /**
   * 清理过期事件
   */
  private cleanupExpiredEvents() {
    const now = Date.now();

    // 清理队列中的过期事件
    this.eventQueue = this.eventQueue.filter(event => {
      if (event.ttl && now - event.timestamp.getTime() > event.ttl) {
        return false;
      }
      return true;
    });

    // 清理历史记录中的旧事件（保留最近1小时）
    const oneHourAgo = now - 60 * 60 * 1000;
    this.eventHistory = this.eventHistory.filter(event => event.timestamp.getTime() > oneHourAgo);
  }

  /**
   * 获取事件历史
   */
  getEventHistory(filter?: EventFilter): ModuleEvent[] {
    let filteredHistory = [...this.eventHistory];

    if (filter) {
      filteredHistory = filteredHistory.filter(event => {
        if (filter.sourceModule && !filter.sourceModule.includes(event.sourceModule)) {
          return false;
        }
        if (
          filter.targetModule &&
          event.targetModule !== 'broadcast' &&
          !filter.targetModule.includes(event.targetModule as ModuleId)
        ) {
          return false;
        }
        if (filter.eventType && !filter.eventType.includes(event.type)) {
          return false;
        }
        if (filter.priority && !filter.priority.includes(event.priority)) {
          return false;
        }
        if (filter.timeRange) {
          const eventTime = event.timestamp.getTime();
          if (
            eventTime < filter.timeRange.start.getTime() ||
            eventTime > filter.timeRange.end.getTime()
          ) {
            return false;
          }
        }
        return true;
      });
    }

    return filteredHistory.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  /**
   * 获取统计信息
   */
  getStatistics() {
    const stats = {
      totalEvents: this.eventHistory.length,
      queuedEvents: this.eventQueue.length,
      activeListeners: this.moduleListeners.size,
      eventsByType: {} as Record<EventType, number>,
      eventsByModule: {} as Record<ModuleId, number>,
      eventsByPriority: {} as Record<EventPriority, number>,
    };

    // 统计事件类型
    for (const event of this.eventHistory) {
      stats.eventsByType[event.type] = (stats.eventsByType[event.type] || 0) + 1;
      stats.eventsByModule[event.sourceModule] =
        (stats.eventsByModule[event.sourceModule] || 0) + 1;
      stats.eventsByPriority[event.priority] = (stats.eventsByPriority[event.priority] || 0) + 1;
    }

    return stats;
  }

  /**
   * 销毁事件总线
   */
  destroy() {
    this.eventQueue = [];
    this.eventHistory = [];
    this.moduleListeners.clear();
    this.removeAllListeners();
  }
}

// 导出单例实例
export const moduleEventBus = ModuleEventBus.getInstance();
