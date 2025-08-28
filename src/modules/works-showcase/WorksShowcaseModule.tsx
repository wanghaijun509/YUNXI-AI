/**
 * 云夕AI平台 - 作品展示模块
 * 用户作品展示平台，提供作品画廊、分类筛选、智能推荐等功能
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  FileText,
  Feather,
  Edit3,
  Film,
  Heart,
  Star,
  Eye,
  Clock,
  User,
  TrendingUp,
  Grid,
  List,
  Square,
  Minimize2,
  Filter,
  Search,
  ArrowRight,
  Play,
  Award,
  Bookmark,
  Share2,
  MoreHorizontal,
  ChevronDown,
  Zap,
  Target,
  Users,
  Globe,
} from 'lucide-react';

import { 
  worksShowcaseModuleConfig, 
  WORK_TYPES_CONFIG, 
  POPULAR_GENRES, 
  FEATURED_WORKS, 
  FEATURED_COLLECTIONS,
  DISPLAY_MODES,
  SORT_OPTIONS,
  PLATFORM_STATISTICS 
} from './WorksShowcaseConfig';
import { withStrictIsolation } from '@/core/isolation/ModuleIsolationDecorators';
import { WorkType, DisplayMode, Work, WorkCollection } from './types';
import { UnifiedBackground } from '@/components/UnifiedBackground';

// 作品类型卡片组件
const WorkTypeCard: React.FC<{
  workType: typeof WORK_TYPES_CONFIG[0];
  onSelect: (type: WorkType) => void;
}> = ({ workType, onSelect }) => {
  const getIcon = (iconName: string) => {
    const icons: Record<string, React.ElementType> = {
      'book': BookOpen,
      'file-text': FileText,
      'feather': Feather,
      'edit-3': Edit3,
      'film': Film,
      'heart': Heart,
    };
    return icons[iconName] || BookOpen;
  };

  const Icon = getIcon(workType.icon);

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onSelect(workType.type)}
      className={`p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-${workType.color}-300 transition-all duration-300 shadow-sm hover:shadow-lg`}
    >
      <div className={`w-12 h-12 bg-${workType.color}-100 dark:bg-${workType.color}-900/30 rounded-lg flex items-center justify-center mb-4`}>
        <Icon className={`w-6 h-6 text-${workType.color}-600 dark:text-${workType.color}-400`} />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        {workType.name}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
        {workType.description}
      </p>
      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>最少 {workType.minWordCount.toLocaleString()} 字</span>
        <span>平均 {workType.avgChapters} 章</span>
      </div>
    </motion.div>
  );
};

// 题材标签组件
const GenreTag: React.FC<{
  genre: typeof POPULAR_GENRES[0];
  onSelect: (genre: string) => void;
}> = ({ genre, onSelect }) => (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    onClick={() => onSelect(genre.name)}
    className={`
      relative px-4 py-2 rounded-full font-medium transition-all duration-300
      bg-${genre.color}-100 dark:bg-${genre.color}-900/30 
      text-${genre.color}-700 dark:text-${genre.color}-300
      hover:bg-${genre.color}-200 dark:hover:bg-${genre.color}-800/50
      border border-${genre.color}-200 dark:border-${genre.color}-700
    `}
  >
    {genre.trending && (
      <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
    )}
    <span className="text-sm">{genre.name}</span>
    <span className="ml-2 text-xs opacity-75">{genre.count.toLocaleString()}</span>
  </motion.button>
);

// 作品卡片组件
const WorkCard: React.FC<{
  work: Partial<Work>;
  displayMode: DisplayMode;
  onRead: (workId: string) => void;
}> = ({ work, displayMode, onRead }) => {
  const isCompact = displayMode === DisplayMode.COMPACT;
  const isList = displayMode === DisplayMode.LIST;

  return (
    <motion.div
      whileHover={{ scale: isCompact ? 1.02 : 1.03, y: isCompact ? -2 : -5 }}
      onClick={() => onRead(work.id!)}
      className={`
        bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 
        cursor-pointer hover:border-blue-300 transition-all duration-300 shadow-sm hover:shadow-lg
        ${isList ? 'flex items-center space-x-4 p-4' : 'p-4'}
        ${isCompact ? 'p-3' : ''}
      `}
    >
      {/* 作品封面 */}
      {!isCompact && (
        <div className={`${isList ? 'w-20 h-28 flex-shrink-0' : 'w-full h-48 mb-4'} bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden`}>
          {work.coverImage ? (
            <img 
              src={work.coverImage} 
              alt={work.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <BookOpen className="w-8 h-8 text-gray-400" />
            </div>
          )}
        </div>
      )}

      {/* 作品信息 */}
      <div className={`${isList ? 'flex-1' : ''}`}>
        <div className="flex items-start justify-between mb-2">
          <h3 className={`font-semibold text-gray-900 dark:text-white line-clamp-2 ${isCompact ? 'text-sm' : 'text-lg'}`}>
            {work.title}
          </h3>
          {!isCompact && (
            <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          )}
        </div>

        {!isCompact && (
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
            {work.description}
          </p>
        )}

        {/* 作者信息 */}
        <div className="flex items-center space-x-2 mb-3">
          <div className="w-6 h-6 bg-gray-300 dark:bg-gray-600 rounded-full overflow-hidden">
            {work.author?.avatar ? (
              <img src={work.author.avatar} alt={work.author.displayName} className="w-full h-full object-cover" />
            ) : (
              <User className="w-full h-full p-1 text-gray-500" />
            )}
          </div>
          <span className={`text-gray-600 dark:text-gray-300 ${isCompact ? 'text-xs' : 'text-sm'}`}>
            {work.author?.displayName}
          </span>
          {work.author?.isVerified && (
            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs">✓</span>
            </div>
          )}
        </div>

        {/* 题材标签 */}
        {!isCompact && (
          <div className="flex flex-wrap gap-1 mb-3">
            {work.genre?.slice(0, 3).map((genre, index) => (
              <span
                key={index}
                className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full"
              >
                {genre}
              </span>
            ))}
          </div>
        )}

        {/* 统计信息 */}
        <div className={`flex items-center justify-between ${isCompact ? 'text-xs' : 'text-sm'} text-gray-500 dark:text-gray-400`}>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span>{work.statistics?.rating}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Eye className="w-4 h-4" />
              <span>{work.statistics?.viewCount?.toLocaleString()}</span>
            </div>
            {!isCompact && (
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>{work.readingTime}分钟</span>
              </div>
            )}
          </div>
          {!isCompact && (
            <div className="flex items-center space-x-2">
              <button className="hover:text-red-500 transition-colors">
                <Heart className="w-4 h-4" />
              </button>
              <button className="hover:text-blue-500 transition-colors">
                <Bookmark className="w-4 h-4" />
              </button>
              <button className="hover:text-green-500 transition-colors">
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// 作品集合卡片组件
const CollectionCard: React.FC<{
  collection: WorkCollection;
  onView: (collectionId: string) => void;
}> = ({ collection, onView }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    onClick={() => onView(collection.id)}
    className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl border border-purple-200 dark:border-purple-700 cursor-pointer hover:border-purple-300 transition-all duration-300"
  >
    <div className="flex items-start justify-between mb-4">
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          {collection.title}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
          {collection.description}
        </p>
      </div>
      <ArrowRight className="w-5 h-5 text-gray-400 ml-2 flex-shrink-0" />
    </div>

    <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-3">
      <div className="flex items-center space-x-4">
        <span>{collection.workCount} 部作品</span>
        <span>{(collection.totalWordCount / 10000).toFixed(1)}万字</span>
      </div>
      <span>by {collection.creatorName}</span>
    </div>

    <div className="flex items-center justify-between">
      <div className="flex flex-wrap gap-1">
        {collection.tags.slice(0, 3).map((tag, index) => (
          <span
            key={index}
            className="text-xs px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="flex items-center space-x-3 text-xs">
        <div className="flex items-center space-x-1">
          <Users className="w-3 h-3" />
          <span>{collection.followerCount}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Heart className="w-3 h-3" />
          <span>{collection.likeCount}</span>
        </div>
      </div>
    </div>
  </motion.div>
);

// 统计卡片组件
const StatCard: React.FC<{
  title: string;
  value: string;
  icon: React.ElementType;
  color: string;
  trend?: string;
}> = ({ title, value, icon: Icon, color, trend }) => (
  <div className={`p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700`}>
    <div className="flex items-center justify-between mb-2">
      <div className={`w-8 h-8 bg-${color}-100 dark:bg-${color}-900/30 rounded-lg flex items-center justify-center`}>
        <Icon className={`w-4 h-4 text-${color}-600 dark:text-${color}-400`} />
      </div>
      {trend && (
        <span className="text-xs text-green-500 font-medium">+{trend}</span>
      )}
    </div>
    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
      {value}
    </div>
    <div className="text-sm text-gray-600 dark:text-gray-300">
      {title}
    </div>
  </div>
);

// 主作品展示模块组件
export const WorksShowcaseModule: React.FC = () => {
  const [selectedType, setSelectedType] = useState<WorkType | null>(null);
  const [displayMode, setDisplayMode] = useState<DisplayMode>(DisplayMode.GRID);
  const [sortBy, setSortBy] = useState('popularity');
  const [searchQuery, setSearchQuery] = useState('');

  // 处理作品类型选择
  const handleTypeSelect = (type: WorkType) => {
    setSelectedType(type);
  };

  // 处理题材选择
  const handleGenreSelect = (genre: string) => {
    console.log('选择题材:', genre);
  };

  // 处理作品阅读
  const handleWorkRead = (workId: string) => {
    console.log('阅读作品:', workId);
  };

  // 处理集合查看
  const handleCollectionView = (collectionId: string) => {
    console.log('查看集合:', collectionId);
  };

  return (
    <section id="works-showcase" className="relative py-20 overflow-hidden">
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
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            <span className="bg-gradient-to-r from-green-400 via-blue-400 to-green-300 bg-clip-text text-transparent">
              作品展示
            </span>
          </h2>
          <p className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            发现优秀作品，展示创作才华。智能推荐算法为您推荐最适合的阅读内容
          </p>
        </motion.div>

        {/* 平台统计 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
        >
          <StatCard
            title="总作品数"
            value={PLATFORM_STATISTICS.totalWorks.toLocaleString()}
            icon={BookOpen}
            color="blue"
            trend="12%"
          />
          <StatCard
            title="作者数量"
            value={PLATFORM_STATISTICS.totalAuthors.toLocaleString()}
            icon={Users}
            color="green"
            trend="8%"
          />
          <StatCard
            title="总阅读量"
            value={`${(PLATFORM_STATISTICS.totalReads / 100000000).toFixed(1)}亿`}
            icon={Eye}
            color="purple"
            trend="15%"
          />
          <StatCard
            title="平均评分"
            value={PLATFORM_STATISTICS.averageRating.toString()}
            icon={Star}
            color="yellow"
            trend="0.2"
          />
        </motion.div>

        {/* 搜索和筛选 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row gap-4 mb-8"
        >
          {/* 搜索框 */}
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索作品、作者、题材..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          {/* 排序选择 */}
          <div className="flex items-center space-x-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* 显示模式切换 */}
            <div className="flex items-center space-x-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-1">
              {DISPLAY_MODES.slice(0, 3).map((mode) => {
                const Icon = mode.icon === 'grid' ? Grid : mode.icon === 'list' ? List : Square;
                return (
                  <button
                    key={mode.mode}
                    onClick={() => setDisplayMode(mode.mode)}
                    className={`p-2 rounded ${displayMode === mode.mode ? 'bg-green-500 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* 作品类型 */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            作品类型
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {WORK_TYPES_CONFIG.map((workType, index) => (
              <motion.div
                key={workType.type}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <WorkTypeCard
                  workType={workType}
                  onSelect={handleTypeSelect}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 热门题材 */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            热门题材
          </h3>
          <div className="flex flex-wrap gap-3">
            {POPULAR_GENRES.map((genre, index) => (
              <motion.div
                key={genre.name}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.05 }}
                viewport={{ once: true }}
              >
                <GenreTag
                  genre={genre}
                  onSelect={handleGenreSelect}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 精选作品 */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              精选作品
            </h3>
            <motion.button
              whileHover={{ scale: 1.05 }}
              className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-medium flex items-center space-x-1"
            >
              <span>查看更多</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
          <div className={`
            grid gap-6
            ${displayMode === DisplayMode.GRID ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : ''}
            ${displayMode === DisplayMode.LIST ? 'grid-cols-1' : ''}
            ${displayMode === DisplayMode.CARD ? 'grid-cols-1 md:grid-cols-2' : ''}
            ${displayMode === DisplayMode.COMPACT ? 'grid-cols-2 md:grid-cols-4 lg:grid-cols-6' : ''}
          `}>
            {FEATURED_WORKS.map((work, index) => (
              <motion.div
                key={work.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <WorkCard
                  work={work}
                  displayMode={displayMode}
                  onRead={handleWorkRead}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 精选合集 */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            精选合集
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURED_COLLECTIONS.map((collection, index) => (
              <motion.div
                key={collection.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <CollectionCard
                  collection={collection}
                  onView={handleCollectionView}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// 模块接口实现
export const worksShowcaseModule = {
  config: worksShowcaseModuleConfig,
  component: WorksShowcaseModule,
  initialize: async () => {
    console.log('作品展示模块初始化完成');
  },
  destroy: async () => {
    console.log('作品展示模块销毁完成');
  },
};

// 应用严格隔离装饰器
export default withStrictIsolation(
  WorksShowcaseModule,
  'works-showcase',
  '作品展示模块'
);
