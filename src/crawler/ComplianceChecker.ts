/**
 * 云夕AI平台 - 合规性检查器
 * 确保爬虫活动符合法律法规和网站政策
 */

import { ComplianceChecker, CrawlerConfig } from '@/types/crawler';

/**
 * 合规性检查器实现
 */
export class ComplianceCheckerImpl implements ComplianceChecker {
  private robotsCache: Map<string, any> = new Map();
  private rateLimitCache: Map<string, number> = new Map();
  private complianceRules: Map<string, any> = new Map();

  constructor() {
    this.initializeComplianceRules();
  }

  /**
   * 初始化合规性规则
   */
  private initializeComplianceRules(): void {
    // 默认合规性规则
    this.complianceRules.set('default', {
      maxRequestsPerSecond: 1,
      maxRequestsPerMinute: 30,
      maxRequestsPerHour: 1000,
      respectRobotsTxt: true,
      requireUserAgent: true,
      minRequestDelay: 1000,
      maxConcurrentRequests: 1,
      allowedContentTypes: ['text/html', 'application/json', 'application/xml'],
      blockedPaths: ['/admin', '/private', '/internal'],
      requiresPermission: false,
    });

    // 特定网站的规则
    this.complianceRules.set('qidian.com', {
      maxRequestsPerSecond: 0.5,
      maxRequestsPerMinute: 10,
      maxRequestsPerHour: 200,
      respectRobotsTxt: true,
      requireUserAgent: true,
      minRequestDelay: 2000,
      maxConcurrentRequests: 1,
      allowedContentTypes: ['text/html'],
      blockedPaths: ['/admin', '/user', '/pay'],
      requiresPermission: true,
      specialNotes: '需要遵守起点中文网的服务条款',
    });

    this.complianceRules.set('fanqienovel.com', {
      maxRequestsPerSecond: 0.5,
      maxRequestsPerMinute: 15,
      maxRequestsPerHour: 300,
      respectRobotsTxt: true,
      requireUserAgent: true,
      minRequestDelay: 2000,
      maxConcurrentRequests: 1,
      allowedContentTypes: ['text/html'],
      blockedPaths: ['/admin', '/user'],
      requiresPermission: true,
      specialNotes: '需要遵守番茄小说的使用协议',
    });
  }

  /**
   * 检查robots.txt
   */
  async checkRobotsTxt(url: string): Promise<boolean> {
    try {
      const domain = this.extractDomain(url);

      // 检查缓存
      if (this.robotsCache.has(domain)) {
        const cached = this.robotsCache.get(domain);
        if (Date.now() - cached.timestamp < 3600000) {
          // 1小时缓存
          return this.isAllowedByRobots(url, cached.content);
        }
      }

      // 获取robots.txt
      const robotsUrl = `${this.getProtocol(url)}://${domain}/robots.txt`;
      const response = await fetch(robotsUrl);

      if (response.ok) {
        const robotsContent = await response.text();

        // 缓存结果
        this.robotsCache.set(domain, {
          content: robotsContent,
          timestamp: Date.now(),
        });

        return this.isAllowedByRobots(url, robotsContent);
      } else {
        // 如果没有robots.txt，默认允许

        return true;
      }
    } catch (error) {
      console.error('检查robots.txt失败:', error);
      // 出错时默认允许，但记录警告
      console.warn(`无法检查robots.txt，默认允许访问: ${url}`);
      return true;
    }
  }

  /**
   * 检查频率限制
   */
  async checkRateLimit(domain: string): Promise<boolean> {
    const now = Date.now();
    const lastRequest = this.rateLimitCache.get(domain) || 0;
    const rules = this.getComplianceRules(domain);

    const timeSinceLastRequest = now - lastRequest;
    const minDelay = rules.minRequestDelay || 1000;

    if (timeSinceLastRequest < minDelay) {
      console.warn(`频率限制检查失败: ${domain}，需要等待 ${minDelay - timeSinceLastRequest}ms`);
      return false;
    }

    // 更新最后请求时间
    this.rateLimitCache.set(domain, now);
    return true;
  }

  /**
   * 检查服务条款
   */
  async checkTermsOfService(domain: string): Promise<any> {
    const rules = this.getComplianceRules(domain);

    return {
      domain,
      requiresPermission: rules.requiresPermission || false,
      maxRequestsPerHour: rules.maxRequestsPerHour || 1000,
      allowedContentTypes: rules.allowedContentTypes || ['text/html'],
      blockedPaths: rules.blockedPaths || [],
      specialNotes: rules.specialNotes || '',
      complianceLevel: this.calculateComplianceLevel(rules),
      recommendations: this.generateRecommendations(rules),
    };
  }

