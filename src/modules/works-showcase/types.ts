/**
 * 云夕AI平台 - 作品展示模块类型定义
 * 定义用户作品展示平台的所有类型接口
 */

// 作品类型
export enum WorkType {
  NOVEL = 'novel',
  SHORT_STORY = 'short-story',
  POETRY = 'poetry',
  ESSAY = 'essay',
  SCRIPT = 'script',
  FANFICTION = 'fanfiction',
}

// 作品状态
export enum WorkStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  COMPLETED = 'completed',
  ON_HOLD = 'on-hold',
  DISCONTINUED = 'discontinued',
}

// 作品可见性
export enum WorkVisibility {
  PUBLIC = 'public',
  PRIVATE = 'private',
  FRIENDS_ONLY = 'friends-only',
  PREMIUM = 'premium',
}

// 内容评级
export enum ContentRating {
  GENERAL = 'general',
  TEEN = 'teen',
  MATURE = 'mature',
  EXPLICIT = 'explicit',
}

// 作品接口
export interface Work {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  summary: string;
  type: WorkType;
  status: WorkStatus;
  visibility: WorkVisibility;
  contentRating: ContentRating;
  author: WorkAuthor;
  collaborators: WorkAuthor[];
  genre: string[];
  tags: string[];
  language: string;
  wordCount: number;
  chapterCount: number;
  readingTime: number; // 预估阅读时间（分钟）
  coverImage?: string;
  thumbnails: string[];
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  completedAt?: Date;
  lastChapterAt?: Date;
  statistics: WorkStatistics;
  metadata: WorkMetadata;
  chapters: WorkChapter[];
  reviews: WorkReview[];
  collections: string[]; // 收藏夹ID
  awards: WorkAward[];
  monetization?: WorkMonetization;
}

// 作品作者接口
export interface WorkAuthor {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  isVerified: boolean;
  followerCount: number;
  workCount: number;
  totalWordCount: number;
  joinedAt: Date;
  socialLinks: AuthorSocialLink[];
  achievements: AuthorAchievement[];
}

// 作者社交链接接口
export interface AuthorSocialLink {
  platform: string;
  url: string;
  username: string;
  isVerified: boolean;
}

// 作者成就接口
export interface AuthorAchievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: Date;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

// 作品统计接口
export interface WorkStatistics {
  viewCount: number;
  readCount: number;
  likeCount: number;
  dislikeCount: number;
  favoriteCount: number;
  bookmarkCount: number;
  shareCount: number;
  commentCount: number;
  reviewCount: number;
  rating: number; // 平均评分 1-5
  ratingCount: number;
  downloadCount: number;
  readerRetention: number; // 读者留存率 0-1
  completionRate: number; // 完成率 0-1
  dailyViews: DailyStatistic[];
  weeklyViews: WeeklyStatistic[];
  monthlyViews: MonthlyStatistic[];
  readerDemographics: ReaderDemographic[];
}

// 日统计接口
export interface DailyStatistic {
  date: Date;
  views: number;
  reads: number;
  likes: number;
  comments: number;
}

// 周统计接口
export interface WeeklyStatistic {
  weekStart: Date;
  views: number;
  reads: number;
  newReaders: number;
  returningReaders: number;
}

// 月统计接口
export interface MonthlyStatistic {
  month: Date;
  views: number;
  reads: number;
  revenue?: number;
  topChapters: string[];
}

// 读者画像接口
export interface ReaderDemographic {
  ageGroup: string;
  gender: string;
  location: string;
  percentage: number;
  averageReadingTime: number;
}

// 作品元数据接口
export interface WorkMetadata {
  isbn?: string;
  copyright: string;
  license: string;
  originalLanguage: string;
  translatedFrom?: string;
  translator?: string;
  editor?: string;
  publisher?: string;
  publicationDate?: Date;
  edition?: string;
  series?: WorkSeries;
  universe?: string;
  inspiration: string[];
  dedicatedTo?: string;
  acknowledgments?: string;
  warnings: string[];
  triggers: string[];
  themes: string[];
  motifs: string[];
  symbolism: string[];
  literaryDevices: string[];
  targetAudience: string[];
  readingLevel: string;
  educationalValue?: string;
  culturalContext?: string;
  historicalPeriod?: string;
  geographicalSetting?: string;
  timelineEvents?: TimelineEvent[];
}

