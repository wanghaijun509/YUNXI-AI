/**
 * 云夕AI平台 - 爬虫系统入口
 * 统一导出爬虫系统的所有组件
 */

// 导出核心组件
export { globalCrawlerManager } from './CrawlerManager';
export { globalComplianceChecker } from './ComplianceChecker';
export { WebCrawlerEngine } from './engines/WebCrawlerEngine';

// 导出类型定义
export type {
  CrawlerConfig,
  CrawlerTask,
  CrawlerResult,
  CrawlerError,
  CrawlerStats,
  CrawlerProgress,
  ProxyConfig,
  CrawlerSelectors,
  CrawlerFilters,
} from '@/types/crawler';

export { CrawlerTaskStatus, CrawlerType, AntiCrawlerStrategy } from '@/types/crawler';

/**
 * 爬虫系统初始化
 */
export async function initializeCrawlerSystem(): Promise<void> {
  try {
    // 这里可以添加爬虫系统的初始化逻辑
    // 例如：加载配置、初始化数据库连接等
  } catch (error) {
    console.error('爬虫系统初始化失败:', error);
    throw error;
  }
}

/**
 * 爬虫系统健康检查
 */
export async function healthCheck(): Promise<{
  status: 'healthy' | 'unhealthy';
  details: Record<string, any>;
}> {
  try {
    const { globalCrawlerManager } = await import('./CrawlerManager');
    const { globalComplianceChecker } = await import('./ComplianceChecker');

    // 检查爬虫管理器状态
    const stats = await globalCrawlerManager.getStats();

    // 检查合规性检查器
    const _complianceTest = await globalComplianceChecker.checkRobotsTxt('https://example.com');

    return {
      status: 'healthy',
      details: {
        crawlerManager: 'operational',
        complianceChecker: 'operational',
        stats,
        timestamp: new Date().toISOString(),
      },
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      details: {
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
      },
    };
  }
}

/**
 * 创建简单的爬虫任务
 */
export async function createSimpleCrawlerTask(
  url: string,
  options?: {
    maxPages?: number;
    requestDelay?: number;
    respectRobotsTxt?: boolean;
  }
) {
  const { globalCrawlerManager } = await import('./CrawlerManager');
  const { CrawlerType } = await import('@/types/crawler');

  const config = {
    id: `simple-task-${Date.now()}`,
    name: `简单爬虫任务 - ${url}`,
    type: CrawlerType.WEB_SCRAPER,
    targetUrl: url,
    maxPages: options?.maxPages || 10,
    requestDelay: options?.requestDelay || 2000,
    respectRobotsTxt: options?.respectRobotsTxt !== false,
    userAgent: 'YunxiAI-Crawler/1.0.0',
    headers: {
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
    },
  };

  return await globalCrawlerManager.createTask(config);
}

// 默认导出初始化函数
export default initializeCrawlerSystem;
