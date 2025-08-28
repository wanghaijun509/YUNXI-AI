/**
 * 云夕AI平台 - 模块注册器
 * 管理模块的注册、加载、卸载等生命周期
 */

import {
  ModuleInterface,
  ModuleInstance,
  ModuleRegistry,
  ModuleStatus,
  // ModulePriority, // 优先级类型备用
  ModuleConfig,
} from '@/types/module';
import { globalCommunication, MODULE_EVENTS } from './module-communication';

/**
 * 模块注册器实现
 */
export class ModuleRegistryImpl implements ModuleRegistry {
  private modules: Map<string, ModuleInterface> = new Map();
  private instances: Map<string, ModuleInstance> = new Map();
  private dependencyGraph: Map<string, Set<string>> = new Map();
  private loadOrder: string[] = [];

  /**
   * 注册模块
   */
  async register(module: ModuleInterface): Promise<void> {
    const { config } = module;

    // 验证模块配置
    this.validateModuleConfig(config);

    // 检查模块是否已注册
    if (this.modules.has(config.id)) {
      throw new Error(`模块 ${config.id} 已经注册`);
    }

    // 验证依赖关系
    await this.validateDependencies(config);

    // 注册模块
    this.modules.set(config.id, module);

    // 创建模块实例
    const instance: ModuleInstance = {
      config,
      status: ModuleStatus.UNLOADED,
      loadTime: 0,
      lastUpdate: Date.now(),
    };

    this.instances.set(config.id, instance);

    // 更新依赖图
    this.updateDependencyGraph(config);

    // 重新计算加载顺序
    this.calculateLoadOrder();

    // 发送模块注册事件
    globalCommunication.emit({
      type: 'module:registered',
      source: 'registry',
      data: { moduleId: config.id, config },
      timestamp: Date.now(),
    });
  }

  /**
   * 注销模块
   */
  async unregister(moduleId: string): Promise<void> {
    const instance = this.instances.get(moduleId);
    if (!instance) {
      throw new Error(`模块 ${moduleId} 未注册`);
    }

    // 如果模块已加载，先卸载
    if (instance.status === ModuleStatus.LOADED) {
      await this.unload(moduleId);
    }

    // 检查是否有其他模块依赖此模块
    const dependents = this.getDependents(moduleId);
    if (dependents.length > 0) {
      throw new Error(`无法注销模块 ${moduleId}，以下模块依赖它: ${dependents.join(', ')}`);
    }

    // 移除模块
    this.modules.delete(moduleId);
    this.instances.delete(moduleId);

    // 更新依赖图
    this.dependencyGraph.delete(moduleId);

    // 重新计算加载顺序
    this.calculateLoadOrder();

    // 发送模块注销事件
    globalCommunication.emit({
      type: 'module:unregistered',
      source: 'registry',
      data: { moduleId },
      timestamp: Date.now(),
    });
  }

  /**
   * 加载模块
   */
  async load(moduleId: string): Promise<ModuleInstance> {
    const moduleDefinition = this.modules.get(moduleId);
    const instance = this.instances.get(moduleId);

    if (!moduleDefinition || !instance) {
      throw new Error(`模块 ${moduleId} 未注册`);
    }

    if (instance.status === ModuleStatus.LOADED) {
      return instance;
    }

    if (instance.status === ModuleStatus.LOADING) {
      throw new Error(`模块 ${moduleId} 正在加载中`);
    }

    try {
      // 更新状态为加载中
      instance.status = ModuleStatus.LOADING;
      instance.lastUpdate = Date.now();

      // 加载依赖模块
      await this.loadDependencies(moduleId);

      // 记录加载开始时间
      const startTime = performance.now();

      // 初始化模块
      if (moduleDefinition.initialize) {
        await moduleDefinition.initialize();
      }

      // 设置组件
      instance.component = moduleDefinition.component;

      // 调用加载回调
      if (moduleDefinition.onLoad) {
        await moduleDefinition.onLoad();
      }

      // 记录加载时间
      instance.loadTime = performance.now() - startTime;
      instance.status = ModuleStatus.LOADED;
      instance.lastUpdate = Date.now();

      // 发送模块加载事件
      globalCommunication.emit({
        type: MODULE_EVENTS.LOADED,
        source: 'registry',
        data: { moduleId, loadTime: instance.loadTime },
        timestamp: Date.now(),
      });

      return instance;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      // 更新错误状态
      instance.status = ModuleStatus.ERROR;
      instance.error = error;
      instance.lastUpdate = Date.now();

      console.error(`模块 ${moduleId} 加载失败:`, error);

      // 调用错误回调
      if (moduleDefinition.onError) {
        moduleDefinition.onError(error);
      }

      // 发送模块错误事件
      globalCommunication.emit({
        type: MODULE_EVENTS.ERROR,
        source: 'registry',
        data: { moduleId, error: error.message },
        timestamp: Date.now(),
      });

      throw error;
    }
  }

