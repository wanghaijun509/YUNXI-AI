/**
 * 云夕AI平台 - 导航模块
 * 响应式导航栏，支持多种主题风格
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  Home,
  PenTool,
  BookOpen,
  Users,
  Settings,
  User,
  LogIn,
  Search,
  Bell,
  Moon,
  Sun,
} from 'lucide-react';
import { useBrowserService } from '@/hooks/useServices';

// 导航模块配置
export const navigationModuleConfig = {
  id: 'navigation',
  name: '导航栏',
  version: '1.0.0',
  description: '响应式导航栏，包含菜单、搜索、用户功能等',
  priority: 0, // 关键模块
  dependencies: [],
  enabled: true,
};

// 导航菜单项类型
interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
  children?: NavItem[];
}

// 主导航菜单配置
const mainNavItems: NavItem[] = [
  { id: 'home', label: '首页', href: '/', icon: Home },
  { id: 'create', label: '创作中心', href: '/create', icon: PenTool },
  { id: 'library', label: '作品库', href: '/library', icon: BookOpen },
  { id: 'community', label: '社区', href: '/community', icon: Users, badge: 3 },
];

// 用户菜单配置
const userMenuItems: NavItem[] = [
  { id: 'profile', label: '个人资料', href: '/profile', icon: User },
  { id: 'settings', label: '设置', href: '/settings', icon: Settings },
];

// Logo组件
const Logo: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.5 }}
    className="flex items-center space-x-2"
  >
    <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
      <span className="text-white font-bold text-sm">云</span>
    </div>
    <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
      云夕AI
    </span>
  </motion.div>
);

// 搜索框组件
const SearchBox: React.FC<{ isOpen: boolean; onToggle: () => void }> = ({ isOpen, onToggle }) => (
  <div className="relative">
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onToggle}
      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
    >
      <Search className="w-5 h-5 text-gray-600 dark:text-gray-300" />
    </motion.button>

    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          transition={{ duration: 0.2 }}
          className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 z-50"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索作品、作者、标签..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              autoFocus
            />
          </div>
          <div className="mt-3 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex flex-wrap gap-2">
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">热门搜索</span>
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">玄幻</span>
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">都市</span>
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">科幻</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

// 通知按钮组件
const NotificationButton: React.FC = () => {
  const [hasNotifications] = useState(true);

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
    >
      <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
      {hasNotifications && (
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
      )}
    </motion.button>
  );
};

// 主题切换按钮
const ThemeToggle: React.FC = () => {
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
    // 这里可以集成实际的主题切换逻辑
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleTheme}
      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-gray-600 dark:text-gray-300" />
      ) : (
        <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
      )}
    </motion.button>
  );
};

// 导航项组件
const NavItem: React.FC<{ item: NavItem; isMobile?: boolean; onClick?: () => void }> = ({
  item,
  isMobile = false,
  onClick,
}) => (
  <motion.a
    href={item.href}
    onClick={onClick}
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    className={`
      flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors relative
      ${
        isMobile
          ? 'w-full hover:bg-gray-100 dark:hover:bg-gray-800'
          : 'hover:bg-gray-100 dark:hover:bg-gray-800'
      }
    `}
  >
    <item.icon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
    <span className="text-gray-700 dark:text-gray-200 font-medium">{item.label}</span>
    {item.badge && (
      <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">
        {item.badge}
      </span>
    )}
  </motion.a>
);

// 移动端菜单组件
const MobileMenu: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => (
  <AnimatePresence>
    {isOpen && (
      <>
        {/* 背景遮罩 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />

        {/* 菜单面板 */}
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: 0 }}
          exit={{ x: '-100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed left-0 top-0 h-full w-80 bg-white dark:bg-gray-900 shadow-xl z-50 lg:hidden"
        >
          <div className="p-6">
            {/* 头部 */}
            <div className="flex items-center justify-between mb-8">
              <Logo />
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* 导航菜单 */}
            <nav className="space-y-2">
              {mainNavItems.map(item => (
                <NavItem key={item.id} item={item} isMobile onClick={onClose} />
              ))}
            </nav>

            {/* 分割线 */}
            <div className="my-6 border-t border-gray-200 dark:border-gray-700"></div>

            {/* 用户菜单 */}
            <div className="space-y-2">
              {userMenuItems.map(item => (
                <NavItem key={item.id} item={item} isMobile onClick={onClose} />
              ))}
            </div>

            {/* 登录按钮 */}
            <div className="mt-6">
              <button className="w-full bg-gradient-to-r from-primary-500 to-secondary-500 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300">
                登录 / 注册
              </button>
            </div>
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

// 主导航组件
export const NavigationModule: React.FC = () => {
  const browserService = useBrowserService();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // 监听滚动事件
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = browserService.getScrollPosition();
      setIsScrolled(scrollPosition.y > 10);
    };

    browserService.addEventListener('scroll', handleScroll);
    return () => browserService.removeEventListener('scroll', handleScroll);
  }, [browserService]);

  // 关闭搜索框当点击外部时
  useEffect(() => {
    const handleClickOutside = (event: Event) => {
      const mouseEvent = event as MouseEvent;
      if (isSearchOpen && !(mouseEvent.target as Element).closest('.search-container')) {
        setIsSearchOpen(false);
      }
    };

    browserService.addEventListener('click', handleClickOutside);
    return () => browserService.removeEventListener('click', handleClickOutside);
  }, [isSearchOpen, browserService]);

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className={`
          fixed top-0 left-0 right-0 z-40 transition-all duration-300
          ${
            isScrolled
              ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm shadow-lg'
              : 'bg-white dark:bg-gray-900'
          }
        `}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Logo />

            {/* 桌面端导航 */}
            <nav className="hidden lg:flex items-center space-x-1">
              {mainNavItems.map(item => (
                <NavItem key={item.id} item={item} />
              ))}
            </nav>

            {/* 右侧功能区 */}
            <div className="flex items-center space-x-2">
              {/* 搜索 */}
              <div className="search-container">
                <SearchBox isOpen={isSearchOpen} onToggle={() => setIsSearchOpen(!isSearchOpen)} />
              </div>

              {/* 通知 */}
              <NotificationButton />

              {/* 主题切换 */}
              <ThemeToggle />

              {/* 登录按钮 - 桌面端 */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="hidden lg:flex items-center space-x-2 bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-300"
              >
                <LogIn className="w-4 h-4" />
                <span>登录</span>
              </motion.button>

              {/* 移动端菜单按钮 */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* 移动端菜单 */}
      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />

      {/* 占位符，防止内容被固定导航栏遮挡 */}
      <div className="h-16"></div>
    </>
  );
};

// 模块接口实现
export const navigationModule = {
  config: navigationModuleConfig,
  component: NavigationModule,
  initialize: async () => {
    // 导航模块初始化逻辑 - 待实现
  },
  destroy: async () => {
    // 导航模块销毁逻辑 - 待实现
  },
};

export default NavigationModule;
