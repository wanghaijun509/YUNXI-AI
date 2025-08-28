/**
 * 云夕AI平台 - 创作社区模块配置
 * 定义创作社区模块的配置信息和示例数据
 */

import { ModulePriority } from '@/types/module';
import { CommunitySection, PostType, UserRole } from './types';

// 创作社区模块配置
export const communityModuleConfig = {
  id: 'community',
  name: '创作社区',
  version: '1.0.0',
  description: '作者交流互动空间，提供讨论区、经验分享、创作挑战等功能',
  priority: ModulePriority.HIGH,
  dependencies: ['theme-service', 'event-bus'],
  optionalDependencies: ['user-service', 'notification-service'],
  lazy: false,
  enabled: true,
  metadata: {
    category: 'social',
    tags: ['community', 'discussion', 'collaboration', 'challenges'],
    author: '云夕AI团队',
    license: 'MIT',
    homepage: '/community',
    documentation: '/docs/community',
  },
};

// 社区板块配置
export const COMMUNITY_SECTIONS = [
  {
    id: CommunitySection.GENERAL,
    name: '综合讨论',
    description: '自由交流创作心得和生活感悟',
    icon: 'message-circle',
    color: 'blue',
    postCount: 12450,
    memberCount: 8900,
    isDefault: true,
  },
  {
    id: CommunitySection.WRITING_TIPS,
    name: '写作技巧',
    description: '分享和学习各种写作技巧',
    icon: 'edit-3',
    color: 'green',
    postCount: 8765,
    memberCount: 6700,
    isDefault: true,
  },
  {
    id: CommunitySection.GENRE_DISCUSSION,
    name: '题材讨论',
    description: '不同题材的创作交流',
    icon: 'layers',
    color: 'purple',
    postCount: 6543,
    memberCount: 5400,
    isDefault: true,
  },
  {
    id: CommunitySection.FEEDBACK,
    name: '作品互评',
    description: '互相点评作品，共同进步',
    icon: 'star',
    color: 'yellow',
    postCount: 5432,
    memberCount: 4300,
    isDefault: true,
  },
  {
    id: CommunitySection.COLLABORATION,
    name: '合作创作',
    description: '寻找创作伙伴，协作完成作品',
    icon: 'users',
    color: 'orange',
    postCount: 3210,
    memberCount: 2100,
    isDefault: false,
  },
  {
    id: CommunitySection.CHALLENGES,
    name: '创作挑战',
    description: '参与各种创作挑战活动',
    icon: 'target',
    color: 'red',
    postCount: 2987,
    memberCount: 3500,
    isDefault: true,
  },
];

// 热门帖子配置
export const FEATURED_POSTS = [
  {
    id: 'post-1',
    title: '如何写出引人入胜的开头？分享我的5个技巧',
    excerpt: '一个好的开头是成功的一半，今天分享我在写作中总结的5个开头技巧...',
    type: PostType.DISCUSSION,
    section: CommunitySection.WRITING_TIPS,
    author: {
      username: 'writing_master',
      displayName: '写作大师',
      avatar: '/avatars/writing-master.jpg',
      role: UserRole.EXPERT,
      reputation: 8500,
      isVerified: true,
    },
    tags: ['开头技巧', '写作方法', '经验分享'],
    createdAt: new Date('2024-08-25'),
    viewCount: 15600,
    likeCount: 890,
    replyCount: 156,
    isSticky: true,
  },
  {
    id: 'post-2',
    title: '【求助】玄幻小说的修炼体系应该如何设计？',
    excerpt: '正在写一部玄幻小说，但是修炼体系设计遇到了困难，求大神指点...',
    type: PostType.QUESTION,
    section: CommunitySection.GENRE_DISCUSSION,
    author: {
      username: 'newbie_writer',
      displayName: '新手作者',
      avatar: '/avatars/newbie.jpg',
      role: UserRole.MEMBER,
      reputation: 120,
      isVerified: false,
    },
    tags: ['玄幻', '修炼体系', '求助'],
    createdAt: new Date('2024-08-26'),
    viewCount: 8900,
    likeCount: 234,
    replyCount: 67,
    isResolved: false,
  },
  {
    id: 'post-3',
    title: '【作品展示】我的第一部短篇小说《夏日回忆》',
    excerpt: '这是我的处女作，一个关于青春和回忆的故事，希望大家多多指教...',
    type: PostType.SHOWCASE,
    section: CommunitySection.FEEDBACK,
    author: {
      username: 'summer_dreamer',
      displayName: '夏日梦想家',
      avatar: '/avatars/dreamer.jpg',
      role: UserRole.MEMBER,
      reputation: 450,
      isVerified: false,
    },
    tags: ['短篇小说', '青春', '处女作'],
    createdAt: new Date('2024-08-27'),
    viewCount: 3400,
    likeCount: 189,
    replyCount: 23,
    isResolved: false,
  },
];

