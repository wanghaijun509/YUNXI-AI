/**
 * 导航栏LOGO模块 - 独立组件
 * 完全隔离的LOGO组件，避免与其他导航模块冲突
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import StaticLogo from '../StaticLogo';

interface LogoModuleProps {
  className?: string;
}

export const LogoModule: React.FC<LogoModuleProps> = ({ className = '' }) => {
  return (
    <div
      className={`flex items-center ${className}`}
      style={{ marginLeft: 0, paddingLeft: 0 }}
    >
      {/* 桌面端静态LOGO - 固定light变体 */}
      <div className="hidden md:block">
        <StaticLogo
          size="medium"
          variant="light"
          showIcon={true}
          showSubtitle={true}
        />
      </div>

      {/* 移动端静态LOGO - 固定light变体 */}
      <div className="block md:hidden">
        <StaticLogo
          size="small"
          variant="light"
          showIcon={true}
          showSubtitle={true}
        />
      </div>
    </div>
  );
};

export default LogoModule;
