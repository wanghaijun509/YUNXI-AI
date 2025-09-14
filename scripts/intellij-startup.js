#!/usr/bin/env node

/**
 * IntelliJ IDEA 启动脚本
 * 当IntelliJ IDEA启动时自动执行的脚本
 * 负责启动前端服务器和其他必要的开发服务
 */

const FrontendAutoStarter = require('./auto-start-frontend');
const fs = require('fs');
const path = require('path');

class IntelliJStartupManager {
    constructor() {
        this.frontendStarter = new FrontendAutoStarter();
        this.logFile = path.join(__dirname, '../logs/intellij-startup.log');
        this.configFile = path.join(__dirname, '../.intellij-config.json');
        
        this.ensureLogDirectory();
        this.loadConfig();
    }

    ensureLogDirectory() {
        const logDir = path.dirname(this.logFile);
        if (!fs.existsSync(logDir)) {
            fs.mkdirSync(logDir, { recursive: true });
        }
    }

    loadConfig() {
        try {
            if (fs.existsSync(this.configFile)) {
                this.config = JSON.parse(fs.readFileSync(this.configFile, 'utf8'));
            } else {
                this.config = {
                    autoStartFrontend: true,
                    autoOpenBrowser: false,
                    showNotifications: true,
                    port: 3000,
                    maxRetries: 3,
                    retryDelay: 2000
                };
                this.saveConfig();
            }
        } catch (error) {
            this.log(`加载配置失败: ${error.message}`, 'ERROR');
            this.config = { autoStartFrontend: true, port: 3000 };
        }
    }

    saveConfig() {
        try {
            fs.writeFileSync(this.configFile, JSON.stringify(this.config, null, 2));
        } catch (error) {
            this.log(`保存配置失败: ${error.message}`, 'ERROR');
        }
    }

    log(message, level = 'INFO') {
        const timestamp = new Date().toISOString();
        const logMessage = `[${timestamp}] [INTELLIJ-STARTUP] [${level}] ${message}\n`;
        
        console.log(logMessage.trim());
        
        try {
            fs.appendFileSync(this.logFile, logMessage);
        } catch (error) {
            console.error('写入日志文件失败:', error.message);
        }
    }

    async startupSequence() {
        this.log('IntelliJ IDEA 启动序列开始...');

        try {
            // 1. 检查前端服务器状态
            const frontendStatus = this.frontendStarter.getStatus();
            this.log(`前端服务器当前状态: ${frontendStatus.status}`);

            // 2. 如果配置允许，启动前端服务器
            if (this.config.autoStartFrontend && frontendStatus.status !== 'running') {
                this.log('自动启动前端服务器...');
                await this.frontendStarter.startWithRetry();
                this.log('前端服务器启动完成');
            }

            // 3. 显示启动完成信息
            this.showStartupComplete();

        } catch (error) {
            this.log(`启动序列失败: ${error.message}`, 'ERROR');
            throw error;
        }
    }

    showStartupComplete() {
        const status = this.frontendStarter.getStatus();
        
        console.log('\n🎉 IntelliJ IDEA 启动序列完成!');
        console.log('='.repeat(60));
        console.log(`📊 前端服务器状态: ${status.status}`);
        if (status.status === 'running') {
            console.log(`🌐 访问地址: http://localhost:${status.port || 3000}`);
            console.log(`🔧 进程ID: ${status.pid}`);
        }
        console.log(`⏰ 启动时间: ${status.timestamp}`);
        console.log('='.repeat(60));
        console.log('💡 提示: 前端服务器已自动启动，可以开始开发了！');
        console.log('');
        
        this.log('IntelliJ IDEA 启动序列完成');
    }

    async configure(options) {
        Object.assign(this.config, options);
        this.saveConfig();
        this.log(`配置已更新: ${JSON.stringify(options)}`);
    }

    async stopServices() {
        this.log('停止所有服务...');
        await this.frontendStarter.stopFrontendServer();
        this.log('所有服务已停止');
    }
}

async function main() {
    const manager = new IntelliJStartupManager();
    const command = process.argv[2] || 'start';

    switch (command) {
        case 'start':
            try {
                await manager.startupSequence();
            } catch (error) {
                console.error('❌ IntelliJ IDEA 启动序列失败:', error.message);
                process.exit(1);
            }
            break;

        case 'stop':
            await manager.stopServices();
            console.log('⏹️ 所有服务已停止');
            break;

        case 'status':
            const status = manager.frontendStarter.getStatus();
            console.log('📊 前端服务器状态:', JSON.stringify(status, null, 2));
            break;

        case 'config':
            const configOptions = {};
            const args = process.argv.slice(3);
            
            for (let i = 0; i < args.length; i += 2) {
                const key = args[i]?.replace('--', '');
                const value = args[i + 1];
                if (key && value !== undefined) {
                    configOptions[key] = value === 'true' ? true : value === 'false' ? false : value;
                }
            }
            
            if (Object.keys(configOptions).length > 0) {
                await manager.configure(configOptions);
                console.log('✅ 配置已更新');
            } else {
                console.log('当前配置:', JSON.stringify(manager.config, null, 2));
            }
            break;

        case 'restart':
            await manager.stopServices();
            await new Promise(resolve => setTimeout(resolve, 2000));
            try {
                await manager.startupSequence();
                console.log('🔄 服务重启成功!');
            } catch (error) {
                console.error('❌ 服务重启失败:', error.message);
                process.exit(1);
            }
            break;

        default:
            console.log('用法:');
            console.log('  node intellij-startup.js start                    # 执行启动序列');
            console.log('  node intellij-startup.js stop                     # 停止所有服务');
            console.log('  node intellij-startup.js status                   # 显示服务状态');
            console.log('  node intellij-startup.js config                   # 显示当前配置');
            console.log('  node intellij-startup.js config --key value       # 更新配置');
            console.log('  node intellij-startup.js restart                  # 重启服务');
            break;
    }
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = IntelliJStartupManager;
