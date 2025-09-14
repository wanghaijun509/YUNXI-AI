/**
 * 导航栏移动端菜单模块 - 独立组件
 * 移动端汉堡菜单和侧边栏
 */

'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, Settings, LogOut, Sparkles } from 'lucide-react';

interface MobileMenuModuleProps {
  className?: string;
}

// 移动端导航菜单项
const MOBILE_NAV_ITEMS = [
  { id: 'tools', label: '创作工具', href: '#tools' },
  { id: 'guide', label: '创作指南', href: '#guide' },
  { id: 'showcase', label: '作品展示', href: '#showcase' },
  { id: 'community', label: '创作社区', href: '#community' },
  { id: 'pricing', label: '定价方案', href: '#pricing' },
];

export const MobileMenuModule: React.FC<MobileMenuModuleProps> = ({ className = '' }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className={`md:hidden ${className}`}>
      {/* 汉堡菜单按钮 */}
      <motion.button
        onClick={toggleMobileMenu}
        className="p-2 rounded-lg transition-colors text-white/90 hover:text-white hover:bg-white/10"
        style={{
          color: '#FFFFFF',
          textShadow: `
            0 0 8px rgba(22, 93, 255, 0.8),
            0 0 16px rgba(22, 93, 255, 0.6),
            0 0 24px rgba(255, 215, 0, 0.4),
            2px 2px 4px rgba(0, 0, 0, 0.8),
            -1px -1px 1px rgba(0, 0, 0, 0.7),
            1px 1px 1px rgba(0, 0, 0, 0.7)
          `,
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <AnimatePresence mode="wait">
          {isMobileMenuOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X size={24} />
            </motion.div>
          ) : (
            <motion.div
              key="menu"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Menu size={24} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* 移动端侧边栏菜单 */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* 背景遮罩 */}
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggleMobileMenu}
            />

            {/* 侧边栏 */}
            <motion.div
              className="fixed top-0 right-0 h-full w-80 bg-white/95 backdrop-blur-xl shadow-2xl z-50 overflow-y-auto"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            >
              <div className="p-6">
                {/* 头部 */}
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-bold text-gray-800">菜单</h2>
                  <button
                    onClick={toggleMobileMenu}
                    className="p-2 text-gray-600 hover:text-gray-800 rounded-lg hover:bg-gray-100"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* 导航菜单 */}
                <nav className="space-y-2 mb-8">
                  {MOBILE_NAV_ITEMS.map((item, index) => (
                    <motion.a
                      key={item.id}
                      href={item.href}
                      className={`block px-4 py-3 text-gray-700 hover:text-gray-900
                        hover:bg-gray-100 rounded-lg transition-colors`}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={toggleMobileMenu}
                    >
                      {item.label}
                    </motion.a>
                  ))}
                </nav>

                {/* 用户操作区域 */}
                <div className="border-t border-gray-200 pt-6">
                  {!isLoggedIn ? (
                    <div className="space-y-3">
                      <motion.button
                        onClick={handleLogin}
                        className={`w-full px-4 py-3 text-gray-700 hover:text-gray-900
                          hover:bg-gray-100 rounded-lg transition-colors text-left`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                      >
                        登录
                      </motion.button>

                      <motion.button
                        className={`w-full px-4 py-3 text-white bg-gradient-to-r from-blue-600 to-purple-600
                          rounded-lg font-medium flex items-center justify-center gap-2`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Sparkles size={16} />
                        免费注册
                      </motion.button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-lg">
                        <div
                          className={`w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600
                          rounded-full flex items-center justify-center`}
                        >
                          <User size={18} className="text-white" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-800">用户名</div>
                          <div className="text-sm text-gray-600">user@example.com</div>
                        </div>
                      </div>

                      <motion.button
                        className={`w-full flex items-center gap-3 px-4 py-3 text-gray-700
                          hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors`}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8 }}
                      >
                        <Settings size={16} />
                        账户设置
                      </motion.button>

                      <motion.button
                        onClick={handleLogout}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-red-600
                          hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors`}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.9 }}
                      >
                        <LogOut size={16} />
                        退出登录
                      </motion.button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MobileMenuModule;
