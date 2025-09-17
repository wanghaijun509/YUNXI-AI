/**
 * 云夕AI平台 - 3D Slogan交互组件
 * 立体字 + 动态注释 + 碎裂重组动画
 */

'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Zap, BookOpen, Users, Clock, TrendingUp } from 'lucide-react';

// 功能图标配置
const FEATURE_ICONS = [
  { icon: BookOpen, label: '大纲', color: '#FF6B35', delay: 0 },
  { icon: Users, label: '人物', color: '#4ECDC4', delay: 0.1 },
  { icon: Zap, label: '剧情', color: '#45B7D1', delay: 0.2 },
  { icon: Sparkles, label: '对话', color: '#96CEB4', delay: 0.3 },
  { icon: Clock, label: '节奏', color: '#FFEAA7', delay: 0.4 },
  { icon: TrendingUp, label: '优化', color: '#DDA0DD', delay: 0.5 },
];

// 动态注释配置
const DYNAMIC_ANNOTATIONS = [
  { text: '3分钟出大纲', subtext: '智能构思，快速成型', icon: Clock },
  { text: '1小时写3章', subtext: 'AI辅助，高效创作', icon: Zap },
  { text: '零基础上手', subtext: '新手友好，简单易用', icon: Users },
  { text: '质量有保障', subtext: '专业算法，内容优质', icon: TrendingUp },
];

interface InteractiveSloganProps {
  className?: string;
  onFeatureClick?: (feature: string) => void;
}

export const InteractiveSlogan: React.FC<InteractiveSloganProps> = ({
  className = '',
  onFeatureClick,
}) => {
  const [isShattered, setIsShattered] = useState(false);
  const [currentAnnotation, setCurrentAnnotation] = useState(0);
  const [showFeatureIcons, setShowFeatureIcons] = useState(false);
  const sloganRef = useRef<HTMLDivElement>(null);

  // 切换注释
  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAnnotation(prev => (prev + 1) % DYNAMIC_ANNOTATIONS.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // 处理点击碎裂动画
  const handleSloganClick = () => {
    setIsShattered(true);
    setShowFeatureIcons(true);

    // 2秒后重组
    setTimeout(() => {
      setIsShattered(false);
    }, 2000);

    // 3秒后隐藏功能图标
    setTimeout(() => {
      setShowFeatureIcons(false);
    }, 4000);
  };

  // 处理功能图标点击
  const handleFeatureIconClick = (feature: string) => {
    onFeatureClick?.(feature);
  };

  const annotation = DYNAMIC_ANNOTATIONS[currentAnnotation];
  const AnnotationIcon = annotation.icon;

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      {/* 主标题区域 */}
      <div className="relative mb-8">
        {/* 3D立体字效果 */}
        <div
          ref={sloganRef}
          onClick={handleSloganClick}
          className="relative cursor-pointer select-none"
        >
          {/* 阴影层 */}
          <div
            className={`absolute inset-0 text-6xl md:text-8xl font-black text-black/20
              transform translate-x-2 translate-y-2`}
            style={{
              fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
              textShadow: '4px 4px 8px rgba(0,0,0,0.3)',
            }}
          >
            云夕AI
          </div>

          {/* 主文字层 */}
          <div
            className={`relative text-6xl md:text-8xl font-black bg-gradient-to-r
              from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent`}
            style={{
              fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
              textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
            }}
          >
            云夕AI
          </div>

          {/* 光效层 */}
          <div
            className={`absolute inset-0 text-6xl md:text-8xl font-black bg-gradient-to-r
              from-white/30 to-transparent bg-clip-text text-transparent`}
            style={{
              fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
            }}
          >
            云夕AI
          </div>
        </div>

        {/* 碎裂效果粒子 */}
        <AnimatePresence>
          {isShattered && (
            <div className="absolute inset-0 pointer-events-none">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* 动态注释区域 */}
      <div
        className="relative h-20 flex flex-col items-center justify-center"
        key={currentAnnotation}
      >
        <div className="flex items-center gap-3 mb-2">
          <div
            className="p-2 rounded-full bg-white/20 backdrop-blur-sm"
          >
            <AnnotationIcon className="text-white" size={20} />
          </div>
          <span className="text-2xl md:text-3xl font-bold text-white">{annotation.text}</span>
        </div>
        <span className="text-lg text-white/80 font-medium">{annotation.subtext}</span>
      </div>

      {/* 功能图标散落效果 */}
      <AnimatePresence>
        {showFeatureIcons && (
          <div className="absolute inset-0 pointer-events-none">
            {FEATURE_ICONS.map((feature, index) => {
              const IconComponent = feature.icon;
              const angle = (index / FEATURE_ICONS.length) * 2 * Math.PI;
              const radius = 200;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;

              return (
                <div
                  key={feature.label}
                  className="absolute pointer-events-auto cursor-pointer"
                  style={{
                    transform: `translate(calc(50% + ${x}px), calc(50% + ${y}px))`,
                  }}
                  onClick={() => handleFeatureIconClick(feature.label)}
                >
                  <div
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/90
                      backdrop-blur-sm shadow-lg border border-white/50`}
                    style={{ borderColor: feature.color }}
                  >
                    <IconComponent size={32} style={{ color: feature.color }} />
                    <span className="text-sm font-bold" style={{ color: feature.color }}>
                      {feature.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* 点击提示 */}
      <div
        className="absolute -bottom-16 text-white/60 text-sm font-medium"
      >
        点击体验功能展示 ✨
      </div>
    </div>
  );
};

export default InteractiveSlogan;
