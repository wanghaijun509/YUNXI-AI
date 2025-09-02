#!/usr/bin/env node

/**
 * 云夕AI平台 - IDE启动脚本
 * 检测IDE启动并自动启动备份监控
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

class IDEStartupManager {
  constructor() {
    this.projectRoot = process.cwd();
    this.lockFile = path.join(this.projectRoot, '.backups', 'ide-monitor.lock');
    this.logFile = path.join(this.projectRoot, '.backups', 'ide-startup.log');
    this.isMonitoring = false;
  }

  /**
   * 检测IDE是否正在运行
   */
  detectIDE() {
    try {
      let processes = '';
      
      if (os.platform() === 'win32') {
        // Windows: 检测IntelliJ IDEA进程
        processes = execSync('tasklist /FI "IMAGENAME eq idea64.exe" /FO CSV', { encoding: 'utf8' });
        if (processes.includes('idea64.exe')) {
          return 'IntelliJ IDEA';
        }
        
        // 检测其他IDE
        const ides = ['code.exe', 'devenv.exe', 'webstorm64.exe', 'phpstorm64.exe'];
        for (const ide of ides) {
          const result = execSync(`tasklist /FI "IMAGENAME eq ${ide}" /FO CSV`, { encoding: 'utf8' });
          if (result.includes(ide)) {
            return ide.replace('.exe', '');
          }
        }
      } else {
        // Linux/Mac: 检测IDE进程
        processes = execSync('ps aux | grep -E "(idea|code|webstorm|phpstorm)" | grep -v grep', { encoding: 'utf8' });
        if (processes.includes('idea')) return 'IntelliJ IDEA';
        if (processes.includes('code')) return 'VS Code';
        if (processes.includes('webstorm')) return 'WebStorm';
      }
      
      return null;
    } catch (error) {
      return null;
    }
  }

  /**
   * 检查是否已经在监控
   */
  isAlreadyMonitoring() {
    if (fs.existsSync(this.lockFile)) {
      try {
        const lockData = JSON.parse(fs.readFileSync(this.lockFile, 'utf8'));
        const pid = lockData.pid;
        
        // 检查进程是否还在运行
        if (os.platform() === 'win32') {
          const result = execSync(`tasklist /FI "PID eq ${pid}" /FO CSV`, { encoding: 'utf8' });
          return result.includes(pid.toString());
        } else {
          try {
            process.kill(pid, 0); // 检查进程是否存在
            return true;
          } catch (e) {
            return false;
          }
        }
      } catch (error) {
        return false;
      }
    }
    return false;
  }

  /**
   * 创建锁文件
   */
  createLockFile(monitorPid) {
    const lockData = {
      pid: monitorPid,
      startTime: new Date().toISOString(),
      ide: this.detectIDE(),
      projectPath: this.projectRoot
    };
    
    if (!fs.existsSync(path.dirname(this.lockFile))) {
      fs.mkdirSync(path.dirname(this.lockFile), { recursive: true });
    }
    
    fs.writeFileSync(this.lockFile, JSON.stringify(lockData, null, 2));
  }

  /**
   * 记录日志
   */
  log(message) {
    const timestamp = new Date().toLocaleString('zh-CN');
    const logMessage = `[${timestamp}] ${message}\n`;
    
    if (!fs.existsSync(path.dirname(this.logFile))) {
      fs.mkdirSync(path.dirname(this.logFile), { recursive: true });
    }
    
    fs.appendFileSync(this.logFile, logMessage);
    console.log(`📝 ${message}`);
  }

  /**
   * 启动备份监控
   */
  startBackupMonitoring() {
    try {
      this.log('启动IDE集成备份监控...');
      
      // 启动简化版监控
      const monitor = spawn('node', ['scripts/simple-watch.js'], {
        detached: true,
        stdio: ['ignore', 'pipe', 'pipe'],
        cwd: this.projectRoot
      });
      
      // 创建锁文件
      this.createLockFile(monitor.pid);
      
      // 监听输出
      monitor.stdout.on('data', (data) => {
        this.log(`监控输出: ${data.toString().trim()}`);
      });
      
      monitor.stderr.on('data', (data) => {
        this.log(`监控错误: ${data.toString().trim()}`);
      });
      
      monitor.on('close', (code) => {
        this.log(`监控进程退出，代码: ${code}`);
        this.removeLockFile();
      });
      
      // 分离进程，让它在后台运行
      monitor.unref();
      
      this.log(`备份监控已启动，PID: ${monitor.pid}`);
      return monitor.pid;
      
    } catch (error) {
      this.log(`启动监控失败: ${error.message}`);
      return null;
    }
  }

  /**
   * 移除锁文件
   */
  removeLockFile() {
    if (fs.existsSync(this.lockFile)) {
      fs.unlinkSync(this.lockFile);
    }
  }

  /**
   * 停止监控
   */
  stopMonitoring() {
    if (fs.existsSync(this.lockFile)) {
      try {
        const lockData = JSON.parse(fs.readFileSync(this.lockFile, 'utf8'));
        const pid = lockData.pid;
        
        if (os.platform() === 'win32') {
          execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
        } else {
          process.kill(pid, 'SIGTERM');
        }
        
        this.removeLockFile();
        this.log('监控已停止');
        return true;
      } catch (error) {
        this.log(`停止监控失败: ${error.message}`);
        return false;
      }
    }
    return false;
  }

  /**
   * 主启动逻辑
   */
  startup() {
    this.log('=== IDE启动检测开始 ===');
    
    const ide = this.detectIDE();
    if (ide) {
      this.log(`检测到IDE: ${ide}`);
      
      if (this.isAlreadyMonitoring()) {
        this.log('备份监控已在运行中');
        return false;
      }
      
      const monitorPid = this.startBackupMonitoring();
      if (monitorPid) {
        this.log(`✅ IDE集成备份监控启动成功 (PID: ${monitorPid})`);
        return true;
      } else {
        this.log('❌ 启动备份监控失败');
        return false;
      }
    } else {
      this.log('未检测到支持的IDE');
      return false;
    }
  }

  /**
   * 获取监控状态
   */
  getStatus() {
    const ide = this.detectIDE();
    const isMonitoring = this.isAlreadyMonitoring();
    
    let lockInfo = null;
    if (fs.existsSync(this.lockFile)) {
      try {
        lockInfo = JSON.parse(fs.readFileSync(this.lockFile, 'utf8'));
      } catch (error) {
        lockInfo = null;
      }
    }
    
    return {
      ide: ide || '未检测到',
      isMonitoring,
      lockInfo,
      logFile: this.logFile
    };
  }
}

