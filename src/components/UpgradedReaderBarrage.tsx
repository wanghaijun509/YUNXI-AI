/**
 * 云夕AI平台 - 简化版升级弹幕组件
 * 移除复杂动画，确保React 19兼容性
 */

'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MessageCircle, X, Settings, Play, Pause } from 'lucide-react';

interface BarrageItem {
  id: number;
  text: string;
  x: number;
  y: number;
  opacity: number;
  speed: number;
  color: string;
  size: number;
}

interface UpgradedReaderBarrageProps {
  className?: string;
  comments?: string[];
  isVisible?: boolean;
  speed?: number;
  density?: number;
  onToggle?: (visible: boolean) => void;
}

const UpgradedReaderBarrage: React.FC<UpgradedReaderBarrageProps> = ({
  className = '',
  comments = [
    '这个情节太精彩了！',
    '作者的文笔真好',
    '期待下一章',
    '主角太帅了',
    '剧情反转得很棒',
    '这段描写很生动',
    '感情戏写得很细腻',
    '世界观设定很有趣',
    '人物性格很鲜明',
    '节奏把握得很好',
  ],
  isVisible = true,
  speed = 1,
  density = 0.5,
  onToggle,
}) => {
  const [barrageItems, setBarrageItems] = useState<BarrageItem[]>([]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showControls, setShowControls] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const lastSpawnTime = useRef<number>(0);
  const nextCommentIndex = useRef<number>(0);
  const hideControlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 创建弹幕项
  const createBarrageItem = useCallback(
    (existingItems: BarrageItem[]): BarrageItem => {
      const containerHeight = containerRef.current?.clientHeight || 600;
      const comment = comments[nextCommentIndex.current % comments.length];
      nextCommentIndex.current++;

      // 计算可用的Y位置
      const lineHeight = 40;
      const maxLines = Math.floor(containerHeight / lineHeight);
      const occupiedLines = new Set(
        existingItems
          .filter(item => item.x > -200)
          .map(item => Math.floor(item.y / lineHeight))
      );

      let targetLine = 0;
      for (let i = 0; i < maxLines; i++) {
        if (!occupiedLines.has(i)) {
          targetLine = i;
          break;
        }
      }

      return {
        id: Date.now() + Math.random(),
        text: comment,
        x: containerRef.current?.clientWidth || 800,
        y: targetLine * lineHeight + 20,
        opacity: 1,
        speed: 50 + Math.random() * 30,
        color: `hsl(${Math.random() * 360}, 70%, 80%)`,
        size: 14 + Math.random() * 4,
      };
    },
    [comments]
  );

  // 动画循环
  const animate = useCallback(() => {
    if (!isPlaying || !isVisible) {
      animationRef.current = requestAnimationFrame(animate);
      return;
    }

    const now = Date.now();
    const spawnInterval = Math.max(500, 2000 / density);

    setBarrageItems(prevItems => {
      let newItems = [...prevItems];

      // 生成新弹幕
      if (now - lastSpawnTime.current > spawnInterval) {
        const newItem = createBarrageItem(newItems);
        newItems.push(newItem);
        lastSpawnTime.current = now;
      }

      // 更新现有弹幕位置
      newItems = newItems
        .map(item => ({
          ...item,
          x: item.x - item.speed * speed * 0.016,
        }))
        .filter(item => item.x > -300);

      return newItems;
    });

    animationRef.current = requestAnimationFrame(animate);
  }, [isPlaying, isVisible, speed, density, createBarrageItem]);

  // 启动动画
  useEffect(() => {
    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [animate]);

  // 控制面板自动隐藏
  useEffect(() => {
    if (showControls) {
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
      hideControlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
    return () => {
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
    };
  }, [showControls]);

  const toggleVisibility = () => {
    const newVisible = !isVisible;
    onToggle?.(newVisible);
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const clearBarrage = () => {
    setBarrageItems([]);
  };

  if (!isVisible) {
    return (
      <div className={`fixed bottom-20 right-6 z-50 ${className}`}>
        <button
          onClick={toggleVisibility}
          className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-lg backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95"
        >
          <MessageCircle className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <>
      {/* 评论滚动区域 */}
      <div
        ref={containerRef}
        className={`fixed inset-0 pointer-events-none z-40 overflow-hidden ${className}`}
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
      >
        {barrageItems.map(item => (
          <div
            key={item.id}
            className="absolute right-4 cursor-pointer pointer-events-auto transition-all duration-300 hover:scale-110"
            style={{
              top: item.y,
              opacity: item.opacity,
              transform: `translateX(${item.x}px)`,
              color: item.color,
              fontSize: `${item.size}px`,
            }}
            onClick={clearBarrage}
          >
            <div className="px-3 py-1 bg-black/20 backdrop-blur-sm rounded-full border border-white/20 shadow-lg">
              {item.text}
            </div>
          </div>
        ))}
      </div>

      {/* 控制面板 */}
      {showControls && (
        <div className="fixed top-20 right-6 z-50 bg-black/80 backdrop-blur-md rounded-xl p-4 border border-white/20 shadow-2xl transition-all duration-300">
          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={togglePlayPause}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white" />}
            </button>
            <button
              onClick={clearBarrage}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-4 h-4 text-white" />
            </button>
            <button
              onClick={toggleVisibility}
              className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-colors"
            >
              <Settings className="w-4 h-4 text-white" />
            </button>
          </div>
          <div className="text-white text-xs space-y-1">
            <div>弹幕数量: {barrageItems.length}</div>
            <div>状态: {isPlaying ? '播放中' : '已暂停'}</div>
          </div>
        </div>
      )}
    </>
  );
};

export default UpgradedReaderBarrage;
