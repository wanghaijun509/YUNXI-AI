/**
 * 批量更新工作台模块，添加WorkspaceModuleWrapper
 */

const fs = require('fs');
const path = require('path');

const modulesToUpdate = [
  'AIShortStory.tsx',
  'ImitationWriting.tsx', 
  'AIGeneratorTools.tsx',
  'PromptLibrary.tsx',
  'HotRankings.tsx',
  'InspirationCollection.tsx'
];

const workspaceDir = path.join(__dirname, '../src/components/workspace');

function updateModule(fileName) {
  const filePath = path.join(workspaceDir, fileName);
  
  if (!fs.existsSync(filePath)) {
    console.log(`❌ 文件不存在: ${fileName}`);
    return;
  }
  
  let content = fs.readFileSync(filePath, 'utf8');
  
  // 检查是否已经更新过
  if (content.includes('WorkspaceModuleWrapper')) {
    console.log(`✅ ${fileName} 已经更新过`);
    return;
  }
  
  // 添加导入
  const importRegex = /(import.*from 'lucide-react';)/;
  if (importRegex.test(content)) {
    content = content.replace(
      importRegex,
      "$1\nimport { WorkspaceModuleWrapper, WorkspaceModuleContent } from './WorkspaceModuleWrapper';"
    );
  }
  
  // 更新组件结构
  const componentName = fileName.replace('.tsx', '');
  const exportRegex = new RegExp(`export const ${componentName}: React\\.FC = \\(\\) => \\{\\s*return \\(\\s*<div className="min-h-screen pt-8 pb-16">\\s*<div className="max-w-7xl mx-auto px-6">`);
  
  if (exportRegex.test(content)) {
    content = content.replace(
      exportRegex,
      `export const ${componentName}: React.FC = () => {
  return (
    <WorkspaceModuleWrapper moduleId="${fileName.toLowerCase().replace('.tsx', '').replace(/([A-Z])/g, '-$1').toLowerCase().substring(1)}">
      <WorkspaceModuleContent className="pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-6">`
    );
  }
  
  // 更新结束标签
  const endRegex = /(\s*<\/div>\s*<\/div>\s*<\/div>\s*\);\s*};)/;
  if (endRegex.test(content)) {
    content = content.replace(
      endRegex,
      `        </div>
      </WorkspaceModuleContent>
    </WorkspaceModuleWrapper>
  );
};`
    );
  }
  
  fs.writeFileSync(filePath, content);
  console.log(`✅ 更新完成: ${fileName}`);
}

console.log('🚀 开始批量更新工作台模块...\n');

modulesToUpdate.forEach(updateModule);

console.log('\n🎉 批量更新完成！');