// 活跃挑战配置
export const ACTIVE_CHALLENGES = [
  {
    id: 'challenge-1',
    title: '七夕主题创作挑战',
    description: '以七夕为主题，创作一个浪漫的爱情故事',
    type: 'weekly',
    difficulty: 'medium',
    startDate: new Date('2024-08-20'),
    endDate: new Date('2024-08-27'),
    currentParticipants: 156,
    maxParticipants: 200,
    prizePool: 5000,
    status: 'active',
  },
  {
    id: 'challenge-2',
    title: '100字微小说挑战',
    description: '用100字讲述一个完整的故事',
    type: 'daily',
    difficulty: 'easy',
    startDate: new Date('2024-08-27'),
    endDate: new Date('2024-08-28'),
    currentParticipants: 89,
    maxParticipants: 100,
    prizePool: 1000,
    status: 'active',
  },
  {
    id: 'challenge-3',
    title: '科幻世界构建大赛',
    description: '设计一个完整的科幻世界观',
    type: 'monthly',
    difficulty: 'hard',
    startDate: new Date('2024-08-01'),
    endDate: new Date('2024-08-31'),
    currentParticipants: 67,
    maxParticipants: 50,
    prizePool: 10000,
    status: 'active',
  },
];

// 专家导师配置
export const FEATURED_MENTORS = [
  {
    id: 'mentor-1',
    username: 'master_novelist',
    displayName: '小说大师',
    avatar: '/avatars/master.jpg',
    bio: '资深小说家，出版作品20余部，擅长情节构建和角色塑造',
    expertise: ['长篇小说', '情节设计', '角色塑造'],
    rating: 4.9,
    reviewCount: 156,
    menteeCount: 45,
    successRate: 92,
    price: 200,
    currency: 'CNY',
  },
  {
    id: 'mentor-2',
    username: 'poetry_sage',
    displayName: '诗词圣手',
    avatar: '/avatars/poet.jpg',
    bio: '古典文学博士，专注于诗词创作和古典文学研究',
    expertise: ['古典诗词', '现代诗歌', '文学理论'],
    rating: 4.8,
    reviewCount: 89,
    menteeCount: 23,
    successRate: 88,
    price: 150,
    currency: 'CNY',
  },
  {
    id: 'mentor-3',
    username: 'script_writer',
    displayName: '剧本专家',
    avatar: '/avatars/scriptwriter.jpg',
    bio: '影视编剧，参与多部热门影视作品创作',
    expertise: ['影视剧本', '舞台剧', '对话写作'],
    rating: 4.7,
    reviewCount: 67,
    menteeCount: 34,
    successRate: 85,
    price: 300,
    currency: 'CNY',
  },
];

