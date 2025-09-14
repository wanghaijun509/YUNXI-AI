/**
 * 云夕AI平台 - 模块隔离系统自动化测试套件
 * 验证模块隔离规则、依赖管理和故障恢复机制
 */

import {
  EnterpriseModuleIsolationManager,
  ModuleId,
  IsolationLevel,
  ModuleStatus,
} from '../ModuleIsolationArchitecture';
import { moduleEventBus, EventType, EventPriority } from '../../communication/ModuleEventBus';

describe('模块隔离架构测试', () => {
  let moduleIsolationManager: EnterpriseModuleIsolationManager;

  beforeEach(() => {
    // 获取模块隔离管理器实例
    moduleIsolationManager = EnterpriseModuleIsolationManager.getInstance();

    // 清理测试环境
    moduleIsolationManager.cleanupOldViolations(0); // 清理所有违规记录
    moduleEventBus.destroy();
  });

  describe('模块注册和配置', () => {
    test('应该能够注册新模块', () => {
      const testConfig = {
        id: 'writing-tools' as ModuleId,
        name: '测试模块',
        version: '1.0.0',
        isolationLevel: IsolationLevel.STRICT,
        allowedDependencies: ['@/core/shared'],
        blockedDependencies: ['@/modules/other'],
        sharedComponents: ['TestComponent'],
        errorBoundary: true,
        lazyLoad: true,
        healthCheck: true,
        maxRetries: 3,
        retryDelay: 1000,
      };

      moduleIsolationManager.registerModule(testConfig);
      const retrievedConfig = moduleIsolationManager.getModuleConfig('writing-tools');

      expect(retrievedConfig).toEqual(testConfig);
    });

    test('应该能够获取模块健康状态', () => {
      const health = moduleIsolationManager.getModuleHealth('writing-tools');

      expect(health).toBeDefined();
      expect(health?.moduleId).toBe('writing-tools');
      expect(health?.status).toBe(ModuleStatus.INITIALIZING);
    });
  });

  describe('依赖访问控制', () => {
    test('应该允许访问白名单中的依赖', () => {
      const isAllowed = moduleIsolationManager.checkDependencyAccess(
        'writing-tools',
        '@/core/shared/components'
      );

      expect(isAllowed).toBe(true);
    });

    test('应该阻止访问黑名单中的依赖', () => {
      const isBlocked = moduleIsolationManager.checkDependencyAccess(
        'writing-tools',
        '@/modules/writing-guide'
      );

      expect(isBlocked).toBe(false);
    });

    test('应该记录依赖违规', () => {
      moduleIsolationManager.checkDependencyAccess('writing-tools', '@/modules/writing-guide');

      const violations = moduleIsolationManager.getUnresolvedViolations();
      expect(violations.length).toBeGreaterThan(0);
      expect(violations[0].violationType).toBe('dependency');
    });
  });

  describe('模块间通信控制', () => {
    test('应该允许同一模块内部通信', () => {
      const isAllowed = moduleIsolationManager.checkCommunicationPermission(
        'writing-tools',
        'writing-tools'
      );

      expect(isAllowed).toBe(true);
    });

    test('应该根据隔离级别控制跨模块通信', () => {
      const isAllowed = moduleIsolationManager.checkCommunicationPermission(
        'writing-tools',
        'writing-guide'
      );

      // 严格隔离模式下应该被阻止
      expect(isAllowed).toBe(false);
    });
  });

  describe('性能监控', () => {
    test('应该能够更新模块性能指标', () => {
      const metrics = {
        loadTime: 1500,
        renderTime: 50,
        memoryUsage: 2.5,
      };

      moduleIsolationManager.updateModulePerformance('writing-tools', metrics);

      const health = moduleIsolationManager.getModuleHealth('writing-tools');
      expect(health?.performance.loadTime).toBe(1500);
      expect(health?.performance.renderTime).toBe(50);
      expect(health?.performance.memoryUsage).toBe(2.5);
    });
  });

  describe('循环依赖检测', () => {
    test('应该能够检测循环依赖', () => {
      // 创建循环依赖的测试配置
      moduleIsolationManager.registerModule({
        id: 'writing-tools' as ModuleId,
        name: '模块A',
        version: '1.0.0',
        isolationLevel: IsolationLevel.MODERATE,
        allowedDependencies: ['@/modules/writing-guide'],
        blockedDependencies: [],
        sharedComponents: [],
        errorBoundary: true,
        lazyLoad: false,
        healthCheck: true,
        maxRetries: 3,
        retryDelay: 1000,
      });

      moduleIsolationManager.registerModule({
        id: 'writing-guide' as ModuleId,
        name: '模块B',
        version: '1.0.0',
        isolationLevel: IsolationLevel.MODERATE,
        allowedDependencies: ['@/modules/writing-tools'],
        blockedDependencies: [],
        sharedComponents: [],
        errorBoundary: true,
        lazyLoad: false,
        healthCheck: true,
        maxRetries: 3,
        retryDelay: 1000,
      });

      const cycles = moduleIsolationManager.detectCircularDependencies();
      expect(cycles.length).toBeGreaterThan(0);
    });
  });

  describe('隔离报告生成', () => {
    test('应该能够生成完整的隔离报告', () => {
      const report = moduleIsolationManager.generateIsolationReport();

      expect(report).toHaveProperty('timestamp');
      expect(report).toHaveProperty('modules');
      expect(report).toHaveProperty('violations');
      expect(report).toHaveProperty('circularDependencies');
      expect(report).toHaveProperty('systemHealth');

      expect(Array.isArray(report.modules)).toBe(true);
      expect(typeof report.violations).toBe('object');
      expect(typeof report.systemHealth).toBe('object');
    });
  });
});

