#!/usr/bin/env node

/**
 * 云夕AI平台 - 前端服务器管理器
 * 自动启动和管理Next.js开发服务器
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const net = require('net');

class FrontendServerManager {
  constructor() {
    this.projectRoot = process.cwd();
    this.port = 3000;
    this.lockFile = path.join(this.projectRoot, '.backups', 'frontend-server.lock');
    this.logFile = path.join(this.projectRoot, '.backups', 'frontend-server.log');
    this.serverProcess = null;
  }

  /**
   * 检查端口是否被占用
   */
  async isPortInUse(port) {
    return new Promise((resolve) => {
      const server = net.createServer();
      
      server.listen(port, () => {
        server.once('close', () => {
          resolve(false); // 端口可用
        });
        server.close();
      });
      
      server.on('error', () => {
        resolve(true); // 端口被占用
      });
    });
  }

  /**
   * 查找占用端口的进程
   */
  findProcessOnPort(port) {
    try {
      if (os.platform() === 'win32') {
        const result = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
        const lines = result.trim().split('\n');
        for (const line of lines) {
          if (line.includes('LISTENING')) {
            const parts = line.trim().split(/\s+/);
            const pid = parts[parts.length - 1];
            return parseInt(pid);
          }
        }
      } else {
        const result = execSync(`lsof -ti:${port}`, { encoding: 'utf8' });
        return parseInt(result.trim());
      }
    } catch (error) {
      return null;
    }
  }

  /**
   * 终止占用端口的进程
   */
  killProcessOnPort(port) {
    const pid = this.findProcessOnPort(port);
    if (pid) {
      try {
        if (os.platform() === 'win32') {
          execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
        } else {
          process.kill(pid, 'SIGTERM');
        }
        this.log(`已终止占用端口${port}的进程 (PID: ${pid})`);
        return true;
      } catch (error) {
        this.log(`终止进程失败: ${error.message}`);
        return false;
      }
    }
    return false;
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
    console.log(`🖥️  ${message}`);
  }

  /**
   * 创建锁文件
   */
  createLockFile(serverPid) {
    const lockData = {
      pid: serverPid,
      port: this.port,
      startTime: new Date().toISOString(),
      projectPath: this.projectRoot,
      url: `http://localhost:${this.port}`
    };
    
    if (!fs.existsSync(path.dirname(this.lockFile))) {
      fs.mkdirSync(path.dirname(this.lockFile), { recursive: true });
    }
    
    fs.writeFileSync(this.lockFile, JSON.stringify(lockData, null, 2));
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
   * 检查服务器是否正在运行
   */
  isServerRunning() {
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
   * 等待服务器启动
   */
  async waitForServer(maxWaitTime = 30000) {
    const startTime = Date.now();
    
    while (Date.now() - startTime < maxWaitTime) {
      if (await this.isPortInUse(this.port)) {
        return true;
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return false;
  }

  /**
   * 启动前端服务器
   */
  async startServer() {
    try {
      this.log('=== 启动前端服务器 ===');

      // 检查是否已经在运行
      if (this.isServerRunning()) {
        this.log('前端服务器已在运行中');
        // 验证服务器是否真正可访问
        if (await this.isPortInUse(this.port)) {
          this.log('✅ 服务器运行正常，无需重启');
          return true;
        } else {
          this.log('⚠️ 服务器进程存在但端口未监听，清理锁文件');
          this.removeLockFile();
        }
      }

      // 检查端口是否被占用
      if (await this.isPortInUse(this.port)) {
        this.log(`端口${this.port}被占用，尝试终止占用进程...`);
        if (this.killProcessOnPort(this.port)) {
          // 等待端口释放
          await new Promise(resolve => setTimeout(resolve, 3000));

          // 再次检查端口是否释放
          if (await this.isPortInUse(this.port)) {
            this.log('❌ 端口释放失败，无法启动服务器');
            return false;
          }
        }
      }
      
      // 检查项目依赖
      if (!fs.existsSync(path.join(this.projectRoot, 'node_modules'))) {
        this.log('检测到缺少依赖，正在安装...');
        try {
          execSync('npm install', { stdio: 'inherit', cwd: this.projectRoot });
          this.log('✅ 依赖安装完成');
        } catch (error) {
          this.log(`❌ 依赖安装失败: ${error.message}`);
          return false;
        }
      }

      // 检查package.json是否存在
      const packageJsonPath = path.join(this.projectRoot, 'package.json');
      if (!fs.existsSync(packageJsonPath)) {
        this.log('❌ 未找到package.json文件');
        return false;
      }

      this.log(`启动Next.js开发服务器 (端口: ${this.port})...`);
      
      // 启动服务器
      const npmCommand = os.platform() === 'win32' ? 'npm.cmd' : 'npm';
      const server = spawn(npmCommand, ['run', 'dev'], {
        detached: true,
        stdio: ['ignore', 'pipe', 'pipe'],
        cwd: this.projectRoot,
        env: { ...process.env, PORT: this.port.toString() },
        shell: true
      });
      
      // 创建锁文件
      this.createLockFile(server.pid);
      
      // 监听输出
      server.stdout.on('data', (data) => {
        const output = data.toString().trim();
        if (output) {
          this.log(`服务器输出: ${output}`);
        }
      });
      
      server.stderr.on('data', (data) => {
        const output = data.toString().trim();
        if (output && !output.includes('warn')) {
          this.log(`服务器警告: ${output}`);
        }
      });
      
      server.on('close', (code) => {
        this.log(`服务器进程退出，代码: ${code}`);
        this.removeLockFile();
      });
      
      // 分离进程，让它在后台运行
      server.unref();
      
      this.log(`前端服务器已启动，PID: ${server.pid}`);
      
      // 等待服务器启动完成
      this.log('等待服务器启动完成...');
      const isStarted = await this.waitForServer(45000); // 增加等待时间到45秒

      if (isStarted) {
        this.log(`✅ 前端服务器启动成功！`);
        this.log(`🌐 访问地址: http://localhost:${this.port}`);

        // 验证服务器响应
        try {
          const response = await fetch(`http://localhost:${this.port}`, {
            timeout: 5000,
            signal: AbortSignal.timeout(5000)
          });
          if (response.ok) {
            this.log('✅ 服务器响应正常');
          } else {
            this.log(`⚠️ 服务器响应异常: ${response.status}`);
          }
        } catch (error) {
          this.log(`⚠️ 服务器连接测试失败: ${error.message}`);
        }

        // 尝试打开浏览器
        this.openBrowser();

        return true;
      } else {
        this.log('❌ 服务器启动超时');
        // 清理可能的僵尸进程
        this.killProcessOnPort(this.port);
        this.removeLockFile();
        return false;
      }
      
    } catch (error) {
      this.log(`启动服务器失败: ${error.message}`);
      return false;
    }
  }

  /**
   * 打开浏览器
   */
  openBrowser() {
    try {
      const url = `http://localhost:${this.port}`;
      
      if (os.platform() === 'win32') {
        execSync(`start ${url}`, { stdio: 'ignore' });
      } else if (os.platform() === 'darwin') {
        execSync(`open ${url}`, { stdio: 'ignore' });
      } else {
        execSync(`xdg-open ${url}`, { stdio: 'ignore' });
      }
      
      this.log(`🌐 已打开浏览器: ${url}`);
    } catch (error) {
      this.log(`打开浏览器失败: ${error.message}`);
    }
  }

  /**
   * 停止服务器
   */
  stopServer() {
    if (fs.existsSync(this.lockFile)) {
      try {
        const lockData = JSON.parse(fs.readFileSync(this.lockFile, 'utf8'));
        const pid = lockData.pid;
        
        if (os.platform() === 'win32') {
          execSync(`taskkill /PID ${pid} /F /T`, { stdio: 'ignore' });
        } else {
          process.kill(pid, 'SIGTERM');
        }
        
        this.removeLockFile();
        this.log('前端服务器已停止');
        return true;
      } catch (error) {
        this.log(`停止服务器失败: ${error.message}`);
        return false;
      }
    } else {
      this.log('前端服务器未运行');
      return false;
    }
  }

  /**
   * 重启服务器
   */
  async restartServer() {
    this.log('重启前端服务器...');
    this.stopServer();
    await new Promise(resolve => setTimeout(resolve, 3000));
    return await this.startServer();
  }

  /**
   * 获取服务器状态
   */
  async getStatus() {
    const isRunning = this.isServerRunning();
    const portInUse = await this.isPortInUse(this.port);
    
    let lockInfo = null;
    if (fs.existsSync(this.lockFile)) {
      try {
        lockInfo = JSON.parse(fs.readFileSync(this.lockFile, 'utf8'));
      } catch (error) {
        lockInfo = null;
      }
    }
    
    return {
      isRunning,
      portInUse,
      port: this.port,
      url: `http://localhost:${this.port}`,
      lockInfo,
      logFile: this.logFile
    };
  }
}

// 命令行接口
if (require.main === module) {
  const manager = new FrontendServerManager();
  const command = process.argv[2];
  
  switch (command) {
    case 'start':
      manager.startServer();
      break;
      
    case 'stop':
      manager.stopServer();
      break;
      
    case 'restart':
      manager.restartServer();
      break;
      
    case 'status':
      manager.getStatus().then(status => {
        console.log('🖥️  前端服务器状态:');
        console.log(`  运行状态: ${status.isRunning ? '✅ 运行中' : '❌ 未运行'}`);
        console.log(`  端口状态: ${status.portInUse ? '✅ 端口占用' : '❌ 端口空闲'}`);
        console.log(`  访问地址: ${status.url}`);
        if (status.lockInfo) {
          console.log(`  启动时间: ${status.lockInfo.startTime}`);
          console.log(`  进程PID: ${status.lockInfo.pid}`);
        }
      });
      break;
      
    default:
      console.log(`
云夕AI平台前端服务器管理器

用法:
  node scripts/frontend-server-manager.js <command>

命令:
  start    启动前端服务器
  stop     停止前端服务器
  restart  重启前端服务器
  status   查看服务器状态

示例:
  node scripts/frontend-server-manager.js start
  node scripts/frontend-server-manager.js status
      `);
  }
}

module.exports = FrontendServerManager;