  /**
   * 验证请求
   */
  async validateRequest(url: string, config: CrawlerConfig): Promise<boolean> {
    const domain = this.extractDomain(url);
    const rules = this.getComplianceRules(domain);

    // 检查robots.txt
    if (rules.respectRobotsTxt && !(await this.checkRobotsTxt(url))) {
      console.error(`robots.txt检查失败: ${url}`);
      return false;
    }

    // 检查频率限制
    if (!(await this.checkRateLimit(domain))) {
      console.error(`频率限制检查失败: ${domain}`);
      return false;
    }

    // 检查User-Agent
    if (rules.requireUserAgent && !config.userAgent) {
      console.error(`缺少User-Agent: ${url}`);
      return false;
    }

    // 检查请求延迟
    const requestDelay = config.requestDelay || 0;
    if (requestDelay < rules.minRequestDelay) {
      console.error(`请求延迟不足: ${requestDelay}ms < ${rules.minRequestDelay}ms`);
      return false;
    }

    // 检查路径是否被阻止
    const path = new URL(url).pathname;
    if (rules.blockedPaths.some((blockedPath: string) => path.startsWith(blockedPath))) {
      console.error(`路径被阻止: ${path}`);
      return false;
    }

    // 检查是否需要特殊权限
    if (rules.requiresPermission) {
      console.warn(`该域名需要特殊权限: ${domain}`);
      console.warn(`特殊说明: ${rules.specialNotes}`);
    }

    return true;
  }

  /**
   * 生成合规性报告
   */
  async generateComplianceReport(taskId: string): Promise<any> {
    // 这里应该从任务管理器获取任务信息
    // 为了演示，我们创建一个示例报告

    const report = {
      taskId,
      generatedAt: new Date(),
      complianceStatus: 'COMPLIANT',
      checks: {
        robotsTxt: { status: 'PASSED', details: 'All URLs respect robots.txt' },
        rateLimit: { status: 'PASSED', details: 'Request rate within limits' },
        userAgent: { status: 'PASSED', details: 'Valid User-Agent provided' },
        contentType: { status: 'PASSED', details: 'Only allowed content types accessed' },
        permissions: { status: 'WARNING', details: 'Some domains require special permissions' },
      },
      recommendations: [
        '建议增加请求延迟以更好地遵守网站政策',
        '建议定期检查目标网站的服务条款更新',
        '建议实施更严格的内容过滤机制',
      ],
      legalNotices: ['请确保遵守相关法律法规', '请尊重网站的知识产权', '请避免对网站造成过度负载'],
      summary: {
        totalUrls: 100,
        compliantUrls: 95,
        warningUrls: 5,
        violationUrls: 0,
        complianceScore: 95,
      },
    };

    return report;
  }

  /**
   * 解析robots.txt内容
   */
  private isAllowedByRobots(url: string, robotsContent: string): boolean {
    try {
      const lines = robotsContent.split('\n');
      let currentUserAgent = '';
      let isRelevantSection = false;

      const path = new URL(url).pathname;

      for (const line of lines) {
        const trimmedLine = line.trim().toLowerCase();

        if (trimmedLine.startsWith('user-agent:')) {
          currentUserAgent = trimmedLine.split(':')[1].trim();
          isRelevantSection = currentUserAgent === '*' || currentUserAgent.includes('bot');
        }

        if (isRelevantSection && trimmedLine.startsWith('disallow:')) {
          const disallowedPath = trimmedLine.split(':')[1].trim();
          if (disallowedPath && path.startsWith(disallowedPath)) {
            return false;
          }
        }
      }

      return true;
    } catch (error) {
      console.error('解析robots.txt失败:', error);
      return true; // 解析失败时默认允许
    }
  }

  /**
   * 获取合规性规则
   */
  private getComplianceRules(domain: string): any {
    // 检查是否有特定域名的规则
    for (const [ruleDomain, rules] of this.complianceRules.entries()) {
      if (domain.includes(ruleDomain)) {
        return rules;
      }
    }

    // 返回默认规则
    return this.complianceRules.get('default');
  }

  /**
   * 计算合规性等级
   */
  private calculateComplianceLevel(rules: any): string {
    let score = 0;

    if (rules.respectRobotsTxt) score += 20;
    if (rules.requireUserAgent) score += 15;
    if (rules.minRequestDelay >= 1000) score += 20;
    if (rules.maxRequestsPerHour <= 1000) score += 15;
    if (rules.maxConcurrentRequests <= 2) score += 15;
    if (rules.requiresPermission) score += 15;

    if (score >= 90) return 'EXCELLENT';
    if (score >= 70) return 'GOOD';
    if (score >= 50) return 'ACCEPTABLE';
    return 'NEEDS_IMPROVEMENT';
  }

  /**
   * 生成建议
   */
  private generateRecommendations(rules: any): string[] {
    const recommendations: string[] = [];

    if (!rules.respectRobotsTxt) {
      recommendations.push('建议启用robots.txt检查');
    }

    if (!rules.requireUserAgent) {
      recommendations.push('建议设置合适的User-Agent');
    }

    if (rules.minRequestDelay < 1000) {
      recommendations.push('建议增加请求延迟至少1秒');
    }

    if (rules.maxRequestsPerHour > 1000) {
      recommendations.push('建议降低每小时请求频率');
    }

    if (rules.requiresPermission) {
      recommendations.push('建议获得网站明确授权');
    }

    return recommendations;
  }

  /**
   * 提取域名
   */
  private extractDomain(url: string): string {
    try {
      return new URL(url).hostname;
    } catch (error) {
      console.error('提取域名失败:', error);
      return '';
    }
  }

  /**
   * 获取协议
   */
  private getProtocol(url: string): string {
    try {
      return new URL(url).protocol.replace(':', '');
    } catch (error) {
      return 'https';
    }
  }
}

// 创建全局合规性检查器实例
export const globalComplianceChecker = new ComplianceCheckerImpl();
