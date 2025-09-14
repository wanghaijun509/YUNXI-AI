/**
 * 导航栏用户操作模块 - 独立组件
 * 包含登录、注册、用户菜单等功能
 */

'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Settings, LogOut, Sparkles } from 'lucide-react';

interface UserActionsModuleProps {
  className?: string;
}

export const UserActionsModule: React.FC<UserActionsModuleProps> = ({ className = '' }) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleRegister = () => {
    // 用户注册处理器 - 待实现
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setIsUserMenuOpen(false);
  };

  return (
    <div className={`flex items-center space-x-4 ${className}`}>
      {!isLoggedIn ? (
        <>
          {/* 登录按钮 */}
          <motion.button
            onClick={handleLogin}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors
              text-white/90 hover:text-white hover:bg-white/10`}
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
            登录
          </motion.button>

          {/* 注册按钮 */}
          <motion.button
            onClick={handleRegister}
            className={`relative px-6 py-2 text-sm font-medium text-white bg-gradient-to-r
              from-blue-600 to-purple-600 rounded-lg overflow-hidden group`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.div
              className={`absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600
                opacity-0 group-hover:opacity-100 transition-opacity`}
              initial={{ x: '-100%' }}
              whileHover={{ x: 0 }}
              transition={{ duration: 0.3 }}
            />
            <span className="relative flex items-center gap-2">
              <Sparkles size={16} />
              免费注册
            </span>
          </motion.button>
        </>
      ) : (
        /* 用户菜单 */
        <div className="relative">
          <motion.button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors
              text-white/90 hover:text-white hover:bg-white/10`}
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
          >
            <div
              className={`w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600
              rounded-full flex items-center justify-center`}
            >
              <User size={16} className="text-white" />
            </div>
            <span className="hidden md:block text-sm font-medium">用户名</span>
          </motion.button>

          {/* 用户下拉菜单 */}
          <AnimatePresence>
            {isUserMenuOpen && (
              <motion.div
                className={`absolute top-full mt-2 right-0 w-48 bg-white/95 backdrop-blur-xl
                  rounded-xl shadow-2xl border border-white/30 overflow-hidden z-50`}
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <motion.button
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                  whileHover={{ x: 5 }}
                >
                  <Settings size={16} className="text-gray-600" />
                  <span className="text-sm text-gray-800">账户设置</span>
                </motion.button>

                <motion.button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-red-50 transition-colors"
                  whileHover={{ x: 5 }}
                >
                  <LogOut size={16} className="text-red-600" />
                  <span className="text-sm text-red-800">退出登录</span>
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default UserActionsModule;
