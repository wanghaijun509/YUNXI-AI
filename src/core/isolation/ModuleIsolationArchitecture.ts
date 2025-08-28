/**
 * 云夕AI平台 - 企业级模块隔离架构
 * 提供完整的模块隔离、监控、故障转移和依赖管理能力
 */

import { EventEmitter } from 'events';

// 模块标识符类型
export type ModuleId = 'writing-tools' | 'writing-guide' | 'works-showcase' | 'community' | 'pricing' | 'shared';

// 模块状态枚举
export enum ModuleStatus {
  INITIALIZING = 'initializing',
  HEALTHY = 'healthy',
  WARNING = 'warning',
  ERROR = 'error',
  DEGRADED = 'degraded',
  OFFLINE = 'offline'
}

// 隔离级别枚举
export enum IsolationLevel {
  STRICT = 'strict',      // 完全隔离，不允许任何跨模块访问
  MODERATE = 'moderate',  // 允许访问白名单中的共享组件
  LOOSE = 'loose'         // 允许有限的跨模块通信
}

// 模块配置接口
export interface ModuleConfig {
  id: ModuleId;
  name: string;
  version: string;
  isolationLevel: IsolationLevel;
  allowedDependencies: string[];
  blockedDependencies: string[];
  sharedComponents: string[];
  errorBoundary: boolean;
  lazyLoad: boolean;
  healthCheck: boolean;
  fallbackComponent?: string;
  maxRetries: number;
  retryDelay: number;
}

// 模块健康状态接口
export interface ModuleHealth {
  moduleId: ModuleId;
  status: ModuleStatus;
  lastCheck: Date;
  errorCount: number;
  warningCount: number;
  performance: {
    loadTime: number;
    renderTime: number;
    memoryUsage: number;
  };
  dependencies: {
    resolved: string[];
    failed: string[];
  };
}

// 隔离违规接口
export interface IsolationViolation {
  id: string;
  moduleId: ModuleId;
  violationType: 'dependency' | 'state' | 'communication' | 'build';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  stackTrace?: string;
  timestamp: Date;
  resolved: boolean;
}

// 模块通信事件接口
export interface ModuleCommunicationEvent {
  id: string;
  sourceModule: ModuleId;
  targetModule: ModuleId;
  eventType: string;
  payload: any;
  timestamp: Date;
  acknowledged: boolean;
}

/**
 * 企业级模块隔离管理器
 */
export class EnterpriseModuleIsolationManager extends EventEmitter {
  private static instance: EnterpriseModuleIsolationManager;
  private modules = new Map<ModuleId, ModuleConfig>();
  private moduleHealth = new Map<ModuleId, ModuleHealth>();
  private violations: IsolationViolation[] = [];
  private communicationLog: ModuleCommunicationEvent[] = [];
  private isEnabled = true;
  private healthCheckInterval: NodeJS.Timeout | null = null;

  private constructor() {
    super();
    this.initializeDefaultConfigs();
    this.startHealthMonitoring();
  }

  static getInstance(): EnterpriseModuleIsolationManager {
    if (!EnterpriseModuleIsolationManager.instance) {
      EnterpriseModuleIsolationManager.instance = new EnterpriseModuleIsolationManager();
    }
    return EnterpriseModuleIsolationManager.instance;
  }

