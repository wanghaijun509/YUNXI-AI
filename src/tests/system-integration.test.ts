/**
 * 云夕AI平台 - 系统集成测试
 * 验证所有核心系统的集成和功能完整性
 */

import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';

// 模块系统
import {
  startModuleSystem,
  stopModuleSystem,
  getModuleSystemStatus,
  moduleManager,
  moduleRegistry,
} from '@/modules';

// 爬虫系统
import {
  initializeCrawlerSystem,
  healthCheck as crawlerHealthCheck,
  createSimpleCrawlerTask,
} from '@/crawler';

// 质量检测系统
import { runQualityCheck } from '@/quality/QualityChecker';

describe('云夕AI平台系统集成测试', () => {
  beforeAll(async () => {
    // 测试前置设置 - 待实现
  });

  afterAll(async () => {
    // 测试后置清理 - 待实现
  });

  describe('模块化系统测试', () => {
    test('模块系统应该能够正常启动和停止', async () => {
      // 启动模块系统
      await expect(startModuleSystem()).resolves.not.toThrow();

      // 检查系统状态
      const status = getModuleSystemStatus();
      expect(status.registeredModules).toBeGreaterThan(0);

      // 停止模块系统
      await expect(stopModuleSystem()).resolves.not.toThrow();
    }, 30000);

    test('模块注册器应该正常工作', async () => {
      const allModules = moduleRegistry.getAll();
      expect(Array.isArray(allModules)).toBe(true);

      // 检查是否有注册的模块
      if (allModules.length > 0) {
        const firstModule = allModules[0];
        expect(firstModule).toHaveProperty('config');
        expect(firstModule).toHaveProperty('status');
      }
    });

    test('模块管理器应该提供完整的API', () => {
      expect(typeof moduleManager.loadModule).toBe('function');
      expect(typeof moduleManager.unloadModule).toBe('function');
      expect(typeof moduleManager.reloadModule).toBe('function');
      expect(typeof moduleManager.enableModule).toBe('function');
      expect(typeof moduleManager.disableModule).toBe('function');
      expect(typeof moduleManager.getModuleStatus).toBe('function');
      expect(typeof moduleManager.getAllModules).toBe('function');
      expect(typeof moduleManager.startAll).toBe('function');
      expect(typeof moduleManager.stopAll).toBe('function');
    });
  });

  describe('爬虫系统测试', () => {
    test('爬虫系统应该能够正常初始化', async () => {
      await expect(initializeCrawlerSystem()).resolves.not.toThrow();
    });

    test('爬虫系统健康检查应该正常', async () => {
      const health = await crawlerHealthCheck();
      expect(health).toHaveProperty('status');
      expect(health).toHaveProperty('details');
      expect(['healthy', 'unhealthy']).toContain(health.status);
    });

    test('应该能够创建简单的爬虫任务', async () => {
      const task = await createSimpleCrawlerTask('https://example.com', {
        maxPages: 1,
        requestDelay: 1000,
      });

      expect(task).toHaveProperty('id');
      expect(task).toHaveProperty('config');
      expect(task).toHaveProperty('status');
      expect(task.config.targetUrl).toBe('https://example.com');
    });
  });

  describe('质量检测系统测试', () => {
    test('质量检测工具应该能够运行', async () => {
      const report = await runQualityCheck(process.cwd());

      expect(report).toHaveProperty('projectPath');
      expect(report).toHaveProperty('scanTime');
      expect(report).toHaveProperty('totalFiles');
      expect(report).toHaveProperty('scannedFiles');
      expect(report).toHaveProperty('totalIssues');
      expect(report).toHaveProperty('issues');
      expect(report).toHaveProperty('metrics');
      expect(report).toHaveProperty('summary');

      expect(typeof report.totalFiles).toBe('number');
      expect(typeof report.scannedFiles).toBe('number');
      expect(typeof report.totalIssues).toBe('number');
      expect(Array.isArray(report.issues)).toBe(true);
    }, 60000);

    test('质量检测应该生成合理的评分', async () => {
      const report = await runQualityCheck(process.cwd());

      expect(report.summary.overallScore).toBeGreaterThanOrEqual(0);
      expect(report.summary.overallScore).toBeLessThanOrEqual(100);
      expect(['A', 'B', 'C', 'D', 'F']).toContain(report.summary.grade);
    }, 60000);
  });

  describe('系统配置测试', () => {
    test('TypeScript配置应该正确', () => {
      const fs = require('fs');
      const path = require('path');

      const tsconfigPath = path.join(process.cwd(), 'tsconfig.json');
      expect(fs.existsSync(tsconfigPath)).toBe(true);

      const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf-8'));
      expect(tsconfig).toHaveProperty('compilerOptions');
      expect(tsconfig.compilerOptions).toHaveProperty('target');
      expect(tsconfig.compilerOptions).toHaveProperty('lib');
      expect(tsconfig.compilerOptions).toHaveProperty('strict');
    });

    test('Next.js配置应该正确', () => {
      const fs = require('fs');
      const path = require('path');

      const nextConfigPath = path.join(process.cwd(), 'next.config.js');
      expect(fs.existsSync(nextConfigPath)).toBe(true);
    });

    test('Tailwind配置应该正确', () => {
      const fs = require('fs');
      const path = require('path');

      const tailwindConfigPath = path.join(process.cwd(), 'tailwind.config.js');
      expect(fs.existsSync(tailwindConfigPath)).toBe(true);
    });

    test('package.json应该包含所有必要的脚本', () => {
      const fs = require('fs');
      const path = require('path');

      const packageJsonPath = path.join(process.cwd(), 'package.json');
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

      expect(packageJson.scripts).toHaveProperty('dev');
      expect(packageJson.scripts).toHaveProperty('build');
      expect(packageJson.scripts).toHaveProperty('start');
      expect(packageJson.scripts).toHaveProperty('lint');
      expect(packageJson.scripts).toHaveProperty('type-check');
    });
  });

  describe('依赖关系测试', () => {
    test('所有核心依赖应该可以正常导入', async () => {
      // 测试React相关
      await expect(import('react')).resolves.toBeDefined();
      await expect(import('next')).resolves.toBeDefined();

      // 测试样式相关
      await expect(import('tailwindcss')).resolves.toBeDefined();
      await expect(import('framer-motion')).resolves.toBeDefined();

      // 测试工具库
      await expect(import('zustand')).resolves.toBeDefined();
      await expect(import('lucide-react')).resolves.toBeDefined();
    });

    test('内部模块应该可以正常导入', async () => {
      // 测试类型定义
      await expect(import('@/types/module')).resolves.toBeDefined();
      await expect(import('@/types/crawler')).resolves.toBeDefined();

      // 测试工具函数
      await expect(import('@/utils/module-registry')).resolves.toBeDefined();
      await expect(import('@/utils/module-manager')).resolves.toBeDefined();
      await expect(import('@/utils/module-communication')).resolves.toBeDefined();

      // 测试组件
      await expect(import('@/components/ModuleWrapper')).resolves.toBeDefined();
    });
  });

  describe('性能测试', () => {
    test('模块系统启动时间应该在合理范围内', async () => {
      const startTime = Date.now();
      await startModuleSystem();
      const endTime = Date.now();

      const startupTime = endTime - startTime;
      expect(startupTime).toBeLessThan(10000); // 应该在10秒内启动

      await stopModuleSystem();
    });

    test('质量检测应该在合理时间内完成', async () => {
      const startTime = Date.now();
      await runQualityCheck(process.cwd());
      const endTime = Date.now();

      const scanTime = endTime - startTime;
      expect(scanTime).toBeLessThan(120000); // 应该在2分钟内完成
    }, 120000);
  });
});
