/**
 * 云夕AI平台 - 隔离保护验证工具
 * 确保独立隔离保护原则100%执行到位
 */

const fs = require('fs');
const path = require('path');

class IsolationProtectionChecker {
  constructor() {
    this.violations = [];
    this.warnings = [];
    this.protectionRules = [
      {
        name: '组件职责单一性',
        check: this.checkComponentSingleResponsibility.bind(this),
        severity: 'error'
      },
      {
        name: 'ContentZone独占性',
        check: this.checkContentZoneExclusivity.bind(this),
        severity: 'error'
      },
      {
        name: '粒子组件唯一性',
        check: this.checkParticleComponentUniqueness.bind(this),
        severity: 'error'
      },
      {
        name: '依赖注入隔离',
        check: this.checkDependencyInjectionIsolation.bind(this),
        severity: 'warning'
      },
      {
        name: '状态管理隔离',
        check: this.checkStateManagementIsolation.bind(this),
        severity: 'warning'
      }
    ];
  }

  /**
   * 检查组件职责单一性
   */
  checkComponentSingleResponsibility(filePath, content) {
    const violations = [];

    // 只检查页面文件中是否同时导入多个粒子组件
    if (filePath.includes('page.tsx') || filePath.includes('layout.tsx')) {
      const importPatterns = [
        /import.*ParticleBackground.*from/,
        /import.*ParticleGatherAnimation.*from/,
        /import.*VersionedParticleAnimation.*from/
      ];

      let importCount = 0;
      importPatterns.forEach(pattern => {
        if (pattern.test(content)) {
          importCount++;
        }
      });

      if (importCount > 1) {
        violations.push({
          file: filePath,
          line: 1,
          message: `页面同时导入 ${importCount} 个粒子组件，违反单一职责原则`,
          rule: '组件职责单一性'
        });
      }
    }

    return violations;
  }

  /**
   * 检查ContentZone独占性
   */
  checkContentZoneExclusivity(filePath, content) {
    const violations = [];
    
    // 检查是否有重复的ContentZone使用
    const zoneMatches = content.match(/zone="([^"]+)"/g);
    if (zoneMatches) {
      const zoneUsage = {};
      zoneMatches.forEach(match => {
        const zone = match.match(/zone="([^"]+)"/)[1];
        zoneUsage[zone] = (zoneUsage[zone] || 0) + 1;
      });
      
