/**
 * 云夕AI平台 - 工作台模块包装器
 * 确保每个模块的背景独立隔离，避免修改联动
 */

'use client';

import React from 'react';

interface WorkspaceModuleWrapperProps {
  children: React.ReactNode;
  className?: string;
  moduleId?: string;
}

/**
 * 工作台模块包装器组件
 * 
 * 功能特性：
 * 1. 提供统一的模块容器结构
 * 2. 确保背景透明，不干扰UnifiedBackground
 * 3. 提供独立的样式作用域
 * 4. 支持模块级别的样式隔离
 */
export const WorkspaceModuleWrapper: React.FC<WorkspaceModuleWrapperProps> = ({
  children,
  className = '',
  moduleId = 'workspace-module'
}) => {
  return (
    <div 
      className={`workspace-module-container ${className}`}
      data-module-id={moduleId}
      style={{
        // 确保背景完全透明
        background: 'transparent',
        backgroundColor: 'transparent',
        // 确保不影响父级背景
        isolation: 'isolate',
        // 提供独立的层叠上下文
        position: 'relative',
        zIndex: 1
      }}
    >
      {children}
    </div>
  );
};

/**
 * 工作台模块内容包装器
 * 用于包装模块的主要内容区域
 */
export const WorkspaceModuleContent: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  return (
    <div 
      className={`workspace-module-content min-h-screen text-white ${className}`}
      style={{
        // 确保内容区域背景透明
        background: 'transparent',
        backgroundColor: 'transparent'
      }}
    >
      {children}
    </div>
  );
};

export default WorkspaceModuleWrapper;
