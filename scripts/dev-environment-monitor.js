#!/usr/bin/env node

/**
 * 云夕AI平台 - 开发环境监控器
 * 监控前端服务器和备份系统状态
 */

const FrontendServerManager = require('./frontend-server-manager');
const IDEStartupManager = require('./ide-startup');
const { execSync } = require('child_process');
const fs = require('fs');

class DevEnvironmentMonitor {
  constructor() {
    this.frontendManager = new FrontendServerManager();
    this.ideManager = new IDEStartupManager();
  }

  /**
   * 获取完整环境状态
   */
  async getFullStatus() {
    const frontendStatus = await this.frontendManager.getStatus();
    const ideStatus = await this.ideManager.getStatus();
    
    // 检查Git状态
    let gitStatus = null;
    try {
      const uncommitted = execSync('git status --porcelain', { encoding: 'utf8' });
      const lastCommit = execSync('git log -1 --oneline', { encoding: 'utf8' }).trim();
      gitStatus = {
        hasUncommitted: !!uncommitted.trim(),
        lastCommit,
        uncommittedFiles: uncommitted.trim().split('\n').filter(line => line.trim())
      };
    } catch (error) {
      gitStatus = { error: error.message };
    }

    return {
      frontend: frontendStatus,
      ide: ideStatus,
      git: gitStatus,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 显示状态报告
   */
  async displayStatus() {
    const status = await this.getFullStatus();
    
    console.log('🖥️  云夕AI平台 - 开发环境状态');
    console.log('================================');
    
    // IDE状态
    console.log('\n📱 IDE状态:');
    console.log(`  检测到IDE: ${status.ide.ide}`);
    console.log(`  备份监控: ${status.ide.isMonitoring ? '✅ 运行中' : '❌ 未运行'}`);
    
    // 前端服务器状态
    console.log('\n🌐 前端服务器:');
    console.log(`  运行状态: ${status.frontend.isRunning ? '✅ 运行中' : '❌ 未运行'}`);
    console.log(`  端口状态: ${status.frontend.portInUse ? '✅ 端口3000占用' : '❌ 端口3000空闲'}`);
    console.log(`  访问地址: ${status.frontend.url}`);
    
    if (status.frontend.lockInfo) {
      console.log(`  启动时间: ${new Date(status.frontend.lockInfo.startTime).toLocaleString('zh-CN')}`);
      console.log(`  进程PID: ${status.frontend.lockInfo.pid}`);
    }
    
    // Git状态
    console.log('\n📚 Git状态:');
    if (status.git.error) {
      console.log(`  ❌ Git状态检查失败: ${status.git.error}`);
    } else {
      console.log(`  最新提交: ${status.git.lastCommit}`);
      console.log(`  未提交更改: ${status.git.hasUncommitted ? '⚠️  有未提交文件' : '✅ 工作目录干净'}`);
      
      if (status.git.hasUncommitted && status.git.uncommittedFiles.length > 0) {
        console.log('  未提交文件:');
        status.git.uncommittedFiles.slice(0, 5).forEach(file => {
          console.log(`    - ${file}`);
        });
        if (status.git.uncommittedFiles.length > 5) {
          console.log(`    ... 还有 ${status.git.uncommittedFiles.length - 5} 个文件`);
        }
      }
    }
    
    // 整体状态
    console.log('\n📊 整体状态:');
    const allRunning = status.frontend.isRunning && status.ide.isMonitoring;
    console.log(`  开发环境: ${allRunning ? '✅ 完全就绪' : '⚠️  部分服务未运行'}`);
    
    if (!allRunning) {
      console.log('\n💡 建议操作:');
      if (!status.frontend.isRunning) {
        console.log('  - 启动前端服务器: npm run server:start');
      }
      if (!status.ide.isMonitoring) {
        console.log('  - 启动备份监控: npm run backup:watch-simple');
      }
    }
    
    console.log(`\n🕐 检查时间: ${new Date(status.timestamp).toLocaleString('zh-CN')}`);
  }

  /**
   * 健康检查
   */
  async healthCheck() {
    const status = await this.getFullStatus();
    
    const checks = [
      {
        name: '前端服务器',
        status: status.frontend.isRunning,
        critical: true
      },
      {
        name: '端口3000可用性',
        status: status.frontend.portInUse,
        critical: true
      },
      {
        name: '备份监控',
        status: status.ide.isMonitoring,
        critical: false
      },
      {
        name: 'Git工作目录',
        status: !status.git.hasUncommitted,
        critical: false
      }
    ];
    
    console.log('🏥 开发环境健康检查');
    console.log('====================');
    
    let allCriticalPassed = true;
    let totalPassed = 0;
    
    checks.forEach(check => {
      const icon = check.status ? '✅' : '❌';
      const criticality = check.critical ? '(关键)' : '(可选)';
      console.log(`${icon} ${check.name} ${criticality}`);
      
      if (check.critical && !check.status) {
        allCriticalPassed = false;
      }
      if (check.status) {
        totalPassed++;
      }
    });
    
    console.log(`\n📊 检查结果: ${totalPassed}/${checks.length} 项通过`);
    console.log(`🎯 关键服务: ${allCriticalPassed ? '✅ 全部正常' : '❌ 存在问题'}`);
    
    return {
      allCriticalPassed,
      totalPassed,
      totalChecks: checks.length,
      details: checks
    };
  }

  /**
   * 自动修复
   */
  async autoFix() {
    console.log('🔧 开始自动修复...');
    
    const status = await this.getFullStatus();
    let fixed = 0;
    
    // 修复前端服务器
    if (!status.frontend.isRunning) {
      console.log('🔧 启动前端服务器...');
      try {
        const success = await this.frontendManager.startServer();
        if (success) {
          console.log('✅ 前端服务器启动成功');
          fixed++;
        } else {
          console.log('❌ 前端服务器启动失败');
        }
      } catch (error) {
        console.log(`❌ 启动前端服务器时出错: ${error.message}`);
      }
    }
    
    // 修复备份监控
    if (!status.ide.isMonitoring) {
      console.log('🔧 启动备份监控...');
      try {
        const monitorPid = this.ideManager.startBackupMonitoring();
        if (monitorPid) {
          console.log('✅ 备份监控启动成功');
          fixed++;
        } else {
          console.log('❌ 备份监控启动失败');
        }
      } catch (error) {
        console.log(`❌ 启动备份监控时出错: ${error.message}`);
      }
    }
    
    console.log(`\n🎉 自动修复完成，修复了 ${fixed} 个问题`);
    
    // 等待服务启动
    if (fixed > 0) {
      console.log('⏳ 等待服务启动...');
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      console.log('\n📊 修复后状态:');
      await this.displayStatus();
    }
    
    return fixed;
  }
}

// 命令行接口
if (require.main === module) {
  const monitor = new DevEnvironmentMonitor();
  const command = process.argv[2];
  
  switch (command) {
    case 'status':
      monitor.displayStatus();
      break;
      
    case 'health':
      monitor.healthCheck();
      break;
      
    case 'fix':
      monitor.autoFix();
      break;
      
    case 'watch':
      console.log('🔄 启动持续监控 (每30秒检查一次)...');
      setInterval(async () => {
        console.clear();
        await monitor.displayStatus();
        console.log('\n⏰ 下次检查: 30秒后 (Ctrl+C 退出)');
      }, 30000);
      
      // 立即显示一次
      monitor.displayStatus();
      break;
      
    default:
      console.log(`
云夕AI平台开发环境监控器

用法:
  node scripts/dev-environment-monitor.js <command>

命令:
  status   显示完整环境状态
  health   执行健康检查
  fix      自动修复问题
  watch    持续监控模式

示例:
  node scripts/dev-environment-monitor.js status
  node scripts/dev-environment-monitor.js health
  node scripts/dev-environment-monitor.js fix
      `);
  }
}

module.exports = DevEnvironmentMonitor;
