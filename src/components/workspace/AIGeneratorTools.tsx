/**
 * 云夕AI平台 - AI生成器工具集模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Settings, Zap, Wrench } from 'lucide-react';
import { WorkspaceModuleWrapper, WorkspaceModuleContent } from './WorkspaceModuleWrapper';

export const AIGeneratorTools: React.FC = () => {
  return (
    <WorkspaceModuleWrapper moduleId="ai-generator-tools">
      <WorkspaceModuleContent className="pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center animate-fade-in">
            <Settings className="text-green-400 mx-auto mb-4" size={64} />
            <h1 className="text-4xl font-bold text-white mb-4">AI生成器工具集</h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
              多种AI创作工具，满足不同创作需求
            </p>
            <button className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium hover:scale-105 active:scale-95 transition-transform">
              探索AI工具
            </button>
          </div>
        </div>
      </WorkspaceModuleContent>
    </WorkspaceModuleWrapper>
  );
};

export default AIGeneratorTools;
