/**
 * 云夕AI平台 - 企业级主题服务
 * 实现依赖注入的主题管理系统
 */

// Theme service implementation
import { eventBus, ThemeChangedEvent } from '@/core/events/EventBus';

export type ThemeStyle = 'qidian' | 'fanqie' | 'xirang' | 'auto';
export type ColorMode = 'light' | 'dark' | 'low-saturation';
export type DisplayMode = 'light' | 'dark';

export interface ThemeConfig {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  description: string;
  features?: Record<string, boolean>;
  effects?: {
    glow: string;
    shadow: string;
    border: string;
  };
}

export interface IThemeService {
  getCurrentTheme(): ThemeStyle;
  getThemeConfig(): ThemeConfig;
  switchTheme(theme: ThemeStyle): void;
  toggleDarkMode(): void;
  getDisplayMode(): DisplayMode;
  getBrightness(): number;
  detectBrightness(): void;
  subscribe(callback: (theme: ThemeStyle, config: ThemeConfig) => void): () => void;
}

// 主题配置常量
const THEME_CONFIGS: Record<ThemeStyle, ThemeConfig> = {
  qidian: {
    name: '起点风格',
    primary: '#E67E22',
    secondary: '#2C3E50',
    accent: '#3498DB',
    background: `
      radial-gradient(ellipse at top left, rgba(230, 126, 34, 0.15) 0%, transparent 50%),
      radial-gradient(ellipse at top right, rgba(52, 152, 219, 0.12) 0%, transparent 50%),
      radial-gradient(ellipse at bottom left, rgba(155, 89, 182, 0.08) 0%, transparent 50%),
      linear-gradient(135deg, #0f1419 0%, #1a1f2e 25%, #2c3e50 50%, #34495e 75%, #1a1f2e 100%)
    `,
    description: '专业创作，融合橙蓝紫三色',
    features: {
      dataVisualization: true,
      progressBars: true,
      charts: true,
      professionalUI: true,
    },
    effects: {
      glow: 'rgba(255, 107, 53, 0.3)',
      shadow: 'rgba(255, 107, 53, 0.2)',
      border: 'rgba(255, 107, 53, 0.4)',
    },
  },
  fanqie: {
    name: '番茄风格',
    primary: '#E74C3C',
    secondary: '#2C3E50',
    accent: '#F39C12',
    background: `
      radial-gradient(ellipse at top left, rgba(231, 76, 60, 0.15) 0%, transparent 50%),
      radial-gradient(ellipse at top right, rgba(243, 156, 18, 0.12) 0%, transparent 50%),
      radial-gradient(ellipse at bottom left, rgba(52, 152, 219, 0.08) 0%, transparent 50%),
      linear-gradient(135deg, #0f1419 0%, #1a1f2e 25%, #2c3e50 50%, #34495e 75%, #1a1f2e 100%)
    `,
    description: '简洁直接，融合红橙蓝三色',
    features: {
      simplicity: true,
      directness: true,
      efficiency: true,
      mobileFirst: true,
    },
    effects: {
      glow: 'rgba(231, 76, 60, 0.3)',
      shadow: 'rgba(231, 76, 60, 0.2)',
      border: 'rgba(231, 76, 60, 0.4)',
    },
  },
  xirang: {
    name: '息壤风格',
    primary: '#9B59B6',
    secondary: '#2C3E50',
    accent: '#1ABC9C',
    background: `
      radial-gradient(ellipse at top left, rgba(155, 89, 182, 0.15) 0%, transparent 50%),
      radial-gradient(ellipse at top right, rgba(26, 188, 156, 0.12) 0%, transparent 50%),
      radial-gradient(ellipse at bottom left, rgba(230, 126, 34, 0.08) 0%, transparent 50%),
      linear-gradient(135deg, #0f1419 0%, #1a1f2e 25%, #2c3e50 50%, #34495e 75%, #1a1f2e 100%)
    `,
    description: '科技感强，融合紫绿橙三色',
    features: {
      futuristic: true,
      technology: true,
      innovation: true,
      aiPowered: true,
    },
    effects: {
      glow: 'rgba(139, 92, 246, 0.3)',
      shadow: 'rgba(139, 92, 246, 0.3)',
      border: 'rgba(139, 92, 246, 0.5)',
    },
  },
  auto: {
    name: '智能适配',
    primary: '#3498DB',
    secondary: '#2C3E50',
    accent: '#F1C40F',
    background: `
      radial-gradient(ellipse at top left, rgba(52, 152, 219, 0.15) 0%, transparent 50%),
      radial-gradient(ellipse at top right, rgba(241, 196, 15, 0.12) 0%, transparent 50%),
      radial-gradient(ellipse at bottom left, rgba(231, 76, 60, 0.08) 0%, transparent 50%),
      linear-gradient(135deg, #0f1419 0%, #1a1f2e 25%, #2c3e50 50%, #34495e 75%, #1a1f2e 100%)
    `,
    description: '智能响应，融合蓝金红三色',
    features: {
      adaptive: true,
      smartResponse: true,
      balanced: true,
      intelligent: true,
    },
    effects: {
      glow: 'rgba(22, 93, 255, 0.3)',
      shadow: 'rgba(22, 93, 255, 0.2)',
      border: 'rgba(22, 93, 255, 0.4)',
    },
  },
};