// 命令行接口
if (require.main === module) {
  const manager = new IDEStartupManager();
  const command = process.argv[2];
  
  switch (command) {
    case 'start':
      manager.startup();
      break;
      
    case 'stop':
      manager.stopMonitoring();
      break;
      
    case 'status':
      const status = manager.getStatus();
      console.log('📊 IDE监控状态:');
      console.log(`  IDE: ${status.ide}`);
      console.log(`  监控状态: ${status.isMonitoring ? '✅ 运行中' : '❌ 未运行'}`);
      if (status.lockInfo) {
        console.log(`  启动时间: ${status.lockInfo.startTime}`);
        console.log(`  进程PID: ${status.lockInfo.pid}`);
      }
      break;
      
    case 'auto':
      // 自动模式：检测IDE并启动
      setInterval(() => {
        const ide = manager.detectIDE();
        if (ide && !manager.isAlreadyMonitoring()) {
          manager.startup();
        }
      }, 5000); // 每5秒检测一次
      break;
      
    default:
      console.log(`
云夕AI平台 IDE启动管理器

用法:
  node scripts/ide-startup.js <command>

命令:
  start    检测IDE并启动监控
  stop     停止监控
  status   查看监控状态
  auto     自动检测模式

示例:
  node scripts/ide-startup.js start
  node scripts/ide-startup.js status
      `);
  }
}

module.exports = IDEStartupManager;
