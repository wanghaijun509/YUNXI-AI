/**
 * 云夕AI平台 - 性能监控组件
 * 实时监控应用性能指标
 */

'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PerformanceMetrics {
  fps: number;
  memoryUsage: number;
  renderTime: number;
  componentCount: number;
  networkRequests: number;
  cacheHitRate: number;
}

interface PerformanceMonitorProps {
  enabled?: boolean;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  showDetails?: boolean;
  onMetricsUpdate?: (metrics: PerformanceMetrics) => void;
}

export const PerformanceMonitor: React.FC<PerformanceMonitorProps> = React.memo(
  ({
    enabled = process.env.NODE_ENV === 'development',
    position = 'bottom-right',
    showDetails = false,
    onMetricsUpdate,
  }) => {
    const [metrics, setMetrics] = useState<PerformanceMetrics>({
      fps: 0,
      memoryUsage: 0,
      renderTime: 0,
      componentCount: 0,
      networkRequests: 0,
      cacheHitRate: 0,
    });

    const [isExpanded, setIsExpanded] = useState(false);
    const [isVisible, setIsVisible] = useState(enabled);

    // FPS 计算
    const calculateFPS = useCallback(() => {
      let frames = 0;
      let lastTime = performance.now();

      const countFrames = () => {
        frames++;
        const currentTime = performance.now();

        if (currentTime - lastTime >= 1000) {
          const fps = Math.round((frames * 1000) / (currentTime - lastTime));
          setMetrics(prev => ({ ...prev, fps }));
          frames = 0;
          lastTime = currentTime;
        }

        if (enabled) {
          requestAnimationFrame(countFrames);
        }
      };

      requestAnimationFrame(countFrames);
    }, [enabled]);

    // 内存使用监控
    const monitorMemory = useCallback(() => {
      if ('memory' in performance) {
        const memory = (performance as any).memory;
        const memoryUsage = Math.round(memory.usedJSHeapSize / 1024 / 1024);
        setMetrics(prev => ({ ...prev, memoryUsage }));
      }
    }, []);

    // 渲染时间监控
    const monitorRenderTime = useCallback(() => {
      const observer = new PerformanceObserver(list => {
        const entries = list.getEntries();
        const renderEntries = entries.filter(
          entry => entry.entryType === 'measure' && entry.name.includes('React')
        );

        if (renderEntries.length > 0) {
          const avgRenderTime =
            renderEntries.reduce((sum, entry) => sum + entry.duration, 0) / renderEntries.length;
          setMetrics(prev => ({ ...prev, renderTime: Math.round(avgRenderTime) }));
        }
      });

      observer.observe({ entryTypes: ['measure'] });
      return () => observer.disconnect();
    }, []);

    // 网络请求监控
    const monitorNetworkRequests = useCallback(() => {
      let requestCount = 0;
      const originalFetch = window.fetch;

      window.fetch = async (...args) => {
        requestCount++;
        setMetrics(prev => ({ ...prev, networkRequests: requestCount }));
        return originalFetch(...args);
      };

      return () => {
        window.fetch = originalFetch;
      };
    }, []);

    // 初始化监控
    useEffect(() => {
      if (!enabled) return;

      calculateFPS();
      const memoryInterval = setInterval(monitorMemory, 1000);
      const renderCleanup = monitorRenderTime();
      const networkCleanup = monitorNetworkRequests();

      return () => {
        clearInterval(memoryInterval);
        renderCleanup?.();
        networkCleanup?.();
      };
    }, [enabled, calculateFPS, monitorMemory, monitorRenderTime, monitorNetworkRequests]);

    // 通知外部组件
    useEffect(() => {
      if (onMetricsUpdate) {
        onMetricsUpdate(metrics);
      }
    }, [metrics, onMetricsUpdate]);

    // 位置样式
    const positionStyles = useMemo(() => {
      const styles = {
        'top-left': 'top-4 left-4',
        'top-right': 'top-4 right-4',
        'bottom-left': 'bottom-4 left-4',
        'bottom-right': 'bottom-4 right-4',
      };
      return styles[position];
    }, [position]);

    // 性能等级
    const getPerformanceLevel = useCallback((metric: keyof PerformanceMetrics, value: number) => {
      const thresholds = {
        fps: { good: 55, warning: 30 },
        memoryUsage: { good: 50, warning: 100 },
        renderTime: { good: 16, warning: 33 },
        networkRequests: { good: 10, warning: 50 },
      };

      const threshold = thresholds[metric as keyof typeof thresholds];
      if (!threshold) return 'good';

      if (value <= threshold.good) return 'good';
      if (value <= threshold.warning) return 'warning';
      return 'critical';
    }, []);

    // 获取颜色
    const getColor = useCallback((level: string) => {
      const colors = {
        good: 'text-green-400',
        warning: 'text-yellow-400',
        critical: 'text-red-400',
      };
      return colors[level as keyof typeof colors] || 'text-gray-400';
    }, []);

    if (!isVisible) return null;

    return (
      <motion.div
        className={`fixed ${positionStyles} z-50 font-mono text-xs`}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
      >
        <div className="bg-black/80 backdrop-blur-sm rounded-lg border border-gray-700 overflow-hidden">
          {/* 简化视图 */}
          <motion.div
            className="p-2 cursor-pointer select-none"
            onClick={() => setIsExpanded(!isExpanded)}
            whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
          >
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  metrics.fps > 55
                    ? 'bg-green-400'
                    : metrics.fps > 30
                      ? 'bg-yellow-400'
                      : 'bg-red-400'
                }`}
              />
              <span className="text-white">
                {metrics.fps} FPS | {metrics.memoryUsage}MB
              </span>
            </div>
          </motion.div>

          {/* 详细视图 */}
          <AnimatePresence>
            {(isExpanded || showDetails) && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-gray-700"
              >
                <div className="p-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-300">FPS:</span>
                    <span className={getColor(getPerformanceLevel('fps', metrics.fps))}>
                      {metrics.fps}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-300">内存:</span>
                    <span
                      className={getColor(getPerformanceLevel('memoryUsage', metrics.memoryUsage))}
                    >
                      {metrics.memoryUsage}MB
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-300">渲染:</span>
                    <span
                      className={getColor(getPerformanceLevel('renderTime', metrics.renderTime))}
                    >
                      {metrics.renderTime}ms
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-300">网络:</span>
                    <span
                      className={getColor(
                        getPerformanceLevel('networkRequests', metrics.networkRequests)
                      )}
                    >
                      {metrics.networkRequests}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-gray-700">
                    <button
                      onClick={() => setIsVisible(false)}
                      className="text-gray-400 hover:text-white text-xs"
                    >
                      隐藏监控
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  }
);

PerformanceMonitor.displayName = 'PerformanceMonitor';

export default PerformanceMonitor;
