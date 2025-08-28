/**
 * 云夕AI平台 - 模块管理器
 * 统一管理所有模块的生命周期和状态
 */

import {
  ModuleManager,
  ModuleRegistry,
  ModuleCommunication,
  ModuleStatus,
  ModuleInstance,
} from '@/types/module';
import { globalRegistry } from './module-registry';
import { globalCommunication, MODULE_EVENTS, SYSTEM_EVENTS } from './module-communication';

/**
 * 模块管理器实现
 */
export class ModuleManagerImpl implements ModuleManager {
  public readonly registry: ModuleRegistry;
  public readonly communication: ModuleCommunication;

  private isStarted = false;
  private startupPromise: Promise<void> | null = null;

  constructor(
    registry: ModuleRegistry = globalRegistry,
    communication: ModuleCommunication = globalCommunication
  ) {
    this.registry = registry;
    this.communication = communication;

    this.setupEventHandlers();
  }

  /**
   * 加载模块
   */
  async loadModule(moduleId: string): Promise<ModuleInstance | null> {
    try {
      await this.registry.load(moduleId);

      return this.registry.getInstance(moduleId);
    } catch (error) {
      console.error(`模块加载失败: ${moduleId}`, error);
      throw error;
    }
  }

  /**
   * 卸载模块
   */
  async unloadModule(moduleId: string): Promise<void> {
    try {
      await this.registry.unload(moduleId);
    } catch (error) {
      console.error(`模块卸载失败: ${moduleId}`, error);
      throw error;
    }
  }

  /**
   * 重新加载模块
   */
  async reloadModule(moduleId: string): Promise<void> {
    try {
      // 先卸载
      if (this.registry.isLoaded(moduleId)) {
        await this.unloadModule(moduleId);
      }

      // 再加载
      await this.loadModule(moduleId);
    } catch (error) {
      console.error(`模块重新加载失败: ${moduleId}`, error);
      throw error;
    }
  }

  /**
   * 启用模块
   */
  async enableModule(moduleId: string): Promise<void> {
    const instance = this.registry.get(moduleId);
    if (!instance) {
      throw new Error(`模块 ${moduleId} 未注册`);
    }

    if (instance.config.enabled === false) {
      // 更新配置
      instance.config.enabled = true;
      instance.lastUpdate = Date.now();

      // 如果系统已启动，立即加载模块
      if (this.isStarted && !this.registry.isLoaded(moduleId)) {
        await this.loadModule(moduleId);
      }

      // 发送事件
      this.communication.emit({
        type: 'module:enabled',
        source: 'manager',
        data: { moduleId },
        timestamp: Date.now(),
      });
    }
  }

  /**
   * 禁用模块
   */
  async disableModule(moduleId: string): Promise<void> {
    const instance = this.registry.get(moduleId);
    if (!instance) {
      throw new Error(`模块 ${moduleId} 未注册`);
    }

    if (instance.config.enabled !== false) {
      // 先卸载模块
      if (this.registry.isLoaded(moduleId)) {
        await this.unloadModule(moduleId);
      }

      // 更新配置
      instance.config.enabled = false;
      instance.lastUpdate = Date.now();

      // 发送事件
      this.communication.emit({
        type: 'module:disabled',
        source: 'manager',
        data: { moduleId },
        timestamp: Date.now(),
      });
    }
  }

  /**
   * 获取模块状态
   */
  getModuleStatus(moduleId: string): ModuleStatus {
    const instance = this.registry.get(moduleId);
    return instance?.status || ModuleStatus.UNLOADED;
  }

  /**
   * 获取所有模块
   */
  getAllModules(): ModuleInstance[] {
    return this.registry.getAll();
  }

  /**
   * 获取系统状态
   */
  getSystemStatus(): {
    isStarted: boolean;
    totalModules: number;
    loadedModules: number;
    enabledModules: number;
    errorModules: number;
  } {
    const allModules = this.getAllModules();
    return {
      isStarted: this.isStarted,
      totalModules: allModules.length,
      loadedModules: allModules.filter(m => m.status === ModuleStatus.LOADED).length,
      enabledModules: allModules.filter(m => m.config.enabled).length,
      errorModules: allModules.filter(m => m.status === ModuleStatus.ERROR).length,
    };
  }