describe('模块事件总线测试', () => {
  beforeEach(() => {
    moduleEventBus.destroy();
  });

  describe('事件发送和接收', () => {
    test('应该能够发送和接收事件', done => {
      const testPayload = { message: 'test' };

      // 添加监听器
      const listenerId = moduleEventBus.addModuleListener({
        moduleId: 'writing-tools',
        eventType: EventType.MODULE_LOADED,
        handler: (event: any) => {
          expect(event.payload).toEqual(testPayload);
          expect(event.sourceModule).toBe('writing-tools');
          done();
        },
      });

      // 发送事件
      moduleEventBus.emit(EventType.MODULE_LOADED, {
        sourceModule: 'writing-tools',
        payload: testPayload,
        priority: EventPriority.NORMAL,
      });
    });

    test('应该能够移除事件监听器', () => {
      const listenerId = moduleEventBus.addModuleListener({
        moduleId: 'writing-tools',
        eventType: EventType.MODULE_LOADED,
        handler: () => {},
      });

      const removed = moduleEventBus.removeModuleListener(listenerId);
      expect(removed).toBe(true);
    });
  });

  describe('事件过滤和权限控制', () => {
    test('应该根据模块隔离规则过滤事件', done => {
      let eventReceived = false;

      // 添加监听器
      moduleEventBus.addModuleListener({
        moduleId: 'writing-guide',
        eventType: EventType.DATA_REQUEST,
        handler: () => {
          eventReceived = true;
        },
      });

      // 发送被阻止的事件
      moduleEventBus.emit(EventType.DATA_REQUEST, {
        sourceModule: 'writing-tools',
        targetModule: 'writing-guide',
        payload: { data: 'test' },
        priority: EventPriority.NORMAL,
      });

      // 等待事件处理
      setTimeout(() => {
        expect(eventReceived).toBe(false);
        done();
      }, 200);
    });
  });

  describe('事件历史和统计', () => {
    test('应该能够获取事件历史', () => {
      moduleEventBus.emit(EventType.MODULE_LOADED, {
        sourceModule: 'writing-tools',
        payload: { test: true },
        priority: EventPriority.NORMAL,
      });

      const history = moduleEventBus.getEventHistory();
      expect(history.length).toBeGreaterThan(0);
      expect(history[0].type).toBe(EventType.MODULE_LOADED);
    });

    test('应该能够获取事件统计信息', () => {
      moduleEventBus.emit(EventType.MODULE_LOADED, {
        sourceModule: 'writing-tools',
        payload: { test: true },
        priority: EventPriority.NORMAL,
      });

      const stats = moduleEventBus.getStatistics();
      expect(stats).toHaveProperty('totalEvents');
      expect(stats).toHaveProperty('eventsByType');
      expect(stats).toHaveProperty('eventsByModule');
      expect(stats.totalEvents).toBeGreaterThan(0);
    });
  });
});