// 作品系列接口
export interface WorkSeries {
  id: string;
  title: string;
  description: string;
  order: number;
  totalBooks: number;
  isComplete: boolean;
}

// 时间线事件接口
export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  date: Date;
  type: 'plot' | 'character' | 'world' | 'meta';
  importance: 'low' | 'medium' | 'high' | 'critical';
}

// 作品章节接口
export interface WorkChapter {
  id: string;
  number: number;
  title: string;
  summary?: string;
  content: string;
  wordCount: number;
  readingTime: number;
  publishedAt: Date;
  updatedAt: Date;
  isLocked: boolean;
  isPremium: boolean;
  authorNotes?: string;
  statistics: ChapterStatistics;
  comments: ChapterComment[];
}

// 章节统计接口
export interface ChapterStatistics {
  viewCount: number;
  readCount: number;
  likeCount: number;
  commentCount: number;
  averageReadingTime: number;
  dropOffRate: number; // 流失率
  engagementScore: number; // 参与度评分
}

// 章节评论接口
export interface ChapterComment {
  id: string;
  userId: string;
  username: string;
  avatar?: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  likeCount: number;
  replyCount: number;
  replies: ChapterComment[];
  isAuthorReply: boolean;
  isPinned: boolean;
  isEdited: boolean;
  paragraph?: number; // 段落位置
  selection?: string; // 选中的文本
}

// 作品评论接口
export interface WorkReview {
  id: string;
  userId: string;
  username: string;
  avatar?: string;
  rating: number; // 1-5星
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  likeCount: number;
  dislikeCount: number;
  helpfulCount: number;
  isVerifiedPurchase: boolean;
  isAuthorResponse: boolean;
  categories: ReviewCategory[];
  spoilerWarning: boolean;
  readingProgress: number; // 阅读进度 0-1
}

// 评论分类接口
export interface ReviewCategory {
  category: 'plot' | 'character' | 'writing' | 'pacing' | 'worldbuilding' | 'dialogue' | 'overall';
  rating: number; // 1-5星
  comment?: string;
}

// 作品奖项接口
export interface WorkAward {
  id: string;
  title: string;
  description: string;
  category: string;
  level: 'bronze' | 'silver' | 'gold' | 'platinum';
  awardedBy: string;
  awardedAt: Date;
  criteria: string;
  badge: string;
  isOfficial: boolean;
}

// 作品变现接口
export interface WorkMonetization {
  isPaid: boolean;
  price: number;
  currency: string;
  paymentModel: 'one-time' | 'subscription' | 'chapter-based' | 'freemium';
  freeChapters: number;
  premiumChapters: number;
  subscriptionTiers: SubscriptionTier[];
  revenue: RevenueStatistics;
  donations: DonationInfo;
}

// 订阅层级接口
export interface SubscriptionTier {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  benefits: string[];
  isPopular: boolean;
}

// 收入统计接口
export interface RevenueStatistics {
  totalRevenue: number;
  monthlyRevenue: number;
  averageRevenuePerUser: number;
  conversionRate: number;
  refundRate: number;
  topPayingCountries: CountryRevenue[];
}

// 国家收入接口
export interface CountryRevenue {
  country: string;
  revenue: number;
  userCount: number;
  averageSpending: number;
}

// 打赏信息接口
export interface DonationInfo {
  isEnabled: boolean;
  totalDonations: number;
  donationCount: number;
  averageDonation: number;
  topDonors: DonorInfo[];
  donationGoals: DonationGoal[];
}

// 打赏者信息接口
export interface DonorInfo {
  userId: string;
  username: string;
  totalDonated: number;
  donationCount: number;
  isAnonymous: boolean;
  message?: string;
}

