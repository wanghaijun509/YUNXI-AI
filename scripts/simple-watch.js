#!/usr/bin/env node

/**
 * 云夕AI平台 - 简化版文件监控
 * 监控文件变化并自动备份
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class SimpleWatch {
  constructor() {
    this.isWatching = false;
    this.lastCheck = Date.now();
    this.checkInterval = 10000; // 10秒检查一次
  }

  /**
   * 启动监控
   */
  start() {
    console.log('👀 启动简化版文件监控...');
    console.log('📝 每10秒检查一次文件变化');
    
    this.isWatching = true;
    this.watch();
  }

  /**
   * 监控循环
   */
  watch() {
    if (!this.isWatching) return;

    try {
      // 检查Git状态
      const status = execSync('git status --porcelain', { encoding: 'utf8' });
      
      if (status.trim()) {
        console.log('📝 检测到文件变化:');
        console.log(status);
        this.createBackup();
      } else {
        console.log('✅ 无文件变化 -', new Date().toLocaleTimeString());
      }
    } catch (error) {
      console.error('❌ 检查文件状态时出错:', error.message);
    }

    // 继续监控
    setTimeout(() => this.watch(), this.checkInterval);
  }

  /**
   * 创建备份
   */
  createBackup() {
    try {
      const timestamp = new Date().toLocaleString('zh-CN');
      const commitMessage = `🔄 自动备份 - ${timestamp}`;
      
      console.log('💾 创建自动备份...');
      
      // 添加所有更改
      execSync('git add .', { stdio: 'inherit' });
      
      // 创建提交
      execSync(`git commit -m "${commitMessage}"`, { stdio: 'inherit' });
      
      // 推送到远程仓库
      try {
        execSync('git push origin main', { stdio: 'inherit' });
        console.log('📤 已推送到GitHub远程仓库');
      } catch (pushError) {
        console.log('⚠️  推送到远程仓库失败，仅保存本地备份');
      }
      
      console.log('✅ 自动备份完成');
      
    } catch (error) {
      console.error('❌ 自动备份失败:', error.message);
    }
  }

  /**
   * 停止监控
   */
  stop() {
    this.isWatching = false;
    console.log('🛑 文件监控已停止');
  }
}

// 命令行接口
if (require.main === module) {
  const watcher = new SimpleWatch();
  
  watcher.start();
  
  // 处理退出信号
  process.on('SIGINT', () => {
    watcher.stop();
    process.exit(0);
  });
  
  process.on('SIGTERM', () => {
    watcher.stop();
    process.exit(0);
  });
}

module.exports = SimpleWatch;
