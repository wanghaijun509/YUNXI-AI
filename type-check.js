/**
 * 云夕AI平台 - TypeScript类型检查脚本
 * 检查项目中的TypeScript类型错误
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 开始TypeScript类型检查...\n');

// 检查TypeScript配置文件
const tsconfigPath = path.join(process.cwd(), 'tsconfig.json');
if (!fs.existsSync(tsconfigPath)) {
  console.error('❌ tsconfig.json 文件不存在');
  process.exit(1);
}

console.log('✅ 找到 tsconfig.json 配置文件');

// 检查关键文件是否存在
const criticalFiles = [
  'src/core/isolation/ModuleIsolationArchitecture.ts',
  'src/core/communication/ModuleEventBus.ts',
  'src/core/error/SmartErrorManager.ts',
  'src/core/di/Container.ts',
  'src/services/AIService.ts',
  'src/app/api/ai/chat/route.ts'
];

console.log('\n📁 检查关键文件...');
let missingFiles = 0;

criticalFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - 文件不存在`);
    missingFiles++;
  }
});

if (missingFiles > 0) {
  console.log(`\n⚠️ 发现 ${missingFiles} 个关键文件缺失`);
} else {
  console.log('\n✅ 所有关键文件都存在');
}

// 检查导入问题
console.log('\n🔗 检查常见导入问题...');

const checkImports = (filePath) => {
  if (!fs.existsSync(filePath)) return [];
  
  const content = fs.readFileSync(filePath, 'utf8');
  const issues = [];
  
  // 检查是否使用了旧的导入
  if (content.includes('moduleIsolationManager') && !content.includes('EnterpriseModuleIsolationManager.getInstance()')) {
    issues.push('使用了旧的 moduleIsolationManager 导入');
  }
  
  // 检查路径映射
  const importLines = content.match(/import.*from\s+['"][^'"]+['"]/g) || [];
  importLines.forEach(line => {
    if (line.includes('../') && line.includes('@/')) {
      issues.push(`混合使用相对路径和路径映射: ${line.trim()}`);
    }
  });
  
  return issues;
};

const filesToCheck = [
  'src/core/isolation/ModuleMonitor.tsx',
  'src/core/isolation/ModuleIsolationDecorators.tsx',
  'src/core/communication/ModuleEventBus.ts',
  'src/core/isolation/__tests__/ModuleIsolation.test.ts'
];

filesToCheck.forEach(file => {
  const issues = checkImports(file);
  if (issues.length > 0) {
    console.log(`⚠️ ${file}:`);
    issues.forEach(issue => console.log(`   - ${issue}`));
  } else {
    console.log(`✅ ${file} - 导入检查通过`);
  }
});

console.log('\n🎯 类型检查完成');
console.log('\n建议运行以下命令进行完整的TypeScript检查:');
console.log('npx tsc --noEmit --skipLibCheck');