  /**
   * 初始化默认模块配置
   */
  private initializeDefaultConfigs() {
    const defaultConfigs: ModuleConfig[] = [
      {
        id: 'writing-tools',
        name: '创作工具模块',
        version: '1.0.0',
        isolationLevel: IsolationLevel.STRICT,
        allowedDependencies: [
          '@/core/shared/components',
          '@/core/shared/hooks',
          '@/core/shared/utils',
          '@/core/communication/EventBus'
        ],
        blockedDependencies: [
          '@/modules/writing-guide',
          '@/modules/works-showcase',
          '@/modules/community',
          '@/modules/pricing'
        ],
        sharedComponents: ['UnifiedBackground', 'Section', 'GridContainer'],
        errorBoundary: true,
        lazyLoad: true,
        healthCheck: true,
        maxRetries: 3,
        retryDelay: 1000
      },
      {
        id: 'writing-guide',
        name: '创作指南模块',
        version: '1.0.0',
        isolationLevel: IsolationLevel.STRICT,
        allowedDependencies: [
          '@/core/shared/components',
          '@/core/shared/hooks',
          '@/core/shared/utils',
          '@/core/communication/EventBus'
        ],
        blockedDependencies: [
          '@/modules/writing-tools',
          '@/modules/works-showcase',
          '@/modules/community',
          '@/modules/pricing'
        ],
        sharedComponents: ['UnifiedBackground', 'Section', 'GridContainer'],
        errorBoundary: true,
        lazyLoad: true,
        healthCheck: true,
        maxRetries: 3,
        retryDelay: 1000
      },
      {
        id: 'works-showcase',
        name: '作品展示模块',
        version: '1.0.0',
        isolationLevel: IsolationLevel.MODERATE,
        allowedDependencies: [
          '@/core/shared/components',
          '@/core/shared/hooks',
          '@/core/shared/utils',
          '@/core/communication/EventBus'
        ],
        blockedDependencies: [
          '@/modules/writing-tools',
          '@/modules/writing-guide',
          '@/modules/community',
          '@/modules/pricing'
        ],
        sharedComponents: ['UnifiedBackground', 'Section', 'GridContainer'],
        errorBoundary: true,
        lazyLoad: true,
        healthCheck: true,
        maxRetries: 3,
        retryDelay: 1000
      },
      {
        id: 'community',
        name: '创作社区模块',
        version: '1.0.0',
        isolationLevel: IsolationLevel.MODERATE,
        allowedDependencies: [
          '@/core/shared/components',
          '@/core/shared/hooks',
          '@/core/shared/utils',
          '@/core/communication/EventBus'
        ],
        blockedDependencies: [
          '@/modules/writing-tools',
          '@/modules/writing-guide',
          '@/modules/works-showcase',
          '@/modules/pricing'
        ],
        sharedComponents: ['UnifiedBackground', 'Section', 'GridContainer'],
        errorBoundary: true,
        lazyLoad: true,
        healthCheck: true,
        maxRetries: 3,
        retryDelay: 1000
      },
      {
        id: 'pricing',
        name: '定价方案模块',
        version: '1.0.0',
        isolationLevel: IsolationLevel.STRICT,
        allowedDependencies: [
          '@/core/shared/components',
          '@/core/shared/hooks',
          '@/core/shared/utils',
          '@/core/communication/EventBus'
        ],
        blockedDependencies: [
          '@/modules/writing-tools',
          '@/modules/writing-guide',
          '@/modules/works-showcase',
          '@/modules/community'
        ],
        sharedComponents: ['UnifiedBackground', 'Section', 'GridContainer'],
        errorBoundary: true,
        lazyLoad: true,
        healthCheck: true,
        maxRetries: 3,
        retryDelay: 1000
      }
    ];

    defaultConfigs.forEach(config => {
      this.modules.set(config.id, config);
      this.initializeModuleHealth(config.id);
    });
  }

  /**
   * 初始化模块健康状态
   */
  private initializeModuleHealth(moduleId: ModuleId) {
    this.moduleHealth.set(moduleId, {
      moduleId,
      status: ModuleStatus.INITIALIZING,
      lastCheck: new Date(),
      errorCount: 0,
      warningCount: 0,
      performance: {
        loadTime: 0,
        renderTime: 0,
        memoryUsage: 0
      },
      dependencies: {
        resolved: [],
        failed: []
      }
    });
  }

