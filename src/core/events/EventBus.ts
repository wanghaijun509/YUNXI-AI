/**
 * 云夕AI平台 - 企业级事件总线系统
 * 实现组件间解耦通信
 */

export interface IEvent {
  readonly type: string;
  readonly payload?: Record<string, unknown>;
  readonly timestamp: number;
  readonly source?: string;
  readonly id: string;
}

export interface IEventHandler<T extends IEvent = IEvent> {
  handle(event: T): void | Promise<void>;
}

export interface IEventBus {
  emit<T extends IEvent>(event: T): Promise<void>;
  on<T extends IEvent>(eventType: string, handler: IEventHandler<T>): () => void;
  off(eventType: string, handler: IEventHandler): void;
  once<T extends IEvent>(eventType: string, handler: IEventHandler<T>): () => void;
  clear(): void;
  getListenerCount(eventType: string): number;
}

/**
 * 基础事件类
 */
export abstract class BaseEvent implements IEvent {
  public readonly timestamp: number;
  public readonly id: string;

  constructor(
    public readonly type: string,
    public readonly payload?: Record<string, unknown>,
    public readonly source?: string
  ) {
    this.timestamp = Date.now();
    this.id = this.generateId();
  }

  private generateId(): string {
    return `${this.type}_${this.timestamp}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * 企业级事件总线
 */
export class EventBus implements IEventBus {
  private listeners = new Map<string, Set<IEventHandler>>();
  private onceListeners = new Map<string, Set<IEventHandler>>();
  private eventHistory: IEvent[] = [];
  private maxHistorySize = 1000;

  /**
   * 发射事件
   */
  async emit<T extends IEvent>(event: T): Promise<void> {
    // 记录事件历史
    this.addToHistory(event);

    // 处理普通监听器
    const handlers = this.listeners.get(event.type);
    if (handlers) {
      const promises = Array.from(handlers).map(handler => {
        try {
          return Promise.resolve(handler.handle(event));
        } catch (error) {
          console.error(`Error in event handler for ${event.type}:`, error);
          return Promise.resolve();
        }
      });

      await Promise.allSettled(promises);
    }

    // 处理一次性监听器
    const onceHandlers = this.onceListeners.get(event.type);
    if (onceHandlers) {
      const promises = Array.from(onceHandlers).map(handler => {
        try {
          return Promise.resolve(handler.handle(event));
        } catch (error) {
          console.error(`Error in once event handler for ${event.type}:`, error);
          return Promise.resolve();
        }
      });

      await Promise.allSettled(promises);

      // 清理一次性监听器
      this.onceListeners.delete(event.type);
    }
  }

  /**
   * 注册事件监听器
   */
  on<T extends IEvent>(eventType: string, handler: IEventHandler<T>): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }

    this.listeners.get(eventType)!.add(handler);

    // 返回取消监听的函数
    return () => this.off(eventType, handler);
  }

  /**
   * 移除事件监听器
   */
  off(eventType: string, handler: IEventHandler): void {
    const handlers = this.listeners.get(eventType);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.listeners.delete(eventType);
      }
    }
  }

  /**
   * 注册一次性事件监听器
   */
  once<T extends IEvent>(eventType: string, handler: IEventHandler<T>): () => void {
    if (!this.onceListeners.has(eventType)) {
      this.onceListeners.set(eventType, new Set());
    }

    this.onceListeners.get(eventType)!.add(handler);

    // 返回取消监听的函数
    return () => {
      const onceHandlers = this.onceListeners.get(eventType);
      if (onceHandlers) {
        onceHandlers.delete(handler);
        if (onceHandlers.size === 0) {
          this.onceListeners.delete(eventType);
        }
      }
    };
  }

  /**
   * 清空所有监听器
   */
  clear(): void {
    this.listeners.clear();
    this.onceListeners.clear();
    this.eventHistory = [];
  }

  /**
   * 获取监听器数量
   */
  getListenerCount(eventType: string): number {
    const regularCount = this.listeners.get(eventType)?.size || 0;
    const onceCount = this.onceListeners.get(eventType)?.size || 0;
    return regularCount + onceCount;
  }

  /**
   * 获取事件历史
   */
  getEventHistory(eventType?: string): IEvent[] {
    if (eventType) {
      return this.eventHistory.filter(event => event.type === eventType);
    }
    return [...this.eventHistory];
  }

  /**
   * 添加到事件历史
   */
  private addToHistory(event: IEvent): void {
    this.eventHistory.push(event);

    // 限制历史记录大小
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory = this.eventHistory.slice(-this.maxHistorySize);
    }
  }

  /**
   * 设置历史记录最大大小
   */
  setMaxHistorySize(size: number): void {
    this.maxHistorySize = size;
    if (this.eventHistory.length > size) {
      this.eventHistory = this.eventHistory.slice(-size);
    }
  }
}

// 全局事件总线实例
export const eventBus = new EventBus();

// 预定义事件类型
export const EVENT_TYPES = {
  THEME_CHANGED: 'theme:changed',
  COMPONENT_MOUNTED: 'component:mounted',
  COMPONENT_UNMOUNTED: 'component:unmounted',
  USER_INTERACTION: 'user:interaction',
  ERROR_OCCURRED: 'error:occurred',
  STATE_CHANGED: 'state:changed',
  NAVIGATION_CHANGED: 'navigation:changed',
  PARTICLE_ANIMATION_STARTED: 'particle:animation:started',
  PARTICLE_ANIMATION_COMPLETED: 'particle:animation:completed',
} as const;

/**
 * 预定义事件类
 */
export class ThemeChangedEvent extends BaseEvent {
  constructor(
    public readonly oldTheme: string,
    public readonly newTheme: string,
    source?: string
  ) {
    super(EVENT_TYPES.THEME_CHANGED, { oldTheme, newTheme }, source);
  }
}

export class ComponentMountedEvent extends BaseEvent {
  constructor(
    public readonly componentName: string,
    public readonly componentId?: string,
    source?: string
  ) {
    super(EVENT_TYPES.COMPONENT_MOUNTED, { componentName, componentId }, source);
  }
}

export class StateChangedEvent extends BaseEvent {
  constructor(
    public readonly componentName: string,
    public readonly oldState: any,
    public readonly newState: any,
    source?: string
  ) {
    super(EVENT_TYPES.STATE_CHANGED, { componentName, oldState, newState }, source);
  }
}

export class ErrorOccurredEvent extends BaseEvent {
  constructor(
    public readonly error: Error,
    public readonly componentName?: string,
    source?: string
  ) {
    super(
      EVENT_TYPES.ERROR_OCCURRED,
      { error: error.message, stack: error.stack, componentName },
      source
    );
  }
}
