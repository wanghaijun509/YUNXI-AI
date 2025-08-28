/**
 * 云夕AI平台 - 模块隔离检查脚本
 * 验证模块隔离系统的完整性和有效性
 */

const fs = require('fs');
const path = require('path');

// 模块配置
const MODULES = [
  'writing-tools',
  'writing-guide', 
  'works-showcase',
  'community',
  'pricing'
];

// 共享组件白名单
const ALLOWED_SHARED_COMPONENTS = [
  '@/components/UnifiedBackground',
  '@/components/LayoutComponents',
  '@/core/shared',
  '@/core/services',
  '@/core/hooks',
  '@/core/utils',
  '@/core/communication/ModuleEventBus',
  '@/core/isolation'
];

// 检查结果
let checkResults = {
  passed: 0,
  failed: 0,
  warnings: 0,
  details: []
};

/**
 * 记录检查结果
 */
function logResult(type, message, details = null) {
  const result = {
    type,
    message,
    details,
    timestamp: new Date().toISOString()
  };
  
  checkResults.details.push(result);
  
  switch (type) {
    case 'PASS':
      checkResults.passed++;
      console.log(`✅ ${message}`);
      break;
    case 'FAIL':
      checkResults.failed++;
      console.log(`❌ ${message}`);
      if (details) console.log(`   详情: ${details}`);
      break;
    case 'WARN':
      checkResults.warnings++;
      console.log(`⚠️  ${message}`);
      if (details) console.log(`   详情: ${details}`);
      break;
  }
}

/**
 * 检查文件是否存在
 */
function checkFileExists(filePath, description) {
  const fullPath = path.join(process.cwd(), filePath);
  if (fs.existsSync(fullPath)) {
    logResult('PASS', `${description} 存在: ${filePath}`);
    return true;
  } else {
    logResult('FAIL', `${description} 缺失: ${filePath}`);
    return false;
  }
}

/**
 * 检查模块文件结构
 */
function checkModuleStructure() {
  console.log('\n🔍 检查模块文件结构...');
  
  MODULES.forEach(moduleId => {
    const modulePath = `src/modules/${moduleId}`;
    const moduleFile = `${modulePath}/${moduleId.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join('')}Module.tsx`;
    
    checkFileExists(modulePath, `模块目录 [${moduleId}]`);
    checkFileExists(moduleFile, `模块组件 [${moduleId}]`);
    checkFileExists(`${modulePath}/index.ts`, `模块索引 [${moduleId}]`);
  });
}

/**
 * 检查隔离系统核心文件
 */
function checkIsolationSystemFiles() {
  console.log('\n🛡️ 检查隔离系统核心文件...');
  
  const coreFiles = [
    'src/core/isolation/ModuleIsolationArchitecture.ts',
    'src/core/isolation/ModuleErrorBoundary.tsx',
    'src/core/isolation/ModuleLazyLoader.tsx',
    'src/core/isolation/ModuleIsolationDecorators.tsx',
    'src/core/isolation/ModuleMonitor.tsx',
    'src/core/communication/ModuleEventBus.ts',
    'src/core/isolation/__tests__/ModuleIsolation.test.ts'
  ];
  
  coreFiles.forEach(file => {
    checkFileExists(file, '隔离系统文件');
  });
}

/**
 * 检查模块依赖违规
 */
function checkModuleDependencies() {
  console.log('\n🔗 检查模块依赖违规...');
  
  MODULES.forEach(moduleId => {
    const moduleFile = `src/modules/${moduleId}/${moduleId.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join('')}Module.tsx`;
    
    const fullPath = path.join(process.cwd(), moduleFile);
    if (!fs.existsSync(fullPath)) {
      logResult('WARN', `跳过依赖检查，模块文件不存在: ${moduleFile}`);
      return;
    }
    
    try {
      const content = fs.readFileSync(fullPath, 'utf8');
      
      // 检查是否导入了其他模块
      MODULES.forEach(otherModuleId => {
        if (otherModuleId !== moduleId) {
          const importPattern = new RegExp(`from ['"]@/modules/${otherModuleId}`, 'g');
          if (importPattern.test(content)) {
            logResult('FAIL', `模块 ${moduleId} 直接导入了其他模块 ${otherModuleId}`, 
              '这违反了模块隔离原则');
          }
        }
      });
      
      // 检查是否使用了隔离装饰器
      if (content.includes('withStrictIsolation') || 
          content.includes('withModuleIsolation') ||
          content.includes('withLazyIsolation')) {
        logResult('PASS', `模块 ${moduleId} 正确使用了隔离装饰器`);
      } else {
        logResult('WARN', `模块 ${moduleId} 未使用隔离装饰器`, 
          '建议使用隔离装饰器以确保完整的隔离保护');
      }
      
    } catch (error) {
      logResult('FAIL', `读取模块文件失败: ${moduleFile}`, error.message);
    }
  });
}

