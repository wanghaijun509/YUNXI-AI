/**
 * 云夕AI平台 - 创作社区模块
 * 作者交流互动空间，提供讨论区、经验分享、创作挑战等功能
 */

'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MessageCircle,
  Edit3,
  Layers,
  Star,
  Users,
  Target,
  TrendingUp,
  Calendar,
  Award,
  Clock,
  Eye,
  Heart,
  MessageSquare,
  User,
  ArrowRight,
  Play,
  Zap,
  BookOpen,
  HelpCircle,
} from 'lucide-react';

import { 
  communityModuleConfig, 
  COMMUNITY_SECTIONS, 
  FEATURED_POSTS, 
  ACTIVE_CHALLENGES,
  FEATURED_MENTORS,
  UPCOMING_EVENTS,
  COMMUNITY_STATS 
} from './CommunityConfig';
import { UnifiedBackground } from '@/components/UnifiedBackground';
import { withStrictIsolation } from '@/core/isolation/ModuleIsolationDecorators';

// 社区板块卡片组件
const SectionCard: React.FC<{
  section: typeof COMMUNITY_SECTIONS[0];
  onEnter: (sectionId: string) => void;
}> = ({ section, onEnter }) => {
  const getIcon = (iconName: string) => {
    const icons: Record<string, React.ElementType> = {
      'message-circle': MessageCircle,
      'edit-3': Edit3,
      'layers': Layers,
      'star': Star,
      'users': Users,
      'target': Target,
    };
    return icons[iconName] || MessageCircle;
  };

  const Icon = getIcon(section.icon);

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onEnter(section.id)}
      className={`p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-${section.color}-300 transition-all duration-300 shadow-sm hover:shadow-lg`}
    >
      <div className={`w-12 h-12 bg-${section.color}-100 dark:bg-${section.color}-900/30 rounded-lg flex items-center justify-center mb-4`}>
        <Icon className={`w-6 h-6 text-${section.color}-600 dark:text-${section.color}-400`} />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        {section.name}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
        {section.description}
      </p>
      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
        <span>{section.postCount.toLocaleString()} 帖子</span>
        <span>{section.memberCount.toLocaleString()} 成员</span>
      </div>
    </motion.div>
  );
};

// 热门帖子卡片组件
const PostCard: React.FC<{
  post: typeof FEATURED_POSTS[0];
  onRead: (postId: string) => void;
}> = ({ post, onRead }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    onClick={() => onRead(post.id)}
    className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-blue-300 transition-all duration-300"
  >
    <div className="flex items-start justify-between mb-3">
      <h4 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 flex-1">
        {post.title}
      </h4>
      {post.isSticky && (
        <div className="ml-2 px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs rounded-full">
          置顶
        </div>
      )}
    </div>
    <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
      {post.excerpt}
    </p>
    
    {/* 作者信息 */}
    <div className="flex items-center space-x-2 mb-3">
      <div className="w-6 h-6 bg-gray-300 dark:bg-gray-600 rounded-full overflow-hidden">
        {post.author.avatar ? (
          <img src={post.author.avatar} alt={post.author.displayName} className="w-full h-full object-cover" />
        ) : (
          <User className="w-full h-full p-1 text-gray-500" />
        )}
      </div>
      <span className="text-sm text-gray-600 dark:text-gray-300">
        {post.author.displayName}
      </span>
      {post.author.isVerified && (
        <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
          <span className="text-white text-xs">✓</span>
        </div>
      )}
      <span className="text-xs text-gray-500 dark:text-gray-400">
        声望 {post.author.reputation}
      </span>
    </div>

    {/* 标签 */}
    <div className="flex flex-wrap gap-1 mb-3">
      {post.tags.slice(0, 3).map((tag, index) => (
        <span
          key={index}
          className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full"
        >
          {tag}
        </span>
      ))}
    </div>

    {/* 统计信息 */}
    <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-1">
          <Eye className="w-4 h-4" />
          <span>{post.viewCount.toLocaleString()}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Heart className="w-4 h-4" />
          <span>{post.likeCount}</span>
        </div>
        <div className="flex items-center space-x-1">
          <MessageSquare className="w-4 h-4" />
          <span>{post.replyCount}</span>
        </div>
      </div>
      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
    </div>
  </motion.div>
);

