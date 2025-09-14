#!/usr/bin/env node

/**
 * 自动启动前端服务器脚本
 * 当IntelliJ IDEA启动时自动触发，启动Next.js开发服务器
 * 
 * 功能特性：
 * - 检测端口占用并自动清理
 * - 智能重试机制
 * - 日志记录和状态监控
 * - 进程管理和优雅关闭
 * - IDE集成支持
 */

const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

class FrontendAutoStarter {
    constructor() {
        this.port = 3000;
        this.maxRetries = 3;
        this.retryDelay = 2000;
        this.logFile = path.join(__dirname, '../logs/frontend-auto-start.log');
        this.pidFile = path.join(__dirname, '../.frontend-server.pid');
        this.statusFile = path.join(__dirname, '../.frontend-status.json');
        
        // 确保日志目录存在
        this.ensureLogDirectory();
    }

    /**
     * 确保日志目录存在
     */
    ensureLogDirectory() {
        const logDir = path.dirname(this.logFile);
        if (!fs.existsSync(logDir)) {
            fs.mkdirSync(logDir, { recursive: true });
        }
    }

    /**
     * 记录日志
     */
    log(message, level = 'INFO') {
        const timestamp = new Date().toISOString();
        const logMessage = `[${timestamp}] [${level}] ${message}\n`;
        
        console.log(logMessage.trim());
        
        try {
            fs.appendFileSync(this.logFile, logMessage);
        } catch (error) {
            console.error('写入日志文件失败:', error.message);
        }
    }

    /**
     * 更新状态文件
     */
    updateStatus(status, pid = null, port = null) {
        const statusData = {
            status,
            pid,
            port,
            timestamp: new Date().toISOString(),
            uptime: status === 'running' ? Date.now() : null
        };

        try {
            fs.writeFileSync(this.statusFile, JSON.stringify(statusData, null, 2));
        } catch (error) {
            this.log(`更新状态文件失败: ${error.message}`, 'ERROR');
        }
    }

    /**
     * 检查端口是否被占用
     */
    async checkPortInUse(port) {
        return new Promise((resolve) => {
            const command = process.platform === 'win32' 
                ? `netstat -ano | findstr :${port}`
                : `lsof -i :${port}`;

            exec(command, (error, stdout) => {
                if (error) {
                    resolve(false);
                    return;
                }
                resolve(stdout.trim().length > 0);
            });
        });
    }

    /**
     * 获取占用端口的进程ID
     */
    async getPortPid(port) {
        return new Promise((resolve) => {
            if (process.platform === 'win32') {
                exec(`netstat -ano | findstr :${port}`, (error, stdout) => {
                    if (error || !stdout) {
                        resolve(null);
                        return;
                    }
                    
                    const lines = stdout.trim().split('\n');
                    for (const line of lines) {
                        const parts = line.trim().split(/\s+/);
                        if (parts.length >= 5 && parts[1].includes(`:${port}`)) {
                            resolve(parseInt(parts[4]));
                            return;
                        }
                    }
                    resolve(null);
                });
            } else {
                exec(`lsof -ti :${port}`, (error, stdout) => {
                    if (error || !stdout) {
                        resolve(null);
                        return;
                    }
                    resolve(parseInt(stdout.trim()));
                });
            }
        });
    }

    /**
     * 终止占用端口的进程
     */
    async killPortProcess(port) {
        const pid = await this.getPortPid(port);
        if (!pid) {
            return false;
        }

        return new Promise((resolve) => {
            const command = process.platform === 'win32' 
                ? `taskkill /PID ${pid} /F`
                : `kill -9 ${pid}`;

            exec(command, (error) => {
                if (error) {
                    this.log(`终止进程 ${pid} 失败: ${error.message}`, 'ERROR');
                    resolve(false);
                } else {
                    this.log(`成功终止进程 ${pid}`);
                    resolve(true);
                }
            });
        });
    }

