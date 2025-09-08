/**
 * 云夕AI平台 - 工作台页面
 * 遵循UnifiedPageBackground规范，使用统一背景
 */

'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { UnifiedBackground } from '@/components/UnifiedBackground';
import { WorkspaceNavigation } from '@/components/workspace/WorkspaceNavigation';
import { CreationGuide } from '@/components/workspace/CreationGuide';
import { MyWorks } from '@/components/workspace/MyWorks';
import { StreamlineCreation } from '@/components/workspace/StreamlineCreation';
import { ImitationWriting } from '@/components/workspace/ImitationWriting';
import { AIShortStory } from '@/components/workspace/AIShortStory';
import { AIGeneratorTools } from '@/components/workspace/AIGeneratorTools';
import { PromptLibrary } from '@/components/workspace/PromptLibrary';
import { HotRankings } from '@/components/workspace/HotRankings';
import { InspirationCollection } from '@/components/workspace/InspirationCollection';

// 工作台模块类型
export type WorkspaceModule = 
  | 'creation-guide'
  | 'my-works'
  | 'streamline-creation'
  | 'imitation-writing'
  | 'ai-short-story'
  | 'ai-generator-tools'
  | 'prompt-library'
  | 'hot-rankings'
  | 'inspiration-collection';

export default function WorkspacePage() {
  // 当前活跃模块 - 默认显示创作指引
  const [activeModule, setActiveModule] = useState<WorkspaceModule>('creation-guide');

  // 渲染当前活跃模块
  const renderActiveModule = () => {
    switch (activeModule) {
      case 'creation-guide':
        return <CreationGuide />;
      case 'my-works':
        return <MyWorks />;
      case 'streamline-creation':
        return <StreamlineCreation />;
      case 'imitation-writing':
        return <ImitationWriting />;
      case 'ai-short-story':
        return <AIShortStory />;
      case 'ai-generator-tools':
        return <AIGeneratorTools />;
      case 'prompt-library':
        return <PromptLibrary />;
      case 'hot-rankings':
        return <HotRankings />;
      case 'inspiration-collection':
        return <InspirationCollection />;
      default:
        return <CreationGuide />;
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* 统一背景 - 遵循UnifiedPageBackground规范 */}
      <UnifiedBackground />

      {/* 工作台内容 */}
      <div className="relative z-10">
        {/* 工作台顶部导航栏 */}
        <WorkspaceNavigation 
          activeModule={activeModule}
          onModuleChange={setActiveModule}
        />

        {/* 工作台主内容区域 */}
        <main className="relative pt-20">
          <motion.div
            key={activeModule}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="min-h-screen"
          >
            {renderActiveModule()}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
