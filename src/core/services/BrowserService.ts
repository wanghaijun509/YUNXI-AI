/**
 * 云夕AI平台 - 浏览器服务抽象层
 * 封装所有浏览器全局对象访问，实现模块隔离
 */

import { Injectable } from '@/core/di/Container';

export interface IBrowserService {
  // 窗口相关
  getWindowSize(): { width: number; height: number };
  addEventListener(event: string, handler: EventListener): void;
  removeEventListener(event: string, handler: EventListener): void;

  // 文档相关
  getElementById(id: string): HTMLElement | null;
  querySelector(selector: string): Element | null;
  querySelectorAll(selector: string): NodeListOf<Element>;

  // 滚动相关
  getScrollPosition(): { x: number; y: number };
  scrollTo(x: number, y: number): void;

  // 存储相关
  getLocalStorage(key: string): string | null;
  setLocalStorage(key: string, value: string): void;
  removeLocalStorage(key: string): void;

  // 环境检测
  isBrowser(): boolean;
  getUserAgent(): string;

  // 鼠标位置
  getMousePosition(): { x: number; y: number };

  // 定时器相关
  setTimeout(callback: () => void, delay: number): number;
  clearTimeout(timeoutId: number): void;

  // 页面相关
  getCurrentUrl(): string;
  reloadPage(): void;
}

@Injectable()
export class BrowserService implements IBrowserService {
  private mousePosition = { x: 0, y: 0 };

  constructor() {
    // 只在浏览器环境中初始化鼠标位置跟踪
    if (this.isBrowser()) {
      this.initMouseTracking();
    }
  }

  private initMouseTracking(): void {
    const handleMouseMove = (e: MouseEvent) => {
      this.mousePosition = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('mousemove', handleMouseMove);
  }

  getWindowSize(): { width: number; height: number } {
    if (!this.isBrowser()) {
      return { width: 1920, height: 1080 }; // 默认值
    }
    return {
      width: window.innerWidth,
      height: window.innerHeight,
    };
  }

  addEventListener(event: string, handler: EventListener): void {
    if (this.isBrowser()) {
      window.addEventListener(event, handler);
    }
  }

  removeEventListener(event: string, handler: EventListener): void {
    if (this.isBrowser()) {
      window.removeEventListener(event, handler);
    }
  }

  getElementById(id: string): HTMLElement | null {
    if (!this.isBrowser()) return null;
    return document.getElementById(id);
  }

  querySelector(selector: string): Element | null {
    if (!this.isBrowser()) return null;
    return document.querySelector(selector);
  }

  querySelectorAll(selector: string): NodeListOf<Element> {
    if (!this.isBrowser()) {
      return {} as NodeListOf<Element>; // 空的NodeList
    }
    return document.querySelectorAll(selector);
  }

  getScrollPosition(): { x: number; y: number } {
    if (!this.isBrowser()) {
      return { x: 0, y: 0 };
    }
    return {
      x: window.scrollX || window.pageXOffset,
      y: window.scrollY || window.pageYOffset,
    };
  }

  scrollTo(x: number, y: number): void {
    if (this.isBrowser()) {
      window.scrollTo(x, y);
    }
  }

  getLocalStorage(key: string): string | null {
    if (!this.isBrowser()) return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  setLocalStorage(key: string, value: string): void {
    if (!this.isBrowser()) return;
    try {
      localStorage.setItem(key, value);
    } catch {
      // 忽略存储错误
    }
  }

  removeLocalStorage(key: string): void {
    if (!this.isBrowser()) return;
    try {
      localStorage.removeItem(key);
    } catch {
      // 忽略存储错误
    }
  }

  isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof document !== 'undefined';
  }

  getUserAgent(): string {
    if (!this.isBrowser()) return 'SSR';
    return navigator.userAgent;
  }

  getMousePosition(): { x: number; y: number } {
    return { ...this.mousePosition };
  }

  setTimeout(callback: () => void, delay: number): number {
    if (!this.isBrowser()) return 0;
    return window.setTimeout(callback, delay);
  }

  clearTimeout(timeoutId: number): void {
    if (!this.isBrowser()) return;
    window.clearTimeout(timeoutId);
  }

  getCurrentUrl(): string {
    if (!this.isBrowser()) return 'SSR';
    return window.location.href;
  }

  reloadPage(): void {
    if (!this.isBrowser()) return;
    window.location.reload();
  }
}

// 注意：服务标识符已在Container.ts中定义为SERVICE_IDENTIFIERS.BROWSER_SERVICE
