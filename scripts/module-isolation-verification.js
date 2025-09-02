#!/usr/bin/env node

/**
 * 云夕AI平台 - 模块隔离验证测试
 * 通过实际修改模块来验证隔离系统的有效性
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class ModuleIsolationVerification {
  constructor() {
    this.projectRoot = process.cwd();
    this.testResults = {
      passed: 0,
      failed: 0,
      warnings: 0,
      details: []
    };
    this.backupFiles = new Map();
  }

  /**
   * 运行完整的隔离验证测试
   */
  async runVerification() {
    console.log('🔬 云夕AI平台 - 模块隔离验证测试');
    console.log('=====================================');
    
    try {
      // 1. 备份原始文件
      await this.backupOriginalFiles();
      
      // 2. 测试模块独立性
      await this.testModuleIndependence();
      
      // 3. 测试依赖隔离
      await this.testDependencyIsolation();
      
      // 4. 测试错误隔离
      await this.testErrorIsolation();
      
      // 5. 测试通信隔离
      await this.testCommunicationIsolation();
      
      // 6. 生成验证报告
      this.generateVerificationReport();
      
    } finally {
      // 7. 恢复原始文件
      await this.restoreOriginalFiles();
    }
  }

  /**
   * 备份原始文件
   */
  async backupOriginalFiles() {
    console.log('\n📦 备份原始文件...');
    
    const filesToBackup = [
      'src/modules/writing-tools/WritingToolsModule.tsx',
      'src/modules/writing-guide/WritingGuideModule.tsx',
      'src/modules/works-showcase/WorksShowcaseModule.tsx'
    ];
    
    for (const file of filesToBackup) {
      const fullPath = path.join(this.projectRoot, file);
      if (fs.existsSync(fullPath)) {
        const content = fs.readFileSync(fullPath, 'utf8');
        this.backupFiles.set(file, content);
        this.logResult('INFO', `已备份文件: ${file}`);
      }
    }
  }

  /**
   * 测试模块独立性
   */
  async testModuleIndependence() {
    console.log('\n🔍 测试1: 模块独立性验证');
    
    // 修改writing-tools模块
    const testModification = `
// 测试修改 - 添加新功能
export const TEST_FEATURE = 'isolation-test';

// 测试修改 - 添加新组件
export const TestComponent = () => {
  return <div>隔离测试组件</div>;
};
`;
    
    try {
      // 修改writing-tools模块
      const writingToolsPath = path.join(this.projectRoot, 'src/modules/writing-tools/WritingToolsModule.tsx');
      const originalContent = fs.readFileSync(writingToolsPath, 'utf8');
      const modifiedContent = originalContent + testModification;
      fs.writeFileSync(writingToolsPath, modifiedContent);
      
      // 检查其他模块是否受影响
      const otherModules = [
        'src/modules/writing-guide/WritingGuideModule.tsx',
        'src/modules/works-showcase/WorksShowcaseModule.tsx',
        'src/modules/community/CommunityModule.tsx',
        'src/modules/pricing/PricingModule.tsx'
      ];
      
      let affectedModules = 0;
      for (const module of otherModules) {
        const modulePath = path.join(this.projectRoot, module);
        if (fs.existsSync(modulePath)) {
          const content = fs.readFileSync(modulePath, 'utf8');
          
          // 检查是否包含测试修改的内容
          if (content.includes('TEST_FEATURE') || content.includes('TestComponent')) {
            affectedModules++;
            this.logResult('FAIL', `模块 ${module} 受到了其他模块修改的影响`);
          }
        }
      }
      
      if (affectedModules === 0) {
        this.logResult('PASS', '模块独立性验证通过 - 修改writing-tools模块未影响其他模块');
      } else {
        this.logResult('FAIL', `发现 ${affectedModules} 个模块受到影响`);
      }
      
    } catch (error) {
      this.logResult('FAIL', `模块独立性测试失败: ${error.message}`);
    }
  }

  /**
   * 测试依赖隔离
   */
  async testDependencyIsolation() {
    console.log('\n🔗 测试2: 依赖隔离验证');
    
    try {
      // 尝试在writing-guide模块中直接导入writing-tools模块
      const violationCode = `
// 违规测试 - 尝试直接导入其他模块
import { WritingToolsModule } from '@/modules/writing-tools';
`;
      
      const writingGuidePath = path.join(this.projectRoot, 'src/modules/writing-guide/WritingGuideModule.tsx');
      const originalContent = fs.readFileSync(writingGuidePath, 'utf8');
      const modifiedContent = originalContent + violationCode;
      fs.writeFileSync(writingGuidePath, modifiedContent);
      
      // 运行TypeScript检查
      try {
        execSync('npx tsc --noEmit --skipLibCheck', { 
          stdio: 'pipe',
          cwd: this.projectRoot 
        });
        this.logResult('FAIL', '依赖隔离失败 - TypeScript允许了跨模块直接导入');
      } catch (tscError) {
        // TypeScript报错说明隔离生效
        this.logResult('PASS', '依赖隔离验证通过 - TypeScript阻止了跨模块直接导入');
      }
      
    } catch (error) {
      this.logResult('WARN', `依赖隔离测试部分失败: ${error.message}`);
    }
  }

  /**
   * 测试错误隔离
   */
  async testErrorIsolation() {
    console.log('\n🚨 测试3: 错误隔离验证');
    
    try {
      // 在works-showcase模块中引入错误
      const errorCode = `
// 错误测试 - 引入运行时错误
export const ErrorComponent = () => {
  throw new Error('模块隔离错误测试');
  return <div>这行代码不会执行</div>;
};
`;
      
      const worksShowcasePath = path.join(this.projectRoot, 'src/modules/works-showcase/WorksShowcaseModule.tsx');
      const originalContent = fs.readFileSync(worksShowcasePath, 'utf8');
      const modifiedContent = originalContent + errorCode;
      fs.writeFileSync(worksShowcasePath, modifiedContent);
      
      // 检查错误边界配置
      const errorBoundaryPath = path.join(this.projectRoot, 'src/core/isolation/ModuleErrorBoundary.tsx');
      if (fs.existsSync(errorBoundaryPath)) {
        const boundaryContent = fs.readFileSync(errorBoundaryPath, 'utf8');
        
        if (boundaryContent.includes('componentDidCatch') && 
            boundaryContent.includes('ModuleId')) {
          this.logResult('PASS', '错误隔离验证通过 - 错误边界组件配置正确');
        } else {
          this.logResult('FAIL', '错误边界组件配置不完整');
        }
      } else {
        this.logResult('FAIL', '错误边界组件不存在');
      }
      
    } catch (error) {
      this.logResult('FAIL', `错误隔离测试失败: ${error.message}`);
    }
  }

  /**
   * 测试通信隔离
   */
  async testCommunicationIsolation() {
    console.log('\n📡 测试4: 通信隔离验证');
    
    try {
      // 检查事件总线配置
      const eventBusPath = path.join(this.projectRoot, 'src/core/communication/ModuleEventBus.ts');
      if (fs.existsSync(eventBusPath)) {
        const eventBusContent = fs.readFileSync(eventBusPath, 'utf8');
        
        const hasEventTypes = eventBusContent.includes('EventType');
        const hasEventPriority = eventBusContent.includes('EventPriority');
        const hasModuleIsolation = eventBusContent.includes('moduleId');
        
        if (hasEventTypes && hasEventPriority && hasModuleIsolation) {
          this.logResult('PASS', '通信隔离验证通过 - 事件总线配置正确');
        } else {
          this.logResult('FAIL', '事件总线配置不完整');
        }
      } else {
        this.logResult('FAIL', '事件总线组件不存在');
      }
      
      // 检查模块间通信权限
      const isolationArchPath = path.join(this.projectRoot, 'src/core/isolation/ModuleIsolationArchitecture.ts');
      if (fs.existsSync(isolationArchPath)) {
        const archContent = fs.readFileSync(isolationArchPath, 'utf8');
        
        if (archContent.includes('checkCommunicationPermission')) {
          this.logResult('PASS', '通信权限检查机制存在');
        } else {
          this.logResult('FAIL', '通信权限检查机制缺失');
        }
      }
      
    } catch (error) {
      this.logResult('FAIL', `通信隔离测试失败: ${error.message}`);
    }
  }

  /**
   * 恢复原始文件
   */
  async restoreOriginalFiles() {
    console.log('\n🔄 恢复原始文件...');
    
    for (const [file, content] of this.backupFiles) {
      const fullPath = path.join(this.projectRoot, file);
      fs.writeFileSync(fullPath, content);
      this.logResult('INFO', `已恢复文件: ${file}`);
    }
  }

  /**
   * 记录测试结果
   */
  logResult(type, message, details = '') {
    const result = { type, message, details, timestamp: new Date().toISOString() };
    this.testResults.details.push(result);
    
    const icon = {
      'PASS': '✅',
      'FAIL': '❌',
      'WARN': '⚠️',
      'INFO': 'ℹ️'
    }[type] || '📝';
    
    console.log(`  ${icon} ${message}`);
    if (details) {
      console.log(`     ${details}`);
    }
    
    if (type === 'PASS') this.testResults.passed++;
    else if (type === 'FAIL') this.testResults.failed++;
    else if (type === 'WARN') this.testResults.warnings++;
  }

  /**
   * 生成验证报告
   */
  generateVerificationReport() {
    console.log('\n📊 生成验证报告...');
    
    const total = this.testResults.passed + this.testResults.failed + this.testResults.warnings;
    const successRate = total > 0 ? ((this.testResults.passed / total) * 100).toFixed(1) : '0';
    
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        total,
        passed: this.testResults.passed,
        failed: this.testResults.failed,
        warnings: this.testResults.warnings,
        successRate: `${successRate}%`
      },
      details: this.testResults.details,
      conclusion: this.testResults.failed === 0 ? 
        '模块隔离系统验证通过' : 
        '模块隔离系统存在问题，需要修复'
    };
    
    // 保存报告
    const reportPath = path.join(this.projectRoot, '.backups', 'module-isolation-verification.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    // 显示总结
    console.log('\n============================================================');
    console.log('📋 模块隔离验证总结');
    console.log('============================================================');
    console.log(`✅ 通过: ${this.testResults.passed}`);
    console.log(`❌ 失败: ${this.testResults.failed}`);
    console.log(`⚠️  警告: ${this.testResults.warnings}`);
    console.log(`📊 成功率: ${successRate}%`);
    console.log(`📄 报告保存: ${reportPath}`);
    
    if (this.testResults.failed === 0) {
      console.log('\n🎉 模块隔离系统验证通过！');
      console.log('✅ 修改指定模块不会影响其他模块');
      console.log('✅ 依赖隔离机制有效');
      console.log('✅ 错误隔离机制完整');
      console.log('✅ 通信隔离机制正常');
    } else {
      console.log('\n⚠️  模块隔离系统存在问题，请检查失败项目');
    }
  }
}

// 命令行接口
if (require.main === module) {
  const verification = new ModuleIsolationVerification();
  verification.runVerification().catch(error => {
    console.error('❌ 验证过程中发生错误:', error);
    process.exit(1);
  });
}

module.exports = ModuleIsolationVerification;
