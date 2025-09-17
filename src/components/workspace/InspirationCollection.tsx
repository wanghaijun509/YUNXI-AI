/**
 * 云夕AI平台 - 灵感收集模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Heart, Bookmark } from 'lucide-react';
import { WorkspaceModuleWrapper, WorkspaceModuleContent } from './WorkspaceModuleWrapper';

export const InspirationCollection: React.FC = () => {
  return (
    <WorkspaceModuleWrapper moduleId="inspiration-collection">
      <WorkspaceModuleContent className="pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center animate-fade-in">
            <Lightbulb className="text-yellow-400 mx-auto mb-4" size={64} />
            <h1 className="text-4xl font-bold text-white mb-4">灵感收集</h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
              收集和管理创作灵感，让好想法不再遗失
            </p>
            <button className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg font-medium hover:scale-105 active:scale-95 transition-transform duration-200">
              管理灵感
            </button>
          </div>
        </div>
      </WorkspaceModuleContent>
    </WorkspaceModuleWrapper>
  );
};

export default InspirationCollection;
