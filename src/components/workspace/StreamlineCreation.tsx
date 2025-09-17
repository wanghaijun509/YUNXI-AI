/**
 * 云夕AI平台 - 流水式创作小说模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, Clock, Target } from 'lucide-react';
import { WorkspaceModuleWrapper, WorkspaceModuleContent } from './WorkspaceModuleWrapper';

export const StreamlineCreation: React.FC = () => {
  return (
    <WorkspaceModuleWrapper moduleId="streamline-creation">
      <WorkspaceModuleContent className="pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-6">
        <div className="text-center animate-fade-in">
          <Zap className="text-yellow-400 mx-auto mb-4" size={64} />
          <h1 className="text-4xl font-bold text-white mb-4">流水式创作小说</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
            高效的流水式创作流程，让您的创作更加顺畅
          </p>
          <button className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg font-medium hover:scale-105 active:scale-95 transition-transform duration-200">
            开始流水式创作
          </button>
        </div>
        </div>
      </WorkspaceModuleContent>
    </WorkspaceModuleWrapper>
  );
};

export default StreamlineCreation;