  /**
   * 获取性能指标
   */
  getPerformanceMetrics(): {
    averageLoadTime: number;
    totalLoadTime: number;
    memoryUsage: number;
  } {
    const allModules = this.getAllModules();
    const loadTimes = allModules.filter(m => m.loadTime !== undefined).map(m => m.loadTime!);

    return {
      averageLoadTime:
        loadTimes.length > 0 ? loadTimes.reduce((a, b) => a + b, 0) / loadTimes.length : 0,
      totalLoadTime: loadTimes.reduce((a, b) => a + b, 0),
      memoryUsage: process.memoryUsage().heapUsed,
    };
  }

  /**
   * 启动所有模块
   */
  async startAll(): Promise<void> {
    if (this.isStarted) {
      return this.startupPromise || Promise.resolve();
    }

    this.startupPromise = this.performStartup();
    return this.startupPromise;
  }

  /**
   * 停止所有模块
   */
  async stopAll(): Promise<void> {
    if (!this.isStarted) {
      return;
    }

    try {
      // 发送系统关闭事件
      this.communication.emit({
        type: SYSTEM_EVENTS.SHUTDOWN,
        source: 'manager',
        data: {},
        timestamp: Date.now(),
      });

      // 获取所有已加载的模块
      const loadedModules = this.getAllModules()
        .filter(instance => instance.status === ModuleStatus.LOADED)
        .map(instance => instance.config.id);

      // 按相反顺序卸载模块
      const unloadOrder = [...loadedModules].reverse();

      for (const moduleId of unloadOrder) {
        try {
          await this.unloadModule(moduleId);
        } catch (error) {
          console.error(`停止模块失败: ${moduleId}`, error);
        }
      }

      this.isStarted = false;
      this.startupPromise = null;
    } catch (error) {
      console.error('停止模块过程中发生错误:', error);
      throw error;
    }
  }

  /**
   * 执行启动流程
   */
  private async performStartup(): Promise<void> {
    try {
      // 发送系统启动事件
      this.communication.emit({
        type: SYSTEM_EVENTS.STARTUP,
        source: 'manager',
        data: {},
        timestamp: Date.now(),
      });

      // 获取启用的模块
      const enabledModules = this.getAllModules()
        .filter(instance => instance.config.enabled !== false)
        .filter(instance => !instance.config.lazy); // 排除懒加载模块

      // 按加载顺序加载模块
      const loadOrder = this.registry.getLoadOrder();
      const modulesToLoad = loadOrder.filter(moduleId =>
        enabledModules.some(instance => instance.config.id === moduleId)
      );

      // 并行加载关键模块，串行加载其他模块
      const criticalModules = modulesToLoad.filter(moduleId => {
        const instance = this.registry.get(moduleId);
        return instance?.config.priority === 0; // CRITICAL
      });

      const normalModules = modulesToLoad.filter(moduleId => {
        const instance = this.registry.get(moduleId);
        return instance?.config.priority !== 0;
      });

      // 并行加载关键模块
      if (criticalModules.length > 0) {
        await Promise.all(criticalModules.map(moduleId => this.loadModule(moduleId)));
      }

      // 串行加载普通模块
      for (const moduleId of normalModules) {
        try {
          await this.loadModule(moduleId);
        } catch (error) {
          console.error(`加载模块失败，继续加载其他模块: ${moduleId}`, error);
        }
      }

      this.isStarted = true;
    } catch (error) {
      console.error('模块系统启动失败:', error);
      this.isStarted = false;
      this.startupPromise = null;
      throw error;
    }
  }

  /**
   * 设置事件处理器
   */
  private setupEventHandlers(): void {
    // 监听模块状态变化
    this.communication.on(MODULE_EVENTS.LOADED, _event => {
      // 模块加载事件处理器 - 待实现
    });

    this.communication.on(MODULE_EVENTS.UNLOADED, _event => {
      // 模块卸载事件处理器 - 待实现
    });

    this.communication.on(MODULE_EVENTS.ERROR, event => {
      console.error(`模块错误事件: ${event.data?.moduleId}`, event.data?.error);
    });
  }
}

// 创建全局模块管理器实例
export const globalModuleManager = new ModuleManagerImpl();

// 导出便捷函数
export const {
  loadModule,
  unloadModule,
  reloadModule,
  enableModule,
  disableModule,
  getModuleStatus,
  getAllModules,
  startAll,
  stopAll,
} = globalModuleManager;
