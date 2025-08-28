/**
 * 云夕AI平台 - 模块系统类型定义
 * 实现完全的组件隔离架构
 */

import { ReactNode, ComponentType } from 'react';

// 模块状态枚举
export enum ModuleStatus {
  UNLOADED = 'unloaded',
  LOADING = 'loading',
  LOADED = 'loaded',
  ERROR = 'error',
  DISABLED = 'disabled',
}

// 模块优先级
export enum ModulePriority {
  CRITICAL = 0, // 关键模块，必须加载
  HIGH = 1, // 高优先级
  NORMAL = 2, // 普通优先级
  LOW = 3, // 低优先级
  LAZY = 4, // 懒加载
}

// 模块配置接口
export interface ModuleConfig {
  id: string;
  name: string;
  version: string;
  description?: string;
  priority: ModulePriority;
  dependencies?: string[];
  optionalDependencies?: string[];
  lazy?: boolean;
  enabled?: boolean;
  metadata?: Record<string, any>;
}

// 模块接口定义
export interface ModuleInterface {
  config: ModuleConfig;
  component: ComponentType<any>;
  initialize?: () => Promise<void> | void;
  destroy?: () => Promise<void> | void;
  onLoad?: () => Promise<void> | void;
  onUnload?: () => Promise<void> | void;
  onError?: (error: Error) => void;
}

// 模块实例状态
export interface ModuleInstance {
  config: ModuleConfig;
  status: ModuleStatus;
  component?: ComponentType<any>;
  error?: Error;
  loadTime?: number;
  lastUpdate?: number;
}

// 模块通信事件
export interface ModuleEvent {
  type: string;
  source: string;
  target?: string;
  data?: any;
  timestamp: number;
}

// 模块通信接口
export interface ModuleCommunication {
  emit: (event: ModuleEvent) => void;
  on: (eventType: string, handler: (event: ModuleEvent) => void) => void;
  off: (eventType: string, handler?: (event: ModuleEvent) => void) => void;
  request: (target: string, data: any) => Promise<any>;
  respond: (source: string, data: any) => void;
}

// 模块上下文
export interface ModuleContext {
  moduleId: string;
  communication: ModuleCommunication;
  store: any; // 全局状态管理
  utils: Record<string, any>;
  config: Record<string, any>;
}

// 模块注册器接口
export interface ModuleRegistry {
  register: (module: ModuleInterface) => Promise<void>;
  unregister: (moduleId: string) => Promise<void>;
  load: (moduleId: string) => Promise<ModuleInstance>;
  unload: (moduleId: string) => Promise<void>;
  get: (moduleId: string) => ModuleInstance | undefined;
  getInstance: (moduleId: string) => ModuleInstance | null;
  getAll: () => ModuleInstance[];
  isLoaded: (moduleId: string) => boolean;
  getDependencies: (moduleId: string) => string[];
  getLoadOrder: () => string[];
}

// 模块管理器接口
export interface ModuleManager {
  registry: ModuleRegistry;
  communication: ModuleCommunication;
  loadModule: (moduleId: string) => Promise<ModuleInstance | null>;
  unloadModule: (moduleId: string) => Promise<void>;
  reloadModule: (moduleId: string) => Promise<void>;
  enableModule: (moduleId: string) => Promise<void>;
  disableModule: (moduleId: string) => Promise<void>;
  getModuleStatus: (moduleId: string) => ModuleStatus;
  getAllModules: () => ModuleInstance[];
  startAll: () => Promise<void>;
  stopAll: () => Promise<void>;
}

// 模块HOC属性
export interface ModuleHOCProps {
  moduleId: string;
  fallback?: ReactNode;
  errorBoundary?: ComponentType<{ error: Error; retry: () => void }>;
  loadingComponent?: ComponentType;
  onLoad?: () => void;
  onError?: (error: Error) => void;
}

// 模块容器属性
export interface ModuleContainerProps {
  modules: string[];
  layout?: 'grid' | 'flex' | 'stack';
  spacing?: number;
  className?: string;
  fallback?: ReactNode;
  errorBoundary?: ComponentType<{ error: Error; retry: () => void }>;
}

// 模块路由配置
export interface ModuleRoute {
  path: string;
  moduleId: string;
  exact?: boolean;
  guards?: string[];
  metadata?: Record<string, any>;
}

// 模块权限
export interface ModulePermission {
  moduleId: string;
  permissions: string[];
  roles?: string[];
  conditions?: Record<string, any>;
}

// 模块性能指标
export interface ModuleMetrics {
  moduleId: string;
  loadTime: number;
  renderTime: number;
  memoryUsage: number;
  errorCount: number;
  lastAccess: number;
}

// 模块开发工具接口
export interface ModuleDevTools {
  inspect: (moduleId: string) => ModuleInstance;
  reload: (moduleId: string) => Promise<void>;
  getMetrics: (moduleId: string) => ModuleMetrics;
  getAllMetrics: () => ModuleMetrics[];
  enableHotReload: (moduleId: string) => void;
  disableHotReload: (moduleId: string) => void;
}

// 枚举已在上面使用 export enum 导出，类型已在定义时导出，无需重复导出

// 枚举已在上面使用 export enum 导出，无需重复导出
