/**
 * 云夕AI平台 - 提示词库模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Library, BookOpen, Lightbulb } from 'lucide-react';
import { WorkspaceModuleWrapper, WorkspaceModuleContent } from './WorkspaceModuleWrapper';

export const PromptLibrary: React.FC = () => {
  return (
    <WorkspaceModuleWrapper moduleId="prompt-library">
      <WorkspaceModuleContent className="pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center animate-fade-in">
            <Library className="text-indigo-400 mx-auto mb-4" size={64} />
            <h1 className="text-4xl font-bold text-white mb-4">提示词库</h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
              丰富的创作提示词，激发无限创作灵感
            </p>
            <button className="px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-lg font-medium hover:scale-105 active:scale-95 transition-transform duration-200">
              浏览提示词库
            </button>
          </div>
        </div>
      </WorkspaceModuleContent>
    </WorkspaceModuleWrapper>
  );
};

export default PromptLibrary;
