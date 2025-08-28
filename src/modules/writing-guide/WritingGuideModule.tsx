/**
 * 云夕AI平台 - 创作指南模块
 * 写作教程和技巧指导系统，提供从新手到专家的全方位写作指导
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Users,
  Map,
  MessageSquare,
  Image,
  Feather,
  Layers,
  Upload,
  Cpu,
  Star,
  Clock,
  User,
  TrendingUp,
  Award,
  Search,
  Filter,
  ArrowRight,
  Play,
  CheckCircle,
  Target,
  Lightbulb,
  Bookmark,
  Eye,
  Heart,
} from 'lucide-react';

import { 
  writingGuideModuleConfig, 
  GUIDE_CATEGORIES, 
  LEARNING_PATHS, 
  FEATURED_ARTICLES, 
  WRITING_TIPS,
  DIFFICULTY_LEVELS,
  EXPERT_AUTHORS 
} from './WritingGuideConfig';
import { withStrictIsolation } from '@/core/isolation/ModuleIsolationDecorators';
import { GuideCategory, LearningDifficulty } from './types';
import { UnifiedBackground } from '@/components/UnifiedBackground';

// 分类卡片组件
const CategoryCard: React.FC<{
  category: typeof GUIDE_CATEGORIES[0];
  onSelect: (categoryId: GuideCategory) => void;
}> = ({ category, onSelect }) => {
  const getIcon = (iconName: string) => {
    const icons: Record<string, React.ElementType> = {
      'book-open': BookOpen,
      'map': Map,
      'users': Users,
      'message-square': MessageSquare,
      'image': Image,
      'feather': Feather,
      'layers': Layers,
      'upload': Upload,
      'cpu': Cpu,
    };
    return icons[iconName] || BookOpen;
  };

  const Icon = getIcon(category.icon);

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onSelect(category.id)}
      className="p-6 glass-morphism rounded-xl border border-white/20 cursor-pointer hover:border-purple-400/50 transition-all duration-300 shadow-sm hover:shadow-lg bg-white/10 backdrop-blur-xl"
    >
      <div className={`w-12 h-12 bg-${category.color}-100 dark:bg-${category.color}-900/30 rounded-lg flex items-center justify-center mb-4`}>
        <Icon className={`w-6 h-6 text-${category.color}-600 dark:text-${category.color}-400`} />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">
        {category.name}
      </h3>
      <p className="text-sm text-white/80">
        {category.description}
      </p>
    </motion.div>
  );
};

// 学习路径卡片组件
const LearningPathCard: React.FC<{
  path: typeof LEARNING_PATHS[0];
  onEnroll: (pathId: string) => void;
}> = ({ path, onEnroll }) => {
  const getDifficultyColor = (difficulty: LearningDifficulty) => {
    const colors = {
      [LearningDifficulty.EASY]: 'green',
      [LearningDifficulty.MEDIUM]: 'yellow',
      [LearningDifficulty.HARD]: 'orange',
      [LearningDifficulty.EXPERT]: 'red',
    };
    return colors[difficulty];
  };

  const difficultyColor = getDifficultyColor(path.difficulty);

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="p-6 glass-morphism-strong rounded-xl border border-white/20 shadow-sm hover:shadow-lg transition-all duration-300 bg-white/10 backdrop-blur-xl"
    >
      {/* 路径头部 */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            {path.title}
          </h3>
          <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
            {path.description}
          </p>
        </div>
        <div className={`px-3 py-1 bg-${difficultyColor}-100 dark:bg-${difficultyColor}-900/30 text-${difficultyColor}-700 dark:text-${difficultyColor}-300 text-xs font-medium rounded-full`}>
          {path.difficulty}
        </div>
      </div>

      {/* 路径统计 */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {path.moduleCount}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">模块</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {path.articleCount}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">文章</div>
        </div>
      </div>

      {/* 评分和时长 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-1">
          <Star className="w-4 h-4 text-yellow-400 fill-current" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {path.rating}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            ({path.enrollmentCount}人学习)
          </span>
        </div>
        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
          <Clock className="w-4 h-4 mr-1" />
          {path.estimatedDuration}
        </div>
      </div>

      {/* 进度条 */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
          <span>完成率</span>
          <span>{path.completionRate}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${path.completionRate}%` }}
          />
        </div>
      </div>

      {/* 学习目标 */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">学习目标：</h4>
        <ul className="space-y-1">
          {path.objectives.slice(0, 2).map((objective, index) => (
            <li key={index} className="flex items-start text-xs text-gray-600 dark:text-gray-300">
              <CheckCircle className="w-3 h-3 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
              {objective}
            </li>
          ))}
          {path.objectives.length > 2 && (
            <li className="text-xs text-gray-500 dark:text-gray-400">
              +{path.objectives.length - 2} 个目标
            </li>
          )}
        </ul>
      </div>

      {/* 开始学习按钮 */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onEnroll(path.id)}
        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-lg font-medium hover:shadow-lg transition-all duration-300 flex items-center justify-center space-x-2"
      >
        <Play className="w-4 h-4" />
        <span>开始学习</span>
      </motion.button>
    </motion.div>
  );
};

// 精选文章卡片组件
const FeaturedArticleCard: React.FC<{
  article: typeof FEATURED_ARTICLES[0];
  onRead: (articleId: string) => void;
}> = ({ article, onRead }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    onClick={() => onRead(article.id)}
    className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-blue-300 transition-all duration-300"
  >
    <div className="flex items-start justify-between mb-3">
      <h4 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 flex-1">
        {article.title}
      </h4>
      <ArrowRight className="w-5 h-5 text-gray-400 ml-2 flex-shrink-0" />
    </div>
    <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
      {article.description}
    </p>
    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
      <div className="flex items-center space-x-3">
        <div className="flex items-center">
          <Clock className="w-3 h-3 mr-1" />
          {article.estimatedReadTime}分钟
        </div>
        <div className="flex items-center">
          <Star className="w-3 h-3 mr-1 text-yellow-400" />
          {article.rating}
        </div>
        <div className="flex items-center">
          <Eye className="w-3 h-3 mr-1" />
          {article.viewCount.toLocaleString()}
        </div>
      </div>
    </div>
    <div className="flex items-center justify-between">
      <span className="text-xs text-gray-500 dark:text-gray-400">
        by {article.author}
      </span>
      <div className="flex flex-wrap gap-1">
        {article.tags.slice(0, 2).map((tag, index) => (
          <span
            key={index}
            className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  </motion.div>
);

// 写作技巧卡片组件
const WritingTipCard: React.FC<{
  tip: typeof WRITING_TIPS[0];
}> = ({ tip }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200 dark:border-blue-700"
  >
    <div className="flex items-start space-x-3">
      <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
        <Lightbulb className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
          {tip.title}
        </h4>
        <p className="text-xs text-gray-600 dark:text-gray-300 mb-2">
          {tip.content}
        </p>
        {tip.examples.length > 0 && (
          <div className="text-xs text-gray-500 dark:text-gray-400">
            <span className="font-medium">示例：</span>
            {tip.examples[0]}
          </div>
        )}
      </div>
    </div>
  </motion.div>
);

// 主创作指南模块组件
export const WritingGuideModule: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<GuideCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // 处理分类选择
  const handleCategorySelect = (categoryId: GuideCategory) => {
    setSelectedCategory(categoryId);
  };

  // 处理学习路径注册
  const handlePathEnroll = (pathId: string) => {
    console.log('注册学习路径:', pathId);
  };

  // 处理文章阅读
  const handleArticleRead = (articleId: string) => {
    console.log('阅读文章:', articleId);
  };

  return (
    <section id="writing-guide" className="relative py-20 overflow-hidden">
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
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center glass-morphism-strong">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-300 bg-clip-text text-transparent">
              创作指南
            </span>
          </h2>
          <p className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            从新手到专家的全方位写作指导，系统化学习路径助您快速提升创作技能
          </p>
        </motion.div>

        {/* 搜索栏 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto mb-12"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索写作指南、技巧、教程..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
        </motion.div>

        {/* 指南分类 */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            选择学习方向
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {GUIDE_CATEGORIES.slice(0, 8).map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <CategoryCard
                  category={category}
                  onSelect={handleCategorySelect}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 学习路径 */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              推荐学习路径
            </h3>
            <motion.button
              whileHover={{ scale: 1.05 }}
              className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium flex items-center space-x-1"
            >
              <span>查看全部</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {LEARNING_PATHS.slice(0, 4).map((path, index) => (
              <motion.div
                key={path.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <LearningPathCard
                  path={path}
                  onEnroll={handlePathEnroll}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 精选文章和写作技巧 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 精选文章 */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="lg:col-span-2"
          >
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              精选文章
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FEATURED_ARTICLES.slice(0, 4).map((article, index) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <FeaturedArticleCard
                    article={article}
                    onRead={handleArticleRead}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* 写作技巧 */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              每日技巧
            </h3>
            <div className="space-y-4">
              {WRITING_TIPS.slice(0, 4).map((tip, index) => (
                <motion.div
                  key={tip.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <WritingTipCard tip={tip} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// 模块接口实现
export const writingGuideModule = {
  config: writingGuideModuleConfig,
  component: WritingGuideModule,
  initialize: async () => {
    console.log('创作指南模块初始化完成');
  },
  destroy: async () => {
    console.log('创作指南模块销毁完成');
  },
};

// 应用严格隔离装饰器
export default withStrictIsolation(
  WritingGuideModule,
  'writing-guide',
  '创作指南模块'
);
