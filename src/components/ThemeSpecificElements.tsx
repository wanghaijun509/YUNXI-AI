/**
 * 云夕AI平台 - 简化版主题特定元素
 * 移除复杂动画，确保React 19兼容性
 */

'use client';

import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Cpu } from 'lucide-react';

interface ThemeSpecificElementsProps {
  className?: string;
}

const ThemeSpecificElements: React.FC<ThemeSpecificElementsProps> = ({ className = '' }) => {
  const [currentTheme, setCurrentTheme] = useState<'qidian' | 'fanqie' | 'xirang' | 'auto'>('auto');

  // 起点风格：专业数据可视化
  const QidianElements = () => (
    <div className="absolute inset-0 pointer-events-none">
      {/* 数据进度条 */}
      <div
        className="absolute top-20 left-8 opacity-0 -translate-x-12 animate-fade-in-right"
        style={{
          animationDelay: '0.5s',
          animationDuration: '1s',
          animationFillMode: 'forwards',
        }}
      >
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-orange-400/30">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 size={16} className="text-orange-400" />
            <span className="text-white text-sm font-medium">创作数据</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-white/80">
              <span>今日完成</span>
              <span>78%</span>
            </div>
            <div className="w-32 h-2 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full transition-all duration-2000 ease-out"
                style={{ width: '78%' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 统计图表 */}
      <div
        className="absolute bottom-32 right-8 opacity-0 scale-80 animate-fade-in-scale"
        style={{
          animationDelay: '1s',
          animationDuration: '1s',
          animationFillMode: 'forwards',
        }}
      >
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-orange-400/30">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} className="text-orange-400" />
            <span className="text-white text-sm font-medium">趋势分析</span>
          </div>
          <div className="flex items-end gap-1 h-12">
            {[40, 65, 45, 80, 60, 90, 75].map((height, i) => (
              <div
                key={i}
                className="w-2 bg-gradient-to-t from-orange-600 to-orange-400 rounded-t transition-all duration-500 ease-out"
                style={{ 
                  height: `${height}%`,
                  transitionDelay: `${1.5 + i * 0.1}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // 番茄风格：简洁几何元素
  const FanqieElements = () => (
    <div className="absolute inset-0 pointer-events-none">
      {/* 简洁图形 */}
      <div
        className="absolute top-1/4 left-12 opacity-0 -rotate-90 animate-fade-in-rotate"
        style={{
          animationDelay: '0.3s',
          animationDuration: '1s',
          animationFillMode: 'forwards',
        }}
      >
        <div className="w-16 h-16 bg-red-500 rounded-lg transform rotate-45 shadow-lg shadow-red-500/30" />
      </div>

      <div
        className="absolute top-2/3 right-16 opacity-0 scale-0 animate-fade-in-scale"
        style={{
          animationDelay: '0.6s',
          animationDuration: '0.8s',
          animationFillMode: 'forwards',
        }}
      >
        <div className="w-12 h-12 bg-white rounded-full shadow-lg shadow-white/30" />
      </div>

      <div
        className="absolute bottom-1/4 left-1/3 opacity-0 translate-y-12 animate-fade-in-up"
        style={{
          animationDelay: '0.9s',
          animationDuration: '1s',
          animationFillMode: 'forwards',
        }}
      >
        <div className="w-6 h-20 bg-red-400 rounded-full shadow-lg shadow-red-400/30" />
      </div>

      {/* 高对比度装饰线 */}
      <div
        className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white to-transparent scale-x-0 animate-scale-x"
        style={{
          animationDelay: '1.2s',
          animationDuration: '2s',
          animationFillMode: 'forwards',
        }}
      />
    </div>
  );

  // 息壤风格：科技全息效果
  const XirangElements = () => (
    <div className="absolute inset-0 pointer-events-none">
      {/* 全息边框 */}
      <div className="absolute top-16 right-16 w-40 h-40 opacity-0 animate-fade-in animate-spin-reverse">
        <div className="w-full h-full border-2 border-purple-400/50 rounded-lg relative">
          <div className="absolute inset-4 border border-purple-300/30 rounded transform rotate-45" />
          <div className="absolute inset-8 border border-purple-500/40 rounded-full" />
          <div className="absolute inset-0 border-2 border-purple-400 rounded-lg animate-pulse" />
        </div>
      </div>

      {/* 几何图形网格 */}
      <div
        className="absolute bottom-20 left-16 w-32 h-32 opacity-0 animate-fade-in"
        style={{
          animationDelay: '0.5s',
          animationDuration: '1s',
          animationFillMode: 'forwards',
        }}
      >
        <div className="w-full h-full border-2 border-purple-400/40 relative">
          <div className="absolute inset-4 border border-purple-300/30 transform rotate-45" />
          <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-purple-400 rounded-full transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
        </div>
      </div>

      {/* 发光线条 */}
      <div
        className="absolute top-1/3 left-0 w-full h-px animate-pulse"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.8), transparent)',
          boxShadow: '0 0 10px rgba(139, 92, 246, 0.5)',
        }}
      />

      <div
        className="absolute top-0 left-2/3 w-px h-full animate-pulse"
        style={{
          background: 'linear-gradient(180deg, transparent, rgba(139, 92, 246, 0.8), transparent)',
          boxShadow: '0 0 10px rgba(139, 92, 246, 0.5)',
        }}
      />
    </div>
  );

  // 智能适配：混合效果
  const AutoElements = () => (
    <div className="absolute inset-0 pointer-events-none">
      {/* 智能指示器 */}
      <div
        className="absolute top-24 left-1/4 opacity-0 -translate-y-5 animate-fade-in-up"
        style={{
          animationDelay: '0.5s',
          animationDuration: '1s',
          animationFillMode: 'forwards',
        }}
      >
        <div className="bg-white/10 backdrop-blur-sm rounded-full p-3 border border-blue-400/30">
          <div className="animate-spin-slow">
            <Cpu size={24} className="text-blue-400" />
          </div>
        </div>
      </div>

      {/* 适应性装饰 */}
      <div
        className="absolute bottom-1/3 right-1/4 w-24 h-24 opacity-0 scale-0 animate-fade-in-scale"
        style={{
          animationDelay: '1s',
          animationDuration: '1s',
          animationFillMode: 'forwards',
        }}
      >
        <div className="w-full h-full border-2 border-blue-400/40 rounded-full relative">
          <div className="absolute inset-2 border border-yellow-400/40 rounded-full animate-spin-reverse" />
          <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-gradient-to-r from-blue-400 to-yellow-400 rounded-full transform -translate-x-1/2 -translate-y-1/2" />
        </div>
      </div>
    </div>
  );

  // 根据当前主题渲染对应元素
  const renderThemeElements = () => {
    switch (currentTheme) {
      case 'qidian':
        return <QidianElements />;
      case 'fanqie':
        return <FanqieElements />;
      case 'xirang':
        return <XirangElements />;
      case 'auto':
      default:
        return <AutoElements />;
    }
  };

  // 自动检测主题（简化版）
  useEffect(() => {
    const detectTheme = () => {
      const hour = new Date().getHours();
      if (hour >= 6 && hour < 12) {
        setCurrentTheme('qidian');
      } else if (hour >= 12 && hour < 18) {
        setCurrentTheme('fanqie');
      } else if (hour >= 18 && hour < 24) {
        setCurrentTheme('xirang');
      } else {
        setCurrentTheme('auto');
      }
    };

    detectTheme();
    const interval = setInterval(detectTheme, 60000); // 每分钟检查一次

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`absolute inset-0 pointer-events-none ${className}`}>
      <div
        key={currentTheme}
        className="opacity-0 animate-fade-in"
        style={{
          animationDuration: '1s',
          animationFillMode: 'forwards',
        }}
      >
        {renderThemeElements()}
      </div>
    </div>
  );
};

export default ThemeSpecificElements;
