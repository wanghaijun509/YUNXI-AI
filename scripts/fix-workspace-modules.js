/**
 * 修复工作台模块的JSX语法错误
 */

const fs = require('fs');
const path = require('path');

const modulesToFix = [
  'AIShortStory.tsx',
  'ImitationWriting.tsx', 
  'PromptLibrary.tsx',
  'HotRankings.tsx',
  'InspirationCollection.tsx'
];

const workspaceDir = path.join(__dirname, '../src/components/workspace');

function fixModule(fileName) {
  const filePath = path.join(workspaceDir, fileName);
  
  if (!fs.existsSync(filePath)) {
    console.log(`❌ 文件不存在: ${fileName}`);
    return;
  }
  
  let content = fs.readFileSync(filePath, 'utf8');
  
  // 修复缺少的 </div> 标签
  const problemPattern = /(\s*<\/button>\s*)(\s*<\/div>\s*<\/WorkspaceModuleContent>)/;
  if (problemPattern.test(content)) {
    content = content.replace(
      problemPattern,
      '$1        </div>\n        </div>\n      </WorkspaceModuleContent>'
    );
    
    fs.writeFileSync(filePath, content);
    console.log(`✅ 修复完成: ${fileName}`);
  } else {
    console.log(`ℹ️  ${fileName} 无需修复或已修复`);
  }
}

console.log('🔧 开始修复工作台模块语法错误...\n');

modulesToFix.forEach(fixModule);

console.log('\n🎉 修复完成！');