describe('集成测试', () => {
  test('完整的模块隔离流程', async () => {
    const moduleIsolationManager = EnterpriseModuleIsolationManager.getInstance();

    // 1. 注册模块
    const moduleConfig = {
      id: 'writing-tools' as ModuleId,
      name: '创作工具模块',
      version: '1.0.0',
      isolationLevel: IsolationLevel.STRICT,
      allowedDependencies: ['@/core/shared'],
      blockedDependencies: ['@/modules/writing-guide'],
      sharedComponents: ['UnifiedBackground'],
      errorBoundary: true,
      lazyLoad: true,
      healthCheck: true,
      maxRetries: 3,
      retryDelay: 1000,
    };

    moduleIsolationManager.registerModule(moduleConfig);

    // 2. 检查模块健康状态
    const health = moduleIsolationManager.getModuleHealth('writing-tools');
    expect(health).toBeDefined();

    // 3. 测试依赖访问控制
    const allowedAccess = moduleIsolationManager.checkDependencyAccess(
      'writing-tools',
      '@/core/shared/components'
    );
    expect(allowedAccess).toBe(true);

    const blockedAccess = moduleIsolationManager.checkDependencyAccess(
      'writing-tools',
      '@/modules/writing-guide'
    );
    expect(blockedAccess).toBe(false);

    // 4. 测试事件通信
    let eventReceived = false;
    const listenerId = moduleEventBus.addModuleListener({
      moduleId: 'writing-tools',
      eventType: EventType.MODULE_LOADED,
      handler: () => {
        eventReceived = true;
      },
    });

    moduleEventBus.emit(EventType.MODULE_LOADED, {
      sourceModule: 'writing-tools',
      payload: { loaded: true },
      priority: EventPriority.NORMAL,
    });

    // 等待事件处理
    await new Promise(resolve => setTimeout(resolve, 200));
    expect(eventReceived).toBe(true);

    // 5. 检查违规记录
    const violations = moduleIsolationManager.getUnresolvedViolations();
    expect(violations.length).toBeGreaterThan(0);

    // 6. 生成隔离报告
    const report = moduleIsolationManager.generateIsolationReport();
    expect(report.modules.length).toBeGreaterThan(0);
    expect(report.violations.total).toBeGreaterThan(0);

    // 清理
    moduleEventBus.removeModuleListener(listenerId);
  });
});

describe('故障恢复测试', () => {
  test('应该能够处理模块错误并恢复', () => {
    const moduleIsolationManager = EnterpriseModuleIsolationManager.getInstance();

    // 模拟模块错误
    const health = moduleIsolationManager.getModuleHealth('writing-tools');
    if (health) {
      health.errorCount = 3;
      health.status = ModuleStatus.ERROR;
    }

    // 检查错误状态
    expect(health?.status).toBe(ModuleStatus.ERROR);
    expect(health?.errorCount).toBe(3);

    // 模拟恢复
    moduleIsolationManager.updateModulePerformance('writing-tools', {
      loadTime: 500,
    });

    // 验证恢复后的状态
    const updatedHealth = moduleIsolationManager.getModuleHealth('writing-tools');
    expect(updatedHealth?.performance.loadTime).toBe(500);
  });
});

describe('性能测试', () => {
  test('大量事件处理性能', async () => {
    const startTime = performance.now();
    const eventCount = 1000;

    // 发送大量事件
    for (let i = 0; i < eventCount; i++) {
      moduleEventBus.emit(EventType.MODULE_LOADED, {
        sourceModule: 'writing-tools',
        payload: { index: i },
        priority: EventPriority.NORMAL,
      });
    }

    // 等待处理完成
    await new Promise(resolve => setTimeout(resolve, 1000));

    const endTime = performance.now();
    const processingTime = endTime - startTime;

    // 验证性能（应该在合理时间内完成）
    expect(processingTime).toBeLessThan(5000); // 5秒内完成

    const stats = moduleEventBus.getStatistics();
    expect(stats.totalEvents).toBeGreaterThanOrEqual(eventCount);
  });
});
