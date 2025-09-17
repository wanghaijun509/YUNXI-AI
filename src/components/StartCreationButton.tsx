/**
 * 云夕AI平台 - 简化版开始创作按钮
 * 移除复杂动画，确保React 19兼容性
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Star } from 'lucide-react';

interface StartCreationButtonProps {
  className?: string;
}

const StartCreationButton: React.FC<StartCreationButtonProps> = ({ className = '' }) => {
  const [realTimeData, setRealTimeData] = useState({
    todayCreations: 1247,
    activeUsers: 8932,
    totalWords: 2847392,
    satisfaction: 4.8,
  });

  const [isHovered, setIsHovered] = useState(false);

  // 模拟实时数据更新
  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeData(prev => ({
        todayCreations: prev.todayCreations + Math.floor(Math.random() * 3),
        activeUsers: prev.activeUsers + Math.floor(Math.random() * 5) - 2,
        totalWords: prev.totalWords + Math.floor(Math.random() * 100),
        satisfaction: Math.max(4.5, Math.min(5.0, prev.satisfaction + (Math.random() - 0.5) * 0.1)),
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleMainButtonClick = () => {
    // 直接跳转到工作台
    window.location.href = '/workspace';
  };

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {/* 实时数据展示 */}
      <div
        className="mb-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-center opacity-0 translate-y-5 animate-fade-in-up"
        style={{
          animationDelay: '0.3s',
          animationDuration: '0.6s',
          animationFillMode: 'forwards',
        }}
      >
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="text-2xl font-bold text-white">
            {realTimeData.todayCreations.toLocaleString()}
          </div>
          <div className="text-white/80 text-sm">今日创作</div>
        </div>
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="text-2xl font-bold text-white">
            {realTimeData.activeUsers.toLocaleString()}
          </div>
          <div className="text-white/80 text-sm">在线用户</div>
        </div>
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="text-2xl font-bold text-white">
            {(realTimeData.totalWords / 10000).toFixed(1)}万
          </div>
          <div className="text-white/80 text-sm">总字数</div>
        </div>
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="text-2xl font-bold text-white flex items-center justify-center gap-1">
            {realTimeData.satisfaction}
            <Star size={16} className="text-yellow-400 fill-current" />
          </div>
          <div className="text-white/80 text-sm">用户评分</div>
        </div>
      </div>

      {/* 主按钮 */}
      <button
        onClick={handleMainButtonClick}
        className={`relative group transition-all duration-300 ${
          isHovered ? 'scale-105' : 'scale-100'
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div
          className={`relative px-12 py-6 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800
          rounded-2xl shadow-2xl overflow-hidden`}
        >
          {/* 动态光效 */}
          <div
            className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-2000 ${
              isHovered ? 'translate-x-full' : '-translate-x-full'
            }`}
          />

          {/* 按钮内容 */}
          <div className="relative z-10 flex items-center gap-4">
            <div className={`transition-transform duration-1000 ${isHovered ? 'rotate-180' : ''}`}>
              <Sparkles className="text-white" size={32} />
            </div>

            <div className="text-left">
              <div className="text-white text-2xl font-bold">开始创作</div>
              <div className="text-white/90 text-sm">免费体验，无需注册</div>
            </div>

            <div className={`transition-transform duration-500 ${isHovered ? 'translate-x-1' : ''}`}>
              <ArrowRight className="text-white" size={24} />
            </div>
          </div>
        </div>

        {/* 悬浮粒子效果 */}
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className={`absolute w-1 h-1 bg-white rounded-full transition-all duration-1000 ${
                isHovered ? 'opacity-100 -translate-y-8' : 'opacity-0'
              }`}
              style={{
                left: `${10 + i * 10}%`,
                top: '100%',
                transitionDelay: `${i * 100}ms`,
              }}
            />
          ))}
        </div>
      </button>
    </div>
  );
};

export default StartCreationButton;