  /**
   * 启动健康监控
   */
  private startHealthMonitoring() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    this.healthCheckInterval = setInterval(() => {
      this.performHealthCheck();
    }, 30000); // 每30秒检查一次
  }

  /**
   * 执行健康检查
   */
  private performHealthCheck() {
    this.modules.forEach((config, moduleId) => {
      if (config.healthCheck) {
        this.checkModuleHealth(moduleId);
      }
    });
  }

  /**
   * 检查单个模块健康状态
   */
  private checkModuleHealth(moduleId: ModuleId) {
    const health = this.moduleHealth.get(moduleId);
    if (!health) return;

    // 更新检查时间
    health.lastCheck = new Date();

    // 检查错误计数
    if (health.errorCount > 5) {
      health.status = ModuleStatus.ERROR;
    } else if (health.warningCount > 10) {
      health.status = ModuleStatus.WARNING;
    } else {
      health.status = ModuleStatus.HEALTHY;
    }

    // 发出健康状态事件
    this.emit('module:health:update', { moduleId, health });
  }

  /**
   * 注册模块
   */
  registerModule(config: ModuleConfig) {
    this.modules.set(config.id, config);
    this.initializeModuleHealth(config.id);
    this.emit('module:registered', config);
  }

  /**
   * 获取模块配置
   */
  getModuleConfig(moduleId: ModuleId): ModuleConfig | undefined {
    return this.modules.get(moduleId);
  }

  /**
   * 获取模块健康状态
   */
  getModuleHealth(moduleId: ModuleId): ModuleHealth | undefined {
    return this.moduleHealth.get(moduleId);
  }

  /**
   * 获取所有模块健康状态
   */
  getAllModuleHealth(): Map<ModuleId, ModuleHealth> {
    return new Map(this.moduleHealth);
  }

  /**
   * 记录隔离违规
   */
  recordViolation(violation: Omit<IsolationViolation, 'id' | 'timestamp' | 'resolved'>) {
    const fullViolation: IsolationViolation = {
      ...violation,
      id: `violation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      resolved: false
    };

    this.violations.push(fullViolation);

    // 更新模块健康状态
    const health = this.moduleHealth.get(violation.moduleId);
    if (health) {
      if (violation.severity === 'critical' || violation.severity === 'high') {
        health.errorCount++;
      } else {
        health.warningCount++;
      }
    }

    // 发出违规事件
    this.emit('isolation:violation', fullViolation);

    // 在开发环境中输出警告
    if (process.env.NODE_ENV === 'development') {
      console.warn(`🚨 模块隔离违规 [${violation.severity}]:`, violation.description);
    }
  }

  /**
   * 解决违规
   */
  resolveViolation(violationId: string) {
    const violation = this.violations.find(v => v.id === violationId);
    if (violation) {
      violation.resolved = true;
      this.emit('isolation:violation:resolved', violation);
    }
  }

  /**
   * 获取未解决的违规
   */
  getUnresolvedViolations(): IsolationViolation[] {
    return this.violations.filter(v => !v.resolved);
  }

  /**
   * 清理旧违规记录
   */
  cleanupOldViolations(maxAge: number = 24 * 60 * 60 * 1000) { // 默认24小时
    const cutoff = new Date(Date.now() - maxAge);
    this.violations = this.violations.filter(v => v.timestamp > cutoff || !v.resolved);
  }

  /**
   * 检查依赖访问权限
   */
  checkDependencyAccess(moduleId: ModuleId, dependencyPath: string): boolean {
    const config = this.modules.get(moduleId);
    if (!config) {
      this.recordViolation({
        moduleId,
        violationType: 'dependency',
        severity: 'high',
        description: `未注册的模块 ${moduleId} 尝试访问依赖 ${dependencyPath}`
      });
      return false;
    }

    // 检查是否在阻止列表中
    const isBlocked = config.blockedDependencies.some(blocked =>
      dependencyPath.includes(blocked) || dependencyPath.startsWith(blocked)
    );

    if (isBlocked) {
      this.recordViolation({
        moduleId,
        violationType: 'dependency',
        severity: 'critical',
        description: `模块 ${moduleId} 尝试访问被阻止的依赖 ${dependencyPath}`
      });
      return false;
    }

    // 检查是否在允许列表中
    const isAllowed = config.allowedDependencies.some(allowed =>
      dependencyPath.startsWith(allowed)
    );

    if (!isAllowed) {
      this.recordViolation({
        moduleId,
        violationType: 'dependency',
        severity: 'medium',
        description: `模块 ${moduleId} 尝试访问未授权的依赖 ${dependencyPath}`
      });
      return false;
    }

    return true;
  }

  /**
   * 检查模块间通信权限
   */
  checkCommunicationPermission(sourceModule: ModuleId, targetModule: ModuleId): boolean {
    // 同一模块内部通信总是允许的
    if (sourceModule === targetModule) {
      return true;
    }

    const sourceConfig = this.modules.get(sourceModule);
    const targetConfig = this.modules.get(targetModule);

    if (!sourceConfig || !targetConfig) {
      return false;
    }

    // 检查隔离级别
    if (sourceConfig.isolationLevel === IsolationLevel.STRICT &&
        targetConfig.isolationLevel === IsolationLevel.STRICT) {
      // 严格隔离模式下，只允许通过事件总线通信
      return false;
    }

    // 检查是否在阻止列表中
    const isBlocked = sourceConfig.blockedDependencies.some(blocked =>
      blocked.includes(targetModule)
    );

    if (isBlocked) {
      this.recordViolation({
        moduleId: sourceModule,
        violationType: 'communication',
        severity: 'high',
        description: `模块 ${sourceModule} 尝试与被阻止的模块 ${targetModule} 通信`
      });
      return false;
    }

    return true;
  }

  /**
   * 更新模块性能指标
   */
  updateModulePerformance(moduleId: ModuleId, metrics: {
    loadTime?: number;
    renderTime?: number;
    memoryUsage?: number;
  }) {
    const health = this.moduleHealth.get(moduleId);
    if (health) {
      if (metrics.loadTime !== undefined) {
        health.performance.loadTime = metrics.loadTime;
      }
      if (metrics.renderTime !== undefined) {
        health.performance.renderTime = metrics.renderTime;
      }
      if (metrics.memoryUsage !== undefined) {
        health.performance.memoryUsage = metrics.memoryUsage;
      }
      health.lastCheck = new Date();
    }
  }

  /**
   * 获取模块依赖关系图
   */
  getDependencyGraph(): Map<ModuleId, string[]> {
    const graph = new Map<ModuleId, string[]>();

    this.modules.forEach((config, moduleId) => {
      graph.set(moduleId, config.allowedDependencies);
    });

    return graph;
  }

  /**
   * 检测循环依赖
   */
  detectCircularDependencies(): string[] {
    const graph = this.getDependencyGraph();
    const visited = new Set<ModuleId>();
    const recursionStack = new Set<ModuleId>();
    const cycles: string[] = [];

    const dfs = (moduleId: ModuleId, path: ModuleId[]): void => {
      visited.add(moduleId);
      recursionStack.add(moduleId);

      const dependencies = graph.get(moduleId) || [];

      for (const dep of dependencies) {
        // 检查依赖是否是另一个模块
        const depModuleId = this.extractModuleIdFromPath(dep);
        if (depModuleId && this.modules.has(depModuleId)) {
          if (!visited.has(depModuleId)) {
            dfs(depModuleId, [...path, depModuleId]);
          } else if (recursionStack.has(depModuleId)) {
            cycles.push(`循环依赖: ${[...path, depModuleId].join(' -> ')}`);
          }
        }
      }

      recursionStack.delete(moduleId);
    };

    this.modules.forEach((_, moduleId) => {
      if (!visited.has(moduleId)) {
        dfs(moduleId, [moduleId]);
      }
    });

    return cycles;
  }

  /**
   * 从路径中提取模块ID
   */
  private extractModuleIdFromPath(path: string): ModuleId | null {
    const moduleMatch = path.match(/@\/modules\/([^\/]+)/);
    if (moduleMatch) {
      const moduleName = moduleMatch[1];
      switch (moduleName) {
        case 'writing-tools':
          return 'writing-tools';
        case 'writing-guide':
          return 'writing-guide';
        case 'works-showcase':
          return 'works-showcase';
        case 'community':
          return 'community';
        case 'pricing':
          return 'pricing';
        default:
          return null;
      }
    }
    return null;
  }

  /**
   * 生成隔离报告
   */
  generateIsolationReport() {
    const report = {
      timestamp: new Date(),
      modules: Array.from(this.modules.entries()).map(([id, config]) => ({
        id,
        name: config.name,
        version: config.version,
        isolationLevel: config.isolationLevel,
        health: this.moduleHealth.get(id),
        allowedDependencies: config.allowedDependencies.length,
        blockedDependencies: config.blockedDependencies.length
      })),
      violations: {
        total: this.violations.length,
        unresolved: this.getUnresolvedViolations().length,
        bySeverity: {
          critical: this.violations.filter(v => v.severity === 'critical').length,
          high: this.violations.filter(v => v.severity === 'high').length,
          medium: this.violations.filter(v => v.severity === 'medium').length,
          low: this.violations.filter(v => v.severity === 'low').length
        },
        byType: {
          dependency: this.violations.filter(v => v.violationType === 'dependency').length,
          state: this.violations.filter(v => v.violationType === 'state').length,
          communication: this.violations.filter(v => v.violationType === 'communication').length,
          build: this.violations.filter(v => v.violationType === 'build').length
        }
      },
      circularDependencies: this.detectCircularDependencies(),
      systemHealth: {
        healthyModules: Array.from(this.moduleHealth.values()).filter(h => h.status === ModuleStatus.HEALTHY).length,
        errorModules: Array.from(this.moduleHealth.values()).filter(h => h.status === ModuleStatus.ERROR).length,
        warningModules: Array.from(this.moduleHealth.values()).filter(h => h.status === ModuleStatus.WARNING).length
      }
    };

    return report;
  }

  /**
   * 销毁管理器
   */
  destroy() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
    this.removeAllListeners();
  }
}

// 导出单例实例
export const moduleIsolationManager = EnterpriseModuleIsolationManager.getInstance();
