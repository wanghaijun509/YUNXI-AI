'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Sparkles } from 'lucide-react';

// 动画常量
const GRADIENT_ANIMATIONS = {
  frame1: `radial-gradient(ellipse at 30% 30%, rgba(220, 20, 60, 0.2) 0%, transparent 50%),
           radial-gradient(ellipse at 70% 70%, rgba(255, 215, 0, 0.15) 0%, transparent 50%),
           radial-gradient(ellipse at 50% 90%, rgba(30, 144, 255, 0.1) 0%, transparent 50%)`,
  frame2: `radial-gradient(ellipse at 70% 30%, rgba(255, 215, 0, 0.2) 0%, transparent 50%),
           radial-gradient(ellipse at 30% 70%, rgba(30, 144, 255, 0.15) 0%, transparent 50%),
           radial-gradient(ellipse at 90% 50%, rgba(220, 20, 60, 0.1) 0%, transparent 50%)`,
  frame3: `radial-gradient(ellipse at 50% 10%, rgba(30, 144, 255, 0.2) 0%, transparent 50%),
           radial-gradient(ellipse at 10% 50%, rgba(220, 20, 60, 0.15) 0%, transparent 50%),
           radial-gradient(ellipse at 70% 30%, rgba(255, 215, 0, 0.1) 0%, transparent 50%)`,
  frame4: `radial-gradient(ellipse at 30% 30%, rgba(220, 20, 60, 0.2) 0%, transparent 50%),
           radial-gradient(ellipse at 70% 70%, rgba(255, 215, 0, 0.15) 0%, transparent 50%),
           radial-gradient(ellipse at 50% 90%, rgba(30, 144, 255, 0.1) 0%, transparent 50%)`,
};

const SHADOW_ANIMATIONS = {
  frame1: '0 0 40px rgba(220, 20, 60, 0.4), 0 0 80px rgba(255, 215, 0, 0.3), 0 0 120px rgba(30, 144, 255, 0.2)',
  frame2: '0 0 60px rgba(255, 215, 0, 0.5), 0 0 100px rgba(30, 144, 255, 0.4), 0 0 140px rgba(220, 20, 60, 0.3)',
  frame3: '0 0 50px rgba(30, 144, 255, 0.4), 0 0 90px rgba(220, 20, 60, 0.3), 0 0 130px rgba(255, 215, 0, 0.2)',
  frame4: '0 0 40px rgba(220, 20, 60, 0.4), 0 0 80px rgba(255, 215, 0, 0.3), 0 0 120px rgba(30, 144, 255, 0.2)',
};

const TEXT_SHADOWS = {
  hover: '0 0 30px rgba(255, 255, 255, 0.8), 0 0 20px rgba(220, 20, 60, 0.6), 0 0 15px rgba(255, 215, 0, 0.5)',
  normal: '0 0 10px rgba(255, 255, 255, 0.3)',
  animation: {
    frame1: '0 0 30px rgba(255, 255, 255, 0.8), 0 0 20px rgba(220, 20, 60, 0.6), 0 0 15px rgba(255, 215, 0, 0.5)',
    frame2: '0 0 30px rgba(255, 255, 255, 0.8), 0 0 20px rgba(255, 215, 0, 0.6), 0 0 15px rgba(30, 144, 255, 0.5)',
    frame3: '0 0 30px rgba(255, 255, 255, 0.8), 0 0 20px rgba(30, 144, 255, 0.6), 0 0 15px rgba(220, 20, 60, 0.5)',
    frame4: '0 0 30px rgba(255, 255, 255, 0.8), 0 0 20px rgba(220, 20, 60, 0.6), 0 0 15px rgba(255, 215, 0, 0.5)',
  },
};

const STAR_ANIMATIONS = {
  frame1: `radial-gradient(circle 2px at 20% 30%, rgba(255, 215, 0, 0.8) 0%, transparent 50%),
           radial-gradient(circle 1px at 80% 20%, rgba(220, 20, 60, 0.6) 0%, transparent 50%),
           radial-gradient(circle 1.5px at 60% 80%, rgba(30, 144, 255, 0.7) 0%, transparent 50%)`,
  frame2: `radial-gradient(circle 1.5px at 30% 70%, rgba(30, 144, 255, 0.8) 0%, transparent 50%),
           radial-gradient(circle 2px at 70% 40%, rgba(255, 215, 0, 0.6) 0%, transparent 50%),
           radial-gradient(circle 1px at 40% 20%, rgba(220, 20, 60, 0.7) 0%, transparent 50%)`,
  frame3: `radial-gradient(circle 1px at 80% 70%, rgba(220, 20, 60, 0.8) 0%, transparent 50%),
           radial-gradient(circle 1.5px at 20% 60%, rgba(30, 144, 255, 0.6) 0%, transparent 50%),
           radial-gradient(circle 2px at 50% 30%, rgba(255, 215, 0, 0.7) 0%, transparent 50%)`,
  frame4: `radial-gradient(circle 2px at 20% 30%, rgba(255, 215, 0, 0.8) 0%, transparent 50%),
           radial-gradient(circle 1px at 80% 20%, rgba(220, 20, 60, 0.6) 0%, transparent 50%),
           radial-gradient(circle 1.5px at 60% 80%, rgba(30, 144, 255, 0.7) 0%, transparent 50%)`,
};

