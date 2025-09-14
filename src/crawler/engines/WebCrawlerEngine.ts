/**
 * 云夕AI平台 - Web爬虫引擎
 * 高效、现代化的网页爬取引擎
 */

import {
  CrawlerEngine,
  CrawlerConfig,
  CrawlerResult,
  CrawlerSelectors,
  AntiCrawlerStrategy,
} from '@/types/crawler';

/**
 * Web爬虫引擎实现
 */
export class WebCrawlerEngine implements CrawlerEngine {
  public readonly name = 'WebCrawlerEngine';
  public readonly version = '1.0.0';

  private config: CrawlerConfig | null = null;
  private userAgents: string[] = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:89.0) Gecko/20100101 Firefox/89.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:89.0) Gecko/20100101 Firefox/89.0',
  ];

  private currentUserAgentIndex = 0;
  private requestCount = 0;
  private lastRequestTime = 0;

  /**
   * 初始化爬虫引擎
   */
  async initialize(config: CrawlerConfig): Promise<void> {
    this.config = config;
  }

  /**
   * 爬取单个URL
   */
  async crawl(url: string): Promise<CrawlerResult> {
    if (!this.config) {
      throw new Error('爬虫引擎未初始化');
    }

    const startTime = Date.now();

    try {
      // 应用请求延迟
      await this.applyRequestDelay();

      // 获取页面内容
      const response = await this.fetchPage(url);

      // 检测反爬虫机制
      await this.handleAntiCrawlerDetection(response);

      // 提取数据
      const extractedData = this.extractData(response.html, this.config.selectors || {});

      // 构建结果
      const result: CrawlerResult = {
        id: this.generateId(),
        url,
        title: extractedData.title,
        content: extractedData.content,
        author: extractedData.author,
        publishDate: extractedData.publishDate ? new Date(extractedData.publishDate) : undefined,
        tags: extractedData.tags,
        images: extractedData.images,
        links: extractedData.links,
        metadata: {
          userAgent: response.userAgent,
          statusCode: response.statusCode,
          headers: response.headers,
          ...extractedData.custom,
        },
        extractedData,
        crawledAt: new Date(),
        responseTime: Date.now() - startTime,
        statusCode: response.statusCode,
      };

      return result;
    } catch (error) {
      console.error(`爬取失败: ${url}`, error);
      throw error;
    }
  }

  /**
   * 从HTML中提取数据
   */
  extractData(html: string, selectors: CrawlerSelectors): Record<string, any> {
    // 这里使用简化的提取逻辑，实际项目中会使用 cheerio 或类似库
    const extractedData: Record<string, any> = {};

    try {
      // 提取标题
      if (selectors.title) {
        extractedData.title = this.extractBySelector(html, selectors.title);
      }

      // 提取内容
      if (selectors.content) {
        extractedData.content = this.extractBySelector(html, selectors.content);
      }

      // 提取作者
      if (selectors.author) {
        extractedData.author = this.extractBySelector(html, selectors.author);
      }

      // 提取发布日期
      if (selectors.publishDate) {
        extractedData.publishDate = this.extractBySelector(html, selectors.publishDate);
      }

      // 提取标签
      if (selectors.tags) {
        extractedData.tags = this.extractMultipleBySelector(html, selectors.tags);
      }

      // 提取链接
      if (selectors.links) {
        extractedData.links = this.extractMultipleBySelector(html, selectors.links);
      }

      // 提取图片
      if (selectors.images) {
        extractedData.images = this.extractMultipleBySelector(html, selectors.images);
      }

      // 提取自定义字段
      if (selectors.custom) {
        extractedData.custom = {};
        Object.entries(selectors.custom).forEach(([key, selector]) => {
          extractedData.custom[key] = this.extractBySelector(html, selector);
        });
      }
    } catch (error) {
      console.error('数据提取失败:', error);
    }

    return extractedData;
  }

  /**
   * 处理反爬虫策略
   */
  async handleAntiCrawler(
    strategy: AntiCrawlerStrategy,
    _context: Record<string, unknown>
  ): Promise<void> {
    switch (strategy) {
      case AntiCrawlerStrategy.USER_AGENT_ROTATION:
        this.rotateUserAgent();
        break;

      case AntiCrawlerStrategy.REQUEST_DELAY:
        await this.applyRequestDelay();
        break;

      case AntiCrawlerStrategy.PROXY_ROTATION:
        // 代理轮换逻辑

        break;

      case AntiCrawlerStrategy.BROWSER_SIMULATION:
        // 浏览器模拟逻辑

        break;

      case AntiCrawlerStrategy.COOKIE_MANAGEMENT:
        // Cookie管理逻辑

        break;

      default:
        console.warn(`未知的反爬虫策略: ${strategy}`);
    }
  }

  /**
   * 清理资源
   */
  async cleanup(): Promise<void> {
    this.config = null;
    this.requestCount = 0;
    this.lastRequestTime = 0;
  }

  /**
   * 获取页面内容
   */
  private async fetchPage(url: string): Promise<{
    html: string;
    statusCode: number;
    headers: Record<string, string>;
    userAgent: string;
  }> {
    const userAgent = this.getCurrentUserAgent();
    const headers = {
      'User-Agent': userAgent,
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
      'Accept-Encoding': 'gzip, deflate, br',
      DNT: '1',
      Connection: 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
      ...this.config?.headers,
    };

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(this.config?.timeout || 30000),
      });

      const html = await response.text();

      return {
        html,
        statusCode: response.status,
        headers: Object.fromEntries(response.headers.entries()),
        userAgent,
      };
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      throw new Error(`请求失败: ${error.message}`);
    }
  }

  /**
   * 应用请求延迟
   */
  private async applyRequestDelay(): Promise<void> {
    const delay = this.config?.requestDelay || 1000;
    const timeSinceLastRequest = Date.now() - this.lastRequestTime;

    if (timeSinceLastRequest < delay) {
      const waitTime = delay - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    this.lastRequestTime = Date.now();
    this.requestCount++;
  }

  /**
   * 轮换User-Agent
   */
  private rotateUserAgent(): void {
    this.currentUserAgentIndex = (this.currentUserAgentIndex + 1) % this.userAgents.length;
  }

  /**
   * 获取当前User-Agent
   */
  private getCurrentUserAgent(): string {
    return this.config?.userAgent || this.userAgents[this.currentUserAgentIndex];
  }

  /**
   * 检测并处理反爬虫机制
   */
  private async handleAntiCrawlerDetection(response: any): Promise<void> {
    // 检测验证码
    if (this.detectCaptcha(response.html)) {
      console.warn('检测到验证码，应用反爬虫策略');
      await this.handleAntiCrawler(AntiCrawlerStrategy.USER_AGENT_ROTATION, response);
    }

    // 检测频率限制
    if (response.statusCode === 429) {
      console.warn('检测到频率限制，增加请求延迟');
      if (this.config) {
        this.config.requestDelay = (this.config.requestDelay || 1000) * 2;
      }
      await this.handleAntiCrawler(AntiCrawlerStrategy.REQUEST_DELAY, response);
    }
  }

  /**
   * 检测验证码
   */
  private detectCaptcha(html: string): boolean {
    const captchaKeywords = ['captcha', 'verification', '验证码', 'robot', 'challenge'];
    return captchaKeywords.some(keyword => html.toLowerCase().includes(keyword.toLowerCase()));
  }

  /**
   * 通过选择器提取单个值
   */
  private extractBySelector(html: string, selector: string): string | undefined {
    // 简化的选择器提取逻辑
    // 实际项目中会使用 cheerio 或类似库
    try {
      if (selector.startsWith('title')) {
        const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        return match ? match[1].trim() : undefined;
      }

      if (selector.includes('meta')) {
        // 使用安全的正则表达式，避免ReDoS攻击
        const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const safePattern = `<meta[^>]{0,200}${escapedSelector}[^>]{0,200}content=["']([^"']{0,500})["']`;
        const match = html.match(new RegExp(safePattern, 'i'));
        return match ? match[1].trim() : undefined;
      }

      // 其他选择器逻辑...
      return undefined;
    } catch (error) {
      console.error('选择器提取失败:', error);
      return undefined;
    }
  }

  /**
   * 通过选择器提取多个值
   */
  private extractMultipleBySelector(html: string, selector: string): string[] {
    // 简化的多值提取逻辑
    try {
      const results: string[] = [];

      if (selector.includes('href')) {
        const matches = html.match(/<a[^>]*href=["']([^"']+)["'][^>]*>/gi);
        if (matches) {
          matches.forEach(match => {
            const hrefMatch = match.match(/href=["']([^"']+)["']/i);
            if (hrefMatch) {
              results.push(hrefMatch[1]);
            }
          });
        }
      }

      return results;
    } catch (error) {
      console.error('多值选择器提取失败:', error);
      return [];
    }
  }

  /**
   * 生成唯一ID
   */
  private generateId(): string {
    return `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
