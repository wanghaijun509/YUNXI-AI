/**
 * 云夕AI平台 - 工作台顶部导航栏
 * 左右拉满页面，包含LOGO、首页链接和所有工作台模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { 
  Home, 
  BookOpen, 
  FileText, 
  Zap, 
  Copy, 
  PenTool, 
  Settings, 
  Library, 
  TrendingUp, 
  Lightbulb 
} from 'lucide-react';
import { WorkspaceLogo } from './WorkspaceLogo';
import type { WorkspaceModule } from '@/app/workspace/page';

interface WorkspaceNavigationProps {
  activeModule: WorkspaceModule;
  onModuleChange: (module: WorkspaceModule) => void;
}

// 导航项配置
const navigationItems = [
  {
    id: 'creation-guide' as WorkspaceModule,
    label: '创作指引',
    icon: BookOpen,
    description: '新手指导和创作技巧'
  },
  {
    id: 'my-works' as WorkspaceModule,
    label: '我的作品',
    icon: FileText,
    description: '管理和编辑您的作品'
  },
  {
    id: 'streamline-creation' as WorkspaceModule,
    label: '流水式创作小说',
    icon: Zap,
    description: '高效的流水式创作流程'
  },
  {
    id: 'imitation-writing' as WorkspaceModule,
    label: '仿写一键成篇',
    icon: Copy,
    description: '基于范文的智能仿写'
  },
  {
    id: 'ai-short-story' as WorkspaceModule,
    label: 'AI写短篇',
    icon: PenTool,
    description: 'AI辅助短篇小说创作'
  },
  {
    id: 'ai-generator-tools' as WorkspaceModule,
    label: 'AI生成器工具集',
    icon: Settings,
    description: '多种AI创作工具'
  },
  {
    id: 'prompt-library' as WorkspaceModule,
    label: '提示词库',
    icon: Library,
    description: '丰富的创作提示词'
  },
  {
    id: 'hot-rankings' as WorkspaceModule,
    label: '热榜扫榜',
    icon: TrendingUp,
    description: '热门作品和趋势分析'
  },
  {
    id: 'inspiration-collection' as WorkspaceModule,
    label: '灵感收集',
    icon: Lightbulb,
    description: '收集和管理创作灵感'
  }
];

export const WorkspaceNavigation: React.FC<WorkspaceNavigationProps> = ({
  activeModule,
  onModuleChange
}) => {
  const router = useRouter();

  // 返回首页
  const handleGoHome = () => {
    router.push('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 w-full bg-transparent backdrop-blur-xl z-50">
      <div className="w-full px-6 py-4">
        {/* 弹性布局：左侧LOGO，中间导航选项自适应拉宽，右侧占位 */}
        <div className="flex items-center justify-between w-full">
          {/* 左侧：平台LOGO */}
          <div className="flex-shrink-0">
            <div
              onClick={handleGoHome}
              className="cursor-pointer"
            >
              <WorkspaceLogo />
            </div>
          </div>

          {/* 中间：工作台模块导航 - 自适应拉宽 */}
          <div className="flex-1 flex items-center justify-center mx-6">
            <div className="flex items-center gap-8 flex-wrap justify-center">
              {/* 首页选项 */}
              <motion.button
                onClick={handleGoHome}
                className={`
                  relative flex items-center gap-2 px-3 py-2 font-medium transition-colors duration-200 whitespace-nowrap text-sm
                  text-white/90 hover:text-white
                `}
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
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                title="返回首页"
              >
                <Home size={14} />
                <span>首页</span>

                {/* 动态下划线 - 与主页一致 */}
                {activeModule === 'home' && (
                  <motion.div
                    className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-600"
                    layoutId="activeWorkspaceIndicator"
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 0.2 }}
                  />
                )}
              </motion.button>

              {/* 工作台模块选项 */}
              {navigationItems.map((item, index) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;

                return (
                  <motion.button
                    key={item.id}
                    onClick={() => onModuleChange(item.id)}
                    className={`
                      relative flex items-center gap-2 px-3 py-2 font-medium transition-colors duration-200 whitespace-nowrap text-sm
                      text-white/90 hover:text-white
                    `}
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
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 + index * 0.03 }}
                    title={item.description}
                  >
                    {/* 活跃指示器 */}
                    {isActive && (
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg"
                        layoutId="activeWorkspaceTab"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}

                    {/* 图标 */}
                    <Icon size={14} className="relative z-10" />

                    {/* 文字 */}
                    <span className="relative z-10">{item.label}</span>

                    {/* 悬停光效 */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 rounded-lg"
                      whileHover={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* 右侧：占位区域，保持布局平衡 */}
          <div className="flex-shrink-0 w-20">
            {/* 可以在这里添加其他功能按钮，如设置、用户头像等 */}
          </div>
        </div>
      </div>


    </nav>
  );
};

export default WorkspaceNavigation;
