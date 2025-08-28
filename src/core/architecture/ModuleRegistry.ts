/**
 * 云夕AI平台 - 企业级模块注册中心
 * 管理所有模块的生命周期和依赖关系
 */

import { container, SERVICE_IDENTIFIERS, ServiceLifetime } from '@/core/di/Container';
import { eventBus } from '@/core/events/EventBus';
import { ThemeService } from '@/core/services/ThemeService';
import { BrowserService } from '@/core/services/BrowserService';
import { EnvironmentService } from '@/core/services/EnvironmentService';

export interface ModuleMetadata {
  name: string;
  version: string;
  description: string;
  dependencies: string[];
  exports: string[];
  isolationLevel: 'component' | 'service' | 'system';
  status: 'loading' | 'ready' | 'error' | 'disabled';
}

export interface ModuleDefinition {
  metadata: ModuleMetadata;
  initialize: () => Promise<void>;
  cleanup: () => Promise<void>;
  healthCheck: () => Promise<boolean>;
}

export interface IModuleRegistry {
  register(module: ModuleDefinition): void;
  unregister(moduleName: string): void;
  initialize(): Promise<void>;
  getModule(name: string): ModuleDefinition | null;
  getModuleStatus(name: string): string;
  getAllModules(): ModuleMetadata[];
  checkDependencies(moduleName: string): boolean;
}

/**
 * 企业级模块注册中心
 */
export class ModuleRegistry implements IModuleRegistry {
  private modules = new Map<string, ModuleDefinition>();
  private initializationOrder: string[] = [];
  private isInitialized = false;

  register(module: ModuleDefinition): void {
    const { name } = module.metadata;

    if (this.modules.has(name)) {
      console.warn(`Module ${name} is already registered. Overwriting.`);
    }

    this.modules.set(name, module);
  }

  unregister(moduleName: string): void {
    const moduleDefinition = this.modules.get(moduleName);
    if (moduleDefinition) {
      // 执行清理
      moduleDefinition.cleanup().catch(error => {
        console.error(`Error cleaning up module ${moduleName}:`, error);
      });

      this.modules.delete(moduleName);
    }
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.warn('ModuleRegistry is already initialized');
      return;
    }

    // 计算初始化顺序（基于依赖关系）
    this.calculateInitializationOrder();

    // 按顺序初始化模块
    for (const moduleName of this.initializationOrder) {
      const moduleDefinition = this.modules.get(moduleName);
      if (!moduleDefinition) continue;

      try {
        moduleDefinition.metadata.status = 'loading';

        await moduleDefinition.initialize();

        moduleDefinition.metadata.status = 'ready';
      } catch (error) {
        moduleDefinition.metadata.status = 'error';
        console.error(`Failed to initialize module ${moduleName}:`, error);
      }
    }

    this.isInitialized = true;
  }

  getModule(name: string): ModuleDefinition | null {
    return this.modules.get(name) || null;
  }

  getModuleStatus(name: string): string {
    return this.modules.get(name)?.metadata.status || 'not-found';
  }

  getAllModules(): ModuleMetadata[] {
    return Array.from(this.modules.values()).map(module => module.metadata);
  }

  checkDependencies(moduleName: string): boolean {
    const moduleDefinition = this.modules.get(moduleName);
    if (!moduleDefinition) return false;

    return moduleDefinition.metadata.dependencies.every(dep => {
      const depModule = this.modules.get(dep);
      return depModule && depModule.metadata.status === 'ready';
    });
  }

  private calculateInitializationOrder(): void {
    const visited = new Set<string>();
    const visiting = new Set<string>();
    const order: string[] = [];

    const visit = (moduleName: string) => {
      if (visiting.has(moduleName)) {
        throw new Error(`Circular dependency detected involving module: ${moduleName}`);
      }

      if (visited.has(moduleName)) {
        return;
      }

      visiting.add(moduleName);

      const moduleDefinition = this.modules.get(moduleName);
      if (moduleDefinition) {
        for (const dep of moduleDefinition.metadata.dependencies) {
          if (this.modules.has(dep)) {
            visit(dep);
          }
        }
      }

      visiting.delete(moduleName);
      visited.add(moduleName);
      order.push(moduleName);
    };

    for (const moduleName of this.modules.keys()) {
      if (!visited.has(moduleName)) {
        visit(moduleName);
      }
    }

    this.initializationOrder = order;
  }

  async performHealthCheck(): Promise<{ [moduleName: string]: boolean }> {
    const results: { [moduleName: string]: boolean } = {};

    for (const [name, module] of this.modules) {
      try {
        results[name] = await module.healthCheck();
      } catch (error) {
        console.error(`Health check failed for module ${name}:`, error);
        results[name] = false;
      }
    }

    return results;
  }
}

// 全局模块注册中心实例
export const moduleRegistry = new ModuleRegistry();

