/**
 * 云夕AI平台 - AI写短篇模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { PenTool, Sparkles, BookOpen } from 'lucide-react';
import { WorkspaceModuleWrapper, WorkspaceModuleContent } from './WorkspaceModuleWrapper';

export const AIShortStory: React.FC = () => {
  return (
    <WorkspaceModuleWrapper moduleId="ai-short-story">
      <WorkspaceModuleContent className="pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center animate-fade-in">
            <PenTool className="text-purple-400 mx-auto mb-4" size={64} />
            <h1 className="text-4xl font-bold text-white mb-4">AI写短篇</h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
              AI辅助短篇小说创作，激发您的创作灵感
            </p>
            <button className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium hover:scale-105 active:scale-95 transition-transform">
              开始AI创作
            </button>
          </div>
        </div>
      </WorkspaceModuleContent>
    </WorkspaceModuleWrapper>
  );
};

export default AIShortStory;