// 即将举行的活动
export const UPCOMING_EVENTS = [
  {
    id: 'event-1',
    title: '网络文学创作技巧分享会',
    description: '邀请知名网络作家分享创作经验',
    type: 'webinar',
    startDate: new Date('2024-09-01T19:00:00'),
    endDate: new Date('2024-09-01T21:00:00'),
    organizer: '云夕AI官方',
    speakers: ['大神作者A', '知名编辑B'],
    maxAttendees: 500,
    currentAttendees: 234,
    isOnline: true,
    isFree: true,
  },
  {
    id: 'event-2',
    title: 'AI辅助写作工作坊',
    description: '学习如何有效使用AI工具提升写作效率',
    type: 'workshop',
    startDate: new Date('2024-09-05T14:00:00'),
    endDate: new Date('2024-09-05T17:00:00'),
    organizer: 'AI写作专家组',
    speakers: ['AI专家C', '技术顾问D'],
    maxAttendees: 50,
    currentAttendees: 23,
    isOnline: true,
    isFree: false,
    price: 99,
  },
];

// 社区统计数据
export const COMMUNITY_STATS = {
  totalUsers: 45678,
  activeUsers: 12345,
  totalPosts: 156789,
  totalReplies: 456789,
  totalChallenges: 234,
  activeChallenges: 12,
  totalEvents: 89,
  upcomingEvents: 5,
  totalMentors: 67,
  activeMentorships: 156,
  averageResponseTime: 2.5,
  userRetentionRate: 0.78,
  contentQualityScore: 4.3,
  communityHealthScore: 8.7,
};

// 用户角色配置
export const USER_ROLES = [
  {
    role: UserRole.MEMBER,
    name: '普通成员',
    color: 'gray',
    permissions: ['post', 'reply', 'like', 'bookmark'],
  },
  {
    role: UserRole.VERIFIED_AUTHOR,
    name: '认证作者',
    color: 'blue',
    permissions: ['post', 'reply', 'like', 'bookmark', 'feature'],
  },
  {
    role: UserRole.EXPERT,
    name: '领域专家',
    color: 'purple',
    permissions: ['post', 'reply', 'like', 'bookmark', 'feature', 'mentor'],
  },
  {
    role: UserRole.MENTOR,
    name: '导师',
    color: 'green',
    permissions: ['post', 'reply', 'like', 'bookmark', 'feature', 'mentor', 'guide'],
  },
  {
    role: UserRole.MODERATOR,
    name: '版主',
    color: 'orange',
    permissions: ['post', 'reply', 'like', 'bookmark', 'feature', 'moderate', 'pin'],
  },
  {
    role: UserRole.ADMIN,
    name: '管理员',
    color: 'red',
    permissions: ['all'],
  },
];

// 帖子类型配置
export const POST_TYPES = [
  {
    type: PostType.DISCUSSION,
    name: '讨论',
    icon: 'message-circle',
    color: 'blue',
    description: '发起话题讨论',
  },
  {
    type: PostType.QUESTION,
    name: '提问',
    icon: 'help-circle',
    color: 'green',
    description: '寻求帮助和建议',
  },
  {
    type: PostType.SHOWCASE,
    name: '展示',
    icon: 'eye',
    color: 'purple',
    description: '展示作品或成果',
  },
  {
    type: PostType.FEEDBACK_REQUEST,
    name: '求评',
    icon: 'star',
    color: 'yellow',
    description: '请求作品反馈',
  },
  {
    type: PostType.COLLABORATION,
    name: '合作',
    icon: 'users',
    color: 'orange',
    description: '寻找合作伙伴',
  },
  {
    type: PostType.TUTORIAL,
    name: '教程',
    icon: 'book-open',
    color: 'indigo',
    description: '分享教程和指南',
  },
];

// 热门标签
export const TRENDING_TAGS = [
  { name: '写作技巧', count: 1234, trend: 'up' },
  { name: '玄幻小说', count: 987, trend: 'up' },
  { name: '角色塑造', count: 765, trend: 'stable' },
  { name: '情节设计', count: 654, trend: 'up' },
  { name: '对话写作', count: 543, trend: 'down' },
  { name: 'AI写作', count: 432, trend: 'up' },
  { name: '都市言情', count: 321, trend: 'stable' },
  { name: '科幻设定', count: 234, trend: 'up' },
];
