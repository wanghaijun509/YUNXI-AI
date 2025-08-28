#!/usr/bin/env node

/**
 * 云夕AI平台 - 模块隔离性检测工具
 * 检查模块组件之间的隔离性和依赖关系
 */

const fs = require('fs');
const path = require('path');

class ModuleIsolationChecker {
  constructor(projectPath) {
    this.projectPath = projectPath;
    this.modules = new Map();
    this.dependencies = new Map();
    this.violations = [];
  }

  async checkIsolation() {
    console.log('🔍 开始模块隔离性检测...');
    console.log(`📁 项目路径: ${this.projectPath}`);
    
    // 扫描所有模块
    await this.scanModules();
    
    // 分析依赖关系
    this.analyzeDependencies();
    
    // 检查隔离违规
    this.checkViolations();
    
    // 生成报告
    const report = this.generateReport();
    this.printReport(report);
    
    return report;
  }

  async scanModules() {
    const modulesPath = path.join(this.projectPath, 'src/modules');
    const componentsPath = path.join(this.projectPath, 'src/components');
    
    console.log('📊 扫描模块目录...');
    
    // 扫描模块目录
    if (fs.existsSync(modulesPath)) {
      await this.scanDirectory(modulesPath, 'module');
    }
    
    // 扫描组件目录
    if (fs.existsSync(componentsPath)) {
      await this.scanDirectory(componentsPath, 'component');
    }
    
    console.log(`✅ 发现 ${this.modules.size} 个模块/组件`);
  }

