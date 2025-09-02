/**
 * 云夕AI平台 - 创作工具模块
 * AI辅助创作功能集，提供从构思到完稿的全流程创作支持
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PenTool,
  Lightbulb,
  Users,
  Zap,
  Settings,
  BookOpen,
  Target,
  Clock,
  Star,
  ArrowRight,
  Play,
  Sparkles,
  Brain,
  FileText,
  Edit3,
  MessageSquare,
  Map,
} from 'lucide-react';

import { writingToolsModuleConfig, AI_TOOLS_CONFIG, TOOL_CATEGORIES, QUICK_START_TEMPLATES } from './WritingToolsConfig';

// 🧪 模块隔离测试 - 新增功能
export const ISOLATION_TEST_FEATURE = {
  name: '模块隔离测试功能',
  version: '1.0.0',
  description: '验证模块隔离系统的有效性',
  addedAt: new Date().toISOString()
};

// 🧪 新增测试组件
export const IsolationTestComponent: React.FC = () => {
  return (
    <div className="isolation-test-component p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <h3 className="text-lg font-semibold text-blue-800">模块隔离测试</h3>
      <p className="text-blue-600">这是一个测试组件，用于验证模块隔离系统</p>
      <div className="mt-2 text-sm text-blue-500">
        添加时间: {ISOLATION_TEST_FEATURE.addedAt}
      </div>
    </div>
  );
};
import { withStrictIsolation } from '@/core/isolation/ModuleIsolationDecorators';
import { UnifiedBackground } from '@/components/UnifiedBackground';
import { AIToolType, WritingStage, TextType } from './types';

// 工具卡片组件
const ToolCard: React.FC<{
  tool: typeof AI_TOOLS_CONFIG[0];
  onSelect: (toolId: string) => void;
  isSelected: boolean;
}> = ({ tool, onSelect, isSelected }) => {
  const getToolIcon = (type: AIToolType) => {
    switch (type) {
      case AIToolType.OUTLINE_GENERATOR:
        return Map;
      case AIToolType.CHARACTER_CREATOR:
        return Users;
      case AIToolType.PLOT_DEVELOPER:
        return Brain;
      case AIToolType.TEXT_OPTIMIZER:
        return Edit3;
      case AIToolType.DIALOGUE_ENHANCER:
        return MessageSquare;
      case AIToolType.SCENE_BUILDER:
        return FileText;
      default:
        return PenTool;
    }
  };

  const Icon = getToolIcon(tool.type);

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(tool.id)}
      className={`
        relative p-6 rounded-xl border cursor-pointer transition-all duration-300 glass-morphism
        ${isSelected
          ? 'border-blue-400/50 bg-blue-500/20 backdrop-blur-xl shadow-lg shadow-blue-500/25'
          : 'border-white/20 bg-white/10 backdrop-blur-xl hover:border-blue-400/30 hover:bg-white/15'
        }
      `}
    >
      {/* Premium标识 */}
      {tool.isPremium && (
        <div className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
          Premium
        </div>
      )}

      {/* 工具图标 */}
      <div className={`
        w-12 h-12 rounded-lg flex items-center justify-center mb-4
        ${isSelected 
          ? 'bg-blue-500 text-white' 
          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
        }
      `}>
        <Icon className="w-6 h-6" />
      </div>

      {/* 工具信息 */}
      <h3 className="text-lg font-semibold text-white mb-2">
        {tool.name}
      </h3>
      <p className="text-sm text-white/80 mb-4 line-clamp-3">
        {tool.description}
      </p>

      {/* 工具特性 */}
      <div className="flex flex-wrap gap-1 mb-4">
        {tool.features.slice(0, 3).map((feature, index) => (
          <span
            key={index}
            className="text-xs px-2 py-1 bg-white/20 text-white/90 rounded-full backdrop-blur-sm"
          >
            {feature}
          </span>
        ))}
        {tool.features.length > 3 && (
          <span className="text-xs px-2 py-1 bg-white/20 text-white/90 rounded-full backdrop-blur-sm">
            +{tool.features.length - 3}
          </span>
        )}
      </div>

      {/* 预估时间 */}
      <div className="flex items-center text-sm text-white/70">
        <Clock className="w-4 h-4 mr-1" />
        <span>约 {tool.estimatedTime} 秒</span>
      </div>
    </motion.div>
  );
};