/**
 * 检查共享组件使用
 */
function checkSharedComponentUsage() {
  console.log('\n🔄 检查共享组件使用...');
  
  MODULES.forEach(moduleId => {
    const moduleFile = `src/modules/${moduleId}/${moduleId.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join('')}Module.tsx`;
    
    const fullPath = path.join(process.cwd(), moduleFile);
    if (!fs.existsSync(fullPath)) return;
    
    try {
      const content = fs.readFileSync(fullPath, 'utf8');
      
      // 检查是否只使用了允许的共享组件
      const importLines = content.split('\n').filter(line => 
        line.trim().startsWith('import') && line.includes('from')
      );
      
      importLines.forEach(line => {
        const match = line.match(/from ['"]([^'"]+)['"]/);
        if (match) {
          const importPath = match[1];
          
          // 跳过相对导入和npm包
          if (importPath.startsWith('./') || importPath.startsWith('../') || 
              !importPath.startsWith('@/')) {
            return;
          }
          
          const isAllowed = ALLOWED_SHARED_COMPONENTS.some(allowed => 
            importPath.startsWith(allowed)
          );
          
          if (!isAllowed && !importPath.includes(`/modules/${moduleId}`)) {
            logResult('WARN', `模块 ${moduleId} 使用了未授权的导入: ${importPath}`, 
              '请确认此导入是否符合隔离规则');
          }
        }
      });
      
    } catch (error) {
      logResult('FAIL', `检查共享组件使用失败: ${moduleFile}`, error.message);
    }
  });
}

/**
 * 检查错误边界配置
 */
function checkErrorBoundaries() {
  console.log('\n🛡️ 检查错误边界配置...');
  
  // 检查主页面是否包含监控面板
  const mainPagePath = path.join(process.cwd(), 'src/app/page.tsx');
  if (fs.existsSync(mainPagePath)) {
    const content = fs.readFileSync(mainPagePath, 'utf8');
    
    if (content.includes('ModuleMonitorDashboard')) {
      logResult('PASS', '主页面正确集成了模块监控面板');
    } else {
      logResult('WARN', '主页面未集成模块监控面板', 
        '建议添加监控面板以便实时监控模块状态');
    }
  }
}

/**
 * 生成隔离检查报告
 */
function generateReport() {
  console.log('\n📊 生成隔离检查报告...');
  
  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      totalChecks: checkResults.passed + checkResults.failed + checkResults.warnings,
      passed: checkResults.passed,
      failed: checkResults.failed,
      warnings: checkResults.warnings,
      successRate: Math.round((checkResults.passed / (checkResults.passed + checkResults.failed)) * 100)
    },
    modules: MODULES,
    allowedSharedComponents: ALLOWED_SHARED_COMPONENTS,
    details: checkResults.details
  };
  
  // 保存报告
  const reportPath = path.join(process.cwd(), '.backups/isolation-check-report.json');
  try {
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    logResult('PASS', `隔离检查报告已保存: ${reportPath}`);
  } catch (error) {
    logResult('FAIL', '保存隔离检查报告失败', error.message);
  }
  
  return report;
}

/**
 * 主检查函数
 */
function runIsolationCheck() {
  console.log('🚀 开始云夕AI平台模块隔离检查...\n');
  
  // 执行各项检查
  checkModuleStructure();
  checkIsolationSystemFiles();
  checkModuleDependencies();
  checkSharedComponentUsage();
  checkErrorBoundaries();
  
  // 生成报告
  const report = generateReport();
  
  // 输出总结
  console.log('\n' + '='.repeat(60));
  console.log('📋 隔离检查总结');
  console.log('='.repeat(60));
  console.log(`✅ 通过: ${report.summary.passed}`);
  console.log(`❌ 失败: ${report.summary.failed}`);
  console.log(`⚠️  警告: ${report.summary.warnings}`);
  console.log(`📊 成功率: ${report.summary.successRate}%`);
  
  if (report.summary.failed > 0) {
    console.log('\n❌ 发现隔离违规，请检查上述失败项目');
    process.exit(1);
  } else if (report.summary.warnings > 0) {
    console.log('\n⚠️  发现潜在问题，建议优化上述警告项目');
  } else {
    console.log('\n🎉 所有隔离检查通过！模块隔离系统运行正常');
  }
}

// 运行检查
if (require.main === module) {
  runIsolationCheck();
}

module.exports = {
  runIsolationCheck,
  checkResults
};
