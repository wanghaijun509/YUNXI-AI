/**
 * 快速修复工作台模块的JSX语法
 */

const fs = require('fs');
const path = require('path');

const workspaceDir = path.join(__dirname, '../src/components/workspace');

// 修复 ImitationWriting
const imitationPath = path.join(workspaceDir, 'ImitationWriting.tsx');
const imitationContent = `/**
 * 云夕AI平台 - 仿写一键成篇模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Copy, FileText, Zap } from 'lucide-react';
import { WorkspaceModuleWrapper, WorkspaceModuleContent } from './WorkspaceModuleWrapper';

export const ImitationWriting: React.FC = () => {
  return (
    <WorkspaceModuleWrapper moduleId="imitation-writing">
      <WorkspaceModuleContent className="pt-8 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center animate-fade-in">
            <Copy className="text-blue-400 mx-auto mb-4" size={64} />
            <h1 className="text-4xl font-bold text-white mb-4">仿写一键成篇</h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
              基于范文的智能仿写，快速生成高质量内容
            </p>
            <button className="px-8 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg font-medium hover:scale-105 active:scale-95 transition-transform duration-200">
              开始仿写创作
            </button>
          </div>
        </div>
      </WorkspaceModuleContent>
    </WorkspaceModuleWrapper>
  );
};

export default ImitationWriting;
`;

// 修复 PromptLibrary
const promptPath = path.join(workspaceDir, 'PromptLibrary.tsx');
const promptContent = `/**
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
`;

// 修复 HotRankings
const hotPath = path.join(workspaceDir, 'HotRankings.tsx');
const hotContent = `/**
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
`;

// 修复 InspirationCollection
const inspirationPath = path.join(workspaceDir, 'InspirationCollection.tsx');
const inspirationContent = `/**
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
`;

// 修复 AIGeneratorTools
const toolsPath = path.join(workspaceDir, 'AIGeneratorTools.tsx');
const toolsContent = `/**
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
`;

// 写入文件
fs.writeFileSync(imitationPath, imitationContent);
fs.writeFileSync(promptPath, promptContent);
fs.writeFileSync(hotPath, hotContent);
fs.writeFileSync(inspirationPath, inspirationContent);
fs.writeFileSync(toolsPath, toolsContent);

console.log('✅ 所有工作台模块已修复完成！');
