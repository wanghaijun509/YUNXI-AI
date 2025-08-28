/**
 * 云夕AI平台 - 爬虫管理器
 * 统一管理所有爬虫任务的生命周期
 */

import {
  CrawlerManager,
  CrawlerConfig,
  CrawlerTask,
  CrawlerTaskStatus,
  CrawlerStats,
  CrawlerResult,
  CrawlerError,
  // CrawlerProgress, // 进度类型备用
  CrawlerType,
} from '@/types/crawler';
import { WebCrawlerEngine } from './engines/WebCrawlerEngine';

/**
 * 爬虫管理器实现
 */
export class CrawlerManagerImpl implements CrawlerManager {
  private tasks: Map<string, CrawlerTask> = new Map();
  private runningTasks: Set<string> = new Set();
  private engines: Map<CrawlerType, any> = new Map();

  constructor() {
    this.initializeEngines();
  }

  /**
   * 初始化爬虫引擎
   */
  private initializeEngines(): void {
    this.engines.set(CrawlerType.WEB_SCRAPER, WebCrawlerEngine);
  }

  /**
   * 创建爬虫任务
   */
  async createTask(config: CrawlerConfig): Promise<CrawlerTask> {
    const taskId = this.generateTaskId();

    const task: CrawlerTask = {
      id: taskId,
      config,
      status: CrawlerTaskStatus.PENDING,
      progress: {
        totalPages: 0,
        processedPages: 0,
        successfulPages: 0,
        failedPages: 0,
        skippedPages: 0,
        percentage: 0,
      },
      results: [],
      errors: [],
      metadata: {
        createdAt: new Date(),
        estimatedDuration: this.estimateTaskDuration(config),
      },
    };

    this.tasks.set(taskId, task);

    return task;
  }

