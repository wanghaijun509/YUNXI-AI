#!/usr/bin/env node

/**
 * 云夕AI平台 - 自动提交钩子
 * 监控文件变化并自动创建备份提交
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const chokidar = require('chokidar');

class AutoCommitHook {
  constructor() {
    this.projectRoot = process.cwd();
    this.isWatching = false;
    this.pendingChanges = new Set();
    this.commitTimer = null;
    this.commitDelay = 30000; // 30秒延迟，避免频繁提交
    this.maxBackups = 20; // 保持20个最新备份
  }

  /**
   * 启动文件监控
   */
  startWatching() {
    if (this.isWatching) {
      console.log('⚠️  文件监控已在运行中');
      return;
    }

    console.log('👀 启动云夕AI平台文件监控...');
    
    // 监控的文件模式
    const watchPatterns = [
      'src/**/*.{ts,tsx,js,jsx}',
      'src/**/*.css',
      'package.json',
      'next.config.js',
      'tailwind.config.js',
      'tsconfig.json',
      '.github/workflows/*.yml',
      '*.md',
      '*.txt',
      'docs/**/*',
      'scripts/**/*.js'
    ];

    // 忽略的文件模式
    const ignorePatterns = [
      'node_modules/**',
      '.next/**',
      'dist/**',
      '.git/**',
      '*.log',
      '.backups/**'
    ];

    this.watcher = chokidar.watch(watchPatterns, {
      ignored: ignorePatterns,
      persistent: true,
      ignoreInitial: true
    });

    this.watcher
      .on('add', (filePath) => this.handleFileChange('添加', filePath))
      .on('change', (filePath) => this.handleFileChange('修改', filePath))
      .on('unlink', (filePath) => this.handleFileChange('删除', filePath));

    this.isWatching = true;
    console.log('✅ 文件监控已启动，将自动备份修改');
  }

  /**
   * 处理文件变化
   */
  handleFileChange(action, filePath) {
    console.log(`📝 检测到文件${action}: ${filePath}`);
    
    this.pendingChanges.add(filePath);
    
    // 重置提交定时器
    if (this.commitTimer) {
      clearTimeout(this.commitTimer);
    }
    
    this.commitTimer = setTimeout(() => {
      this.createAutoCommit();
    }, this.commitDelay);
  }

  /**
   * 创建自动提交
   */
  async createAutoCommit() {
    if (this.pendingChanges.size === 0) {
      return;
    }

    const changedFiles = Array.from(this.pendingChanges);
    this.pendingChanges.clear();

    try {
      // 检查是否有实际更改
      const status = execSync('git status --porcelain', { encoding: 'utf8' });
      if (!status.trim()) {
        console.log('ℹ️  没有检测到Git更改，跳过提交');
        return;
      }

      // 生成提交消息
      const timestamp = new Date().toLocaleString('zh-CN');
      const fileCount = changedFiles.length;
      const commitMessage = `🔄 自动备份 - ${timestamp} (${fileCount}个文件)`;

      console.log('💾 创建自动备份提交...');
      
      // 添加所有更改
      execSync('git add .', { stdio: 'inherit' });
      
      // 创建提交
      execSync(`git commit -m "${commitMessage}"`, { stdio: 'inherit' });
      
      // 推送到远程仓库（如果配置了）
      try {
        execSync('git push origin main', { stdio: 'inherit' });
        console.log('📤 已推送到GitHub远程仓库');
      } catch (pushError) {
        console.log('⚠️  推送到远程仓库失败，仅保存本地备份');
      }
      
      // 清理旧备份
      this.cleanupOldCommits();
      
      console.log('✅ 自动备份完成');
      
    } catch (error) {
      console.error('❌ 自动备份失败:', error.message);
    }
  }

  /**
   * 清理旧提交，保持最新20个
   */
  cleanupOldCommits() {
    try {
      const commits = execSync('git log --oneline', { encoding: 'utf8' })
        .trim()
        .split('\n');
      
      if (commits.length > this.maxBackups) {
        console.log(`🧹 当前有${commits.length}个提交，保持最新${this.maxBackups}个`);
        
        // 注意：在生产环境中，不建议自动删除Git历史
        // 这里只是记录，实际清理需要手动操作
        console.log('💡 建议手动清理旧的提交记录');
      }
    } catch (error) {
      console.warn('⚠️  检查提交数量时出现警告:', error.message);
    }
  }

  /**
   * 停止监控
   */
  stopWatching() {
    if (this.watcher) {
      this.watcher.close();
      this.isWatching = false;
      console.log('🛑 文件监控已停止');
    }
    
    if (this.commitTimer) {
      clearTimeout(this.commitTimer);
    }
  }

  /**
   * 手动创建备份
   */
  async manualBackup(message) {
    const timestamp = new Date().toLocaleString('zh-CN');
    const commitMessage = message || `📝 手动备份 - ${timestamp}`;
    
    try {
      console.log('💾 创建手动备份...');
      
      execSync('git add .', { stdio: 'inherit' });
      
      const status = execSync('git status --porcelain', { encoding: 'utf8' });
      if (!status.trim()) {
        console.log('ℹ️  没有检测到更改，跳过备份');
        return false;
      }
      
      execSync(`git commit -m "${commitMessage}"`, { stdio: 'inherit' });
      
      try {
        execSync('git push origin main', { stdio: 'inherit' });
        console.log('📤 已推送到GitHub远程仓库');
      } catch (pushError) {
        console.log('⚠️  推送到远程仓库失败，仅保存本地备份');
      }
      
      console.log('✅ 手动备份完成');
      return true;
      
    } catch (error) {
      console.error('❌ 手动备份失败:', error.message);
      return false;
    }
  }
}

// 命令行接口
if (require.main === module) {
  const hook = new AutoCommitHook();
  const command = process.argv[2];
  const message = process.argv.slice(3).join(' ');
  
  switch (command) {
    case 'start':
      hook.startWatching();
      // 保持进程运行
      process.on('SIGINT', () => {
        hook.stopWatching();
        process.exit(0);
      });
      break;
      
    case 'backup':
      hook.manualBackup(message);
      break;
      
    case 'stop':
      hook.stopWatching();
      break;
      
    default:
      console.log(`
云夕AI平台自动提交钩子

用法:
  node scripts/auto-commit-hook.js <command> [options]

命令:
  start              启动文件监控和自动备份
  backup [message]   手动创建备份
  stop               停止文件监控

示例:
  node scripts/auto-commit-hook.js start
  node scripts/auto-commit-hook.js backup "修复导航栏问题"
  node scripts/auto-commit-hook.js stop
      `);
  }
}

module.exports = AutoCommitHook;
