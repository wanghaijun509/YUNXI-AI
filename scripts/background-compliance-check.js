#!/usr/bin/env node

/**
 * 云夕AI平台 - 背景规范合规检查
 * 检查项目是否遵循UnifiedPageBackground规范
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class BackgroundComplianceChecker {
  constructor() {
    this.projectRoot = process.cwd();
    this.violations = [];
    this.warnings = [];
    this.passed = [];
  }

  /**
   * 运行完整的合规检查
   */
  async runComplianceCheck() {
    console.log('🔍 云夕AI平台 - 背景规范合规检查');
    console.log('=====================================');
    
    // 1. 检查独立背景组件
    this.checkIndependentBackgrounds();
    
    // 2. 检查内联背景样式
    this.checkInlineBackgroundStyles();
    
    // 3. 检查CSS背景类
    this.checkCSSBackgroundClasses();
    
    // 4. 检查z-index违规
    this.checkZIndexViolations();
    
    // 5. 检查UnifiedBackground使用
    this.checkUnifiedBackgroundUsage();
    
    // 6. 生成合规报告
    this.generateComplianceReport();
  }

  /**
   * 检查独立背景组件
   */
  checkIndependentBackgrounds() {
    console.log('\n🎨 检查独立背景组件...');
    
    const prohibitedBackgrounds = [
      'EnhancedBackground',
      'CustomBackground',
      'ModuleBackground',
      'IsolatedEnhancedBackground'
    ];
    
    const sourceFiles = this.getSourceFiles();
    
    for (const file of sourceFiles) {
      const content = fs.readFileSync(file, 'utf8');
      
      for (const bgComponent of prohibitedBackgrounds) {
        if (content.includes(`import`) && content.includes(bgComponent)) {
          this.addViolation('独立背景组件', file, `使用了禁止的背景组件: ${bgComponent}`);
        }
        
        if (content.includes(`<${bgComponent}`)) {
          this.addViolation('独立背景组件', file, `渲染了禁止的背景组件: ${bgComponent}`);
        }
      }
    }
    
    if (this.violations.filter(v => v.category === '独立背景组件').length === 0) {
      this.addPassed('独立背景组件检查通过');
    }
  }

  /**
   * 检查内联背景样式
   */
  checkInlineBackgroundStyles() {
    console.log('\n🎭 检查内联背景样式...');
    
    const prohibitedStyles = [
      'background:',
      'backgroundImage:',
      'backgroundGradient:',
      'backgroundColor:'
    ];
    
    const sourceFiles = this.getSourceFiles();
    
    for (const file of sourceFiles) {
      const content = fs.readFileSync(file, 'utf8');
      
      // 检查style属性中的背景样式
      const styleMatches = content.match(/style=\{[^}]*\}/g);
      if (styleMatches) {
        for (const styleMatch of styleMatches) {
          for (const prohibitedStyle of prohibitedStyles) {
            if (styleMatch.includes(prohibitedStyle)) {
              this.addViolation('内联背景样式', file, `使用了禁止的内联样式: ${prohibitedStyle}`);
            }
          }
        }
      }
    }
    
    if (this.violations.filter(v => v.category === '内联背景样式').length === 0) {
      this.addPassed('内联背景样式检查通过');
    }
  }

  /**
   * 检查CSS背景类
   */
  checkCSSBackgroundClasses() {
    console.log('\n🎨 检查CSS背景类...');
    
    const prohibitedClasses = [
      'bg-gradient-',
      'bg-black',
      'bg-white',
      'bg-blue-',
      'bg-purple-',
      'bg-red-',
      'bg-green-',
      'bg-yellow-',
      'bg-indigo-',
      'bg-pink-',
      'bg-gray-'
    ];
    
    const sourceFiles = this.getSourceFiles();
    
    for (const file of sourceFiles) {
      const content = fs.readFileSync(file, 'utf8');
      
      // 检查className中的背景类
      const classMatches = content.match(/className=["'][^"']*["']/g);
      if (classMatches) {
        for (const classMatch of classMatches) {
          for (const prohibitedClass of prohibitedClasses) {
            if (classMatch.includes(prohibitedClass)) {
              // 排除一些允许的用法
              if (!this.isAllowedBackgroundUsage(classMatch, file)) {
                this.addWarning('CSS背景类', file, `可能使用了背景类: ${prohibitedClass}`);
              }
            }
          }
        }
      }
    }
    
    if (this.warnings.filter(w => w.category === 'CSS背景类').length === 0) {
      this.addPassed('CSS背景类检查通过');
    }
  }

  /**
   * 检查z-index违规
   */
  checkZIndexViolations() {
    console.log('\n📐 检查z-index违规...');
    
    const sourceFiles = this.getSourceFiles();
    
    for (const file of sourceFiles) {
      const content = fs.readFileSync(file, 'utf8');
      
      // 检查高z-index的背景元素
      const zIndexMatches = content.match(/z-\d+|zIndex:\s*\d+/g);
      if (zIndexMatches) {
        for (const zIndexMatch of zIndexMatches) {
          const zValue = parseInt(zIndexMatch.match(/\d+/)[0]);
          
          // 检查是否是背景相关的高z-index
          if (zValue > 50 && this.isBackgroundRelated(content, zIndexMatch)) {
            this.addViolation('z-index违规', file, `背景元素使用了过高的z-index: ${zValue}`);
          }
        }
      }
    }
    
    if (this.violations.filter(v => v.category === 'z-index违规').length === 0) {
      this.addPassed('z-index检查通过');
    }
  }

  /**
   * 检查UnifiedBackground使用
   */
  checkUnifiedBackgroundUsage() {
    console.log('\n🌟 检查UnifiedBackground使用...');
    
    const pageFiles = this.getPageFiles();
    let unifiedBackgroundUsage = 0;
    
    for (const file of pageFiles) {
      const content = fs.readFileSync(file, 'utf8');
      
      if (content.includes('UnifiedBackground')) {
        unifiedBackgroundUsage++;
        this.addPassed(`${file} 正确使用UnifiedBackground`);
      } else {
        this.addWarning('UnifiedBackground使用', file, '页面未使用UnifiedBackground');
      }
    }
    
    if (unifiedBackgroundUsage > 0) {
      this.addPassed(`发现${unifiedBackgroundUsage}个页面正确使用UnifiedBackground`);
    }
  }

  /**
   * 获取源文件列表
   */
  getSourceFiles() {
    const extensions = ['.tsx', '.ts', '.jsx', '.js'];
    const files = [];
    
    const scanDirectory = (dir) => {
      const items = fs.readdirSync(dir);
      
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
          scanDirectory(fullPath);
        } else if (stat.isFile() && extensions.some(ext => item.endsWith(ext))) {
          files.push(fullPath);
        }
      }
    };
    
    scanDirectory(path.join(this.projectRoot, 'src'));
    return files;
  }

  /**
   * 获取页面文件列表
   */
  getPageFiles() {
    const pageDir = path.join(this.projectRoot, 'src/app');
    const files = [];
    
    const scanPages = (dir) => {
      if (!fs.existsSync(dir)) return;
      
      const items = fs.readdirSync(dir);
      
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
          scanPages(fullPath);
        } else if (item === 'page.tsx' || item === 'page.ts') {
          files.push(fullPath);
        }
      }
    };
    
    scanPages(pageDir);
    return files;
  }

  /**
   * 检查是否是允许的背景使用
   */
  isAllowedBackgroundUsage(classMatch, file) {
    // 允许在特定组件中使用背景类
    const allowedFiles = [
      'UnifiedBackground.tsx',
      'Button.tsx',
      'Card.tsx'
    ];
    
    const fileName = path.basename(file);
    return allowedFiles.some(allowed => fileName.includes(allowed));
  }

  /**
   * 检查是否是背景相关的元素
   */
  isBackgroundRelated(content, zIndexMatch) {
    const context = this.getContext(content, zIndexMatch, 100);
    const backgroundKeywords = ['background', 'backdrop', 'overlay', 'mask'];
    
    return backgroundKeywords.some(keyword => 
      context.toLowerCase().includes(keyword)
    );
  }

  /**
   * 获取上下文
   */
  getContext(content, match, contextLength) {
    const index = content.indexOf(match);
    const start = Math.max(0, index - contextLength);
    const end = Math.min(content.length, index + match.length + contextLength);
    
    return content.substring(start, end);
  }

  /**
   * 添加违规记录
   */
  addViolation(category, file, description) {
    this.violations.push({
      category,
      file: path.relative(this.projectRoot, file),
      description,
      severity: 'error'
    });
    console.log(`  ❌ ${description} (${path.relative(this.projectRoot, file)})`);
  }

  /**
   * 添加警告记录
   */
  addWarning(category, file, description) {
    this.warnings.push({
      category,
      file: path.relative(this.projectRoot, file),
      description,
      severity: 'warning'
    });
    console.log(`  ⚠️  ${description} (${path.relative(this.projectRoot, file)})`);
  }

  /**
   * 添加通过记录
   */
  addPassed(description) {
    this.passed.push({
      description,
      timestamp: new Date().toISOString()
    });
    console.log(`  ✅ ${description}`);
  }

  /**
   * 生成合规报告
   */
  generateComplianceReport() {
    console.log('\n📊 生成合规报告...');
    
    const total = this.violations.length + this.warnings.length + this.passed.length;
    const complianceRate = total > 0 ? ((this.passed.length / total) * 100).toFixed(1) : '100';
    
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        total,
        violations: this.violations.length,
        warnings: this.warnings.length,
        passed: this.passed.length,
        complianceRate: `${complianceRate}%`
      },
      violations: this.violations,
      warnings: this.warnings,
      passed: this.passed,
      conclusion: this.violations.length === 0 ? 
        'UnifiedPageBackground规范合规检查通过' : 
        '发现规范违规，需要修复'
    };
    
    // 保存报告
    const reportPath = path.join(this.projectRoot, '.backups', 'background-compliance-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    // 显示总结
    console.log('\n============================================================');
    console.log('📋 UnifiedPageBackground规范合规总结');
    console.log('============================================================');
    console.log(`✅ 通过: ${this.passed.length}`);
    console.log(`⚠️  警告: ${this.warnings.length}`);
    console.log(`❌ 违规: ${this.violations.length}`);
    console.log(`📊 合规率: ${complianceRate}%`);
    console.log(`📄 报告保存: ${reportPath}`);
    
    if (this.violations.length === 0) {
      console.log('\n🎉 UnifiedPageBackground规范合规检查通过！');
      console.log('✅ 所有模块遵循统一背景规范');
      console.log('✅ 无独立背景组件违规');
      console.log('✅ 无内联背景样式违规');
      console.log('✅ z-index层级规范');
    } else {
      console.log('\n⚠️  发现规范违规，请修复以下问题：');
      this.violations.forEach(violation => {
        console.log(`  - ${violation.description} (${violation.file})`);
      });
    }
  }
}

// 命令行接口
if (require.main === module) {
  const checker = new BackgroundComplianceChecker();
  checker.runComplianceCheck().catch(error => {
    console.error('❌ 合规检查过程中发生错误:', error);
    process.exit(1);
  });
}

module.exports = BackgroundComplianceChecker;
