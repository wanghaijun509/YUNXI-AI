/**
 * 云夕AI平台 - 升级版读者评论组件
 * 右下角位置，从下到上缓慢移动，统一控制开关
 */

'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Heart, Star, Zap, Play, Pause, EyeOff } from 'lucide-react';
import { useBrowserService } from '@/hooks/useServices';

// 模拟真实评价数据
const READER_COMMENTS = [
  {
    id: 1,
    text: 'AI生成剧情太绝了！',
    author: '书虫小王',
    avatar: '👨‍💻',
    likes: 128,
    type: 'praise',
  },
  {
    id: 2,
    text: '3分钟就有完整大纲，效率爆表',
    author: '创作新手',
    avatar: '✍️',
    likes: 95,
    type: 'efficiency',
  },
  {
    id: 3,
    text: '人物设定很立体，比我想象的好',
    author: '老作者',
    avatar: '📚',
    likes: 203,
    type: 'character',
  },
  {
    id: 4,
    text: '世界观构建功能真的很强',
    author: '玄幻爱好者',
    avatar: '🌟',
    likes: 167,
    type: 'worldbuilding',
  },
  {
    id: 5,
    text: '终于不用为剧情卡文了！',
    author: '日更选手',
    avatar: '⚡',
    likes: 89,
    type: 'inspiration',
  },
  {
    id: 6,
    text: 'AI辅助写作，解放创意',
    author: '科幻作家',
    avatar: '🚀',
    likes: 156,
    type: 'creativity',
  },
  {
    id: 7,
    text: '新人友好，上手就能用',
    author: '萌新作者',
    avatar: '🌱',
    likes: 74,
    type: 'beginner',
  },
  {
    id: 8,
    text: '生成的内容质量很高',
    author: '编辑大大',
    avatar: '📝',
    likes: 189,
    type: 'quality',
  },
  { id: 9, text: '写作速度提升了3倍', author: '快枪手', avatar: '💨', likes: 112, type: 'speed' },
  { id: 10, text: '剧情转折设计很巧妙', author: '情节控', avatar: '🎭', likes: 145, type: 'plot' },
  { id: 11, text: '对话生成很自然', author: '对话王', avatar: '💬', likes: 98, type: 'dialogue' },
  { id: 12, text: '细节描写很到位', author: '细节党', avatar: '🔍', likes: 134, type: 'detail' },
];

// 评论类型对应的图标和颜色
const COMMENT_TYPES = {
  praise: { icon: Heart, color: '#FF6B6B' },
  efficiency: { icon: Zap, color: '#4ECDC4' },
  character: { icon: Star, color: '#45B7D1' },
  worldbuilding: { icon: MessageCircle, color: '#96CEB4' },
  inspiration: { icon: Zap, color: '#FFEAA7' },
  creativity: { icon: Star, color: '#DDA0DD' },
  beginner: { icon: Heart, color: '#74B9FF' },
  quality: { icon: Star, color: '#00B894' },
  speed: { icon: Zap, color: '#FDCB6E' },
  plot: { icon: MessageCircle, color: '#E17055' },
  dialogue: { icon: Heart, color: '#FD79A8' },
  detail: { icon: Star, color: '#6C5CE7' },
};

interface BarrageItem {
  id: number;
  comment: (typeof READER_COMMENTS)[0];
  y: number;
  speed: number;
  opacity: number;
  delay: number;
  height: number; // 添加高度属性用于计算间距
}

interface UpgradedReaderBarrageProps {
  className?: string;
  onCommentClick?: (comment: (typeof READER_COMMENTS)[0]) => void;
}