  async scanDirectory(dirPath, type) {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      
      if (entry.isDirectory()) {
        await this.scanDirectory(fullPath, type);
      } else if (entry.isFile() && /\.(tsx?|jsx?)$/.test(entry.name)) {
        await this.analyzeFile(fullPath, type);
      }
    }
  }

  async analyzeFile(filePath, type) {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const relativePath = path.relative(this.projectPath, filePath);
      
      const moduleInfo = {
        path: relativePath,
        type,
        name: this.extractModuleName(filePath),
        imports: this.extractImports(content),
        exports: this.extractExports(content),
        dependencies: this.extractDependencies(content),
        globalAccess: this.checkGlobalAccess(content),
        sharedState: this.checkSharedState(content)
      };
      
      this.modules.set(relativePath, moduleInfo);
    } catch (error) {
      console.error(`❌ 分析文件失败: ${filePath}`, error.message);
    }
  }

  extractModuleName(filePath) {
    return path.basename(filePath, path.extname(filePath));
  }

  extractImports(content) {
    const importRegex = /import\s+.*?\s+from\s+['"`]([^'"`]+)['"`]/g;
    const imports = [];
    let match;
    
    while ((match = importRegex.exec(content)) !== null) {
      imports.push(match[1]);
    }
    
    return imports;
  }

  extractExports(content) {
    const exportRegex = /export\s+(?:default\s+)?(?:const\s+|function\s+|class\s+)?(\w+)/g;
    const exports = [];
    let match;
    
    while ((match = exportRegex.exec(content)) !== null) {
      exports.push(match[1]);
    }
    
    return exports;
  }

  extractDependencies(content) {
    const dependencies = [];
    
    // 检查组件间直接调用
    const componentCallRegex = /<(\w+(?:Component|Module|Element))/g;
    let match;
    
    while ((match = componentCallRegex.exec(content)) !== null) {
      dependencies.push(match[1]);
    }
    
    return dependencies;
  }

  checkGlobalAccess(content) {
    const globalPatterns = [
      'window.',
      'document.',
      'localStorage.',
      'sessionStorage.',
      'global.',
      'process.env'
    ];
    
    return globalPatterns.filter(pattern => content.includes(pattern));
  }

  checkSharedState(content) {
    const sharedStatePatterns = [
      'useContext',
      'createContext',
      'useStore',
      'useSelector',
      'useState.*=.*useState'
    ];
    
    return sharedStatePatterns.filter(pattern => {
      const regex = new RegExp(pattern);
      return regex.test(content);
    });
  }

  analyzeDependencies() {
    console.log('🔗 分析模块依赖关系...');
    
    for (const [modulePath, moduleInfo] of this.modules) {
      const deps = [];
      
      // 分析导入依赖
      moduleInfo.imports.forEach(importPath => {
        if (importPath.startsWith('./') || importPath.startsWith('../')) {
          // 相对路径导入
          const resolvedPath = this.resolveRelativePath(modulePath, importPath);
          if (this.modules.has(resolvedPath)) {
            deps.push(resolvedPath);
          }
        } else if (importPath.startsWith('@/')) {
          // 绝对路径导入
          const absolutePath = importPath.replace('@/', 'src/');
          const matchingModule = Array.from(this.modules.keys()).find(key => 
            key.includes(absolutePath) || key.startsWith(absolutePath)
          );
          if (matchingModule) {
            deps.push(matchingModule);
          }
        }
      });
      
      this.dependencies.set(modulePath, deps);
    }
  }

  resolveRelativePath(fromPath, relativePath) {
    const fromDir = path.dirname(fromPath);
    const resolved = path.resolve(fromDir, relativePath);
    return path.relative(this.projectPath, resolved);
  }

  checkViolations() {
    console.log('⚠️ 检查隔离违规...');
    
    for (const [modulePath, moduleInfo] of this.modules) {
      const deps = this.dependencies.get(modulePath) || [];
      
      // 检查跨模块依赖
      if (moduleInfo.type === 'module') {
        const crossModuleDeps = deps.filter(dep => {
          const depInfo = this.modules.get(dep);
          return depInfo && depInfo.type === 'module' && 
                 !dep.startsWith(path.dirname(modulePath));
        });
        
        if (crossModuleDeps.length > 0) {
          this.violations.push({
            type: 'cross-module-dependency',
            module: modulePath,
            severity: 'error',
            message: `模块 ${moduleInfo.name} 直接依赖其他模块: ${crossModuleDeps.map(d => this.modules.get(d).name).join(', ')}`,
            dependencies: crossModuleDeps
          });
        }
      }
      
      // 检查全局状态访问
      if (moduleInfo.globalAccess.length > 0) {
        this.violations.push({
          type: 'global-access',
          module: modulePath,
          severity: 'warning',
          message: `模块 ${moduleInfo.name} 访问全局状态: ${moduleInfo.globalAccess.join(', ')}`,
          globalAccess: moduleInfo.globalAccess
        });
      }
      
      // 检查共享状态
      if (moduleInfo.sharedState.length > 0) {
        this.violations.push({
          type: 'shared-state',
          module: modulePath,
          severity: 'info',
          message: `模块 ${moduleInfo.name} 使用共享状态: ${moduleInfo.sharedState.join(', ')}`,
          sharedState: moduleInfo.sharedState
        });
      }
    }
  }

  generateReport() {
    const totalModules = this.modules.size;
    const modulesByType = {};
    const violationsByType = {};
    const violationsBySeverity = {};
    
    // 统计模块类型
    for (const moduleInfo of this.modules.values()) {
      modulesByType[moduleInfo.type] = (modulesByType[moduleInfo.type] || 0) + 1;
    }
    
    // 统计违规类型和严重性
    for (const violation of this.violations) {
      violationsByType[violation.type] = (violationsByType[violation.type] || 0) + 1;
      violationsBySeverity[violation.severity] = (violationsBySeverity[violation.severity] || 0) + 1;
    }
    
    // 计算隔离分数
    const errorCount = violationsBySeverity.error || 0;
    const warningCount = violationsBySeverity.warning || 0;
    const infoCount = violationsBySeverity.info || 0;
    
    let isolationScore = 100;
    isolationScore -= errorCount * 20;  // 错误扣20分
    isolationScore -= warningCount * 10; // 警告扣10分
    isolationScore -= infoCount * 5;    // 信息扣5分
    isolationScore = Math.max(0, isolationScore);
    
    // 确定等级
    let grade;
    if (isolationScore >= 95) grade = 'A+';
    else if (isolationScore >= 90) grade = 'A';
    else if (isolationScore >= 80) grade = 'B';
    else if (isolationScore >= 70) grade = 'C';
    else if (isolationScore >= 60) grade = 'D';
    else grade = 'F';
    
    return {
      totalModules,
      modulesByType,
      totalViolations: this.violations.length,
      violationsByType,
      violationsBySeverity,
      violations: this.violations,
      isolationScore,
      grade,
      isIsolated: errorCount === 0 && warningCount <= 2
    };
  }

  printReport(report) {
    console.log('\n' + '='.repeat(60));
    console.log('📋 模块隔离性检测报告');
    console.log('='.repeat(60));
    
    console.log(`📊 模块统计:`);
    console.log(`  总模块数: ${report.totalModules}`);
    Object.entries(report.modulesByType).forEach(([type, count]) => {
      console.log(`  ${type}: ${count}个`);
    });
    
    console.log(`\n⚠️ 隔离违规统计:`);
    console.log(`  总违规数: ${report.totalViolations}`);
    console.log(`  错误: ${report.violationsBySeverity.error || 0}`);
    console.log(`  警告: ${report.violationsBySeverity.warning || 0}`);
    console.log(`  信息: ${report.violationsBySeverity.info || 0}`);
    
    console.log(`\n🎯 隔离评分: ${report.isolationScore}/100 (${report.grade})`);
    
    // 显示评分颜色
    const gradeColors = {
      'A+': '\x1b[32m', 'A': '\x1b[32m', 'B': '\x1b[36m', 
      'C': '\x1b[33m', 'D': '\x1b[35m', 'F': '\x1b[31m'
    };
    const resetColor = '\x1b[0m';
    console.log(`${gradeColors[report.grade]}等级: ${report.grade}${resetColor}`);
    
    // 显示主要违规
    if (report.violations.length > 0) {
      console.log('\n🔍 主要隔离问题:');
      report.violations.slice(0, 10).forEach((violation, index) => {
        const severityIcon = {
          'error': '❌',
          'warning': '⚠️',
          'info': 'ℹ️'
        };
        
        console.log(`  ${index + 1}. ${severityIcon[violation.severity]} ${violation.message}`);
        console.log(`     文件: ${violation.module}`);
      });
      
      if (report.violations.length > 10) {
        console.log(`     ... 还有 ${report.violations.length - 10} 个问题`);
      }
    }
    
    // 隔离性结论
    console.log('\n🎯 隔离性结论:');
    if (report.isIsolated) {
      console.log('✅ 模块组件已实现良好隔离！');
      console.log('✅ 修改指定模块不会影响其他模块');
      console.log('✅ 架构支持独立开发和测试');
    } else {
      console.log('⚠️ 模块隔离性需要改进');
      console.log('❌ 存在模块间耦合问题');
      console.log('💡 建议使用事件总线或依赖注入解耦');
    }
    
    console.log('\n' + '='.repeat(60));
  }
}

// CLI主函数
async function main() {
  const projectPath = process.argv[2] || process.cwd();
  
  console.log('🚀 云夕AI平台 - 模块隔离性检测工具');
  console.log('=====================================\n');

  try {
    const checker = new ModuleIsolationChecker(projectPath);
    const report = await checker.checkIsolation();
    
    // 根据隔离性设置退出码
    const exitCode = report.isIsolated ? 0 : 1;
    process.exit(exitCode);

  } catch (error) {
    console.error('❌ 隔离性检测失败:', error.message);
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  main();
}

module.exports = { ModuleIsolationChecker };