  /**
   * 卸载模块
   */
  async unload(moduleId: string): Promise<void> {
    const moduleDefinition = this.modules.get(moduleId);
    const instance = this.instances.get(moduleId);

    if (!moduleDefinition || !instance) {
      throw new Error(`模块 ${moduleId} 未注册`);
    }

    if (instance.status !== ModuleStatus.LOADED) {
      return;
    }

    try {
      // 调用卸载回调
      if (moduleDefinition.onUnload) {
        await moduleDefinition.onUnload();
      }

      // 销毁模块
      if (moduleDefinition.destroy) {
        await moduleDefinition.destroy();
      }

      // 更新状态
      instance.status = ModuleStatus.UNLOADED;
      instance.component = undefined;
      instance.error = undefined;
      instance.lastUpdate = Date.now();

      // 发送模块卸载事件
      globalCommunication.emit({
        type: MODULE_EVENTS.UNLOADED,
        source: 'registry',
        data: { moduleId },
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error(`模块 ${moduleId} 卸载失败:`, error);
      throw error;
    }
  }

  /**
   * 获取模块实例
   */
  get(moduleId: string): ModuleInstance | undefined {
    return this.instances.get(moduleId);
  }

  /**
   * 获取模块实例（返回null而不是undefined）
   */
  getInstance(moduleId: string): ModuleInstance | null {
    return this.instances.get(moduleId) || null;
  }

  /**
   * 获取所有模块实例
   */
  getAll(): ModuleInstance[] {
    return Array.from(this.instances.values());
  }

  /**
   * 检查模块是否已加载
   */
  isLoaded(moduleId: string): boolean {
    const instance = this.instances.get(moduleId);
    return instance?.status === ModuleStatus.LOADED;
  }

  /**
   * 获取模块依赖
   */
  getDependencies(moduleId: string): string[] {
    const dependencies = this.dependencyGraph.get(moduleId);
    return dependencies ? Array.from(dependencies) : [];
  }

  /**
   * 获取加载顺序
   */
  getLoadOrder(): string[] {
    return [...this.loadOrder];
  }

  /**
   * 验证模块配置
   */
  private validateModuleConfig(config: ModuleConfig): void {
    if (!config.id) {
      throw new Error('模块ID不能为空');
    }

    if (!config.name) {
      throw new Error('模块名称不能为空');
    }

    if (!config.version) {
      throw new Error('模块版本不能为空');
    }

    if (config.priority === undefined) {
      throw new Error('模块优先级不能为空');
    }
  }

  /**
   * 验证依赖关系
   */
  private async validateDependencies(config: ModuleConfig): Promise<void> {
    if (!config.dependencies) return;

    for (const depId of config.dependencies) {
      if (!this.modules.has(depId)) {
        throw new Error(`依赖模块 ${depId} 未注册`);
      }
    }

    // 检查循环依赖
    if (this.hasCircularDependency(config.id, config.dependencies)) {
      throw new Error(`模块 ${config.id} 存在循环依赖`);
    }
  }

  /**
   * 检查循环依赖
   */
  private hasCircularDependency(moduleId: string, _dependencies: string[]): boolean {
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const dfs = (id: string): boolean => {
      if (recursionStack.has(id)) return true;
      if (visited.has(id)) return false;

      visited.add(id);
      recursionStack.add(id);

      const deps = this.dependencyGraph.get(id);
      if (deps) {
        for (const dep of deps) {
          if (dfs(dep)) return true;
        }
      }

      recursionStack.delete(id);
      return false;
    };

    return dfs(moduleId);
  }

  /**
   * 更新依赖图
   */
  private updateDependencyGraph(config: ModuleConfig): void {
    const dependencies = new Set(config.dependencies || []);
    this.dependencyGraph.set(config.id, dependencies);
  }

  /**
   * 计算加载顺序（拓扑排序）
   */
  private calculateLoadOrder(): void {
    const visited = new Set<string>();
    const temp = new Set<string>();
    const result: string[] = [];

    const visit = (moduleId: string): void => {
      if (temp.has(moduleId)) {
        throw new Error(`检测到循环依赖: ${moduleId}`);
      }
      if (visited.has(moduleId)) return;

      temp.add(moduleId);
      const dependencies = this.dependencyGraph.get(moduleId);
      if (dependencies) {
        dependencies.forEach(visit);
      }
      temp.delete(moduleId);
      visited.add(moduleId);
      result.push(moduleId);
    };

    // 按优先级排序模块
    const sortedModules = Array.from(this.instances.values())
      .sort((a, b) => a.config.priority - b.config.priority)
      .map(instance => instance.config.id);

    sortedModules.forEach(moduleId => {
      if (!visited.has(moduleId)) {
        visit(moduleId);
      }
    });

    this.loadOrder = result;
  }

  /**
   * 加载依赖模块
   */
  private async loadDependencies(moduleId: string): Promise<void> {
    const dependencies = this.getDependencies(moduleId);

    for (const depId of dependencies) {
      if (!this.isLoaded(depId)) {
        await this.load(depId);
      }
    }
  }

  /**
   * 获取依赖此模块的模块列表
   */
  private getDependents(moduleId: string): string[] {
    const dependents: string[] = [];

    this.dependencyGraph.forEach((dependencies, id) => {
      if (dependencies.has(moduleId)) {
        dependents.push(id);
      }
    });

    return dependents;
  }
}

// 创建全局模块注册器实例
export const globalRegistry = new ModuleRegistryImpl();
