/**
 * 云夕AI平台 - 爬虫系统类型定义
 * 高效、现代化、合规的爬取技术工具
 */

// 爬虫任务状态
export enum CrawlerTaskStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  PAUSED = 'paused',
}

// 爬虫类型
export enum CrawlerType {
  WEB_SCRAPER = 'web_scraper', // 网页爬虫
  API_CRAWLER = 'api_crawler', // API爬虫
  RSS_CRAWLER = 'rss_crawler', // RSS爬虫
  SITEMAP_CRAWLER = 'sitemap_crawler', // 站点地图爬虫
}

// 反爬虫策略
export enum AntiCrawlerStrategy {
  USER_AGENT_ROTATION = 'user_agent_rotation',
  PROXY_ROTATION = 'proxy_rotation',
  REQUEST_DELAY = 'request_delay',
  CAPTCHA_SOLVING = 'captcha_solving',
  BROWSER_SIMULATION = 'browser_simulation',
  COOKIE_MANAGEMENT = 'cookie_management',
}

// 爬虫配置接口
export interface CrawlerConfig {
  id: string;
  name: string;
  type: CrawlerType;
  targetUrl: string;
  maxPages?: number;
  maxDepth?: number;
  requestDelay?: number; // 毫秒
  timeout?: number; // 毫秒
  retryAttempts?: number;
  userAgent?: string;
  headers?: Record<string, string>;
  cookies?: Record<string, string>;
  proxy?: ProxyConfig;
  antiCrawlerStrategies?: AntiCrawlerStrategy[];
  respectRobotsTxt?: boolean;
  allowedDomains?: string[];
  blockedDomains?: string[];
  selectors?: CrawlerSelectors;
  filters?: CrawlerFilters;
  outputFormat?: 'json' | 'csv' | 'xml';
  metadata?: Record<string, any>;
}

// 代理配置
export interface ProxyConfig {
  host: string;
  port: number;
  username?: string;
  password?: string;
  type?: 'http' | 'https' | 'socks4' | 'socks5';
}

// 爬虫选择器配置
export interface CrawlerSelectors {
  title?: string;
  content?: string;
  author?: string;
  publishDate?: string;
  tags?: string;
  links?: string;
  images?: string;
  custom?: Record<string, string>;
}

// 爬虫过滤器
export interface CrawlerFilters {
  minContentLength?: number;
  maxContentLength?: number;
  includeKeywords?: string[];
  excludeKeywords?: string[];
  dateRange?: {
    start?: Date;
    end?: Date;
  };
  contentType?: string[];
  language?: string[];
}

// 爬虫任务
export interface CrawlerTask {
  id: string;
  config: CrawlerConfig;
  status: CrawlerTaskStatus;
  progress: CrawlerProgress;
  results: CrawlerResult[];
  errors: CrawlerError[];
  startTime?: Date;
  endTime?: Date;
  estimatedTimeRemaining?: number;
  metadata?: Record<string, any>;
}

// 爬虫进度
export interface CrawlerProgress {
  totalPages: number;
  processedPages: number;
  successfulPages: number;
  failedPages: number;
  skippedPages: number;
  currentUrl?: string;
  percentage: number;
  pagesPerSecond?: number;
}

// 爬虫结果
export interface CrawlerResult {
  id: string;
  url: string;
  title?: string;
  content?: string;
  author?: string;
  publishDate?: Date;
  tags?: string[];
  images?: string[];
  links?: string[];
  metadata?: Record<string, any>;
  extractedData?: Record<string, any>;
  crawledAt: Date;
  responseTime: number;
  statusCode: number;
}

// 爬虫错误
export interface CrawlerError {
  id: string;
  url: string;
  errorType: string;
  message: string;
  statusCode?: number;
  timestamp: Date;
  retryCount: number;
  stack?: string;
}

// 爬虫统计信息
export interface CrawlerStats {
  totalTasks: number;
  runningTasks: number;
  completedTasks: number;
  failedTasks: number;
  totalPagesProcessed: number;
  totalDataExtracted: number;
  averageResponseTime: number;
  successRate: number;
  errorRate: number;
}

// 爬虫管理器接口
export interface CrawlerManager {
  createTask: (config: CrawlerConfig) => Promise<CrawlerTask>;
  startTask: (taskId: string) => Promise<void>;
  pauseTask: (taskId: string) => Promise<void>;
  resumeTask: (taskId: string) => Promise<void>;
  cancelTask: (taskId: string) => Promise<void>;
  getTask: (taskId: string) => Promise<CrawlerTask | null>;
  getAllTasks: () => Promise<CrawlerTask[]>;
  getTasksByStatus: (status: CrawlerTaskStatus) => Promise<CrawlerTask[]>;
  deleteTask: (taskId: string) => Promise<void>;
  getStats: () => Promise<CrawlerStats>;
}

// 反爬虫检测器接口
export interface AntiCrawlerDetector {
  detectCaptcha: (html: string) => boolean;
  detectRateLimit: (response: any) => boolean;
  detectBlocking: (response: any) => boolean;
  detectJavaScriptChallenge: (html: string) => boolean;
  getRecommendedStrategy: (detectionResult: any) => AntiCrawlerStrategy[];
}

// 爬虫引擎接口
export interface CrawlerEngine {
  name: string;
  version: string;
  initialize: (config: CrawlerConfig) => Promise<void>;
  crawl: (url: string) => Promise<CrawlerResult>;
  extractData: (html: string, selectors: CrawlerSelectors) => Record<string, any>;
  handleAntiCrawler: (strategy: AntiCrawlerStrategy, context: any) => Promise<void>;
  cleanup: () => Promise<void>;
}

// 数据存储接口
export interface CrawlerDataStore {
  saveResult: (result: CrawlerResult) => Promise<void>;
  saveTask: (task: CrawlerTask) => Promise<void>;
  getResults: (taskId: string, limit?: number, offset?: number) => Promise<CrawlerResult[]>;
  searchResults: (query: string, filters?: any) => Promise<CrawlerResult[]>;
  deleteResults: (taskId: string) => Promise<void>;
  exportResults: (taskId: string, format: string) => Promise<string>;
}

// 爬虫调度器接口
export interface CrawlerScheduler {
  schedule: (config: CrawlerConfig, cronExpression: string) => Promise<string>;
  unschedule: (scheduleId: string) => Promise<void>;
  getSchedules: () => Promise<any[]>;
  executeScheduledTask: (scheduleId: string) => Promise<void>;
}

// 爬虫监控接口
export interface CrawlerMonitor {
  startMonitoring: (taskId: string) => void;
  stopMonitoring: (taskId: string) => void;
  getMetrics: (taskId: string) => Promise<any>;
  setAlert: (condition: any, callback: Function) => void;
  removeAlert: (alertId: string) => void;
}

// 合规性检查器接口
export interface ComplianceChecker {
  checkRobotsTxt: (url: string) => Promise<boolean>;
  checkRateLimit: (domain: string) => Promise<boolean>;
  checkTermsOfService: (domain: string) => Promise<any>;
  validateRequest: (url: string, config: CrawlerConfig) => Promise<boolean>;
  generateComplianceReport: (taskId: string) => Promise<any>;
}

// 枚举已在上面使用 export enum 导出，类型已在定义时导出，无需重复导出
