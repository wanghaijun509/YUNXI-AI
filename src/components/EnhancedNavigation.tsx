/**
 * 云夕AI平台 - 增强导航栏组件
 * 动态下划线 + 下拉菜单 + 登录注册按钮 + 响应式设计
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  User,
  Settings,
  LogOut,
  BookOpen,
  // Lightbulb,
  TrendingUp,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { ProfessionalLogo } from './ProfessionalLogo';
import { useBrowserService } from '@/hooks/useServices';

// 导航项配置
const NAV_ITEMS = [
  { id: 'features', label: '功能特色', href: '#features' },
  { id: 'tools', label: '创作工具', href: '#tools' },
  { id: 'guide', label: '创作指南', href: '#guide', hasDropdown: true },
  { id: 'pricing', label: '价格方案', href: '#pricing' },
  { id: 'community', label: '创作社区', href: '#community' },
];

// 创作指南下拉菜单项
const GUIDE_MENU_ITEMS = [
  {
    id: 'tutorial',
    label: '新手教程',
    icon: BookOpen,
    description: '从零开始学习小说创作',
    href: '/tutorial',
  },
  {
    id: 'analysis',
    label: '热门题材解析',
    icon: TrendingUp,
    description: '深度分析当前热门题材',
    href: '/analysis',
  },
  {
    id: 'cases',
    label: '成功案例',
    icon: Sparkles,
    description: '学习优秀作品的创作技巧',
    href: '/cases',
  },
];

interface EnhancedNavigationProps {
  className?: string;
}

export const EnhancedNavigation: React.FC<EnhancedNavigationProps> = ({ className = '' }) => {
  const browserService = useBrowserService();
  const [activeItem, setActiveItem] = useState<string>('features');
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // 监听滚动，改变导航栏样式
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = browserService.getScrollPosition();
      setScrolled(scrollPosition.y > 50);
    };

    browserService.addEventListener('scroll', handleScroll);
    return () => browserService.removeEventListener('scroll', handleScroll);
  }, [browserService]);

  const handleNavClick = (itemId: string) => {
    setActiveItem(itemId);
    setIsMobileMenuOpen(false);
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
    // 这里添加登录逻辑
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserMenuOpen(false);
    // 这里添加登出逻辑
  };

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-xl shadow-lg border-b border-white/20'
          : 'bg-transparent'
      } ${className}`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6">
        <div className="flex items-center justify-between h-16">
          {/* 专业LOGO - 最左侧位置 */}
          <div className="flex items-center">
            {/* 桌面端完整LOGO */}
            <div className="hidden md:block">
              <ProfessionalLogo
                size="nav"
                showText={true}
                isDarkMode={scrolled}
                isScrolled={scrolled}
              />
            </div>

            {/* 移动端简化LOGO */}
            <div className="block md:hidden">
              <ProfessionalLogo
                size="nav"
                showText={true}
                isDarkMode={scrolled}
                isScrolled={scrolled}
              />
            </div>
          </div>

          {/* 桌面端导航菜单 */}
          <div className="hidden md:flex items-center space-x-8">
            {NAV_ITEMS.map(item => (
              <div key={item.id} className="relative">
                <motion.button
                  onClick={() => {
                    if (item.hasDropdown) {
                      setIsGuideOpen(!isGuideOpen);
                    } else {
                      handleNavClick(item.id);
                    }
                  }}
                  className={`relative px-3 py-2 text-sm font-medium transition-colors
                    duration-200 flex items-center gap-1 ${
                      scrolled
                        ? 'text-gray-700 hover:text-gray-900'
                        : 'text-white/90 hover:text-white'
                    }`}
                  whileHover={{ y: -1 }}
                >
                  {item.label}
                  {item.hasDropdown && (
                    <motion.div
                      animate={{ rotate: isGuideOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown size={16} />
                    </motion.div>
                  )}

                  {/* 动态下划线 */}
                  {activeItem === item.id && (
                    <motion.div
                      className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-600"
                      layoutId="activeIndicator"
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 0.2 }}
                    />
                  )}
                </motion.button>

                {/* 创作指南下拉菜单 */}
                <AnimatePresence>
                  {item.hasDropdown && isGuideOpen && (
                    <motion.div
                      className={`absolute top-full mt-2 left-0 w-80 bg-white/95 backdrop-blur-xl
                        rounded-2xl shadow-2xl border border-white/30 overflow-hidden`}
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                    >
                      {GUIDE_MENU_ITEMS.map((menuItem, index) => {
                        const IconComponent = menuItem.icon;
                        return (
                          <motion.a
                            key={menuItem.id}
                            href={menuItem.href}
                            className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            whileHover={{ x: 5 }}
                          >
                            <div className="p-2 bg-blue-100 rounded-lg">
                              <IconComponent size={16} className="text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <div className="font-medium text-gray-800">{menuItem.label}</div>
                              <div className="text-sm text-gray-600">{menuItem.description}</div>
                            </div>
                          </motion.a>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* 登录/用户区域 */}
          <div className="hidden md:flex items-center gap-4">
            {!isLoggedIn ? (
              <div className="flex items-center gap-3">
                <motion.button
                  onClick={handleLogin}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full font-medium"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  登录
                </motion.button>
                <motion.button
                  className={`px-4 py-2 border rounded-full font-medium transition-colors ${
                    scrolled
                      ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      : 'border-white/30 text-white hover:bg-white/10'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  注册
                </motion.button>
              </div>
            ) : (
              <div className="relative">
                <motion.button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                    <User size={16} className="text-gray-600" />
                  </div>
                </motion.button>

                {/* 用户菜单 */}
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      className={`absolute top-full mt-2 right-0 w-48 bg-white/95 backdrop-blur-xl
                        rounded-2xl shadow-2xl border border-white/30 overflow-hidden`}
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="p-4 border-b border-gray-200">
                        <div className="font-medium text-gray-800">创作者</div>
                        <div className="text-sm text-gray-600">user@example.com</div>
                      </div>

                      <div className="py-2">
                        <motion.button
                          className={`w-full flex items-center gap-3 px-4 py-2 text-left
                            hover:bg-gray-50 transition-colors`}
                          whileHover={{ x: 5 }}
                        >
                          <BookOpen size={16} className="text-gray-600" />
                          <span className="text-gray-700">我的作品</span>
                        </motion.button>

                        <motion.button
                          className={`w-full flex items-center gap-3 px-4 py-2 text-left
                            hover:bg-gray-50 transition-colors`}
                          whileHover={{ x: 5 }}
                        >
                          <Settings size={16} className="text-gray-600" />
                          <span className="text-gray-700">设置</span>
                        </motion.button>

                        <motion.button
                          onClick={handleLogout}
                          className={`w-full flex items-center gap-3 px-4 py-2 text-left
                            hover:bg-gray-50 transition-colors`}
                          whileHover={{ x: 5 }}
                        >
                          <LogOut size={16} className="text-gray-600" />
                          <span className="text-gray-700">退出</span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* 移动端菜单按钮 */}
          <motion.button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`md:hidden p-2 rounded-lg ${scrolled ? 'text-gray-700' : 'text-white'}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </motion.button>
        </div>
      </div>

      {/* 移动端菜单 */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            className="md:hidden bg-white/95 backdrop-blur-xl border-t border-white/20"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="px-4 py-6 space-y-4">
              {NAV_ITEMS.map(item => (
                <motion.a
                  key={item.id}
                  href={item.href}
                  onClick={() => handleNavClick(item.id)}
                  className="block py-2 text-gray-700 font-medium"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {item.label}
                </motion.a>
              ))}

              <div className="pt-4 border-t border-gray-200">
                <motion.button
                  onClick={handleLogin}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  登录 / 注册
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default EnhancedNavigation;