export class ThemeService implements IThemeService {
  private currentTheme: ThemeStyle = 'auto';
  private colorMode: ColorMode = 'light';
  private displayMode: DisplayMode = 'dark';
  private brightness: number = 100;
  private subscribers: Array<(theme: ThemeStyle, config: ThemeConfig) => void> = [];

  constructor() {
    this.loadFromStorage();
    this.detectBrightness();
  }

  getCurrentTheme(): ThemeStyle {
    return this.currentTheme;
  }

  getThemeConfig(): ThemeConfig {
    const baseConfig = THEME_CONFIGS[this.currentTheme];

    // 根据颜色模式调整主题
    if (this.colorMode === 'low-saturation') {
      return {
        ...baseConfig,
        primary: this.adjustSaturation(baseConfig.primary),
        secondary: this.adjustSaturation(baseConfig.secondary),
        accent: this.adjustSaturation(baseConfig.accent),
      };
    }

    if (this.colorMode === 'dark') {
      return {
        ...baseConfig,
        primary: this.darkenColor(baseConfig.primary),
        secondary: this.darkenColor(baseConfig.secondary),
        accent: this.darkenColor(baseConfig.accent),
      };
    }

    return baseConfig;
  }

  switchTheme(theme: ThemeStyle): void {
    const oldTheme = this.currentTheme;
    this.currentTheme = theme;

    // 保存到本地存储
    if (typeof window !== 'undefined') {
      localStorage.setItem('yunxi-theme', theme);
    }

    // 更新CSS类
    this.updateCSSClasses();

    // 发送事件
    eventBus.emit(new ThemeChangedEvent(oldTheme, theme, 'ThemeService'));

    // 通知订阅者
    this.notifySubscribers();
  }

  toggleDarkMode(): void {
    this.displayMode = this.displayMode === 'light' ? 'dark' : 'light';

    if (typeof window !== 'undefined') {
      localStorage.setItem('yunxi-display-mode', this.displayMode);
    }

    this.updateCSSClasses();
    this.notifySubscribers();
  }

  getDisplayMode(): DisplayMode {
    return this.displayMode;
  }

  getBrightness(): number {
    return this.brightness;
  }

  detectBrightness(): void {
    if (typeof window === 'undefined') return;

    const hour = new Date().getHours();
    let detectedBrightness = 100;

    if (hour >= 22 || hour <= 6) {
      detectedBrightness = 20; // 夜间模式
    } else if (hour >= 18 || hour <= 8) {
      detectedBrightness = 50; // 黄昏/清晨
    }

    this.brightness = detectedBrightness;

    // 智能响应：亮度<30%时开启低饱和模式
    if (detectedBrightness < 30) {
      this.colorMode = 'low-saturation';
    } else if (detectedBrightness < 60) {
      this.colorMode = 'dark';
    } else {
      this.colorMode = 'light';
    }
  }

  subscribe(callback: (theme: ThemeStyle, config: ThemeConfig) => void): () => void {
    this.subscribers.push(callback);

    // 立即调用一次
    callback(this.currentTheme, this.getThemeConfig());

    // 返回取消订阅函数
    return () => {
      const index = this.subscribers.indexOf(callback);
      if (index > -1) {
        this.subscribers.splice(index, 1);
      }
    };
  }

  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;

    const savedTheme = localStorage.getItem('yunxi-theme') as ThemeStyle;
    if (savedTheme && THEME_CONFIGS[savedTheme]) {
      this.currentTheme = savedTheme;
    }

    const savedDisplayMode = localStorage.getItem('yunxi-display-mode') as DisplayMode;
    if (savedDisplayMode) {
      this.displayMode = savedDisplayMode;
    }
  }

  private updateCSSClasses(): void {
    if (typeof window === 'undefined') return;

    const body = document.body;

    // 移除旧的主题类
    body.classList.remove(
      'yunxi-theme-qidian',
      'yunxi-theme-fanqie',
      'yunxi-theme-xirang',
      'yunxi-theme-auto'
    );

    // 添加新的主题类
    body.classList.add(`yunxi-theme-${this.currentTheme}`);

    // 更新显示模式
    if (this.displayMode === 'dark') {
      body.classList.add('dark');
    } else {
      body.classList.remove('dark');
    }
  }

  private notifySubscribers(): void {
    const config = this.getThemeConfig();
    this.subscribers.forEach(callback => {
      try {
        callback(this.currentTheme, config);
      } catch (error) {
        console.error('Error in theme subscriber:', error);
      }
    });
  }

  private adjustSaturation(color: string): string {
    // 简化的饱和度调整实现
    return color;
  }

  private darkenColor(color: string): string {
    // 简化的颜色变暗实现
    return color;
  }
}