// 超级高级感开始创作按钮组件
const StartCreatingButton: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [, setIsPressed] = useState(false);
  const router = useRouter();

  // 点击跳转到工作台
  const handleClick = () => {
    router.push('/workspace');
  };

  return (
    <motion.div
      className="relative group cursor-pointer"
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      {/* 注意：移除了快速闪烁的外层光环效果 */}

      {/* 主按钮容器 */}
      <div className="relative w-80 h-20 rounded-3xl overflow-hidden">
        {/* 动态背景层 */}
        <motion.div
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

        {/* 动态边框 */}
        <motion.div
          className="absolute inset-0 rounded-3xl p-[3px] z-0"
          style={{
            background: isHovered
              ? 'conic-gradient(from 0deg, #DC143C, #FFD700, #1E90FF, #DC143C, #FFD700, #1E90FF, #DC143C)'
              : 'linear-gradient(135deg, #DC143C 0%, #FFD700 50%, #1E90FF 100%)',
          }}
          animate={
            isHovered
              ? {
                  rotate: [0, 360],
                }
              : {}
          }
          transition={{ duration: 6, repeat: isHovered ? Infinity : 0, ease: 'linear' }}
        >
          <div className={`w-full h-full rounded-3xl bg-gradient-to-br from-slate-900/80
            via-slate-800/70 to-slate-900/80 backdrop-blur-xl relative z-0`} />
        </motion.div>

        {/* 注意：移除了快速闪烁的内部光效层和粒子效果层，避免产生快速闪烁效果 */}

        {/* 按钮内容 */}
        <div className="relative flex items-center justify-center h-full z-20">
          {/* 左侧装饰图标 */}
          <motion.div
            className="absolute left-6 flex items-center gap-2 z-30"
            animate={
              isHovered
                ? {
                    x: [0, 5, 0],
                  }
                : {}
            }
            transition={{ duration: 2, repeat: isHovered ? Infinity : 0 }}
          >
            <motion.div
              className="w-14 h-14 rounded-full relative overflow-hidden"
              style={{
                background: 'conic-gradient(from 0deg, #DC143C, #FFD700, #1E90FF, #DC143C)',
              }}
              animate={
                isHovered
                  ? {
                      rotate: [0, 360],
                    }
                  : {}
              }
              transition={{ duration: 3, repeat: isHovered ? Infinity : 0, ease: 'linear' }}
            >
              <div className="absolute inset-[2px] rounded-full bg-slate-900/90 flex items-center justify-center">
                <motion.div
                  animate={
                    isHovered
                      ? {
                          scale: [1, 1.3, 1],
                          rotate: [0, 180, 360],
                        }
                      : {}
                  }
                  transition={{ duration: 2, repeat: isHovered ? Infinity : 0 }}
                >
                  <Sparkles size={24} className="text-white" />
                </motion.div>
              </div>

              {/* 图标光环 */}
              <motion.div
                className="absolute inset-0 rounded-full"
                animate={
                  isHovered
                    ? {
                        boxShadow: [
                          '0 0 15px rgba(220, 20, 60, 0.6)',
                          '0 0 25px rgba(255, 215, 0, 0.8)',
                          '0 0 20px rgba(30, 144, 255, 0.7)',
                          '0 0 15px rgba(220, 20, 60, 0.6)',
                        ],
                      }
                    : {}
                }
                transition={{ duration: 2, repeat: isHovered ? Infinity : 0 }}
              />
            </motion.div>
          </motion.div>

          {/* 中央文字 */}
          <div className="text-center relative z-30">
            <h3
              className="text-3xl font-black mb-1 relative z-50 text-white"
              style={{
                fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
                fontWeight: 900,
              }}
            >
              开始创作
            </h3>
            <p
              className="text-sm font-medium relative z-30 text-gray-300"
            >
              AI赋能，让创作更简单
            </p>
          </div>

          {/* 右侧装饰箭头 - 移除了闪烁动画 */}
          <div className="absolute right-6 flex items-center z-30">
            <div
              className="w-8 h-8 rounded-full relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #1E90FF 0%, #8A2BE2 100%)',
              }}
            >
              <div className="absolute inset-[1px] rounded-full bg-slate-900/90 flex items-center justify-center">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-white"
                >
                  <path
                    d="M5 12h14m-7-7l7 7-7 7"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* 底部能量条 */}
        <motion.div
          className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-4/5 h-1 rounded-full overflow-hidden z-15"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',
          }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #DC143C 0%, #FFD700 50%, #1E90FF 100%)',
            }}
            animate={
              isHovered
                ? {
                    x: ['-100%', '100%'],
                    opacity: [0.5, 1, 0.5],
                  }
                : {
                    x: '-100%',
                    opacity: 0,
                  }
            }
            transition={{
              duration: 2,
              repeat: isHovered ? Infinity : 0,
              ease: 'easeInOut',
            }}
          />
        </motion.div>

        {/* 顶部装饰线 */}
        <motion.div
          className="absolute top-2 left-1/2 transform -translate-x-1/2 w-1/2 h-0.5 rounded-full z-15"
          style={{
            background: isHovered
              ? 'linear-gradient(90deg, #DC143C 0%, #FFD700 50%, #1E90FF 100%)'
              : 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
          }}
          animate={
            isHovered
              ? {
                  scaleX: [0.5, 1, 0.5],
                  opacity: [0.5, 1, 0.5],
                }
              : {}
          }
          transition={{ duration: 3, repeat: isHovered ? Infinity : 0 }}
        />
      </div>
    </motion.div>
  );
};

export default StartCreatingButton;
