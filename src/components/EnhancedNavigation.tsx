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
import ProfessionalLogo from './ProfessionalLogo';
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
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-xl shadow-lg border-b border-white/20'
          : 'bg-transparent'
      } ${className}`}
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
              />
            </div>

            {/* 移动端简化LOGO */}
            <div className="block md:hidden">
              <ProfessionalLogo
                size="nav"
                showText={true}
                isDarkMode={scrolled}
              />
            </div>
          </div>

          {/* 桌面端导航菜单 */}
          <div className="hidden md:flex items-center space-x-8">
            {NAV_ITEMS.map(item => (
              <div key={item.id} className="relative">
                <button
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
                    <div
                      className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-600"
                    />
                  )}
                </button>

                {/* 创作指南下拉菜单 */}
                <AnimatePresence>
                  {item.hasDropdown && isGuideOpen && (
                    <div
                      className={`absolute top-full mt-2 left-0 w-80 bg-white/95 backdrop-blur-xl
                        rounded-2xl shadow-2xl border border-white/30 overflow-hidden`}
                    >
                      {GUIDE_MENU_ITEMS.map((menuItem, index) => {
                        const IconComponent = menuItem.icon;
                        return (
                          <a
                            key={menuItem.id}
                            href={menuItem.href}
                            className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
                          >
                            <div className="p-2 bg-blue-100 rounded-lg">
                              <IconComponent size={16} className="text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <div className="font-medium text-gray-800">{menuItem.label}</div>
                              <div className="text-sm text-gray-600">{menuItem.description}</div>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* 登录/用户区域 */}
          <div className="hidden md:flex items-center gap-4">
            {!isLoggedIn ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLogin}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full font-medium"
                >
                  登录
                </button>
                <button
                  className={`px-4 py-2 border rounded-full font-medium transition-colors ${
                    scrolled
                      ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      : 'border-white/30 text-white hover:bg-white/10'
                  }`}
                >
                  注册
                </button>
              </div>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600"
                >
                  <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                    <User size={16} className="text-gray-600" />
                  </div>
                </button>

                {/* 用户菜单 */}
                <AnimatePresence>
                  {userMenuOpen && (
                    <div
                      className={`absolute top-full mt-2 right-0 w-48 bg-white/95 backdrop-blur-xl
                        rounded-2xl shadow-2xl border border-white/30 overflow-hidden`}
                    >
                      <div className="p-4 border-b border-gray-200">
                        <div className="font-medium text-gray-800">创作者</div>
                        <div className="text-sm text-gray-600">user@example.com</div>
                      </div>

                      <div className="py-2">
                        <button
                          className={`w-full flex items-center gap-3 px-4 py-2 text-left
                            hover:bg-gray-50 transition-colors`}
                        >
                          <BookOpen size={16} className="text-gray-600" />
                          <span className="text-gray-700">我的作品</span>
                        </button>

                        <button
                          className={`w-full flex items-center gap-3 px-4 py-2 text-left
                            hover:bg-gray-50 transition-colors`}
                        >
                          <Settings size={16} className="text-gray-600" />
                          <span className="text-gray-700">设置</span>
                        </button>

                        <button
                          onClick={handleLogout}
                          className={`w-full flex items-center gap-3 px-4 py-2 text-left
                            hover:bg-gray-50 transition-colors`}
                        >
                          <LogOut size={16} className="text-gray-600" />
                          <span className="text-gray-700">退出</span>
                        </button>
                      </div>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* 移动端菜单按钮 */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`md:hidden p-2 rounded-lg ${scrolled ? 'text-gray-700' : 'text-white'}`}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* 移动端菜单 */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div
            className="md:hidden bg-white/95 backdrop-blur-xl border-t border-white/20"
          >
            <div className="px-4 py-6 space-y-4">
              {NAV_ITEMS.map(item => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => handleNavClick(item.id)}
                  className="block py-2 text-gray-700 font-medium"
                >
                  {item.label}
                </a>
              ))}

              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={handleLogin}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium"
                >
                  登录 / 注册
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default EnhancedNavigation;
