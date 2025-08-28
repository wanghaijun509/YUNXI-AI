/**
 * 导航栏菜单模块 - 独立组件
 * 完全隔离的导航菜单组件
 */

'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, BookOpen, Lightbulb, TrendingUp } from 'lucide-react';

interface NavigationMenuModuleProps {
  className?: string;
}

// 导航菜单项
const NAV_ITEMS = [
  { id: 'writing-tools', label: '创作工具', href: '#writing-tools' },
  { id: 'writing-guide', label: '创作指南', href: '#writing-guide' },
  { id: 'works-showcase', label: '作品展示', href: '#works-showcase' },
  { id: 'community', label: '创作社区', href: '#community' },
  { id: 'pricing', label: '定价方案', href: '#pricing' },
];



export const NavigationMenuModule: React.FC<NavigationMenuModuleProps> = ({ className = '' }) => {
  const [activeItem, setActiveItem] = useState('writing-tools');

  // 平滑滚动到指定元素
  const scrollToElement = (elementId: string) => {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest'
      });
    }
  };

  const handleNavClick = (itemId: string, href: string) => {
    setActiveItem(itemId);

    // 移除 # 并滚动到对应元素
    const elementId = href.replace('#', '');
    scrollToElement(elementId);
  };

  return (
    <div className={`hidden md:flex items-center space-x-8 ${className}`}>
      {NAV_ITEMS.map(item => (
        <div key={item.id} className="relative">
          <motion.button
            onClick={() => handleNavClick(item.id, item.href)}
            className={`relative px-3 py-2 text-sm font-medium transition-colors duration-200
              flex items-center gap-1 text-white/90 hover:text-white`}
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
            whileHover={{ y: -1 }}
          >
            {item.label}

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
        </div>
      ))}
    </div>
  );
};

export default NavigationMenuModule;