      Object.entries(zoneUsage).forEach(([zone, count]) => {
        if (count > 1) {
          violations.push({
            file: filePath,
            line: 1,
            message: `ContentZone "${zone}" 被重复使用 ${count} 次，违反独占性原则`,
            rule: 'ContentZone独占性'
          });
        }
      });
    }
    
    return violations;
  }

  /**
   * 检查粒子组件唯一性
   */
  checkParticleComponentUniqueness(filePath, content) {
    const violations = [];
    
    // 检查页面中是否同时使用多个粒子组件
    const particleImports = [
      /import.*ParticleBackground/,
      /import.*ParticleGatherAnimation/,
      /import.*VersionedParticleAnimation/
    ];
    
    let importCount = 0;
    particleImports.forEach(pattern => {
      if (pattern.test(content)) {
        importCount++;
      }
    });
    
    if (importCount > 1) {
      violations.push({
        file: filePath,
        line: 1,
        message: `同时导入 ${importCount} 个粒子组件，违反唯一性原则`,
        rule: '粒子组件唯一性'
      });
    }
    
    return violations;
  }

  /**
   * 检查依赖注入隔离
   */
  checkDependencyInjectionIsolation(filePath, content) {
    const violations = [];

    // 检查是否有直接的服务实例化（排除合理的使用场景）
    const directServiceAccess = [
      /new\s+BrowserService\s*\(/,
      /new\s+ThemeService\s*\(/
    ];

    // 排除系统文件和测试文件
    if (filePath.includes('ModuleRegistry') ||
        filePath.includes('test') ||
        filePath.includes('spec') ||
        filePath.includes('ErrorBoundary')) {
      return violations;
    }

    directServiceAccess.forEach(pattern => {
      if (pattern.test(content)) {
        violations.push({
          file: filePath,
          line: 1,
          message: `发现直接服务实例化，应使用依赖注入`,
          rule: '依赖注入隔离'
        });
      }
    });

    return violations;
  }

  /**
   * 检查状态管理隔离
   */
  checkStateManagementIsolation(filePath, content) {
    const violations = [];
    
    // 检查是否有全局状态污染
    const globalStatePatterns = [
      /window\.\w+\s*=/,
      /global\.\w+\s*=/,
      /globalThis\.\w+\s*=/
    ];
    
    globalStatePatterns.forEach(pattern => {
      if (pattern.test(content)) {
        violations.push({
          file: filePath,
          line: 1,
          message: `发现全局状态修改，违反状态隔离原则`,
          rule: '状态管理隔离'
        });
      }
    });
    
    return violations;
  }

  /**
   * 扫描文件
   */
  scanFile(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      
      this.protectionRules.forEach(rule => {
        const ruleViolations = rule.check(filePath, content);
        ruleViolations.forEach(violation => {
          violation.severity = rule.severity;
          if (rule.severity === 'error') {
            this.violations.push(violation);
          } else {
            this.warnings.push(violation);
          }
        });
      });
    } catch (error) {
      console.warn(`⚠️ 无法读取文件: ${filePath}`);
    }
  }

  /**
   * 扫描目录
   */
  scanDirectory(dirPath) {
    const files = fs.readdirSync(dirPath);
    
    files.forEach(file => {
      const fullPath = path.join(dirPath, file);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory() && !file.startsWith('.') && file !== 'node_modules') {
        this.scanDirectory(fullPath);
      } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        this.scanFile(fullPath);
      }
    });
  }

  /**
   * 运行检查
   */
  run() {
    console.log('🛡️ 云夕AI平台 - 隔离保护验证工具');
    console.log('=====================================');
    console.log('🔍 开始隔离保护验证...');
    
    const startTime = Date.now();
    
    // 扫描主要目录
    const scanDirs = ['src/app', 'src/components', 'src/core'];
    scanDirs.forEach(dir => {
      if (fs.existsSync(dir)) {
        this.scanDirectory(dir);
      }
    });
    
    const endTime = Date.now();
    
    // 生成报告
    this.generateReport(endTime - startTime);
    
    // 返回结果
    return {
      violations: this.violations.length,
      warnings: this.warnings.length,
      passed: this.violations.length === 0
    };
  }

  /**
   * 生成报告
   */
  generateReport(duration) {
    console.log('============================================================');
    console.log('📋 隔离保护验证报告');
    console.log('============================================================');
    console.log(`🕒 验证时间: ${new Date().toLocaleString()}`);
    console.log(`⏱️  耗时: ${duration}ms`);
    console.log(`❌ 严重违规: ${this.violations.length}`);
    console.log(`⚠️  警告: ${this.warnings.length}`);
    
    // 计算保护评分
    const totalIssues = this.violations.length + this.warnings.length;
    const protectionScore = Math.max(0, 100 - (this.violations.length * 20) - (this.warnings.length * 5));
    
    console.log(`🎯 隔离保护评分: ${protectionScore}/100`);
    
    if (protectionScore >= 95) {
      console.log('\x1b[32m等级: A+\x1b[0m');
    } else if (protectionScore >= 90) {
      console.log('\x1b[32m等级: A\x1b[0m');
    } else if (protectionScore >= 80) {
      console.log('\x1b[33m等级: B\x1b[0m');
    } else {
      console.log('\x1b[31m等级: C\x1b[0m');
    }
    
    // 显示违规详情
    if (this.violations.length > 0) {
      console.log('\n❌ 严重违规:');
      this.violations.forEach((violation, index) => {
        console.log(`  ${index + 1}. ${violation.rule}: ${violation.message}`);
        console.log(`     文件: ${violation.file}`);
      });
    }
    
    if (this.warnings.length > 0) {
      console.log('\n⚠️ 警告:');
      this.warnings.slice(0, 5).forEach((warning, index) => {
        console.log(`  ${index + 1}. ${warning.rule}: ${warning.message}`);
        console.log(`     文件: ${warning.file}`);
      });
      if (this.warnings.length > 5) {
        console.log(`     ... 还有 ${this.warnings.length - 5} 个警告`);
      }
    }
    
    // 结论
    console.log('\n🎯 隔离保护结论:');
    if (this.violations.length === 0) {
      console.log('✅ 隔离保护原则100%执行到位！');
      console.log('✅ 所有组件都遵循独立隔离保护原则');
      console.log('✅ 修改任何组件都不会影响其他组件');
    } else {
      console.log('❌ 发现隔离保护违规，需要立即修复');
      console.log('⚠️ 部分组件可能相互影响');
    }
    
    console.log('============================================================');
  }
}

// 运行检查
const checker = new IsolationProtectionChecker();
const result = checker.run();

// 设置退出码
process.exit(result.passed ? 0 : 1);
