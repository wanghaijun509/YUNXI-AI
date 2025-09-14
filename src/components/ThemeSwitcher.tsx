/**
 * 云夕AI平台 - 主题切换器组件
 * 风格主题切换界面
 */

'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Monitor, Sun, Moon } from 'lucide-react';
import { useTheme, THEME_CONFIGS, ThemeStyle } from '@/hooks/useTheme';
import { NoSSR } from './NoSSR';

interface ThemeSwitcherProps {
  className?: string;
}

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ className = '' }) => {
  const { currentTheme, colorMode, brightness, switchTheme, availableThemes } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  // 使用useCallback优化事件处理器，避免不必要的重渲染
  const handleToggle = React.useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  const handleThemeSelect = React.useCallback(
    (theme: ThemeStyle) => {
      switchTheme(theme);
      setIsOpen(false);
    },
    [switchTheme]
  );

  return (
    <div className={`relative ${className}`}>
      {/* 主题切换按钮 */}
      <motion.button
        onClick={handleToggle}
        className={`flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md
          border border-white/20 text-white hover:bg-white/20 transition-all duration-300`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Palette size={18} />
        <span className="hidden sm:inline text-sm font-medium">
          {THEME_CONFIGS[currentTheme].name}
        </span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
          ▼
        </motion.div>
      </motion.button>

      {/* 主题选择面板 */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`absolute top-full mt-2 right-0 w-80 bg-white/95 backdrop-blur-xl
              rounded-2xl shadow-2xl border border-white/30 p-6 z-50`}
          >
            {/* 标题 */}
            <div className="flex items-center gap-2 mb-4">
              <Palette className="text-gray-700" size={20} />
              <h3 className="text-lg font-bold text-gray-800">风格主题切换</h3>
            </div>

            {/* 当前状态显示 */}
            <div className="mb-4 p-3 bg-gray-100 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">当前模式：</span>
                <div className="flex items-center gap-1">
                  {colorMode === 'light' && <Sun size={16} className="text-yellow-500" />}
                  {colorMode === 'dark' && <Moon size={16} className="text-blue-500" />}
                  {colorMode === 'low-saturation' && (
                    <Monitor size={16} className="text-gray-500" />
                  )}
                  <span className="font-medium capitalize">{colorMode}</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-600">设备亮度：</span>
                <span className="font-medium">{brightness}%</span>
              </div>
            </div>

            {/* 主题选项 */}
            <div className="space-y-3">
              {availableThemes.map(theme => {
                const config = THEME_CONFIGS[theme];
                const isActive = currentTheme === theme;

                return (
                  <motion.button
                    key={theme}
                    onClick={() => handleThemeSelect(theme)}
                    className={`w-full p-3 rounded-xl border-2 transition-all duration-300 ${
                      isActive
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center gap-3">
                      {/* 主题色彩预览 */}
                      <div className="flex gap-1">
                        <div
                          className="w-4 h-4 rounded-full border border-white/50"
                          style={{ backgroundColor: config.primary }}
                        />
                        <div
                          className="w-4 h-4 rounded-full border border-white/50"
                          style={{ backgroundColor: config.secondary }}
                        />
                        <div
                          className="w-4 h-4 rounded-full border border-white/50"
                          style={{ backgroundColor: config.accent }}
                        />
                      </div>

                      {/* 主题信息 */}
                      <div className="flex-1 text-left">
                        <div className="font-medium text-gray-800">{config.name}</div>
                        <div className="text-xs text-gray-500">{config.description}</div>
                      </div>

                      {/* 选中状态 */}
                      {isActive && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center"
                        >
                          <div className="w-2 h-2 bg-white rounded-full" />
                        </motion.div>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* 智能适配说明 */}
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <div className="text-sm text-blue-800">
                <div className="font-medium mb-1">💡 智能响应功能</div>
                <div className="text-xs text-blue-600">
                  • 设备亮度 &lt; 30% 时自动开启低饱和模式
                  <br />
                  • 设备亮度 &lt; 60% 时自动切换暗色模式
                  <br />• 每30秒自动检测环境光线变化
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 点击外部关闭 */}
      {isOpen && <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />}
    </div>
  );
};

// 用NoSSR包装以防止Hydration错误
const ThemeSwitcherWithNoSSR: React.FC<ThemeSwitcherProps> = (props) => (
  <NoSSR fallback={
    <div className={`relative ${props.className || ''}`}>
      <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white">
        <Palette size={18} />
        <span className="hidden sm:inline text-sm font-medium">主题</span>
      </div>
    </div>
  }>
    <ThemeSwitcher {...props} />
  </NoSSR>
);

export default ThemeSwitcherWithNoSSR;
