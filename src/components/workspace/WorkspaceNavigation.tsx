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
import { EnhancedLogo } from '@/components/EnhancedLogo';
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
    <nav className="relative w-full bg-black/20 backdrop-blur-xl border-b border-white/10">
      <div className="w-full px-6 py-4">
        <div className="flex items-center justify-between w-full">
          {/* 左侧：LOGO和首页链接 */}
          <div className="flex items-center gap-8">
            {/* 平台LOGO - 引用主页LOGO */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              onClick={handleGoHome}
              className="cursor-pointer"
            >
              <EnhancedLogo
                size="md"
                showText={true}
              />
            </motion.div>

            {/* 首页链接 */}
            <motion.button
              onClick={handleGoHome}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-300 text-white"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <Home size={18} />
              <span className="font-medium">首页</span>
            </motion.button>
          </div>

          {/* 右侧：工作台模块导航 */}
          <div className="flex items-center gap-2 overflow-x-auto">
            {navigationItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;

              return (
                <motion.button
                  key={item.id}
                  onClick={() => onModuleChange(item.id)}
                  className={`
                    relative flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 whitespace-nowrap
                    ${isActive 
                      ? 'bg-gradient-to-r from-blue-500/30 to-purple-500/30 text-white border border-blue-400/50' 
                      : 'bg-white/5 hover:bg-white/15 text-white/80 hover:text-white'
                    }
                  `}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 + index * 0.05 }}
                  title={item.description}
                >
                  {/* 活跃指示器 */}
                  {isActive && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg"
                      layoutId="activeTab"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}

                  {/* 图标 */}
                  <Icon size={16} className="relative z-10" />
                  
                  {/* 文字 */}
                  <span className="relative z-10 text-sm">{item.label}</span>

                  {/* 悬停光效 */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 rounded-lg"
                    whileHover={{ opacity: 1, x: ['-100%', '100%'] }}
                    transition={{ duration: 0.6 }}
                  />
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 底部装饰线 */}
      <motion.div
        className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500"
        initial={{ width: 0 }}
        animate={{ width: '100%' }}
        transition={{ duration: 1, delay: 0.5 }}
      />
    </nav>
  );
};

export default WorkspaceNavigation;
