# IntelliJ IDEA 自动启动前端服务器配置指南

## 📋 概述

本指南将帮助您配置IntelliJ IDEA，使其在启动时自动启动云夕AI平台的前端开发服务器。

## 🚀 快速开始

### 方法一：使用外部工具（推荐）

1. **打开IntelliJ IDEA设置**
   - 菜单：`File` → `Settings` (Windows/Linux) 或 `IntelliJ IDEA` → `Preferences` (macOS)
   - 快捷键：`Ctrl+Alt+S` (Windows/Linux) 或 `Cmd+,` (macOS)

2. **配置外部工具**
   - 导航到：`Tools` → `External Tools`
   - 点击 `+` 添加新工具
   - 配置如下：

   **启动前端服务器**
   ```
   Name: 启动前端服务器
   Description: 自动启动Next.js开发服务器
   Program: node
   Arguments: scripts/auto-start-frontend.js start
   Working directory: $ProjectFileDir$
   ```

3. **添加到工具栏**
   - 右键点击工具栏 → `Customize Toolbar`
   - 添加 `External Tools` → `启动前端服务器`

### 方法二：使用启动任务

1. **创建运行配置**
   - 菜单：`Run` → `Edit Configurations`
   - 点击 `+` → `Node.js`
   - 配置如下：
   ```
   Name: 前端服务器
   Node interpreter: (自动检测)
   Node parameters: 
   JavaScript file: scripts/auto-start-frontend.js
   Application parameters: start
   Working directory: $PROJECT_DIR$
   ```

2. **设置自动启动**
   - 在运行配置中勾选 `Single instance only`
   - 可选：设置为默认启动配置

### 方法三：使用启动脚本

1. **Windows批处理脚本**
   ```batch
   # 双击运行 auto-start-frontend.bat
   ```

2. **PowerShell脚本**
   ```powershell
   # 在PowerShell中运行
   .\auto-start-frontend.ps1 -Action start -Force
   ```

3. **Node.js脚本**
   ```bash
   # 在终端中运行
   node scripts/auto-start-frontend.js start
   ```

## 🛠️ 详细配置

### 外部工具完整配置

导入 `intellij-external-tools.xml` 文件或手动配置以下工具：

| 工具名称 | 程序 | 参数 | 描述 |
|---------|------|------|------|
| 启动前端服务器 | `node` | `scripts/auto-start-frontend.js start` | 启动开发服务器 |
| 停止前端服务器 | `node` | `scripts/auto-start-frontend.js stop` | 停止开发服务器 |
| 重启前端服务器 | `node` | `scripts/auto-start-frontend.js restart` | 重启开发服务器 |
| 前端服务器状态 | `node` | `scripts/auto-start-frontend.js status` | 查看服务器状态 |
| 打开前端页面 | `cmd` | `/c start http://localhost:3000` | 在浏览器中打开 |

### 键盘快捷键配置

1. **设置快捷键**
   - 进入：`File` → `Settings` → `Keymap`
   - 搜索：`External Tools`
   - 为常用工具设置快捷键：
     - 启动前端服务器：`Ctrl+Shift+F1`
     - 停止前端服务器：`Ctrl+Shift+F2`
     - 打开前端页面：`Ctrl+Shift+F3`

### 项目启动任务

1. **配置启动任务**
   - 创建 `.idea/runConfigurations/Frontend_Server.xml`
   - 内容参考项目中的配置文件

2. **设置默认启动**
   - 在运行配置下拉菜单中选择 `Frontend Server`
   - 点击绿色运行按钮启动

## 🔧 高级配置

### 自动启动配置

1. **IDE启动时自动运行**
   - 安装插件：`Startup Tasks`
   - 配置启动任务：`node scripts/intellij-startup.js start`

2. **项目打开时自动运行**
   - 使用 `Project Startup Tasks` 插件
   - 或在 `.idea/workspace.xml` 中配置

### 环境变量配置

在运行配置中添加环境变量：
```
NODE_ENV=development
PORT=3000
BROWSER=none
```

### 日志查看配置

1. **配置日志查看工具**
   ```
   Name: 查看启动日志
   Program: cmd (Windows) / cat (Linux/Mac)
   Arguments: /c type logs\frontend-auto-start.log (Windows)
             logs/frontend-auto-start.log (Linux/Mac)
   ```

2. **实时日志监控**
   ```
   Name: 监控日志
   Program: powershell (Windows) / tail (Linux/Mac)
   Arguments: -Command "Get-Content logs\frontend-auto-start.log -Wait" (Windows)
             -f logs/frontend-auto-start.log (Linux/Mac)
   ```

## 📱 使用方法

### 启动服务器

1. **通过工具栏**
   - 点击工具栏中的 `启动前端服务器` 按钮

2. **通过菜单**
   - `Tools` → `External Tools` → `启动前端服务器`

3. **通过快捷键**
   - 按配置的快捷键（如 `Ctrl+Shift+F1`）

4. **通过运行配置**
   - 选择 `Frontend Server` 配置并运行

### 验证启动

1. **检查控制台输出**
   - 查看是否显示 "Ready in" 消息
   - 确认端口3000已启动

2. **访问前端页面**
   - 浏览器访问：http://localhost:3000
   - 或使用 `打开前端页面` 工具

3. **查看服务器状态**
   - 使用 `前端服务器状态` 工具
   - 或运行：`node scripts/auto-start-frontend.js status`

## 🐛 故障排除

### 常见问题

1. **端口被占用**
   ```bash
   # 查看端口占用
   netstat -ano | findstr :3000
   
   # 强制启动（会清理端口）
   node scripts/auto-start-frontend.js start
   ```

2. **Node.js未找到**
   - 确保Node.js已安装并添加到PATH
   - 在IntelliJ中配置Node.js解释器路径

3. **权限问题**
   ```powershell
   # PowerShell执行策略
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

4. **依赖未安装**
   ```bash
   # 安装项目依赖
   npm install
   ```

### 日志查看

1. **启动日志**
   - 位置：`logs/frontend-auto-start.log`
   - 包含详细的启动过程和错误信息

2. **IntelliJ日志**
   - 位置：`logs/intellij-startup.log`
   - 包含IDE启动序列的执行记录

3. **实时监控**
   ```bash
   # Windows
   powershell -Command "Get-Content logs\frontend-auto-start.log -Wait"
   
   # Linux/Mac
   tail -f logs/frontend-auto-start.log
   ```

## 🎯 最佳实践

1. **推荐配置**
   - 使用外部工具配置（最灵活）
   - 设置快捷键（提高效率）
   - 启用日志记录（便于调试）

2. **性能优化**
   - 使用单实例运行配置
   - 配置合适的超时时间
   - 启用缓存和增量构建

3. **团队协作**
   - 将配置文件加入版本控制
   - 统一开发环境配置
   - 提供详细的设置文档

## 📞 技术支持

如果遇到问题，请：

1. 查看日志文件获取详细错误信息
2. 确认环境配置是否正确
3. 参考故障排除部分
4. 联系技术支持团队

---

**配置完成后，您就可以在IntelliJ IDEA启动时自动启动前端服务器了！** 🎉
