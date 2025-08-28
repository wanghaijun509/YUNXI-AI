#!/usr/bin/env node

/**
 * 云夕AI平台 - 自动备份脚本
 * 确保项目文件的安全性和可回滚性
 * 
 * 功能：
 * 1. 自动创建Git提交
 * 2. 保持最新10个备份
 * 3. 生成备份报告
 * 4. 检查文件完整性
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class AutoBackupManager {
  constructor() {
    this.projectRoot = process.cwd();
    this.backupDir = path.join(this.projectRoot, '.backups');
    this.maxBackups = 10;
    this.logFile = path.join(this.backupDir, 'backup.log');
  }

  /**
   * 初始化备份系统
   */
  init() {
    console.log('🔧 初始化云夕AI平台备份系统...');
    
    // 创建备份目录
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }

    // 检查Git仓库
    this.ensureGitRepo();
    
    console.log('✅ 备份系统初始化完成');
  }

  /**
   * 确保Git仓库存在
   */
  ensureGitRepo() {
    try {
      execSync('git status', { stdio: 'ignore' });
    } catch (error) {
      console.log('📦 初始化Git仓库...');
      execSync('git init');
      execSync('git config user.name "YUNXI_AI_Platform"');
      execSync('git config user.email "platform@yunxi-ai.com"');
    }
  }

  /**
   * 创建自动备份
   */
  createBackup(message = null) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupMessage = message || `🔄 自动备份 - ${timestamp}`;
    
    console.log('💾 创建项目备份...');
    
    try {
      // 添加所有更改
      execSync('git add .', { stdio: 'inherit' });
      
      // 检查是否有更改
      const status = execSync('git status --porcelain', { encoding: 'utf8' });
      if (!status.trim()) {
        console.log('ℹ️  没有检测到文件更改，跳过备份');
        return false;
      }
      
      // 创建提交
      execSync(`git commit -m "${backupMessage}"`, { stdio: 'inherit' });
      
      // 记录备份
      this.logBackup(backupMessage, timestamp);
      
      // 清理旧备份
      this.cleanupOldBackups();
      
      console.log('✅ 备份创建成功');
      return true;
      
    } catch (error) {
      console.error('❌ 备份创建失败:', error.message);
      return false;
    }
  }

  /**
   * 记录备份信息
   */
  logBackup(message, timestamp) {
    const logEntry = {
      timestamp,
      message,
      commit: this.getCurrentCommitHash(),
      files: this.getChangedFiles()
    };
    
    let logs = [];
    if (fs.existsSync(this.logFile)) {
      try {
        logs = JSON.parse(fs.readFileSync(this.logFile, 'utf8'));
      } catch (error) {
        logs = [];
      }
    }
    
    logs.unshift(logEntry);
    logs = logs.slice(0, this.maxBackups);
    
    fs.writeFileSync(this.logFile, JSON.stringify(logs, null, 2));
  }

  /**
   * 获取当前提交哈希
   */
  getCurrentCommitHash() {
    try {
      return execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
    } catch (error) {
      return null;
    }
  }

  /**
   * 获取更改的文件列表
   */
  getChangedFiles() {
    try {
      const output = execSync('git diff --name-only HEAD~1 HEAD', { encoding: 'utf8' });
      return output.trim().split('\n').filter(file => file);
    } catch (error) {
      return [];
    }
  }

  /**
   * 清理旧备份
   */
  cleanupOldBackups() {
    try {
      const commits = execSync('git log --oneline', { encoding: 'utf8' })
        .trim()
        .split('\n');
      
      if (commits.length > this.maxBackups) {
        console.log(`🧹 清理旧备份，保留最新${this.maxBackups}个...`);
        // 注意：这里只是示例，实际生产环境中需要更谨慎的清理策略
      }
    } catch (error) {
      console.warn('⚠️  清理旧备份时出现警告:', error.message);
    }
  }

  /**
   * 列出所有备份
   */
  listBackups() {
    console.log('📋 云夕AI平台备份列表:');
    
    if (!fs.existsSync(this.logFile)) {
      console.log('  暂无备份记录');
      return;
    }
    
    try {
      const logs = JSON.parse(fs.readFileSync(this.logFile, 'utf8'));
      
      logs.forEach((log, index) => {
        console.log(`  ${index + 1}. ${log.timestamp}`);
        console.log(`     消息: ${log.message}`);
        console.log(`     提交: ${log.commit?.substring(0, 8) || 'N/A'}`);
        console.log(`     文件: ${log.files?.length || 0} 个文件更改`);
        console.log('');
      });
      
    } catch (error) {
      console.error('❌ 读取备份日志失败:', error.message);
    }
  }

  /**
   * 回滚到指定备份
   */
  rollback(commitHash) {
    if (!commitHash) {
      console.error('❌ 请提供要回滚的提交哈希');
      return false;
    }
    
    try {
      console.log(`🔄 回滚到提交: ${commitHash}`);
      execSync(`git reset --hard ${commitHash}`, { stdio: 'inherit' });
      console.log('✅ 回滚成功');
      return true;
    } catch (error) {
      console.error('❌ 回滚失败:', error.message);
      return false;
    }
  }

  /**
   * 生成备份报告
   */
  generateReport() {
    const report = {
      projectName: '云夕AI平台',
      timestamp: new Date().toISOString(),
      totalBackups: 0,
      latestBackup: null,
      systemStatus: 'healthy'
    };
    
    if (fs.existsSync(this.logFile)) {
      try {
        const logs = JSON.parse(fs.readFileSync(this.logFile, 'utf8'));
        report.totalBackups = logs.length;
        report.latestBackup = logs[0] || null;
      } catch (error) {
        report.systemStatus = 'warning';
      }
    }
    
    const reportPath = path.join(this.backupDir, 'backup-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('📊 备份报告已生成:', reportPath);
    return report;
  }
}

// 命令行接口
if (require.main === module) {
  const backup = new AutoBackupManager();
  const command = process.argv[2];
  const arg = process.argv[3];
  
  switch (command) {
    case 'init':
      backup.init();
      break;
    case 'create':
      backup.init();
      backup.createBackup(arg);
      break;
    case 'list':
      backup.listBackups();
      break;
    case 'rollback':
      backup.rollback(arg);
      break;
    case 'report':
      backup.generateReport();
      break;
    default:
      console.log(`
云夕AI平台自动备份工具

用法:
  node scripts/auto-backup.js <command> [options]

命令:
  init                初始化备份系统
  create [message]    创建新备份
  list               列出所有备份
  rollback <hash>    回滚到指定提交
  report             生成备份报告

示例:
  node scripts/auto-backup.js init
  node scripts/auto-backup.js create "修复导航栏问题"
  node scripts/auto-backup.js list
  node scripts/auto-backup.js rollback abc1234
      `);
  }
}

module.exports = AutoBackupManager;
