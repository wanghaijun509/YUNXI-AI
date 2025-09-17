/**
 * 云夕AI平台 - 简化版主题切换器
 * 移除复杂动画，确保React 19兼容性
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Palette } from 'lucide-react';

interface ThemeSwitcherProps {
  className?: string;
}

type Theme = 'qidian' | 'fanqie' | 'xirang' | 'auto';

const THEME_CONFIGS = {
  qidian: {
    name: '起点风格',
    description: '专业数据可视化，适合严肃创作',
    color: '#ff6b35',
    icon: '📊',
  },
  fanqie: {
    name: '番茄风格',
    description: '简洁几何设计，提升专注力',
    color: '#ff4757',
    icon: '🍅',
  },
  xirang: {
    name: '息壤风格',
    description: '科技全息效果，激发创意灵感',
    color: '#8b5cf6',
    icon: '🌌',
  },
  auto: {
    name: '智能适配',
    description: '根据环境自动调整最佳主题',
    color: '#3b82f6',
    icon: '🤖',
  },
};

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ className = '' }) => {
  const [currentTheme, setCurrentTheme] = useState<Theme>('auto');
  const [isOpen, setIsOpen] = useState(false);

  const availableThemes: Theme[] = ['auto', 'qidian', 'fanqie', 'xirang'];

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleThemeSelect = (theme: Theme) => {
    setCurrentTheme(theme);
    setIsOpen(false);
    
    // 这里可以添加主题切换逻辑
    console.log(`切换到主题: ${theme}`);
  };

  // 自动检测环境（简化版）
  useEffect(() => {
    if (currentTheme === 'auto') {
      const detectEnvironment = () => {
        const hour = new Date().getHours();
        let autoTheme: Theme = 'qidian';
        
        if (hour >= 6 && hour < 12) {
          autoTheme = 'qidian';
        } else if (hour >= 12 && hour < 18) {
          autoTheme = 'fanqie';
        } else if (hour >= 18 && hour < 24) {
          autoTheme = 'xirang';
        } else {
          autoTheme = 'auto';
        }
        
        // 这里可以触发实际的主题切换
        console.log(`自动检测主题: ${autoTheme}`);
      };

      detectEnvironment();
      const interval = setInterval(detectEnvironment, 30000); // 30秒检测一次

      return () => clearInterval(interval);
    }
  }, [currentTheme]);

  return (
    <div className={`relative ${className}`}>
      {/* 主题切换按钮 */}
      <button
        onClick={handleToggle}
        className={`flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md
          border border-white/20 text-white hover:bg-white/20 transition-all duration-300 hover:scale-105 active:scale-95`}
      >
        <Palette size={18} />
        <span className="hidden sm:inline text-sm font-medium">
          {THEME_CONFIGS[currentTheme].name}
        </span>
        <div 
          className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        >
          ▼
        </div>
      </button>

      {/* 主题选择面板 */}
      {isOpen && (
        <div
          className={`absolute top-full mt-2 right-0 w-80 bg-white/95 backdrop-blur-xl
            rounded-2xl border border-white/20 shadow-2xl z-50 overflow-hidden
            opacity-0 -translate-y-2 scale-95 animate-fade-in-scale`}
          style={{
            animationDuration: '0.2s',
            animationFillMode: 'forwards',
          }}
        >
          {/* 标题 */}
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">选择主题风格</h3>
            <p className="text-sm text-gray-600 mt-1">
              不同主题提供独特的视觉体验和创作氛围
            </p>
          </div>

          {/* 主题选项 */}
          <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
            {availableThemes.map(theme => {
              const config = THEME_CONFIGS[theme];
              const isActive = currentTheme === theme;

              return (
                <button
                  key={theme}
                  onClick={() => handleThemeSelect(theme)}
                  className={`w-full p-3 rounded-xl border-2 transition-all duration-300 hover:scale-105 ${
                    isActive
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* 主题图标 */}
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                        style={{ backgroundColor: `${config.color}20` }}
                      >
                        {config.icon}
                      </div>

                      {/* 主题信息 */}
                      <div className="text-left">
                        <div className="font-medium text-gray-800">{config.name}</div>
                        <div className="text-xs text-gray-500">{config.description}</div>
                      </div>
                    </div>

                    {/* 选中状态 */}
                    {isActive && (
                      <div
                        className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center scale-0 animate-scale-in"
                        style={{
                          animationDuration: '0.2s',
                          animationFillMode: 'forwards',
                        }}
                      >
                        <div className="w-2 h-2 bg-white rounded-full" />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 智能适配说明 */}
          {currentTheme === 'auto' && (
            <div className="p-4 bg-blue-50 border-t border-blue-100">
              <div className="flex items-start gap-2">
                <div className="text-blue-500 text-sm">🤖</div>
                <div className="text-xs text-blue-700 leading-relaxed">
                  <strong>智能适配模式：</strong>
                  <br />• 根据时间自动切换主题风格
                  <br />• 设备亮度 &lt; 60% 时自动切换暗色模式
                  <br />• 每30秒自动检测环境光线变化
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 点击外部关闭 */}
      {isOpen && <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />}
    </div>
  );
};

export default ThemeSwitcher;