  /**
   * 启动爬虫任务
   */
  async startTask(taskId: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`任务不存在: ${taskId}`);
    }

    if (task.status === CrawlerTaskStatus.RUNNING) {
      throw new Error(`任务已在运行中: ${taskId}`);
    }

    task.status = CrawlerTaskStatus.RUNNING;
    task.startTime = new Date();
    this.runningTasks.add(taskId);

    // 异步执行任务
    this.executeTask(task).catch(err => {
      const error = err instanceof Error ? err : new Error(String(err));
      console.error(`任务执行失败: ${taskId}`, error);
      this.handleTaskError(taskId, error);
    });
  }

  /**
   * 暂停爬虫任务
   */
  async pauseTask(taskId: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`任务不存在: ${taskId}`);
    }

    if (task.status !== CrawlerTaskStatus.RUNNING) {
      throw new Error(`任务未在运行中: ${taskId}`);
    }

    task.status = CrawlerTaskStatus.PAUSED;
    this.runningTasks.delete(taskId);
  }

  /**
   * 恢复爬虫任务
   */
  async resumeTask(taskId: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`任务不存在: ${taskId}`);
    }

    if (task.status !== CrawlerTaskStatus.PAUSED) {
      throw new Error(`任务未暂停: ${taskId}`);
    }

    task.status = CrawlerTaskStatus.RUNNING;
    this.runningTasks.add(taskId);

    // 继续执行任务
    this.executeTask(task).catch(err => {
      const error = err instanceof Error ? err : new Error(String(err));
      console.error(`任务执行失败: ${taskId}`, error);
      this.handleTaskError(taskId, error);
    });
  }

  /**
   * 取消爬虫任务
   */
  async cancelTask(taskId: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`任务不存在: ${taskId}`);
    }

    task.status = CrawlerTaskStatus.CANCELLED;
    task.endTime = new Date();
    this.runningTasks.delete(taskId);
  }

  /**
   * 获取爬虫任务
   */
  async getTask(taskId: string): Promise<CrawlerTask | null> {
    return this.tasks.get(taskId) || null;
  }

  /**
   * 获取所有爬虫任务
   */
  async getAllTasks(): Promise<CrawlerTask[]> {
    return Array.from(this.tasks.values());
  }

  /**
   * 根据状态获取爬虫任务
   */
  async getTasksByStatus(status: CrawlerTaskStatus): Promise<CrawlerTask[]> {
    return Array.from(this.tasks.values()).filter(task => task.status === status);
  }

  /**
   * 删除爬虫任务
   */
  async deleteTask(taskId: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`任务不存在: ${taskId}`);
    }

    if (task.status === CrawlerTaskStatus.RUNNING) {
      await this.cancelTask(taskId);
    }

    this.tasks.delete(taskId);
  }

  /**
   * 获取爬虫统计信息
   */
  async getStats(): Promise<CrawlerStats> {
    const allTasks = Array.from(this.tasks.values());

    const totalTasks = allTasks.length;
    const runningTasks = allTasks.filter(t => t.status === CrawlerTaskStatus.RUNNING).length;
    const completedTasks = allTasks.filter(t => t.status === CrawlerTaskStatus.COMPLETED).length;
    const failedTasks = allTasks.filter(t => t.status === CrawlerTaskStatus.FAILED).length;

    const totalPagesProcessed = allTasks.reduce(
      (sum, task) => sum + task.progress.processedPages,
      0
    );
    const totalDataExtracted = allTasks.reduce((sum, task) => sum + task.results.length, 0);

    const responseTimes = allTasks.flatMap(task => task.results.map(result => result.responseTime));
    const averageResponseTime =
      responseTimes.length > 0
        ? responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length
        : 0;

    const successRate =
      totalPagesProcessed > 0
        ? allTasks.reduce((sum, task) => sum + task.progress.successfulPages, 0) /
          totalPagesProcessed
        : 0;

    const errorRate = 1 - successRate;

    return {
      totalTasks,
      runningTasks,
      completedTasks,
      failedTasks,
      totalPagesProcessed,
      totalDataExtracted,
      averageResponseTime,
      successRate,
      errorRate,
    };
  }

  /**
   * 执行爬虫任务
   */
  private async executeTask(task: CrawlerTask): Promise<void> {
    const { config } = task;

    try {
      // 获取对应的爬虫引擎
      const EngineClass = this.engines.get(config.type);
      if (!EngineClass) {
        throw new Error(`不支持的爬虫类型: ${config.type}`);
      }

      const engine = new EngineClass();
      await engine.initialize(config);

      // 生成要爬取的URL列表
      const urlsToCrawl = await this.generateUrlList(config);
      task.progress.totalPages = urlsToCrawl.length;

      // 逐个爬取URL
      for (let i = 0; i < urlsToCrawl.length; i++) {
        // 检查任务状态
        if (task.status !== CrawlerTaskStatus.RUNNING) {
          break;
        }

        const url = urlsToCrawl[i];
        task.progress.currentUrl = url;

        try {
          // 爬取单个URL
          const result = await engine.crawl(url);

          // 应用过滤器
          if (this.passesFilters(result, config.filters)) {
            task.results.push(result);
            task.progress.successfulPages++;
          } else {
            task.progress.skippedPages++;
          }
        } catch (err) {
          // 记录错误
          const error = err instanceof Error ? err : new Error(String(err));
          const crawlerError: CrawlerError = {
            id: this.generateErrorId(),
            url,
            errorType: error.constructor.name,
            message: error.message,
            timestamp: new Date(),
            retryCount: 0,
            stack: error.stack,
          };

          task.errors.push(crawlerError);
          task.progress.failedPages++;
        }

        task.progress.processedPages++;
        task.progress.percentage = (task.progress.processedPages / task.progress.totalPages) * 100;

        // 更新预估剩余时间
        this.updateEstimatedTime(task);
      }

      // 清理引擎资源
      await engine.cleanup();

      // 更新任务状态
      if (task.status === CrawlerTaskStatus.RUNNING) {
        task.status = CrawlerTaskStatus.COMPLETED;
        task.endTime = new Date();
        this.runningTasks.delete(task.id);
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.handleTaskError(task.id, error);
    }
  }

  /**
   * 生成要爬取的URL列表
   */
  private async generateUrlList(config: CrawlerConfig): Promise<string[]> {
    const urls: string[] = [config.targetUrl];

    // 这里可以实现更复杂的URL发现逻辑
    // 例如：站点地图解析、链接跟踪等

    return urls.slice(0, config.maxPages || 100);
  }

  /**
   * 检查结果是否通过过滤器
   */
  private passesFilters(result: CrawlerResult, filters?: any): boolean {
    if (!filters) return true;

    // 内容长度过滤
    if (
      filters.minContentLength &&
      result.content &&
      result.content.length < filters.minContentLength
    ) {
      return false;
    }

    if (
      filters.maxContentLength &&
      result.content &&
      result.content.length > filters.maxContentLength
    ) {
      return false;
    }

    // 关键词过滤
    if (filters.includeKeywords && result.content) {
      const hasKeyword = filters.includeKeywords.some((keyword: string) =>
        result.content!.toLowerCase().includes(keyword.toLowerCase())
      );
      if (!hasKeyword) return false;
    }

    if (filters.excludeKeywords && result.content) {
      const hasExcludedKeyword = filters.excludeKeywords.some((keyword: string) =>
        result.content!.toLowerCase().includes(keyword.toLowerCase())
      );
      if (hasExcludedKeyword) return false;
    }

    return true;
  }

  /**
   * 处理任务错误
   */
  private handleTaskError(taskId: string, err: unknown): void {
    const error = err instanceof Error ? err : new Error(String(err));
    const task = this.tasks.get(taskId);
    if (task) {
      task.status = CrawlerTaskStatus.FAILED;
      task.endTime = new Date();
      this.runningTasks.delete(taskId);

      const crawlerError: CrawlerError = {
        id: this.generateErrorId(),
        url: task.config.targetUrl,
        errorType: error.constructor.name,
        message: error.message,
        timestamp: new Date(),
        retryCount: 0,
        stack: error.stack,
      };

      task.errors.push(crawlerError);
    }
  }

  /**
   * 更新预估剩余时间
   */
  private updateEstimatedTime(task: CrawlerTask): void {
    if (task.startTime && task.progress.processedPages > 0) {
      const elapsedTime = Date.now() - task.startTime.getTime();
      const averageTimePerPage = elapsedTime / task.progress.processedPages;
      const remainingPages = task.progress.totalPages - task.progress.processedPages;
      task.estimatedTimeRemaining = remainingPages * averageTimePerPage;
    }
  }

  /**
   * 估算任务持续时间
   */
  private estimateTaskDuration(config: CrawlerConfig): number {
    const estimatedPages = config.maxPages || 100;
    const requestDelay = config.requestDelay || 1000;
    const averageProcessingTime = 2000; // 2秒

    return estimatedPages * (requestDelay + averageProcessingTime);
  }

  /**
   * 生成任务ID
   */
  private generateTaskId(): string {
    return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 生成错误ID
   */
  private generateErrorId(): string {
    return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// 创建全局爬虫管理器实例
export const globalCrawlerManager = new CrawlerManagerImpl();
