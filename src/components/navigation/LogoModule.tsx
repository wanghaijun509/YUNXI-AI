/**
 * 主页导航栏LOGO模块 - 独立组件
 *
 * 设计原则：
 * 1. 引用核心LOGO组件，确保与工作台完全一致
 * 2. 完全隔离的LOGO组件，避免与其他导航模块冲突
 * 3. 专为主页导航栏优化的配置
 * 4. 支持响应式设计和主题适配
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CoreLogo } from '@/components/shared/CoreLogo';

interface LogoModuleProps {
  className?: string;
}

export const LogoModule: React.FC<LogoModuleProps> = ({ className = '' }) => {
  return (
    <motion.div
      className={`flex items-center ${className}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      style={{
        marginLeft: 0,
        paddingLeft: 0,
        zIndex: 10,
      }}
    >
      {/* 桌面端LOGO - 中等尺寸 */}
      <div className="hidden md:block">
        <CoreLogo
          size="medium"
          variant="light"
          showIcon={true}
          showSubtitle={true}
          animated={true}
          className="transition-all duration-300"
        />
      </div>

      {/* 移动端LOGO - 小尺寸 */}
      <div className="block md:hidden">
        <CoreLogo
          size="small"
          variant="light"
          showIcon={true}
          showSubtitle={true}
          animated={true}
          className="transition-all duration-300"
        />
      </div>
    </motion.div>
  );
};

export default LogoModule;
