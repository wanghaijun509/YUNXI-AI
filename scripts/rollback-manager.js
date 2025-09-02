#!/usr/bin/env node

/**
 * 云夕AI平台 - 回滚管理器
 * 提供友好的回滚界面和版本管理
 */

const { execSync } = require('child_process');
const readline = require('readline');

class RollbackManager {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  /**
   * 获取提交历史
   */
  getCommitHistory(limit = 20) {
    try {
      const commits = execSync('git log --oneline -n ' + limit, { encoding: 'utf8' })
        .trim()
        .split('\n')
        .map((line, index) => {
          const [hash, ...messageParts] = line.split(' ');
          return {
            index: index + 1,
            hash,
            message: messageParts.join(' '),
            date: this.getCommitDate(hash)
          };
        });
      
      return commits;
    } catch (error) {
      console.error('❌ 获取提交历史失败:', error.message);
      return [];
    }
  }

  /**
   * 获取提交日期
   */
  getCommitDate(hash) {
    try {
      return execSync(`git show -s --format=%cd --date=format:"%Y-%m-%d %H:%M:%S" ${hash}`, { encoding: 'utf8' }).trim();
    } catch (error) {
      return '未知时间';
    }
  }

  /**
   * 显示提交历史
   */
  displayCommitHistory(commits) {
    console.log('\n📚 可回滚的版本历史:');
    console.log('==========================================');
    
    commits.forEach(commit => {
      const status = commit.index === 1 ? ' (当前版本)' : '';
      console.log(`${commit.index.toString().padStart(2)}. ${commit.hash} - ${commit.message}${status}`);
      console.log(`    📅 ${commit.date}`);
      console.log('');
    });
  }

  /**
   * 执行回滚
   */
  async performRollback(hash, message) {
    try {
      console.log(`\n🔄 回滚到版本: ${hash}`);
      console.log(`📝 提交信息: ${message}`);
      
      // 确认回滚
      const confirm = await this.askQuestion('\n❓ 确认要回滚到此版本吗? (y/N): ');
      if (confirm.toLowerCase() !== 'y') {
        console.log('❌ 回滚已取消');
        return false;
      }
      
      // 执行回滚
      execSync(`git reset --hard ${hash}`, { stdio: 'inherit' });
      
      console.log('✅ 回滚成功!');
      
      // 询问是否推送到远程
      const pushConfirm = await this.askQuestion('❓ 是否推送到GitHub远程仓库? (y/N): ');
      if (pushConfirm.toLowerCase() === 'y') {
        try {
          execSync('git push origin main --force', { stdio: 'inherit' });
          console.log('📤 已推送到GitHub远程仓库');
        } catch (error) {
          console.log('⚠️  推送失败，但本地回滚成功');
        }
      }
      
      return true;
      
    } catch (error) {
      console.error('❌ 回滚失败:', error.message);
      return false;
    }
  }

  /**
   * 询问用户输入
   */
  askQuestion(question) {
    return new Promise((resolve) => {
      this.rl.question(question, (answer) => {
        resolve(answer);
      });
    });
  }

  /**
   * 交互式回滚
   */
  async interactiveRollback() {
    console.log('🔄 云夕AI平台 - 交互式版本回滚');
    console.log('================================');
    
    const commits = this.getCommitHistory();
    if (commits.length === 0) {
      console.log('❌ 没有找到提交历史');
      this.rl.close();
      return;
    }
    
    this.displayCommitHistory(commits);
    
    const choice = await this.askQuestion('请选择要回滚的版本编号 (1-' + commits.length + ', 或按回车取消): ');
    
    if (!choice.trim()) {
      console.log('❌ 回滚已取消');
      this.rl.close();
      return;
    }
    
    const index = parseInt(choice) - 1;
    if (index < 0 || index >= commits.length) {
      console.log('❌ 无效的版本编号');
      this.rl.close();
      return;
    }
    
    const selectedCommit = commits[index];
    if (index === 0) {
      console.log('ℹ️  已经是当前版本，无需回滚');
      this.rl.close();
      return;
    }
    
    await this.performRollback(selectedCommit.hash, selectedCommit.message);
    this.rl.close();
  }

  /**
   * 快速回滚到指定版本
   */
  async quickRollback(target) {
    const commits = this.getCommitHistory();
    
    let targetCommit = null;
    
    // 如果是数字，按索引查找
    if (/^\d+$/.test(target)) {
      const index = parseInt(target) - 1;
      if (index >= 0 && index < commits.length) {
        targetCommit = commits[index];
      }
    } else {
      // 按hash查找
      targetCommit = commits.find(c => c.hash.startsWith(target));
    }
    
    if (!targetCommit) {
      console.log('❌ 未找到指定的版本');
      return false;
    }
    
    console.log(`\n🎯 目标版本: ${targetCommit.hash} - ${targetCommit.message}`);
    return await this.performRollback(targetCommit.hash, targetCommit.message);
  }

  /**
   * 显示当前状态
   */
  showStatus() {
    try {
      console.log('📊 当前Git状态:');
      console.log('================');
      
      const currentCommit = execSync('git log -1 --oneline', { encoding: 'utf8' }).trim();
      console.log(`当前版本: ${currentCommit}`);
      
      const status = execSync('git status --porcelain', { encoding: 'utf8' });
      if (status.trim()) {
        console.log('\n📝 未提交的更改:');
        console.log(status);
      } else {
        console.log('\n✅ 工作目录干净');
      }
      
      const commits = this.getCommitHistory(5);
      console.log('\n📚 最近5个版本:');
      commits.forEach((commit, index) => {
        const marker = index === 0 ? ' ← 当前' : '';
        console.log(`  ${commit.hash} - ${commit.message}${marker}`);
      });
      
    } catch (error) {
      console.error('❌ 获取状态失败:', error.message);
    }
  }
}

// 命令行接口
if (require.main === module) {
  const manager = new RollbackManager();
  const command = process.argv[2];
  const target = process.argv[3];
  
  switch (command) {
    case 'interactive':
    case 'i':
      manager.interactiveRollback();
      break;
      
    case 'quick':
    case 'q':
      if (target) {
        manager.quickRollback(target).then(() => {
          manager.rl.close();
        });
      } else {
        console.log('❌ 请指定回滚目标 (版本号或hash)');
        manager.rl.close();
      }
      break;
      
    case 'status':
    case 's':
      manager.showStatus();
      manager.rl.close();
      break;
      
    case 'list':
    case 'l':
      const commits = manager.getCommitHistory();
      manager.displayCommitHistory(commits);
      manager.rl.close();
      break;
      
    default:
      console.log(`
云夕AI平台回滚管理器

用法:
  node scripts/rollback-manager.js <command> [options]

命令:
  interactive, i    交互式回滚选择
  quick <target>    快速回滚到指定版本
  status, s         显示当前状态
  list, l           列出所有可回滚版本

示例:
  node scripts/rollback-manager.js interactive
  node scripts/rollback-manager.js quick 3
  node scripts/rollback-manager.js quick 7e517bb
  node scripts/rollback-manager.js status
      `);
      manager.rl.close();
  }
}

module.exports = RollbackManager;