// 分类标签组件
const CategoryTab: React.FC<{
  category: typeof TOOL_CATEGORIES[0];
  isActive: boolean;
  onClick: () => void;
}> = ({ category, isActive, onClick }) => (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className={`
      flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-300
      ${isActive
        ? 'bg-blue-500/80 text-white shadow-lg backdrop-blur-sm'
        : 'bg-white/20 text-white/90 hover:bg-white/30 backdrop-blur-sm border border-white/20'
      }
    `}
  >
    <Lightbulb className="w-4 h-4" />
    <span>{category.name}</span>
  </motion.button>
);

// 快速开始模板组件
const QuickStartTemplate: React.FC<{
  template: typeof QUICK_START_TEMPLATES[0];
  onSelect: (templateId: string) => void;
}> = ({ template, onSelect }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={() => onSelect(template.id)}
    className="p-4 glass-morphism rounded-lg border border-white/30 cursor-pointer hover:border-blue-400/50 transition-all duration-300 bg-white/10 backdrop-blur-sm"
  >
    <div className="flex items-start justify-between mb-3">
      <h4 className="text-lg font-semibold text-white">
        {template.name}
      </h4>
      <ArrowRight className="w-5 h-5 text-white/60" />
    </div>
    <p className="text-sm text-white/80 mb-3">
      {template.description}
    </p>
    <div className="flex items-center justify-between text-sm text-white/70">
      <span>{template.estimatedWordCount.toLocaleString()} 字</span>
      <span>{template.genre.join(', ')}</span>
    </div>
  </motion.div>
);

// 主创作工具模块组件
export const WritingToolsModule: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState(TOOL_CATEGORIES[0].id);
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [showQuickStart, setShowQuickStart] = useState(true);

  // 根据当前分类筛选工具
  const filteredTools = AI_TOOLS_CONFIG.filter(tool => {
    const category = TOOL_CATEGORIES.find(cat => cat.id === activeCategory);
    return category?.tools.includes(tool.type);
  });

  // 处理工具选择
  const handleToolSelect = (toolId: string) => {
    setSelectedTool(selectedTool === toolId ? null : toolId);
  };

  // 处理模板选择
  const handleTemplateSelect = (templateId: string) => {
    console.log('选择模板:', templateId);
    setShowQuickStart(false);
  };

  return (
    <section id="writing-tools" className="relative py-20 overflow-hidden">
      {/* 统一背景 */}
      <UnifiedBackground />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 模块标题 */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center glass-morphism-strong">
              <PenTool className="w-6 h-6 text-white" />
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-blue-300 bg-clip-text text-transparent">
              AI创作工具
            </span>
          </h2>
          <p className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            从构思到完稿，AI全程陪伴您的创作之旅。智能大纲生成、角色设定、情节推进，让创作变得简单高效
          </p>
        </motion.div>

        {/* 快速开始模板 */}
        <AnimatePresence>
          {showQuickStart && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-12"
            >
              <div className="glass-morphism-strong rounded-2xl p-8 shadow-lg border border-white/20 backdrop-blur-xl bg-white/10">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-white flex items-center">
                    <Sparkles className="w-6 h-6 mr-2 text-yellow-400" />
                    快速开始
                  </h3>
                  <button
                    onClick={() => setShowQuickStart(false)}
                    className="text-white/60 hover:text-white/90"
                  >
                    ×
                  </button>
                </div>
                <p className="text-white/80 mb-6">
                  选择一个模板快速开始您的创作之旅
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {QUICK_START_TEMPLATES.map((template) => (
                    <QuickStartTemplate
                      key={template.id}
                      template={template}
                      onSelect={handleTemplateSelect}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 工具分类标签 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="flex flex-wrap justify-center gap-4 mb-12"
        >
          {TOOL_CATEGORIES.map((category) => (
            <CategoryTab
              key={category.id}
              category={category}
              isActive={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
            />
          ))}
        </motion.div>

        {/* 工具网格 */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12"
        >
          {filteredTools.map((tool, index) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <ToolCard
                tool={tool}
                onSelect={handleToolSelect}
                isSelected={selectedTool === tool.id}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* 开始创作按钮 */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center space-x-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 glass-morphism-strong backdrop-blur-xl"
          >
            <Play className="w-6 h-6" />
            <span>开始AI创作</span>
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      </div>

      {/* 🧪 模块隔离测试区域 */}
      <div className="mt-8">
        <IsolationTestComponent />
      </div>
    </section>
  );
};

// 模块接口实现
export const writingToolsModule = {
  config: writingToolsModuleConfig,
  component: WritingToolsModule,
  initialize: async () => {
    console.log('创作工具模块初始化完成');
  },
  destroy: async () => {
    console.log('创作工具模块销毁完成');
  },
};

// 应用严格隔离装饰器
export default withStrictIsolation(
  WritingToolsModule,
  'writing-tools',
  '创作工具模块'
);
