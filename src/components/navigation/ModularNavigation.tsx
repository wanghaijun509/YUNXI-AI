/**
 * 模块化导航栏组件
 * 将各个功能模块完全隔离，避免组件间冲突
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LogoModule } from './LogoModule';
import { NavigationMenuModule } from './NavigationMenuModule';
import { UserActionsModule } from './UserActionsModule';
import { MobileMenuModule } from './MobileMenuModule';
import { useBrowserService } from '@/hooks/useServices';

interface ModularNavigationProps {
  className?: string;
}

export const ModularNavigation: React.FC<ModularNavigationProps> = ({ className = '' }) => {
  const browserService = useBrowserService();
  const [scrolled, setScrolled] = useState(false);

  // 监听滚动事件
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = browserService.getScrollPosition();
      const isScrolled = scrollPosition.y > 50;
      setScrolled(isScrolled);
    };

    browserService.addEventListener('scroll', handleScroll);
    return () => browserService.removeEventListener('scroll', handleScroll);
  }, [browserService]);

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-[9999] transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-xl shadow-lg border-b border-white/20'
          : 'bg-transparent'
      } ${className}`}
      style={{
        width: '100vw',
        margin: 0,
        padding: 0,
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
      }}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="w-full">
        <div
          className="flex items-center justify-between h-16"
          style={{ paddingLeft: '4px', paddingRight: '16px' }}
        >
          {/* LOGO模块 - 完全独立，不受滚动影响 */}
          <LogoModule className="flex-shrink-0" />

          {/* 桌面端导航菜单模块 - 完全独立，不受滚动影响 */}
          <NavigationMenuModule className="flex-1 justify-center" />

          {/* 用户操作模块 - 完全独立，不受滚动影响 */}
          <UserActionsModule className="flex-shrink-0" />

          {/* 移动端菜单模块 - 完全独立，不受滚动影响 */}
          <MobileMenuModule className="flex-shrink-0" />
        </div>
      </div>
    </motion.nav>
  );
};

export default ModularNavigation;