// 打赏目标接口
export interface DonationGoal {
  id: string;
  title: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: Date;
  rewards: string[];
  isActive: boolean;
}

// 作品集合接口
export interface WorkCollection {
  id: string;
  title: string;
  description: string;
  coverImage?: string;
  creatorId: string;
  creatorName: string;
  workIds: string[];
  workCount: number;
  totalWordCount: number;
  isPublic: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  followerCount: number;
  likeCount: number;
  category: string;
  theme?: string;
}

// 推荐算法接口
export interface RecommendationEngine {
  userId?: string;
  workId?: string;
  algorithm: 'collaborative' | 'content-based' | 'hybrid' | 'trending' | 'editorial';
  factors: RecommendationFactor[];
  weights: Record<string, number>;
  excludeRead: boolean;
  excludeDisliked: boolean;
  maxResults: number;
  diversityScore: number;
}

// 推荐因子接口
export interface RecommendationFactor {
  type: 'genre' | 'author' | 'tags' | 'rating' | 'length' | 'recency' | 'popularity' | 'similarity';
  value: string | number;
  weight: number;
}

// 推荐结果接口
export interface RecommendationResult {
  workId: string;
  score: number;
  reasons: RecommendationReason[];
  confidence: number;
  explanation: string;
}

// 推荐原因接口
export interface RecommendationReason {
  type: string;
  description: string;
  strength: number;
}

// 搜索过滤器接口
export interface WorkSearchFilters {
  types?: WorkType[];
  statuses?: WorkStatus[];
  genres?: string[];
  tags?: string[];
  authors?: string[];
  languages?: string[];
  contentRatings?: ContentRating[];
  wordCountRange?: {
    min: number;
    max: number;
  };
  chapterCountRange?: {
    min: number;
    max: number;
  };
  ratingRange?: {
    min: number;
    max: number;
  };
  dateRange?: {
    start: Date;
    end: Date;
  };
  isCompleted?: boolean;
  hasAwards?: boolean;
  isPaid?: boolean;
  readingTimeRange?: {
    min: number;
    max: number;
  };
}

// 排序选项接口
export interface WorkSortOptions {
  field:
    | 'relevance'
    | 'rating'
    | 'popularity'
    | 'recent'
    | 'updated'
    | 'wordCount'
    | 'views'
    | 'likes';
  order: 'asc' | 'desc';
  secondary?: {
    field: string;
    order: 'asc' | 'desc';
  };
}

// 展示模式接口
export enum DisplayMode {
  GRID = 'grid',
  LIST = 'list',
  CARD = 'card',
  COMPACT = 'compact',
  DETAILED = 'detailed',
}

// 作品展示配置接口
export interface WorkDisplayConfig {
  mode: DisplayMode;
  itemsPerPage: number;
  showAuthor: boolean;
  showStats: boolean;
  showDescription: boolean;
  showTags: boolean;
  showRating: boolean;
  showProgress: boolean;
  imageSize: 'small' | 'medium' | 'large';
  sortBy: WorkSortOptions;
  filters: WorkSearchFilters;
}

// 阅读进度接口
export interface ReadingProgress {
  userId: string;
  workId: string;
  chapterId: string;
  chapterNumber: number;
  position: number; // 章节内位置百分比
  totalProgress: number; // 整本书进度百分比
  readingTime: number; // 已阅读时间（分钟）
  lastReadAt: Date;
  bookmarkedPositions: BookmarkPosition[];
  notes: ReadingNote[];
  highlights: TextHighlight[];
}

// 书签位置接口
export interface BookmarkPosition {
  id: string;
  chapterId: string;
  position: number;
  note?: string;
  createdAt: Date;
}

// 阅读笔记接口
export interface ReadingNote {
  id: string;
  chapterId: string;
  position: number;
  content: string;
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
}

// 文本高亮接口
export interface TextHighlight {
  id: string;
  chapterId: string;
  startPosition: number;
  endPosition: number;
  selectedText: string;
  color: string;
  note?: string;
  createdAt: Date;
}
