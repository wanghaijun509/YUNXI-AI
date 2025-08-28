/**
 * 云夕AI平台 - 环境配置服务
 * 封装所有环境变量访问，实现配置隔离
 */

import { Injectable } from '@/core/di/Container';

export interface IEnvironmentService {
  // 环境检测
  isDevelopment(): boolean;
  isProduction(): boolean;
  isTest(): boolean;

  // 配置获取
  getApiUrl(): string;
  getAppVersion(): string;
  getNodeEnv(): string;

  // 功能开关
  isDebugEnabled(): boolean;
  isAnalyticsEnabled(): boolean;

  // 自定义配置
  getConfig(key: string): string | undefined;
  getAllConfig(): Record<string, string>;
}

@Injectable()
export class EnvironmentService implements IEnvironmentService {
  private config: Record<string, string> = {};

  constructor() {
    this.initializeConfig();
  }

  private initializeConfig(): void {
    // 只在Node.js环境中访问process.env
    if (typeof process !== 'undefined' && process.env) {
      this.config = {
        NODE_ENV: process.env.NODE_ENV || 'development',
        NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
        NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
        NEXT_PUBLIC_DEBUG: process.env.NEXT_PUBLIC_DEBUG || 'false',
        NEXT_PUBLIC_ANALYTICS: process.env.NEXT_PUBLIC_ANALYTICS || 'false',
        // 添加其他需要的环境变量
        ...this.extractPublicEnvVars(),
      };
    } else {
      // 浏览器环境的默认配置
      this.config = {
        NODE_ENV: 'production',
        NEXT_PUBLIC_API_URL: 'http://localhost:3000/api',
        NEXT_PUBLIC_APP_VERSION: '1.0.0',
        NEXT_PUBLIC_DEBUG: 'false',
        NEXT_PUBLIC_ANALYTICS: 'false',
      };
    }
  }

  private extractPublicEnvVars(): Record<string, string> {
    const publicVars: Record<string, string> = {};

    if (typeof process !== 'undefined' && process.env) {
      Object.keys(process.env).forEach(key => {
        if (key.startsWith('NEXT_PUBLIC_')) {
          publicVars[key] = process.env[key] || '';
        }
      });
    }

    return publicVars;
  }

  isDevelopment(): boolean {
    return this.getNodeEnv() === 'development';
  }

  isProduction(): boolean {
    return this.getNodeEnv() === 'production';
  }

  isTest(): boolean {
    return this.getNodeEnv() === 'test';
  }

  getApiUrl(): string {
    return this.config.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
  }

  getAppVersion(): string {
    return this.config.NEXT_PUBLIC_APP_VERSION || '1.0.0';
  }

  getNodeEnv(): string {
    return this.config.NODE_ENV || 'development';
  }

  isDebugEnabled(): boolean {
    return this.config.NEXT_PUBLIC_DEBUG === 'true' || this.isDevelopment();
  }

  isAnalyticsEnabled(): boolean {
    return this.config.NEXT_PUBLIC_ANALYTICS === 'true' && this.isProduction();
  }

  getConfig(key: string): string | undefined {
    return this.config[key];
  }

  getAllConfig(): Record<string, string> {
    return { ...this.config };
  }
}

// 导出服务标识符
export const ENVIRONMENT_SERVICE = Symbol('EnvironmentService');
