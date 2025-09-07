/**
 * 导航栏LOGO模块 - 独立组件
 * 完全隔离的LOGO组件，避免与其他导航模块冲突
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { SafeEnhancedLogo } from '../SafeEnhancedLogo';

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
      style={{ marginLeft: 0, paddingLeft: 0 }}
    >
      {/* 桌面端安全增强LOGO - 固定light变体 */}
      <div className="hidden md:block">
        <SafeEnhancedLogo
          size="medium"
          variant="light"
          showIcon={true}
          showSubtitle={true}
          animated={true}
        />
      </div>

      {/* 移动端安全增强LOGO - 固定light变体 */}
      <div className="block md:hidden">
        <SafeEnhancedLogo
          size="small"
          variant="light"
          showIcon={true}
          showSubtitle={true}
          animated={true}
        />
      </div>
    </motion.div>
  );
};

export default LogoModule;
