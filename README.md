# 云夕AI网络小说创作平台

> 🚀 基于AI技术的智能网络小说创作平台，采用现代化模块化架构，融合主流平台设计风格

## ✨ 项目特色

- 🎯 **AI全程辅助**: 从构思到完稿的智能创作支持
- 🧩 **模块化架构**: 完全隔离的组件系统，支持热插拔
- 🎨 **融合设计**: 集成起点、番茄、息壤等平台的优秀设计元素
- 🔧 **现代化工具**: TypeScript + Next.js + 自研质量检测工具
- 🕷️ **合规爬虫**: 智能数据采集，严格遵守法律法规
- 📱 **响应式设计**: 完美适配桌面端和移动端

## 🛠️ 技术栈

### 前端技术
- **框架**: Next.js 14 + React 18
- **语言**: TypeScript
- **样式**: Tailwind CSS + Framer Motion
- **状态管理**: Zustand
- **图标**: Lucide React

### 开发工具
- **代码检查**: ESLint + Prettier
- **质量检测**: 自研代码质量检测工具
- **模块系统**: 自研模块化架构
- **热重载**: Next.js开发服务器

## 🚀 快速开始

### 环境要求
- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd YUNXI_AI
```

2. **安装依赖**
```bash
npm install
```

3. **启动开发服务器**
```bash
npm run dev
```

4. **访问应用**
打开浏览器访问: http://localhost:3001

### 可用脚本

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm run start

# 代码检查
npm run lint

# 类型检查
npm run type-check

# 质量检测
npm run quality-check

# 运行测试
npm run test
```

## 📁 项目结构

```
src/
├── app/                    # Next.js应用目录
│   ├── layout.tsx         # 根布局组件
│   ├── page.tsx           # 主页面组件
│   └── globals.css        # 全局样式
├── components/            # 通用组件
│   └── ModuleWrapper.tsx  # 模块包装器
├── modules/               # 功能模块
│   ├── hero/              # 首页Hero模块
│   ├── navigation/        # 导航栏模块
│   └── index.ts           # 模块注册中心
├── utils/                 # 工具函数
│   ├── module-communication.ts  # 模块通信系统
│   ├── module-registry.ts      # 模块注册器
│   └── module-manager.ts       # 模块管理器
├── types/                 # TypeScript类型定义
│   ├── module.ts          # 模块系统类型
│   └── crawler.ts         # 爬虫系统类型
├── crawler/               # 爬虫系统
│   ├── engines/           # 爬虫引擎
│   ├── CrawlerManager.ts  # 爬虫管理器
│   └── ComplianceChecker.ts # 合规性检查器
└── quality/               # 代码质量检测
    └── QualityChecker.ts  # 质量检测器
```

## 🧩 模块化架构

### 核心概念
- **模块隔离**: 每个功能模块完全独立，互不影响
- **热插拔**: 支持运行时动态加载/卸载模块
- **事件通信**: 基于发布订阅模式的模块间通信
- **错误边界**: 单个模块错误不会影响整体系统

### 创建新模块

1. **定义模块配置**
```typescript
export const myModuleConfig = {
  id: 'my-module',
  name: '我的模块',
  version: '1.0.0',
  priority: 2,
  dependencies: [],
  enabled: true,
};
```

2. **实现模块组件**
```typescript
export const MyModule: React.FC = () => {
  return <div>我的模块内容</div>;
};
```

3. **注册模块**
```typescript
export const myModule = {
  config: myModuleConfig,
  component: MyModule,
  initialize: async () => {
    console.log('模块初始化');
  },
};
```

## 🕷️ 爬虫系统

### 特性
- ✅ 多引擎支持（Web、API、RSS等）
- ✅ 智能反爬虫策略
- ✅ 自动合规性检查
- ✅ 实时任务监控
- ✅ 数据质量过滤

### 使用示例

