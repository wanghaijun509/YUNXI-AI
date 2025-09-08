/**
 * 云夕AI平台 - 统一背景组件
 * 为所有模块提供与主页面一致的背景效果
 */

'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface UnifiedBackgroundProps {
  className?: string;
}

export const UnifiedBackground: React.FC<UnifiedBackgroundProps> = ({ className = '' }) => {
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (typeof window !== 'undefined' && containerRef.current) {
        // 关键修复：使用容器的getBoundingClientRect获取精确坐标
        const rect = containerRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        setMousePosition({
          x: Math.max(0, Math.min(100, x)), // 确保在0-100范围内
          y: Math.max(0, Math.min(100, y)), // 确保在0-100范围内
        });
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      return () => window.removeEventListener('mousemove', handleMouseMove);
    }
  }, []);

  return (
    <div ref={containerRef} className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* 主背景层 - 深邃星空基调 */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            radial-gradient(ellipse at center, #0a0f1c 0%, #000510 100%),
            linear-gradient(135deg, #0d1421 0%, #000000 100%)
          `,
        }}
      />

      {/* 动态星云层 - 红金蓝紫四色融合 */}
      <motion.div
        className="absolute inset-0 w-full h-full"
        animate={{
          background: [
            `
              radial-gradient(ellipse 800px 600px at 20% 30%, rgba(220, 20, 60, 0.15) 0%, transparent 50%),
              radial-gradient(ellipse 600px 800px at 80% 20%, rgba(255, 215, 0, 0.12) 0%, transparent 45%),
              radial-gradient(ellipse 700px 500px at 15% 80%, rgba(138, 43, 226, 0.18) 0%, transparent 55%),
              radial-gradient(ellipse 900px 700px at 85% 75%, rgba(30, 144, 255, 0.14) 0%, transparent 60%)
            `,
            `
              radial-gradient(ellipse 900px 700px at 25% 25%, rgba(220, 20, 60, 0.18) 0%, transparent 55%),
              radial-gradient(ellipse 700px 900px at 75% 15%, rgba(255, 215, 0, 0.15) 0%, transparent 50%),
              radial-gradient(ellipse 800px 600px at 10% 85%, rgba(138, 43, 226, 0.16) 0%, transparent 60%),
              radial-gradient(ellipse 1000px 800px at 90% 80%, rgba(30, 144, 255, 0.12) 0%, transparent 65%)
            `,
            `
              radial-gradient(ellipse 700px 900px at 30% 20%, rgba(220, 20, 60, 0.12) 0%, transparent 50%),
              radial-gradient(ellipse 800px 600px at 70% 25%, rgba(255, 215, 0, 0.18) 0%, transparent 55%),
              radial-gradient(ellipse 600px 800px at 20% 75%, rgba(138, 43, 226, 0.14) 0%, transparent 50%),
              radial-gradient(ellipse 900px 700px at 80% 85%, rgba(30, 144, 255, 0.16) 0%, transparent 60%)
            `,
          ],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* 交互式光晕层 - 跟随鼠标 - 增强版 */}
      <motion.div
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            radial-gradient(circle 500px at ${mousePosition.x}% ${mousePosition.y}%,
              rgba(255, 215, 0, 0.15) 0%,
              rgba(220, 20, 60, 0.12) 20%,
              rgba(138, 43, 226, 0.10) 40%,
              rgba(30, 144, 255, 0.08) 60%,
              rgba(255, 255, 255, 0.05) 80%,
              transparent 100%)
          `,
        }}
        transition={{ type: 'spring', stiffness: 60, damping: 25 }}
      />

      {/* 额外的精确光影层 - 更小范围的高亮效果 */}
      <motion.div
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            radial-gradient(circle 200px at ${mousePosition.x}% ${mousePosition.y}%,
              rgba(255, 255, 255, 0.12) 0%,
              rgba(255, 215, 0, 0.08) 30%,
              rgba(220, 20, 60, 0.06) 60%,
              transparent 100%)
          `,
        }}
        transition={{ type: 'spring', stiffness: 80, damping: 20 }}
      />

      {/* 高端几何网格层 - 四色科技感 */}
      <motion.div
        className="absolute inset-0 w-full h-full opacity-[0.03]"
        animate={{
          backgroundPosition: ['0px 0px', '60px 60px', '0px 0px'],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'linear',
        }}
        style={{
          backgroundImage: `
            linear-gradient(0deg, rgba(255, 215, 0, 0.4) 1px, transparent 1px),
            linear-gradient(90deg, rgba(220, 20, 60, 0.3) 1px, transparent 1px),
            linear-gradient(45deg, rgba(138, 43, 226, 0.2) 1px, transparent 1px),
            linear-gradient(-45deg, rgba(30, 144, 255, 0.2) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px, 80px 80px, 160px 160px, 160px 160px',
        }}
      />

      {/* 旋转光环层 - 四色螺旋 */}
      <motion.div
        className="absolute inset-0 w-full h-full opacity-[0.4]"
        animate={{
          rotate: [0, 360],
        }}
        transition={{
          duration: 60,
          repeat: Infinity,
          ease: 'linear',
        }}
        style={{
          background: `
            conic-gradient(from 0deg at 25% 25%,
              transparent 0deg,
              rgba(255, 215, 0, 0.08) 45deg,
              transparent 90deg,
              rgba(220, 20, 60, 0.06) 135deg,
              transparent 180deg,
              rgba(138, 43, 226, 0.05) 225deg,
              transparent 270deg,
              rgba(30, 144, 255, 0.04) 315deg,
              transparent 360deg),
            conic-gradient(from 180deg at 75% 75%,
              transparent 0deg,
              rgba(30, 144, 255, 0.06) 60deg,
              transparent 120deg,
              rgba(138, 43, 226, 0.05) 180deg,
              transparent 240deg,
              rgba(220, 20, 60, 0.04) 300deg,
              transparent 360deg)
          `,
        }}
      />

      {/* 能量波纹层 - 四色扩散 */}
      <motion.div
        className="absolute inset-0 w-full h-full"
        animate={{
          background: [
            `
              radial-gradient(circle 300px at 30% 40%, rgba(255, 215, 0, 0.1) 0%, transparent 70%),
              radial-gradient(circle 400px at 70% 60%, rgba(220, 20, 60, 0.08) 0%, transparent 70%),
              radial-gradient(circle 350px at 20% 80%, rgba(138, 43, 226, 0.09) 0%, transparent 70%),
              radial-gradient(circle 450px at 80% 20%, rgba(30, 144, 255, 0.07) 0%, transparent 70%)
            `,
            `
              radial-gradient(circle 500px at 35% 45%, rgba(255, 215, 0, 0.12) 0%, transparent 70%),
              radial-gradient(circle 300px at 65% 55%, rgba(220, 20, 60, 0.1) 0%, transparent 70%),
              radial-gradient(circle 400px at 25% 75%, rgba(138, 43, 226, 0.08) 0%, transparent 70%),
              radial-gradient(circle 350px at 75% 25%, rgba(30, 144, 255, 0.09) 0%, transparent 70%)
            `,
          ],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* 内容可读性遮罩 - 确保文字清晰 */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            linear-gradient(180deg,
              rgba(5, 10, 20, 0.3) 0%,
              rgba(5, 10, 20, 0.1) 15%,
              transparent 25%,
              transparent 75%,
              rgba(5, 10, 20, 0.1) 85%,
              rgba(5, 10, 20, 0.3) 100%),
            radial-gradient(ellipse at center,
              transparent 40%,
              rgba(5, 10, 20, 0.08) 80%)
          `,
        }}
      />

      {/* 顶层光效增强 - 四色边缘光晕 */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{
          background: `
            linear-gradient(0deg, rgba(255, 215, 0, 0.05) 0%, transparent 20%),
            linear-gradient(90deg, rgba(220, 20, 60, 0.04) 0%, transparent 20%),
            linear-gradient(180deg, rgba(138, 43, 226, 0.06) 0%, transparent 20%),
            linear-gradient(270deg, rgba(30, 144, 255, 0.05) 0%, transparent 20%)
          `,
        }}
      />
    </div>
  );
};

export default UnifiedBackground;
