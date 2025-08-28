/**
 * 云夕AI平台 - 企业级依赖注入容器
 * 实现IoC容器，解耦组件间依赖关系
 */

export type ServiceIdentifier<_T = unknown> = string | symbol | Function;
export type ServiceFactory<T = unknown> = (container: Container) => T;
export type ServiceInstance<T = unknown> = T;

export enum ServiceLifetime {
  SINGLETON = 'singleton',
  TRANSIENT = 'transient',
  SCOPED = 'scoped',
}

export interface ServiceDescriptor<T = unknown> {
  identifier: ServiceIdentifier<T>;
  factory: ServiceFactory<T>;
  lifetime: ServiceLifetime;
  instance?: ServiceInstance<T>;
  dependencies?: ServiceIdentifier[];
}

export interface IContainer {
  register<T>(
    identifier: ServiceIdentifier<T>,
    factory: ServiceFactory<T>,
    lifetime?: ServiceLifetime,
    dependencies?: ServiceIdentifier[]
  ): void;

  resolve<T>(identifier: ServiceIdentifier<T>): T;
  unregister(identifier: ServiceIdentifier): void;
  clear(): void;
  isRegistered(identifier: ServiceIdentifier): boolean;
}

/**
 * 企业级依赖注入容器
 */
export class Container implements IContainer {
  private services = new Map<ServiceIdentifier, ServiceDescriptor>();
  private scopedInstances = new Map<ServiceIdentifier, unknown>();
  private resolutionStack: ServiceIdentifier[] = [];

  /**
   * 注册服务
   */
  register<T>(
    identifier: ServiceIdentifier<T>,
    factory: ServiceFactory<T>,
    lifetime: ServiceLifetime = ServiceLifetime.SINGLETON,
    dependencies: ServiceIdentifier[] = []
  ): void {
    if (this.services.has(identifier)) {
      console.warn(`Service ${String(identifier)} is already registered. Overwriting.`);
    }

    this.services.set(identifier, {
      identifier,
      factory,
      lifetime,
      dependencies,
    });
  }

  /**
   * 解析服务
   */
  resolve<T>(identifier: ServiceIdentifier<T>): T {
    const descriptor = this.services.get(identifier);

    if (!descriptor) {
      throw new Error(`Service ${String(identifier)} is not registered`);
    }

    // 检测循环依赖
    if (this.resolutionStack.includes(identifier)) {
      throw new Error(
        `Circular dependency detected: ${this.resolutionStack.map(String).join(' -> ')} -> ${String(identifier)}`
      );
    }

    this.resolutionStack.push(identifier);

    try {
      return this.createInstance(descriptor as ServiceDescriptor<T>);
    } finally {
      this.resolutionStack.pop();
    }
  }

  /**
   * 创建服务实例
   */
  private createInstance<T>(descriptor: ServiceDescriptor<T>): T {
    switch (descriptor.lifetime) {
      case ServiceLifetime.SINGLETON:
        if (!descriptor.instance) {
          descriptor.instance = descriptor.factory(this);
        }
        return descriptor.instance;

      case ServiceLifetime.SCOPED:
        if (!this.scopedInstances.has(descriptor.identifier)) {
          this.scopedInstances.set(descriptor.identifier, descriptor.factory(this));
        }
        return this.scopedInstances.get(descriptor.identifier) as T;

      case ServiceLifetime.TRANSIENT:
      default:
        return descriptor.factory(this);
    }
  }

  /**
   * 注销服务
   */
  unregister(identifier: ServiceIdentifier): void {
    this.services.delete(identifier);
    this.scopedInstances.delete(identifier);
  }

  /**
   * 清空容器
   */
  clear(): void {
    this.services.clear();
    this.scopedInstances.clear();
    this.resolutionStack = [];
  }

  /**
   * 检查服务是否已注册
   */
  isRegistered(identifier: ServiceIdentifier): boolean {
    return this.services.has(identifier);
  }

  /**
   * 清理作用域实例
   */
  clearScope(): void {
    this.scopedInstances.clear();
  }

  /**
   * 获取所有注册的服务标识符
   */
  getRegisteredServices(): ServiceIdentifier[] {
    return Array.from(this.services.keys());
  }
}

// 全局容器实例
export const container = new Container();

// 服务标识符常量
export const SERVICE_IDENTIFIERS = {
  THEME_SERVICE: Symbol('ThemeService'),
  EVENT_BUS: Symbol('EventBus'),
  BROWSER_SERVICE: Symbol('BrowserService'),
  ENVIRONMENT_SERVICE: Symbol('EnvironmentService'),
  LOGGER: Symbol('Logger'),
  CONFIG_SERVICE: Symbol('ConfigService'),
  ANALYTICS_SERVICE: Symbol('AnalyticsService'),
  NOTIFICATION_SERVICE: Symbol('NotificationService'),
} as const;

/**
 * 装饰器：注入依赖
 */
export function Injectable<T extends new (...args: unknown[]) => unknown>(
  identifier?: ServiceIdentifier,
  lifetime: ServiceLifetime = ServiceLifetime.SINGLETON
) {
  return function (constructor: T) {
    const serviceId = identifier || constructor;

    container.register(serviceId, _container => new constructor(), lifetime);

    return constructor;
  };
}

/**
 * 装饰器：注入属性
 */
export function Inject(identifier: ServiceIdentifier) {
  return function (target: any, propertyKey: string) {
    Object.defineProperty(target, propertyKey, {
      get() {
        return container.resolve(identifier);
      },
      enumerable: true,
      configurable: true,
    });
  };
}