```typescript
import { globalCrawlerManager } from '@/crawler/CrawlerManager';

// 创建爬虫任务
const task = await globalCrawlerManager.createTask({
  id: 'novel-crawler',
  name: '小说爬虫',
  type: CrawlerType.WEB_SCRAPER,
  targetUrl: 'https://example.com',
  maxPages: 100,
  requestDelay: 2000,
  respectRobotsTxt: true,
});

// 启动任务
await globalCrawlerManager.startTask(task.id);
```

## 🔍 代码质量检测

### 运行质量检测
```bash
# 使用npm脚本
npm run quality-check

# 直接运行CLI工具
node scripts/quality-check.js

# 导出报告
node scripts/quality-check.js --export json
```

### 检测规则
- **语法检查**: TypeScript/JavaScript语法错误
- **风格检查**: 代码格式、命名规范
- **性能检查**: 性能问题识别
- **安全检查**: 安全漏洞扫描
- **可维护性**: 代码复杂度、注释比例

## 🎨 主题系统

### 支持的主题风格
- **起点风格**: 橙色主调，专业感强
- **番茄风格**: 红色主调，活力十足
- **息壤风格**: 紫色主调，科技感强

### 自定义主题
```css
.qidian-style {
  --primary-color: #ff6b35;
  --secondary-color: #004e89;
  --accent-color: #1a659e;
}
```

## 📊 性能指标

- **启动时间**: ~1.7秒
- **热重载**: <500ms
- **代码分割**: 自动按模块分割
- **SEO优化**: 服务端渲染支持

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📝 开发规范

- 使用 TypeScript 进行类型安全开发
- 遵循 ESLint 和 Prettier 配置
- 编写单元测试覆盖核心功能
- 使用语义化版本控制
- 编写清晰的提交信息

## 🔧 故障排除

### 常见问题

**Q: 开发服务器启动失败**
A: 检查Node.js版本是否>=18，端口3001是否被占用

**Q: 模块加载失败**
A: 检查模块配置是否正确，依赖关系是否满足

**Q: 样式不生效**
A: 确认Tailwind CSS配置正确，检查类名是否正确

### 获取帮助
- 查看项目文档: `docs/`目录
- 运行质量检测: `npm run quality-check`
- 查看开发者工具控制台错误信息

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 👥 团队

- **云夕AI团队** - 项目维护者

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者和设计师！

---

## 🔄 备份与回滚系统

### 自动备份功能
云夕AI平台配备了完整的备份与回滚机制，确保项目文件的安全性和可恢复性。

#### 备份命令
```bash
# 初始化备份系统
npm run backup:init

# 创建手动备份
npm run backup:create "备份描述信息"

# 查看所有备份
npm run backup:list

# 生成备份报告
npm run backup:report

# 回滚到指定提交
npm run backup:rollback <commit-hash>

# 自动备份（带时间戳）
npm run backup:auto
```

#### 备份特性
- ✅ **自动版本控制**: 基于Git的完整版本管理
- ✅ **智能清理**: 自动保持最新10个备份
- ✅ **完整性检查**: 验证关键文件和模块完整性
- ✅ **GitHub Actions**: 自动化备份工作流
- ✅ **详细日志**: 完整的备份操作记录
- ✅ **快速回滚**: 一键回滚到任意历史版本

#### 自动备份触发条件
- 每次代码推送到主分支
- 每日凌晨2点定时备份
- 手动触发备份工作流
- Pull Request合并时

#### 备份文件位置
- **本地备份**: `.backups/` 目录
- **Git历史**: 完整的提交历史
- **GitHub Actions**: 云端备份验证
- **备份报告**: `.backups/backup-report.json`

#### 关键文件保护
系统自动监控以下关键文件的完整性：
- `src/app/page.tsx` - 主页面
- `src/components/EnhancedBackground.tsx` - 背景组件
- `src/modules/*/` - 所有功能模块
- `package.json` - 项目配置
- `next.config.js` - Next.js配置
- `tailwind.config.js` - 样式配置

---

**⭐ 如果这个项目对你有帮助，请给我们一个星标！**