// 预定义模块
export const CORE_MODULES = {
  THEME_SERVICE: {
    metadata: {
      name: 'ThemeService',
      version: '1.0.0',
      description: '主题管理服务',
      dependencies: [] as string[],
      exports: ['IThemeService'] as string[],
      isolationLevel: 'service' as const,
      status: 'loading' as const,
    },
    initialize: async () => {
      // 注册主题服务到DI容器
      container.register(
        SERVICE_IDENTIFIERS.THEME_SERVICE,
        () => new ThemeService(),
        ServiceLifetime.SINGLETON
      );
    },
    cleanup: async () => {
      container.unregister(SERVICE_IDENTIFIERS.THEME_SERVICE);
    },
    healthCheck: async () => {
      try {
        const themeService = container.resolve(SERVICE_IDENTIFIERS.THEME_SERVICE);
        return !!themeService;
      } catch {
        return false;
      }
    },
  },

  EVENT_BUS: {
    metadata: {
      name: 'EventBus',
      version: '1.0.0',
      description: '事件总线系统',
      dependencies: [] as string[],
      exports: ['IEventBus'] as string[],
      isolationLevel: 'system' as const,
      status: 'loading' as const,
    },
    initialize: async () => {
      container.register(SERVICE_IDENTIFIERS.EVENT_BUS, () => eventBus, ServiceLifetime.SINGLETON);
    },
    cleanup: async () => {
      eventBus.clear();
      container.unregister(SERVICE_IDENTIFIERS.EVENT_BUS);
    },
    healthCheck: async () => {
      try {
        const bus = container.resolve(SERVICE_IDENTIFIERS.EVENT_BUS);
        return !!bus;
      } catch {
        return false;
      }
    },
  },

  BROWSER_SERVICE: {
    metadata: {
      name: 'BrowserService',
      version: '1.0.0',
      description: '浏览器服务抽象层',
      dependencies: [] as string[],
      exports: ['IBrowserService'] as string[],
      isolationLevel: 'service' as const,
      status: 'loading' as const,
    },
    initialize: async () => {
      container.register(
        SERVICE_IDENTIFIERS.BROWSER_SERVICE,
        () => new BrowserService(),
        ServiceLifetime.SINGLETON
      );
    },
    cleanup: async () => {
      container.unregister(SERVICE_IDENTIFIERS.BROWSER_SERVICE);
    },
    healthCheck: async () => {
      try {
        const browserService = container.resolve(SERVICE_IDENTIFIERS.BROWSER_SERVICE);
        return !!browserService;
      } catch {
        return false;
      }
    },
  },

  ENVIRONMENT_SERVICE: {
    metadata: {
      name: 'EnvironmentService',
      version: '1.0.0',
      description: '环境配置服务',
      dependencies: [] as string[],
      exports: ['IEnvironmentService'] as string[],
      isolationLevel: 'service' as const,
      status: 'loading' as const,
    },
    initialize: async () => {
      container.register(
        SERVICE_IDENTIFIERS.ENVIRONMENT_SERVICE,
        () => new EnvironmentService(),
        ServiceLifetime.SINGLETON
      );
    },
    cleanup: async () => {
      container.unregister(SERVICE_IDENTIFIERS.ENVIRONMENT_SERVICE);
    },
    healthCheck: async () => {
      try {
        const envService = container.resolve(SERVICE_IDENTIFIERS.ENVIRONMENT_SERVICE);
        return !!envService;
      } catch {
        return false;
      }
    },
  },

  COMPONENT_REGISTRY: {
    metadata: {
      name: 'ComponentRegistry',
      version: '1.0.0',
      description: '组件注册中心',
      dependencies: ['EventBus'] as string[],
      exports: ['ComponentRegistry'] as string[],
      isolationLevel: 'system' as const,
      status: 'loading' as const,
    },
    initialize: async () => {
      // 组件注册逻辑
    },
    cleanup: async () => {
      // 清理逻辑 - 待实现
    },
    healthCheck: async () => {
      return true;
    },
  },
} as const;

// 自动注册核心模块
Object.values(CORE_MODULES).forEach(module => {
  moduleRegistry.register(module);
});

/**
 * 模块装饰器
 */
export function Module(metadata: Omit<ModuleMetadata, 'status'>) {
  return function <T extends new (...args: any[]) => any>(constructor: T) {
    const moduleDefinition: ModuleDefinition = {
      metadata: { ...metadata, status: 'loading' },
      initialize: async () => {
        const instance = new constructor();
        if (instance.initialize) {
          await instance.initialize();
        }
      },
      cleanup: async () => {
        const instance = new constructor();
        if (instance.cleanup) {
          await instance.cleanup();
        }
      },
      healthCheck: async () => {
        const instance = new constructor();
        if (instance.healthCheck) {
          return await instance.healthCheck();
        }
        return true;
      },
    };

    moduleRegistry.register(moduleDefinition);
    return constructor;
  };
}

/**
 * 初始化整个模块系统
 */
export async function initializeModuleSystem(): Promise<void> {
  try {
    await moduleRegistry.initialize();

    // 执行健康检查
    const healthResults = await moduleRegistry.performHealthCheck();
    const failedModules = Object.entries(healthResults)
      .filter(([, isHealthy]) => !isHealthy)
      .map(([name]) => name);

    if (failedModules.length > 0) {
      console.warn('Some modules failed health check:', failedModules);
    }
  } catch (error) {
    console.error('Failed to initialize module system:', error);
    throw error;
  }
}

/**
 * 获取模块系统状态
 */
export function getModuleSystemStatus() {
  const modules = moduleRegistry.getAllModules();
  const totalModules = modules.length;
  const readyModules = modules.filter(m => m.status === 'ready').length;
  const errorModules = modules.filter(m => m.status === 'error').length;

  return {
    totalModules,
    readyModules,
    errorModules,
    isHealthy: errorModules === 0,
    readinessPercentage: Math.round((readyModules / totalModules) * 100),
  };
}
