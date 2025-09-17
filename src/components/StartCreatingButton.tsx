/**
 * 云夕AI平台 - 简化版开始创作按钮
 * 移除复杂动画，确保React 19兼容性
 */

'use client';

import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface StartCreatingButtonProps {
  onClick?: () => void;
  className?: string;
}

const StartCreatingButton: React.FC<StartCreatingButtonProps> = ({
  onClick,
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      // 默认行为：跳转到工作台
      window.location.href = '/workspace';
    }
  };

  return (
    <div
      className={`relative group cursor-pointer transition-all duration-300 ease-out ${
        isHovered ? 'scale-105' : isPressed ? 'scale-95' : 'scale-100'
      } ${className}`}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
    >
      {/* 主按钮容器 */}
      <div className="relative w-80 h-20 rounded-3xl overflow-hidden">
        {/* 背景层 */}
        <div
          className="absolute inset-0 rounded-3xl"
          style={{
            background: `
              linear-gradient(135deg, 
                rgba(15, 15, 35, 0.95) 0%, 
                rgba(25, 25, 45, 0.9) 50%, 
                rgba(15, 15, 35, 0.95) 100%
              )
            `,
          }}
        />

        {/* 边框 - 恢复旋转效果 */}
        <div
          className={`absolute inset-0 rounded-3xl p-[3px] z-0 ${
            isHovered ? 'animate-border-spin' : ''
          }`}
          style={{
            background: isHovered
              ? 'conic-gradient(from 0deg, #DC143C, #FFD700, #1E90FF, #DC143C, #FFD700, #1E90FF, #DC143C)'
              : 'linear-gradient(135deg, #DC143C 0%, #FFD700 50%, #1E90FF 100%)',
            willChange: isHovered ? 'transform' : 'auto',
          }}
        >
          <div
            className={`w-full h-full rounded-3xl bg-gradient-to-br from-slate-900/80
            via-slate-800/70 to-slate-900/80 backdrop-blur-xl relative z-0`}
          />
        </div>

        {/* 按钮内容 */}
        <div className="relative flex items-center justify-center h-full z-20">
          {/* 左侧装饰图标 - 恢复旋转效果 */}
          <div className="absolute left-6 flex items-center gap-2 z-30">
            <div
              className={`w-14 h-14 rounded-full relative overflow-hidden transition-transform duration-500 ${
                isHovered ? 'rotate-180 animate-spin-slow' : ''
              }`}
              style={{
                background: isHovered
                  ? 'conic-gradient(from 0deg, #DC143C, #FFD700, #1E90FF, #DC143C, #FFD700, #1E90FF, #DC143C)'
                  : 'conic-gradient(from 0deg, #DC143C, #FFD700, #1E90FF, #DC143C)',
                willChange: isHovered ? 'transform' : 'auto',
              }}
            >
              <div className="absolute inset-[2px] rounded-full bg-slate-900/90 flex items-center justify-center">
                <div
                  className={`transition-all duration-500 ${
                    isHovered ? 'scale-125 rotate-180 animate-spin-slow' : 'scale-100'
                  }`}
                  style={{
                    willChange: isHovered ? 'transform' : 'auto',
                  }}
                >
                  <Sparkles size={24} className="text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* 中央文字 */}
          <div className="text-center relative z-30">
            <h3
              className="text-3xl font-black mb-1 relative z-50 text-white"
              style={{
                textShadow: `
                  0 0 10px rgba(255, 255, 255, 0.8),
                  0 0 20px rgba(220, 20, 60, 0.6),
                  0 0 30px rgba(255, 215, 0, 0.4),
                  2px 2px 4px rgba(0, 0, 0, 0.8)
                `,
                fontFamily: '"Microsoft YaHei", "PingFang SC", "Helvetica Neue", Arial, sans-serif',
              }}
            >
              开始创作
            </h3>
            <div
              className="text-sm font-medium text-gray-300 relative z-50"
              style={{
                textShadow: '1px 1px 2px rgba(0, 0, 0, 0.8)',
                fontFamily: '"Microsoft YaHei", "PingFang SC", "Helvetica Neue", Arial, sans-serif',
              }}
            >
              AI 助力无限创意
            </div>
          </div>
        </div>

        {/* 底部能量条 */}
        <div
          className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-4/5 h-1 rounded-full overflow-hidden z-15"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',
          }}
        >
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              isHovered ? 'w-full opacity-100' : 'w-1/3 opacity-60'
            }`}
            style={{
              background: 'linear-gradient(90deg, #DC143C 0%, #FFD700 50%, #1E90FF 100%)',
            }}
          />
        </div>

        {/* 顶部装饰线 */}
        <div
          className={`absolute top-2 left-1/2 transform -translate-x-1/2 w-1/2 h-0.5 rounded-full z-15 transition-all duration-500 ${
            isHovered ? 'opacity-100' : 'opacity-40'
          }`}
          style={{
            background: isHovered
              ? 'linear-gradient(90deg, #DC143C 0%, #FFD700 50%, #1E90FF 100%)'
              : 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
          }}
        />
      </div>
    </div>
  );
};

export default StartCreatingButton;
