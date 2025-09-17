/**
 * 云夕AI平台 - 热榜扫榜模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, BarChart3, Star } from 'lucide-react';
import { WorkspaceModuleWrapper, WorkspaceModuleContent } from './WorkspaceModuleWrapper';

export const HotRankings: React.FC = () => {
  return (
    <WorkspaceModuleWrapper moduleId="hot-rankings">
      <WorkspaceModuleContent className="pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center animate-fade-in">
            <TrendingUp className="text-red-400 mx-auto mb-4" size={64} />
            <h1 className="text-4xl font-bold text-white mb-4">热榜扫榜</h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
              热门作品和趋势分析，把握创作风向
            </p>
            <button className="px-8 py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-lg font-medium hover:scale-105 active:scale-95 transition-transform duration-200">
              查看热榜
            </button>
          </div>
        </div>
      </WorkspaceModuleContent>
    </WorkspaceModuleWrapper>
  );
};

export default HotRankings;
