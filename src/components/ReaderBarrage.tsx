/**
 * 云夕AI平台 - 读者热词弹幕组件
 * 参考番茄实时评论滚动，展示真实评价短句
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Heart, Star, Zap } from 'lucide-react';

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
  { id: 11, text: '对话写得很生动', author: '言情作者', avatar: '💕', likes: 87, type: 'dialogue' },
  { id: 12, text: '设定细节很到位', author: '设定党', avatar: '🔍', likes: 134, type: 'detail' },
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
}

interface ReaderBarrageProps {
  className?: string;
  isPaused?: boolean;
  onCommentClick?: (comment: (typeof READER_COMMENTS)[0]) => void;
}

export const ReaderBarrage: React.FC<ReaderBarrageProps> = ({
  className = '',
  isPaused = false,
  onCommentClick,
}) => {
  const [barrageItems, setBarrageItems] = useState<BarrageItem[]>([]);
  const [selectedComment, setSelectedComment] = useState<(typeof READER_COMMENTS)[0] | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();

  // 创建弹幕项 - 垂直滚动版本
  const createBarrageItem = (): BarrageItem => {
    const comment = READER_COMMENTS[Math.floor(Math.random() * READER_COMMENTS.length)];

    return {
      id: Date.now() + Math.random(),
      comment,
      y: 400, // 从容器底部开始
      speed: Math.random() * 1 + 1, // 1-2px/frame 垂直速度
      opacity: 1,
    };
  };

  // 更新弹幕位置 - 垂直滚动版本
  const updateBarrage = () => {
    if (isPaused) return;

    setBarrageItems(prev => {
      const updated = prev
        .map(item => {
          const newY = item.y - item.speed;
          // 计算透明度：接近顶部时渐渐消失
          const opacity = newY < 50 ? Math.max(0, newY / 50) : 1;

          return {
            ...item,
            y: newY,
            opacity,
          };
        })
        .filter(item => item.y > -100); // 移出顶部后删除

      // 随机添加新弹幕
      if (Math.random() < 0.03 && updated.length < 8) {
        // 3%概率添加，最多8条
        updated.push(createBarrageItem());
      }

      return updated;
    });
  };

  // 动画循环
  useEffect(() => {
    const animate = () => {
      updateBarrage();
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPaused, updateBarrage]);

  // 处理评论点击
  const handleCommentClick = (comment: (typeof READER_COMMENTS)[0]) => {
    setSelectedComment(comment);
    onCommentClick?.(comment);
  };

  return (
    <div
      className={`fixed right-8 top-20 w-80 h-96 pointer-events-none overflow-hidden ${className}`}
    >
      {/* 右侧评论容器 */}
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 h-full p-4 pointer-events-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-medium">用户评价</h3>
          <motion.button
            onClick={() => {
              /* 暂停/播放逻辑由父组件控制 */
            }}
            className="p-2 bg-white/10 rounded-lg text-white hover:bg-white/20 transition-all duration-300"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {isPaused ? '▶️' : '⏸️'}
          </motion.button>
        </div>

        {/* 评论滚动区域 */}
        <div ref={containerRef} className="relative h-full overflow-hidden">
          {barrageItems.map(item => {
            const TypeIcon =
              COMMENT_TYPES[item.comment.type as keyof typeof COMMENT_TYPES]?.icon || MessageCircle;
            const typeColor =
              COMMENT_TYPES[item.comment.type as keyof typeof COMMENT_TYPES]?.color || '#666';

            return (
              <motion.div
                key={item.id}
                className="absolute w-full cursor-pointer"
                style={{
                  top: item.y,
                  opacity: item.opacity,
                  zIndex: 10,
                }}
                onClick={() => handleCommentClick(item.comment)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* 简化样式：移除边框，使用透明背景 */}
                <div className="bg-transparent hover:bg-white/5 transition-all duration-200 p-2 mb-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-base">{item.comment.avatar}</span>
                    <span className="text-white/90 font-medium text-xs">{item.comment.author}</span>
                    <TypeIcon size={10} style={{ color: typeColor }} />
                  </div>
                  <p className="text-white/80 text-xs leading-relaxed">{item.comment.text}</p>
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex items-center gap-1 text-xs text-white/50">
                      <Heart size={8} />
                      <span>{item.comment.likes}</span>
                    </div>
                    <span className="text-xs text-white/30">刚刚</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 详细评论弹窗 */}
      <AnimatePresence>
        {selectedComment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 pointer-events-auto"
            onClick={() => setSelectedComment(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md mx-4 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{selectedComment.avatar}</span>
                <div>
                  <div className="font-bold text-gray-800">{selectedComment.author}</div>
                  <div className="text-sm text-gray-500">资深读者</div>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-gray-700 text-lg leading-relaxed">
                  &ldquo;{selectedComment.text}&rdquo;
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Heart size={16} className="text-red-500" />
                    <span>{selectedComment.likes} 赞</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle size={16} className="text-blue-500" />
                    <span>评论</span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedComment(null)}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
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

export default ReaderBarrage;
