/**
 * 云夕AI平台 - 模块注册中心
 * 统一管理所有模块的注册和配置
 */

import { globalRegistry } from '@/utils/module-registry';
import { globalModuleManager } from '@/utils/module-manager';
import { container, SERVICE_IDENTIFIERS } from '@/core/di/Container';
import type { IEnvironmentService } from '@/core/services/EnvironmentService';

// 导入所有模块
import { heroModule } from './hero/HeroModule';
import { navigationModule } from './navigation/NavigationModule';

/**
 * 模块注册列表
 * 按优先级和依赖关系排序
 */
const moduleList = [
  // 关键模块 - 优先级 0
  navigationModule,
  heroModule,

  // 其他模块将在这里添加
];

/**
 * 注册所有模块
 */
export async function registerAllModules(): Promise<void> {
  try {
    // 按顺序注册模块
    for (const moduleDefinition of moduleList) {
      try {
        await globalRegistry.register(moduleDefinition);
      } catch (error) {
        console.error(`模块 ${moduleDefinition.config.id} 注册失败:`, error);
        // 继续注册其他模块
      }
    }
  } catch (error) {
    console.error('模块注册过程中发生错误:', error);
    throw error;
  }
}

/**
 * 启动模块系统
 */
export async function startModuleSystem(): Promise<void> {
  try {
    // 先注册所有模块
    await registerAllModules();

    // 启动模块管理器
    await globalModuleManager.startAll();
  } catch (error) {
    console.error('模块系统启动失败:', error);
    throw error;
  }
}

/**
 * 停止模块系统
 */
export async function stopModuleSystem(): Promise<void> {
  try {
    await globalModuleManager.stopAll();
  } catch (error) {
    console.error('停止模块系统时发生错误:', error);
    throw error;
  }
}

/**
 * 获取模块系统状态
 */
export function getModuleSystemStatus() {
  return {
    registeredModules: globalRegistry.getAll().length,
    systemStatus: globalModuleManager.getSystemStatus(),
    performanceMetrics: globalModuleManager.getPerformanceMetrics(),
  };
}

/**
 * 开发模式下的模块热重载
 */
export async function reloadModule(moduleId: string): Promise<void> {
  try {
    const envService = container.resolve<IEnvironmentService>(
      SERVICE_IDENTIFIERS.ENVIRONMENT_SERVICE
    );
    if (envService.isDevelopment()) {
      try {
        await globalModuleManager.reloadModule(moduleId);
      } catch (error) {
        console.error(`模块 ${moduleId} 热重载失败:`, error);
        throw error;
      }
    } else {
      console.warn('模块热重载仅在开发模式下可用');
    }
  } catch (serviceError) {
    console.warn('EnvironmentService not available, skipping hot reload');
  }
}

/**
 * 导出模块管理器实例供外部使用
 */
export { globalModuleManager as moduleManager };
export { globalRegistry as moduleRegistry };

/**
 * 导出模块列表供调试使用
 */
export { moduleList };

// 默认导出启动函数
export default startModuleSystem;
