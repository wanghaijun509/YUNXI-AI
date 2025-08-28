/**
 * 云夕AI平台 - 完全隔离的读者弹幕组件
 * 实现完全的状态隔离和依赖注入
 */

'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Heart, Star, Zap, Play, Pause, Eye, EyeOff } from 'lucide-react';
import { eventBus, StateChangedEvent } from '@/core/events/EventBus';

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
    text: '质量比预期高很多',
    author: '挑剔读者',
    avatar: '🎯',
    likes: 112,
    type: 'quality',
  },
  { id: 9, text: '写作速度提升了3倍', author: '全职作者', avatar: '💪', likes: 198, type: 'speed' },
  { id: 10, text: '情节转折很自然', author: '剧情控', avatar: '🎭', likes: 143, type: 'plot' },
];

// 评论类型配置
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
};

interface BarrageItem {
  id: number;
  comment: (typeof READER_COMMENTS)[0];
  y: number;
  speed: number;
  opacity: number;
}

interface BarrageState {
  isPlaying: boolean;
  isVisible: boolean;
  itemCount: number;
}

interface IsolatedReaderBarrageProps {
  autoPlay?: boolean;
  onCommentClick?: (comment: (typeof READER_COMMENTS)[0]) => void;
  onStateChange?: (state: BarrageState) => void;
  className?: string;
  maxItems?: number;
  spawnRate?: number;
  componentId?: string;
}

