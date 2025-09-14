/**
 * 工作台LOGO模块 - 独立隔离组件
 *
 * 设计原则：
 * 1. 使用与主页完全相同的SafeEnhancedLogo组件
 * 2. 完全独立的模块，避免与其他组件联动
 * 3. 专为工作台导航栏优化的配置
 * 4. 支持响应式设计和主题适配
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import StaticLogo from '@/components/StaticLogo';

interface WorkspaceLogoProps {
  className?: string;
  isScrolled?: boolean;
}

export const WorkspaceLogo: React.FC<WorkspaceLogoProps> = ({
  className = '',
  isScrolled = false,
}) => {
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
      {/* 桌面端静态LOGO - 与主页完全一致 */}
      <div className="hidden md:block">
        <StaticLogo
          size="medium"
          variant="light"
          showIcon={true}
          showSubtitle={true}
        />
      </div>

      {/* 移动端静态LOGO - 与主页完全一致 */}
      <div className="block md:hidden">
        <StaticLogo
          size="small"
          variant="light"
          showIcon={true}
          showSubtitle={true}
        />
      </div>
    </motion.div>
  );
};

export default WorkspaceLogo;
