/**
 * 云夕AI平台 - 视差滚动组件
 * 三层视差：底层关键词云(10%) + 中层功能卡片(50%) + 顶层标题区(100%)
 */

'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useBrowserService } from '@/hooks/useServices';
import { NoSSR } from './NoSSR';

interface ParallaxScrollingProps {
  children: React.ReactNode;
  layer: 'background' | 'middle' | 'foreground';
  className?: string;
}

export const ParallaxScrolling: React.FC<ParallaxScrollingProps> = ({
  children,
  layer,
  className = '',
}) => {
  const browserService = useBrowserService();
  const { scrollY } = useScroll();
  const [, setScrollProgress] = useState(0);

  // 根据层级设置不同的滚动速度
  const getScrollSpeed = () => {
    switch (layer) {
      case 'background':
        return 0.1; // 10% 速度
      case 'middle':
        return 0.5; // 50% 速度
      case 'foreground':
        return 1; // 100% 速度
      default:
        return 1;
    }
  };

  const speed = getScrollSpeed();
  const y = useTransform(scrollY, [0, 1000], [0, -1000 * speed]);

  // 监听滚动进度
  useEffect(() => {
    const unsubscribe = scrollY.onChange(latest => {
      const windowSize = browserService.getWindowSize();
      const progress = latest / windowSize.height;
      setScrollProgress(progress);
    });

    return () => unsubscribe();
  }, [scrollY, browserService]);

  return (
    <motion.div
      className={`relative bg-transparent ${className}`}
      style={{ y, background: 'transparent' }}
    >
      {children}
    </motion.div>
  );
};

/**
 * 导航栏缩影组件
 * 滚动至第二屏时显示的题材导航缩影
 */
interface NavigationThumbnailProps {
  isVisible: boolean;
  onExpand?: () => void;
}

export const NavigationThumbnail: React.FC<NavigationThumbnailProps> = ({
  isVisible,
  onExpand,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleClick = () => {
    setIsExpanded(!isExpanded);
    onExpand?.();
  };

  return (
    <motion.div
      className="fixed top-4 left-4 z-50"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{
        opacity: isVisible ? 1 : 0,
        scale: isVisible ? 1 : 0.8,
      }}
      transition={{ duration: 0.3 }}
    >
      <motion.button
        onClick={handleClick}
        className="relative w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* 缩影内容 */}
        <div className="absolute inset-2">
          {/* 模拟关键词云的小点 */}
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white/60 rounded-full"
              style={{
                left: `${20 + (i % 4) * 15}%`,
                top: `${20 + Math.floor(i / 4) * 20}%`,
              }}
              animate={{
                opacity: [0.4, 0.8, 0.4],
                scale: [0.8, 1.2, 0.8],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.1,
              }}
            />
          ))}
        </div>

        {/* 展开指示器 */}
        <div className="absolute bottom-1 right-1 w-2 h-2 bg-blue-400 rounded-full" />
      </motion.button>

      {/* 展开的完整云图 */}
      {isExpanded && (
        <motion.div
          className={`absolute top-full mt-2 left-0 w-64 bg-white/95 backdrop-blur-xl
            rounded-2xl p-4 shadow-2xl border border-white/30`}
          initial={{ opacity: 0, scale: 0.9, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          <h3 className="text-gray-800 font-bold mb-3">题材导航</h3>

          <div className="grid grid-cols-3 gap-2">
            {['玄幻', '都市', '科幻', '古代', '言情', '奇幻'].map((genre, index) => (
              <motion.button
                key={genre}
                className={`px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm
                  font-medium text-gray-700 transition-colors`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                {genre}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

/**
 * 滚动进度指示器 - 已移除
 * 保留接口定义以避免类型错误
 */
interface ScrollProgressIndicatorProps {
  className?: string;
}

export const ScrollProgressIndicator: React.FC<ScrollProgressIndicatorProps> = () => {
  // 返回空组件，不渲染任何内容
  return null;
};

/**
 * 视差容器组件
 * 包装整个页面，提供视差滚动上下文
 */
interface ParallaxContainerProps {
  children: React.ReactNode;
  className?: string;
}

export const ParallaxContainer: React.FC<ParallaxContainerProps> = React.memo(
  ({ children, className = '' }) => {
    const browserService = useBrowserService();
    const { scrollY } = useScroll();
    const [showThumbnail, setShowThumbnail] = useState(false);

    // 使用useCallback优化滚动处理函数
    const handleScrollChange = useCallback(
      (latest: number) => {
        const windowSize = browserService.getWindowSize();
        const shouldShow = latest > windowSize.height * 0.8;
        setShowThumbnail(shouldShow);
      },
      [browserService]
    );

    // 监听滚动位置，决定是否显示缩影
    useEffect(() => {
      const unsubscribe = scrollY.onChange(handleScrollChange);
      return () => unsubscribe();
    }, [scrollY, handleScrollChange]);

    return (
      <div className={`relative bg-transparent ${className}`} style={{ background: 'transparent' }}>
        {/* 导航缩影 */}
        <NavigationThumbnail
          isVisible={showThumbnail}
          onExpand={() => {
            // Navigation expanded
          }}
        />

        {/* 主要内容 */}
        {children}
      </div>
    );
  }
);

ParallaxContainer.displayName = 'ParallaxContainer';

// 用NoSSR包装以防止Hydration错误
const ParallaxScrollingWithNoSSR: React.FC<ParallaxScrollingProps> = (props) => (
  <NoSSR fallback={
    <div className={props.className}>
      {props.children}
    </div>
  }>
    <ParallaxScrolling {...props} />
  </NoSSR>
);

export default ParallaxScrollingWithNoSSR;