export const IsolatedReaderBarrage: React.FC<IsolatedReaderBarrageProps> = ({
  autoPlay = true,
  onCommentClick,
  onStateChange,
  className = '',
  maxItems = 8,
  spawnRate = 2000,
  componentId = 'reader-barrage',
}) => {
  // 完全内部化的状态管理
  const [barrageItems, setBarrageItems] = useState<BarrageItem[]>([]);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isVisible, setIsVisible] = useState(true);
  const [selectedComment, setSelectedComment] = useState<(typeof READER_COMMENTS)[0] | null>(null);
  const [, setIsolationTestCounter] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();
  const lastSpawnTime = useRef<number>(0);

  // 状态变更通知
  const notifyStateChange = useCallback(
    (newState: Partial<BarrageState>) => {
      const currentState: BarrageState = {
        isPlaying,
        isVisible,
        itemCount: barrageItems.length,
        ...newState,
      };

      onStateChange?.(currentState);

      // 发送状态变更事件
      eventBus.emit(
        new StateChangedEvent(
          'IsolatedReaderBarrage',
          { isPlaying, isVisible, itemCount: barrageItems.length },
          currentState,
          componentId
        )
      );
    },
    [isPlaying, isVisible, barrageItems.length, onStateChange, componentId]
  );

  // 创建弹幕项
  const createBarrageItem = useCallback((): BarrageItem => {
    const comment = READER_COMMENTS[Math.floor(Math.random() * READER_COMMENTS.length)];
    return {
      id: Date.now() + Math.random(),
      comment,
      y: Math.random() * 400 + 50,
      speed: 0.3 + Math.random() * 0.4,
      opacity: 0.8 + Math.random() * 0.2,
    };
  }, []);

  // 更新弹幕动画
  const updateBarrage = useCallback(() => {
    if (!isPlaying) return;

    const now = Date.now();

    setBarrageItems(prevItems => {
      const newItems = prevItems
        .map(item => ({
          ...item,
          y: item.y + item.speed,
        }))
        .filter(item => item.y < 600);

      // 生成新弹幕
      if (now - lastSpawnTime.current > spawnRate && newItems.length < maxItems) {
        newItems.push(createBarrageItem());
        lastSpawnTime.current = now;
      }

      return newItems;
    });

    animationRef.current = requestAnimationFrame(updateBarrage);
  }, [isPlaying, spawnRate, maxItems, createBarrageItem]);

  // 播放控制
  const togglePlay = useCallback(() => {
    setIsPlaying(prev => {
      const newState = !prev;
      notifyStateChange({ isPlaying: newState });
      return newState;
    });
  }, [notifyStateChange]);

  // 可见性控制
  const toggleVisibility = useCallback(() => {
    setIsVisible(prev => {
      const newState = !prev;
      notifyStateChange({ isVisible: newState });
      return newState;
    });
  }, [notifyStateChange]);

  // 处理评论点击
  const handleCommentClick = useCallback(
    (comment: (typeof READER_COMMENTS)[0]) => {
      setSelectedComment(comment);
      onCommentClick?.(comment);
    },
    [onCommentClick]
  );

  // 动画循环
  useEffect(() => {
    if (isPlaying) {
      updateBarrage();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, updateBarrage]);

  // 初始状态通知
  useEffect(() => {
    notifyStateChange({});
  }, [notifyStateChange]);

  // 隔离测试：定时修改内部状态
  useEffect(() => {
    const interval = setInterval(() => {
      setIsolationTestCounter(prev => prev + 1);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  if (!isVisible) {
    return (
      <div className={`fixed top-4 right-4 z-50 ${className}`}>
        <motion.button
          onClick={toggleVisibility}
          className="p-2 bg-gray-800/80 text-white rounded-lg backdrop-blur-sm hover:bg-gray-700/80 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Eye className="w-5 h-5" />
        </motion.button>
      </div>
    );
  }

  return (
    <div className={`fixed top-4 right-4 w-80 h-96 pointer-events-none z-40 ${className}`}>
      {/* 控制面板 */}
      <div className="absolute top-0 right-0 flex gap-2 pointer-events-auto">
        <motion.button
          onClick={togglePlay}
          className="p-2 bg-gray-800/80 text-white rounded-lg backdrop-blur-sm hover:bg-gray-700/80 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </motion.button>

        <motion.button
          onClick={toggleVisibility}
          className="p-2 bg-gray-800/80 text-white rounded-lg backdrop-blur-sm hover:bg-gray-700/80 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <EyeOff className="w-4 h-4" />
        </motion.button>
      </div>

      {/* 弹幕容器 */}
      <div ref={containerRef} className="relative w-full h-full overflow-hidden mt-12">
        <AnimatePresence>
          {barrageItems.map(item => {
            const IconComponent =
              COMMENT_TYPES[item.comment.type as keyof typeof COMMENT_TYPES]?.icon || MessageCircle;
            const iconColor =
              COMMENT_TYPES[item.comment.type as keyof typeof COMMENT_TYPES]?.color || '#666';

            return (
              <motion.div
                key={item.id}
                className="absolute right-0 pointer-events-auto cursor-pointer"
                style={{
                  top: item.y,
                  opacity: item.opacity,
                }}
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: item.opacity }}
                exit={{ x: -100, opacity: 0 }}
                onClick={() => handleCommentClick(item.comment)}
                whileHover={{ scale: 1.05, x: -5 }}
              >
                <div className="bg-black/70 text-white px-3 py-2 rounded-lg backdrop-blur-sm max-w-xs">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{item.comment.avatar}</span>
                    <IconComponent className="w-4 h-4" style={{ color: iconColor }} />
                    <span className="text-xs text-gray-300">{item.comment.author}</span>
                  </div>
                  <p className="text-sm">{item.comment.text}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Heart className="w-3 h-3 text-red-400" />
                    <span className="text-xs text-gray-400">{item.comment.likes}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* 评论详情模态框 */}
      <AnimatePresence>
        {selectedComment && (
          <motion.div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 pointer-events-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedComment(null)}
          >
            <motion.div
              className="bg-white dark:bg-gray-800 p-6 rounded-2xl max-w-md mx-4"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{selectedComment.avatar}</span>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">
                    {selectedComment.author}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">读者评价</p>
                </div>
              </div>

              <p className="text-gray-800 dark:text-gray-200 mb-4">{selectedComment.text}</p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-red-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedComment.likes} 赞
                  </span>
                </div>

                <button
                  onClick={() => setSelectedComment(null)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  关闭
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
