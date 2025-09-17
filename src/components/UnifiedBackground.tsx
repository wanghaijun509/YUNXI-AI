/**
 * 云夕AI平台 - 简化版统一背景
 * 移除复杂动画，确保React 19兼容性
 */

'use client';

import React, { useState, useEffect } from 'react';

interface UnifiedBackgroundProps {
  className?: string;
}

const UnifiedBackground: React.FC<UnifiedBackgroundProps> = ({ className = '' }) => {
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });

  // 鼠标跟踪
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      setMousePosition({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className={`fixed inset-0 w-full h-full overflow-hidden ${className}`} style={{ zIndex: -5 }}>
      {/* 基础渐变层 - 深邃宇宙感 */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            linear-gradient(135deg, 
              rgba(15, 23, 42, 0.95) 0%,
              rgba(30, 41, 59, 0.9) 25%,
              rgba(51, 65, 85, 0.85) 50%,
              rgba(71, 85, 105, 0.8) 75%,
              rgba(100, 116, 139, 0.75) 100%
            ),
            radial-gradient(ellipse at center,
              rgba(59, 130, 246, 0.1) 0%,
              rgba(147, 51, 234, 0.08) 35%,
              rgba(239, 68, 68, 0.06) 70%,
              transparent 100%
            )
          `,
        }}
      />

      {/* 动态星云层 - 红金蓝紫四色融合 */}
      <div
        className="absolute inset-0 w-full h-full animate-pulse"
        style={{
          background: `
            radial-gradient(ellipse 800px 600px at 20% 30%, rgba(220, 20, 60, 0.15) 0%, transparent 50%),
            radial-gradient(ellipse 600px 800px at 80% 20%, rgba(255, 215, 0, 0.12) 0%, transparent 45%),
            radial-gradient(ellipse 700px 500px at 15% 80%, rgba(138, 43, 226, 0.18) 0%, transparent 55%),
            radial-gradient(ellipse 900px 700px at 85% 75%, rgba(30, 144, 255, 0.14) 0%, transparent 60%)
          `,
          animationDuration: '8s',
        }}
      />

      {/* 交互式光晕层 - 跟随鼠标 */}
      <div
        className="absolute inset-0 w-full h-full transition-all duration-1000 ease-out"
        style={{
          background: `
            radial-gradient(circle 500px at ${mousePosition.x}% ${mousePosition.y}%,
              rgba(255, 215, 0, 0.15) 0%,
              rgba(220, 20, 60, 0.12) 25%,
              rgba(138, 43, 226, 0.1) 50%,
              rgba(30, 144, 255, 0.08) 75%,
              transparent 100%
            )
          `,
        }}
      />

      {/* 精确光影层 - 更小范围的高亮效果 */}
      <div
        className="absolute inset-0 w-full h-full transition-all duration-500 ease-out"
        style={{
          background: `
            radial-gradient(circle 200px at ${mousePosition.x}% ${mousePosition.y}%,
              rgba(255, 255, 255, 0.12) 0%,
              rgba(255, 215, 0, 0.08) 50%,
              transparent 100%
            )
          `,
        }}
      />

      {/* 几何网格层 - 四色科技感 */}
      <div
        className="absolute inset-0 w-full h-full opacity-[0.03] animate-pulse"
        style={{
          background: `
            linear-gradient(90deg, rgba(220, 20, 60, 0.3) 1px, transparent 1px),
            linear-gradient(rgba(255, 215, 0, 0.3) 1px, transparent 1px),
            linear-gradient(45deg, rgba(138, 43, 226, 0.2) 1px, transparent 1px),
            linear-gradient(-45deg, rgba(30, 144, 255, 0.2) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px, 80px 80px, 160px 160px, 160px 160px',
          animationDuration: '12s',
        }}
      />

      {/* 旋转光环层 - 四色螺旋 */}
      <div
        className="absolute inset-0 w-full h-full opacity-[0.4] animate-spin-slow"
        style={{
          background: `
            conic-gradient(from 0deg at 50% 50%,
              rgba(220, 20, 60, 0.15) 0deg,
              rgba(255, 215, 0, 0.12) 90deg,
              rgba(138, 43, 226, 0.18) 180deg,
              rgba(30, 144, 255, 0.14) 270deg,
              rgba(220, 20, 60, 0.15) 360deg
            ),
            radial-gradient(circle at center,
              transparent 40%,
              rgba(255, 255, 255, 0.02) 41%,
              rgba(255, 255, 255, 0.02) 42%,
              transparent 43%
            )
          `,
          willChange: 'transform',
          transform: 'translateZ(0)', // 硬件加速
        }}
      />

      {/* 能量波纹层 - 四色扩散 */}
      <div
        className="absolute inset-0 w-full h-full animate-pulse"
        style={{
          background: `
            radial-gradient(circle 300px at 30% 40%, rgba(255, 215, 0, 0.1) 0%, transparent 70%),
            radial-gradient(circle 400px at 70% 60%, rgba(220, 20, 60, 0.08) 0%, transparent 65%),
            radial-gradient(circle 350px at 20% 70%, rgba(138, 43, 226, 0.12) 0%, transparent 75%),
            radial-gradient(circle 450px at 80% 30%, rgba(30, 144, 255, 0.09) 0%, transparent 68%)
          `,
          animationDuration: '6s',
        }}
      />

      {/* 顶层光泽效果 */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            linear-gradient(180deg,
              rgba(255, 255, 255, 0.02) 0%,
              transparent 20%,
              transparent 80%,
              rgba(0, 0, 0, 0.1) 100%
            )
          `,
        }}
      />

      {/* 边缘渐变遮罩 */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            radial-gradient(ellipse at center,
              transparent 0%,
              transparent 60%,
              rgba(15, 23, 42, 0.3) 80%,
              rgba(15, 23, 42, 0.6) 100%
            )
          `,
        }}
      />
    </div>
  );
};

export default UnifiedBackground;
