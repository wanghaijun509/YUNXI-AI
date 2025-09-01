#!/usr/bin/env node

/**
 * 云夕AI平台 - 备份验证脚本
 * 验证备份系统的完整性和可用性
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class BackupVerification {
  constructor() {
    this.projectRoot = process.cwd();
    this.results = {
      passed: 0,
      failed: 0,
      warnings: 0,
      details: []
    };
  }

  /**
   * 运行完整验证
   */
  async runFullVerification() {
    console.log('🔍 云夕AI平台备份系统验证');
    console.log('================================');
    
    this.checkGitRepository();
    this.checkRemoteRepository();
    this.checkBackupScripts();
    this.checkGitHubActions();
    this.checkBackupHistory();
    this.checkCriticalFiles();
    this.checkBackupIntegrity();
    
    this.generateReport();
  }

  /**
   * 检查Git仓库状态
   */
  checkGitRepository() {
    console.log('\n📦 检查Git仓库...');
    
    try {
      execSync('git status', { stdio: 'ignore' });
      this.addResult('pass', 'git', 'Git仓库已初始化');
      
      const commits = execSync('git log --oneline', { encoding: 'utf8' }).trim().split('\n');
      this.addResult('pass', 'git', `发现${commits.length}个提交记录`);
      
      if (commits.length < 5) {
        this.addResult('warning', 'git', '提交记录较少，建议增加备份频率');
      }
      
    } catch (error) {
      this.addResult('fail', 'git', 'Git仓库未初始化或损坏');
    }
  }

  /**
   * 检查远程仓库配置
   */
  checkRemoteRepository() {
    console.log('\n🌐 检查远程仓库...');
    
    try {
      const remotes = execSync('git remote -v', { encoding: 'utf8' });
      
      if (remotes.trim()) {
        this.addResult('pass', 'remote', '远程仓库已配置');
        
        // 检查是否可以连接到远程仓库
        try {
          execSync('git ls-remote origin', { stdio: 'ignore' });
          this.addResult('pass', 'remote', '远程仓库连接正常');
        } catch (error) {
          this.addResult('fail', 'remote', '无法连接到远程仓库');
        }
        
      } else {
        this.addResult('fail', 'remote', '❌ 未配置远程仓库 - 这是严重问题！');
        this.addResult('fail', 'remote', '💡 请运行: npm run github:setup');
      }
      
    } catch (error) {
      this.addResult('fail', 'remote', '检查远程仓库时出错');
    }
  }

  /**
   * 检查备份脚本
   */
  checkBackupScripts() {
    console.log('\n📜 检查备份脚本...');
    
    const scripts = [
      'scripts/auto-backup.js',
      'scripts/auto-commit-hook.js',
      'scripts/backup-verification.js',
      'setup-github-backup.bat'
    ];
    
    scripts.forEach(script => {
      if (fs.existsSync(script)) {
        this.addResult('pass', 'scripts', `${script} 存在`);
      } else {
        this.addResult('fail', 'scripts', `${script} 缺失`);
      }
    });
  }

  /**
   * 检查GitHub Actions
   */
  checkGitHubActions() {
    console.log('\n⚙️ 检查GitHub Actions...');
    
    const workflows = [
      '.github/workflows/auto-backup.yml',
      '.github/workflows/quality-check.yml'
    ];
    
    workflows.forEach(workflow => {
      if (fs.existsSync(workflow)) {
        this.addResult('pass', 'actions', `${workflow} 存在`);
      } else {
        this.addResult('fail', 'actions', `${workflow} 缺失`);
      }
    });
  }

  /**
   * 检查备份历史
   */
  checkBackupHistory() {
    console.log('\n📚 检查备份历史...');
    
    const backupLogPath = path.join(this.projectRoot, '.backups', 'backup.log');
    
    if (fs.existsSync(backupLogPath)) {
      try {
        const logs = JSON.parse(fs.readFileSync(backupLogPath, 'utf8'));
        this.addResult('pass', 'history', `备份日志存在，包含${logs.length}条记录`);
        
        if (logs.length >= 10) {
          this.addResult('pass', 'history', '备份记录充足');
        } else {
          this.addResult('warning', 'history', '备份记录较少');
        }
        
      } catch (error) {
        this.addResult('fail', 'history', '备份日志格式错误');
      }
    } else {
      this.addResult('fail', 'history', '备份日志不存在');
    }
  }

  /**
   * 检查关键文件
   */
  checkCriticalFiles() {
    console.log('\n📁 检查关键文件...');
    
    const criticalFiles = [
      'src/app/page.tsx',
      'src/components/EnhancedBackground.tsx',
      'package.json',
      'next.config.js',
      'tailwind.config.js',
      'tsconfig.json'
    ];
    
    criticalFiles.forEach(file => {
      if (fs.existsSync(file)) {
        this.addResult('pass', 'files', `${file} 存在`);
      } else {
        this.addResult('fail', 'files', `${file} 缺失 - 关键文件！`);
      }
    });
  }

  /**
   * 检查备份完整性
   */
  checkBackupIntegrity() {
    console.log('\n🔒 检查备份完整性...');
    
    try {
      // 检查工作目录是否干净
      const status = execSync('git status --porcelain', { encoding: 'utf8' });
      
      if (status.trim()) {
        this.addResult('warning', 'integrity', '存在未提交的更改');
      } else {
        this.addResult('pass', 'integrity', '工作目录干净');
      }
      
      // 检查最近的提交
      const lastCommit = execSync('git log -1 --pretty=format:"%h - %s (%ar)"', { encoding: 'utf8' });
      this.addResult('pass', 'integrity', `最新提交: ${lastCommit}`);
      
    } catch (error) {
      this.addResult('fail', 'integrity', '检查备份完整性时出错');
    }
  }

  /**
   * 添加验证结果
   */
  addResult(status, type, message) {
    const result = { status, type, message };
    this.results.details.push(result);
    
    if (status === 'pass') {
      this.results.passed++;
      console.log(`  ✅ ${message}`);
    } else if (status === 'fail') {
      this.results.failed++;
      console.log(`  ❌ ${message}`);
    } else if (status === 'warning') {
      this.results.warnings++;
      console.log(`  ⚠️  ${message}`);
    }
  }

  /**
   * 生成验证报告
   */
  generateReport() {
    console.log('\n📊 验证报告');
    console.log('============');
    
    const total = this.results.passed + this.results.failed + this.results.warnings;
    const successRate = ((this.results.passed / total) * 100).toFixed(1);
    
    console.log(`总检查项: ${total}`);
    console.log(`通过: ${this.results.passed}`);
    console.log(`失败: ${this.results.failed}`);
    console.log(`警告: ${this.results.warnings}`);
    console.log(`成功率: ${successRate}%`);
    
    // 保存详细报告
    const reportPath = path.join(this.projectRoot, '.backups', 'verification-report.json');
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        total,
        passed: this.results.passed,
        failed: this.results.failed,
        warnings: this.results.warnings,
        successRate: `${successRate}%`
      },
      details: this.results.details
    };
    
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n📋 详细报告已保存: ${reportPath}`);
    
    // 给出建议
    this.provideSuggestions();
  }

  /**
   * 提供改进建议
   */
  provideSuggestions() {
    console.log('\n💡 改进建议');
    console.log('============');
    
    if (this.results.failed > 0) {
      console.log('🚨 发现严重问题，需要立即修复：');
      
      this.results.details
        .filter(r => r.status === 'fail')
        .forEach(r => console.log(`  - ${r.message}`));
    }
    
    if (this.results.warnings > 0) {
      console.log('\n⚠️  建议改进的项目：');
      
      this.results.details
        .filter(r => r.status === 'warning')
        .forEach(r => console.log(`  - ${r.message}`));
    }
    
    if (this.results.failed === 0 && this.results.warnings === 0) {
      console.log('🎉 备份系统运行良好！');
    }
    
    console.log('\n🔧 快速修复命令：');
    console.log('  npm run github:setup     # 设置GitHub远程仓库');
    console.log('  npm run backup:create    # 手动创建备份');
    console.log('  npm run backup:watch     # 启动自动监控');
  }
}

// 命令行接口
if (require.main === module) {
  const verification = new BackupVerification();
  verification.runFullVerification();
}

module.exports = BackupVerification;