    /**
     * 等待指定时间
     */
    async sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 启动前端服务器
     */
    async startFrontendServer() {
        this.log('开始启动前端服务器...');
        
        // 检查端口占用
        const isPortInUse = await this.checkPortInUse(this.port);
        if (isPortInUse) {
            this.log(`端口 ${this.port} 已被占用，尝试清理...`, 'WARN');
            const killed = await this.killPortProcess(this.port);
            if (killed) {
                await this.sleep(1000); // 等待进程完全终止
            }
        }

        return new Promise((resolve, reject) => {
            const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
            const serverProcess = spawn(npmCommand, ['run', 'dev'], {
                cwd: path.join(__dirname, '..'),
                stdio: ['pipe', 'pipe', 'pipe'],
                detached: false,
                shell: true
            });

            let isReady = false;
            let startupTimeout;

            // 设置启动超时
            startupTimeout = setTimeout(() => {
                if (!isReady) {
                    this.log('前端服务器启动超时', 'ERROR');
                    serverProcess.kill();
                    reject(new Error('启动超时'));
                }
            }, 30000); // 30秒超时

            // 监听标准输出
            serverProcess.stdout.on('data', (data) => {
                const output = data.toString();
                this.log(`STDOUT: ${output.trim()}`);

                // 检测服务器是否就绪
                if (output.includes('Ready in') || output.includes('ready') || output.includes('Local:')) {
                    if (!isReady) {
                        isReady = true;
                        clearTimeout(startupTimeout);
                        
                        // 保存进程ID
                        fs.writeFileSync(this.pidFile, serverProcess.pid.toString());
                        this.updateStatus('running', serverProcess.pid, this.port);
                        
                        this.log(`前端服务器启动成功! PID: ${serverProcess.pid}, 端口: ${this.port}`);
                        resolve(serverProcess);
                    }
                }
            });

            // 监听标准错误
            serverProcess.stderr.on('data', (data) => {
                const error = data.toString();
                this.log(`STDERR: ${error.trim()}`, 'ERROR');
                
                // 检测端口占用错误
                if (error.includes('EADDRINUSE') || error.includes('address already in use')) {
                    this.log('检测到端口占用错误', 'ERROR');
                }
            });

            // 监听进程退出
            serverProcess.on('exit', (code, signal) => {
                clearTimeout(startupTimeout);
                this.updateStatus('stopped');
                
                if (code === 0) {
                    this.log('前端服务器正常退出');
                } else {
                    this.log(`前端服务器异常退出，代码: ${code}, 信号: ${signal}`, 'ERROR');
                    if (!isReady) {
                        reject(new Error(`进程退出，代码: ${code}`));
                    }
                }
            });

            // 监听进程错误
            serverProcess.on('error', (error) => {
                clearTimeout(startupTimeout);
                this.log(`进程错误: ${error.message}`, 'ERROR');
                this.updateStatus('error');
                if (!isReady) {
                    reject(error);
                }
            });
        });
    }

    /**
     * 带重试的启动
     */
    async startWithRetry() {
        for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
            try {
                this.log(`第 ${attempt} 次尝试启动前端服务器...`);
                const process = await this.startFrontendServer();
                return process;
            } catch (error) {
                this.log(`第 ${attempt} 次启动失败: ${error.message}`, 'ERROR');
                
                if (attempt < this.maxRetries) {
                    this.log(`等待 ${this.retryDelay}ms 后重试...`);
                    await this.sleep(this.retryDelay);
                } else {
                    this.log('所有重试都失败了', 'ERROR');
                    this.updateStatus('failed');
                    throw error;
                }
            }
        }
    }

    /**
     * 停止前端服务器
     */
    async stopFrontendServer() {
        try {
            if (fs.existsSync(this.pidFile)) {
                const pid = parseInt(fs.readFileSync(this.pidFile, 'utf8'));
                
                const command = process.platform === 'win32' 
                    ? `taskkill /PID ${pid} /F`
                    : `kill ${pid}`;

                exec(command, (error) => {
                    if (error) {
                        this.log(`停止服务器失败: ${error.message}`, 'ERROR');
                    } else {
                        this.log(`成功停止前端服务器 (PID: ${pid})`);
                    }
                });

                fs.unlinkSync(this.pidFile);
            }
            
            this.updateStatus('stopped');
        } catch (error) {
            this.log(`停止服务器时出错: ${error.message}`, 'ERROR');
        }
    }

    /**
     * 获取服务器状态
     */
    getStatus() {
        try {
            if (fs.existsSync(this.statusFile)) {
                const statusData = JSON.parse(fs.readFileSync(this.statusFile, 'utf8'));
                return statusData;
            }
        } catch (error) {
            this.log(`读取状态文件失败: ${error.message}`, 'ERROR');
        }
        return { status: 'unknown' };
    }
}

// 命令行接口
async function main() {
    const starter = new FrontendAutoStarter();
    const command = process.argv[2] || 'start';

    switch (command) {
        case 'start':
            try {
                await starter.startWithRetry();
                console.log('✅ 前端服务器启动成功!');
                console.log(`🌐 访问地址: http://localhost:${starter.port}`);
            } catch (error) {
                console.error('❌ 前端服务器启动失败:', error.message);
                process.exit(1);
            }
            break;

        case 'stop':
            await starter.stopFrontendServer();
            console.log('⏹️ 前端服务器已停止');
            break;

        case 'status':
            const status = starter.getStatus();
            console.log('📊 前端服务器状态:', JSON.stringify(status, null, 2));
            break;

        case 'restart':
            await starter.stopFrontendServer();
            await starter.sleep(2000);
            try {
                await starter.startWithRetry();
                console.log('🔄 前端服务器重启成功!');
            } catch (error) {
                console.error('❌ 前端服务器重启失败:', error.message);
                process.exit(1);
            }
            break;

        default:
            console.log('用法: node auto-start-frontend.js [start|stop|status|restart]');
            break;
    }
}

// 如果直接运行此脚本
if (require.main === module) {
    main().catch(console.error);
}

module.exports = FrontendAutoStarter;