export const UpgradedReaderBarrage: React.FC<UpgradedReaderBarrageProps> = ({
  className = '',
  onCommentClick,
}) => {
  const browserService = useBrowserService();
  const [barrageItems, setBarrageItems] = useState<BarrageItem[]>([]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [, setSelectedComment] = useState<(typeof READER_COMMENTS)[0] | null>(null);
  const [showControls, setShowControls] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();
  const lastSpawnTime = useRef<number>(0);
  const nextCommentIndex = useRef<number>(0);
  const hideControlsTimeoutRef = useRef<NodeJS.Timeout>();

  // 创建弹幕项 - 从右下角开始，向上移动
  const createBarrageItem = useCallback(
    (existingItems: BarrageItem[]): BarrageItem => {
      const comment = READER_COMMENTS[nextCommentIndex.current % READER_COMMENTS.length];
      nextCommentIndex.current++;

      // 计算新消息的起始位置，确保与现有消息保持距离
      const windowSize = browserService.getWindowSize();
      const screenHeight = windowSize.height;
      const messageHeight = 120; // 估算每条消息的高度
      const minSpacing = 150; // 消息之间的最小间距

      let startY = screenHeight - 100; // 默认起始位置

      // 检查是否有其他消息在底部区域
      const bottomAreaItems = existingItems.filter(
        item => item.y > screenHeight - 300 // 检查底部300px区域
      );

      if (bottomAreaItems.length > 0) {
        // 找到最低的消息位置
        const lowestY = Math.min(...bottomAreaItems.map(item => item.y));
        // 新消息放在最低消息上方，保持间距
        startY = Math.min(lowestY - minSpacing, screenHeight - 100);
      }

      return {
        id: Date.now() + Math.random(),
        comment,
        y: startY,
        speed: 0.6 + Math.random() * 0.3,
        opacity: 0,
        delay: 0,
        height: messageHeight,
      };
    },
    [browserService]
  );

  // 更新弹幕位置 - 从下到上移动
  const updateBarrage = useCallback(() => {
    if (!isPlaying) return;

    const now = Date.now();

    setBarrageItems(prev => {
      // 按照y坐标排序，便于碰撞检测
      const sortedItems = [...prev].sort((a, b) => b.y - a.y);

      const updated = sortedItems
        .map((item, index) => {
          let newY = item.y - item.speed;

          // 检查与上方消息的碰撞
          if (index > 0) {
            const upperItem = sortedItems[index - 1];
            const minDistance = 130; // 消息之间的最小距离

            // 如果太接近上方消息，调整位置
            if (newY < upperItem.y + minDistance) {
              newY = upperItem.y + minDistance;
              // 如果调整后位置比原位置还低，说明被"推"住了，保持原位置
              if (newY > item.y) {
                newY = item.y;
              }
            }
          }

          // 计算透明度
          let opacity = 1;
          const windowSize = browserService.getWindowSize();
          const screenHeight = windowSize.height;
          const fadeInZone = screenHeight - 150;
          const fadeOutZone = 150;

          if (newY > fadeInZone) {
            opacity = Math.max(0, (screenHeight - newY) / 150);
          } else if (newY < fadeOutZone) {
            opacity = Math.max(0, newY / fadeOutZone);
          }

          return {
            ...item,
            y: newY,
            opacity,
          };
        })
        .filter(item => item.y > 100);

      // 控制生成频率，确保有足够间距
      const canSpawn = now - lastSpawnTime.current > 5000 && updated.length < 3;
      const windowSize = browserService.getWindowSize();
      const hasSpaceAtBottom =
        updated.length === 0 || updated.some(item => item.y < windowSize.height - 200);

      if (canSpawn && hasSpaceAtBottom) {
        updated.push(createBarrageItem(updated));
        lastSpawnTime.current = now;
      }

      return updated;
    });

    animationRef.current = requestAnimationFrame(updateBarrage);
  }, [isPlaying, createBarrageItem, browserService]);

  // 播放控制
  const togglePlay = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  // 可见性控制
  const toggleVisibility = useCallback(() => {
    setIsVisible(prev => !prev);
  }, []);

  // 处理评论点击
  const handleCommentClick = useCallback(
    (comment: (typeof READER_COMMENTS)[0]) => {
      setSelectedComment(comment);
      onCommentClick?.(comment);
    },
    [onCommentClick]
  );

  // 显示控制按钮
  const handleShowControls = useCallback(() => {
    if (hideControlsTimeoutRef.current) {
      clearTimeout(hideControlsTimeoutRef.current);
    }
    setShowControls(true);
  }, []);

  // 隐藏控制按钮（延时）
  const handleHideControls = useCallback(() => {
    hideControlsTimeoutRef.current = setTimeout(() => {
      setShowControls(false);
    }, 500); // 500ms延时
  }, []);

  // 保持控制按钮显示（当鼠标在控制按钮上时）
  const handleKeepControls = useCallback(() => {
    if (hideControlsTimeoutRef.current) {
      clearTimeout(hideControlsTimeoutRef.current);
    }
  }, []);

  // 动画循环
  useEffect(() => {
    if (isPlaying && isVisible) {
      updateBarrage();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, isVisible, updateBarrage]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
    };
  }, []);

  // 如果不可见，只显示控制按钮
  if (!isVisible) {
    return (
      <div className={`fixed bottom-20 right-6 z-50 ${className}`}>
        <motion.button
          onClick={toggleVisibility}
          className={`p-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full
            shadow-lg backdrop-blur-sm hover:shadow-xl transition-all duration-300`}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <MessageCircle className="w-5 h-5" />
        </motion.button>
      </div>
    );
  }

  return (
    <>
      {/* 评论滚动区域 - 右下角 */}
      <div
        className={`fixed bottom-0 right-0 w-96 h-screen pointer-events-none overflow-hidden z-40 ${className}`}
      >
        <div ref={containerRef} className="relative w-full h-full">
          <AnimatePresence>
            {barrageItems.map(item => {
              const TypeIcon =
                COMMENT_TYPES[item.comment.type as keyof typeof COMMENT_TYPES]?.icon ||
                MessageCircle;
              const typeColor =
                COMMENT_TYPES[item.comment.type as keyof typeof COMMENT_TYPES]?.color || '#666';

              return (
                <motion.div
                  key={item.id}
                  className="absolute right-4 cursor-pointer pointer-events-auto"
                  style={{
                    top: item.y,
                    opacity: item.opacity,
                  }}
                  initial={{ x: 100, opacity: 0 }}
                  animate={{ x: 0, opacity: item.opacity }}
                  exit={{ x: 100, opacity: 0 }}
                  onClick={() => handleCommentClick(item.comment)}
                  whileHover={{ scale: 1.05, x: -10 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div
                    className={`bg-black/80 text-white px-4 py-3 rounded-xl backdrop-blur-md
                    max-w-sm shadow-lg border border-white/10`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{item.comment.avatar}</span>
                      <TypeIcon className="w-4 h-4" style={{ color: typeColor }} />
                      <span className="text-xs text-gray-300 font-medium">
                        {item.comment.author}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed mb-2">{item.comment.text}</p>
                    <div className="flex items-center gap-1">
                      <Heart className="w-3 h-3 text-red-400" />
                      <span className="text-xs text-gray-400">{item.comment.likes}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* 统一控制按钮 - 右下角 */}
      <div className="fixed bottom-20 right-6 z-50">
        <div className="relative">
          {/* 主控制按钮 */}
          <motion.button
            className={`p-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full
              shadow-lg backdrop-blur-sm hover:shadow-xl transition-all duration-300`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onMouseEnter={handleShowControls}
            onMouseLeave={handleHideControls}
          >
            <MessageCircle className="w-5 h-5" />
          </motion.button>

          {/* 悬停时显示的功能按钮 */}
          <div
            className={`absolute bottom-full right-0 mb-2 flex flex-col gap-2 transition-all duration-300 ${
              showControls
                ? 'opacity-100 pointer-events-auto translate-y-0'
                : 'opacity-0 pointer-events-none translate-y-2'
            }`}
            onMouseEnter={handleKeepControls}
            onMouseLeave={handleHideControls}
          >
            {/* 播放/暂停按钮 */}
            <motion.button
              onClick={togglePlay}
              className={`p-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full
                shadow-lg backdrop-blur-sm hover:shadow-xl transition-all duration-300 flex items-center gap-2 pr-3`}
              whileHover={{ scale: 1.05, x: -5 }}
              whileTap={{ scale: 0.95 }}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span className="text-xs font-medium whitespace-nowrap">
                {isPlaying ? '暂停' : '播放'}
              </span>
            </motion.button>

            {/* 显示/隐藏按钮 */}
            <motion.button
              onClick={toggleVisibility}
              className={`p-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full
                shadow-lg backdrop-blur-sm hover:shadow-xl transition-all duration-300 flex items-center gap-2 pr-3`}
              whileHover={{ scale: 1.05, x: -5 }}
              whileTap={{ scale: 0.95 }}
            >
              <EyeOff className="w-4 h-4" />
              <span className="text-xs font-medium whitespace-nowrap">隐藏</span>
            </motion.button>
          </div>
        </div>
      </div>
    </>
  );
};

export default UpgradedReaderBarrage;