// 挑战卡片组件
const ChallengeCard: React.FC<{
  challenge: typeof ACTIVE_CHALLENGES[0];
  onJoin: (challengeId: string) => void;
}> = ({ challenge, onJoin }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="p-4 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-lg border border-orange-200 dark:border-orange-700"
  >
    <div className="flex items-start justify-between mb-3">
      <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
        {challenge.title}
      </h4>
      <span className={`px-2 py-1 text-xs rounded-full ${
        challenge.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
        challenge.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
        'bg-red-100 text-red-700'
      }`}>
        {challenge.difficulty}
      </span>
    </div>
    <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
      {challenge.description}
    </p>
    <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-3">
      <span>奖金池: ¥{challenge.prizePool}</span>
      <span>截止: {new Date(challenge.endDate).toLocaleDateString()}</span>
    </div>
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-600 dark:text-gray-300">
        {challenge.currentParticipants}/{challenge.maxParticipants} 参与者
      </span>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onJoin(challenge.id)}
        className="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors"
      >
        参加挑战
      </motion.button>
    </div>
  </motion.div>
);

// 主创作社区模块组件
export const CommunityModule: React.FC = () => {
  const [selectedSection, setSelectedSection] = useState<string | null>(null);

  // 处理板块进入
  const handleSectionEnter = (sectionId: string) => {
    setSelectedSection(sectionId);
    console.log('进入板块:', sectionId);
  };

  // 处理帖子阅读
  const handlePostRead = (postId: string) => {
    console.log('阅读帖子:', postId);
  };

  // 处理挑战参加
  const handleChallengeJoin = (challengeId: string) => {
    console.log('参加挑战:', challengeId);
  };

  return (
    <section id="community" className="relative py-20 overflow-hidden">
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
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            <span className="bg-gradient-to-r from-orange-400 via-red-400 to-orange-300 bg-clip-text text-transparent">
              创作社区
            </span>
          </h2>
          <p className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            与志同道合的创作者交流互动，分享经验、寻求帮助、参与挑战，共同成长
          </p>
        </motion.div>

        {/* 社区统计 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
        >
          <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {COMMUNITY_STATS.totalUsers.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">社区成员</div>
          </div>
          <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {COMMUNITY_STATS.totalPosts.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">讨论帖子</div>
          </div>
          <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {COMMUNITY_STATS.activeChallenges}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">进行中挑战</div>
          </div>
          <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {COMMUNITY_STATS.totalMentors}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">专业导师</div>
          </div>
        </motion.div>

        {/* 社区板块 */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            社区板块
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {COMMUNITY_SECTIONS.map((section, index) => (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <SectionCard
                  section={section}
                  onEnter={handleSectionEnter}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 热门帖子和活跃挑战 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* 热门帖子 */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              热门讨论
            </h3>
            <div className="space-y-4">
              {FEATURED_POSTS.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <PostCard
                    post={post}
                    onRead={handlePostRead}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* 活跃挑战 */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              创作挑战
            </h3>
            <div className="space-y-4">
              {ACTIVE_CHALLENGES.map((challenge, index) => (
                <motion.div
                  key={challenge.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <ChallengeCard
                    challenge={challenge}
                    onJoin={handleChallengeJoin}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* 加入社区按钮 */}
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
            className="inline-flex items-center space-x-3 bg-gradient-to-r from-orange-600 to-red-600 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Users className="w-6 h-6" />
            <span>加入创作社区</span>
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

// 模块接口实现
export const communityModule = {
  config: communityModuleConfig,
  component: CommunityModule,
  initialize: async () => {
    console.log('创作社区模块初始化完成');
  },
  destroy: async () => {
    console.log('创作社区模块销毁完成');
  },
};

// 应用严格隔离装饰器
export default withStrictIsolation(
  communityModule,
  'community',
  '创作社区模块'
);
