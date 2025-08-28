/**
 * 云夕AI平台 - 创作指南模块类型定义
 * 定义写作教程和技巧指导的所有类型接口
 */

// 指南类型
export enum GuideType {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  MASTERCLASS = 'masterclass',
}

// 指南分类
export enum GuideCategory {
  BASICS = 'basics',
  PLOT = 'plot',
  CHARACTER = 'character',
  DIALOGUE = 'dialogue',
  DESCRIPTION = 'description',
  STYLE = 'style',
  GENRE = 'genre',
  PUBLISHING = 'publishing',
  AI_WRITING = 'ai-writing',
}

// 学习难度
export enum LearningDifficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
  EXPERT = 'expert',
}

// 指南文章接口
export interface GuideArticle {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  content: string;
  category: GuideCategory;
  type: GuideType;
  difficulty: LearningDifficulty;
  estimatedReadTime: number; // 预估阅读时间（分钟）
  tags: string[];
  author: GuideAuthor;
  publishedAt: Date;
  updatedAt: Date;
  viewCount: number;
  likeCount: number;
  bookmarkCount: number;
  rating: number; // 1-5星评分
  ratingCount: number;
  prerequisites: string[]; // 前置知识
  relatedArticles: string[]; // 相关文章ID
  exercises: Exercise[]; // 练习题
  resources: Resource[]; // 相关资源
  metadata: ArticleMetadata;
}

// 指南作者接口
export interface GuideAuthor {
  id: string;
  name: string;
  avatar?: string;
  bio: string;
  expertise: string[]; // 专业领域
  credentials: string[]; // 资质认证
  socialLinks: SocialLink[];
  isVerified: boolean;
  articlesCount: number;
  followersCount: number;
}

// 社交链接接口
export interface SocialLink {
  platform: string;
  url: string;
  username: string;
}

// 练习题接口
export interface Exercise {
  id: string;
  title: string;
  description: string;
  type: 'writing' | 'analysis' | 'quiz' | 'creative';
  difficulty: LearningDifficulty;
  estimatedTime: number; // 预估完成时间（分钟）
  instructions: string[];
  examples?: string[];
  hints?: string[];
  solution?: string;
  rubric?: AssessmentRubric; // 评分标准
}

// 评分标准接口
export interface AssessmentRubric {
  criteria: RubricCriterion[];
  totalPoints: number;
  passingScore: number;
}

// 评分标准项接口
export interface RubricCriterion {
  name: string;
  description: string;
  maxPoints: number;
  levels: RubricLevel[];
}

// 评分等级接口
export interface RubricLevel {
  name: string;
  description: string;
  points: number;
}

// 资源接口
export interface Resource {
  id: string;
  title: string;
  description: string;
  type: 'book' | 'article' | 'video' | 'tool' | 'template' | 'example';
  url?: string;
  author?: string;
  publishedYear?: number;
  rating?: number;
  isExternal: boolean;
  isFree: boolean;
  language: string;
}

// 文章元数据接口
export interface ArticleMetadata {
  wordCount: number;
  readingLevel: string; // 阅读水平
  keywords: string[];
  seoTitle?: string;
  seoDescription?: string;
  featuredImage?: string;
  tableOfContents: TableOfContentsItem[];
  lastReviewed: Date;
  reviewedBy: string;
  version: string;
}

// 目录项接口
export interface TableOfContentsItem {
  id: string;
  title: string;
  level: number; // 标题级别 1-6
  anchor: string; // 锚点链接
  children?: TableOfContentsItem[];
}

// 学习路径接口
export interface LearningPath {
  id: string;
  title: string;
  description: string;
  category: GuideCategory;
  difficulty: LearningDifficulty;
  estimatedDuration: string; // 预估学习时间
  prerequisites: string[];
  objectives: string[]; // 学习目标
  modules: LearningModule[];
  certificate?: Certificate;
  enrollmentCount: number;
  completionRate: number;
  rating: number;
  ratingCount: number;
}

// 学习模块接口
export interface LearningModule {
  id: string;
  title: string;
  description: string;
  order: number;
  estimatedTime: number; // 预估学习时间（分钟）
  articles: string[]; // 文章ID列表
  exercises: string[]; // 练习ID列表
  quiz?: Quiz;
  isRequired: boolean;
  unlockConditions?: string[]; // 解锁条件
}

// 测验接口
export interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  timeLimit?: number; // 时间限制（分钟）
  passingScore: number; // 及格分数
  maxAttempts: number;
  showCorrectAnswers: boolean;
}

// 测验题目接口
export interface QuizQuestion {
  id: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer' | 'essay';
  question: string;
  options?: string[]; // 选择题选项
  correctAnswer: string | string[];
  explanation?: string;
  points: number;
  difficulty: LearningDifficulty;
}

// 证书接口
export interface Certificate {
  id: string;
  name: string;
  description: string;
  issuer: string;
  validityPeriod?: number; // 有效期（月）
  requirements: CertificateRequirement[];
  template: string; // 证书模板
  verificationUrl?: string;
}

// 证书要求接口
export interface CertificateRequirement {
  type: 'completion' | 'score' | 'time' | 'project';
  description: string;
  threshold: number;
  unit: string;
}

// 用户学习进度接口
export interface UserProgress {
  userId: string;
  pathId?: string;
  moduleId?: string;
  articleId?: string;
  status: 'not-started' | 'in-progress' | 'completed';
  progress: number; // 0-1
  startedAt?: Date;
  completedAt?: Date;
  timeSpent: number; // 已花费时间（分钟）
  score?: number;
  attempts: number;
  bookmarked: boolean;
  notes: string[];
  lastAccessedAt: Date;
}

// 学习统计接口
export interface LearningStats {
  userId: string;
  totalArticlesRead: number;
  totalTimeSpent: number; // 总学习时间（分钟）
  completedPaths: number;
  certificatesEarned: number;
  currentStreak: number; // 连续学习天数
  longestStreak: number;
  averageScore: number;
  favoriteCategory: GuideCategory;
  weeklyGoal: number; // 每周学习目标（分钟）
  weeklyProgress: number; // 本周进度
  achievements: Achievement[];
}

// 成就接口
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  type: 'reading' | 'completion' | 'streak' | 'score' | 'social';
  requirement: number;
  unit: string;
  earnedAt?: Date;
  progress: number; // 0-1
  isUnlocked: boolean;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

// 写作技巧接口
export interface WritingTip {
  id: string;
  title: string;
  content: string;
  category: GuideCategory;
  difficulty: LearningDifficulty;
  examples: string[];
  doAndDont: DoAndDont;
  relatedTips: string[];
  author: string;
  createdAt: Date;
  tags: string[];
}

// 正确与错误示例接口
export interface DoAndDont {
  dos: TipExample[];
  donts: TipExample[];
}

// 技巧示例接口
export interface TipExample {
  text: string;
  explanation: string;
  context?: string;
}

// 写作挑战接口
export interface WritingChallenge {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'special';
  category: GuideCategory;
  difficulty: LearningDifficulty;
  prompt: string;
  constraints: ChallengeConstraint[];
  rewards: ChallengeReward[];
  startDate: Date;
  endDate: Date;
  participantCount: number;
  submissionCount: number;
  isActive: boolean;
}

// 挑战约束接口
export interface ChallengeConstraint {
  type: 'word-count' | 'time-limit' | 'genre' | 'character' | 'setting' | 'theme';
  value: string | number;
  description: string;
}

// 挑战奖励接口
export interface ChallengeReward {
  type: 'badge' | 'points' | 'certificate' | 'feature';
  name: string;
  description: string;
  value?: number;
  condition: string; // 获得条件
}

// 专家问答接口
export interface ExpertQA {
  id: string;
  question: string;
  answer: string;
  category: GuideCategory;
  expert: GuideAuthor;
  askedBy: string;
  askedAt: Date;
  answeredAt: Date;
  upvotes: number;
  downvotes: number;
  isVerified: boolean;
  tags: string[];
  relatedQuestions: string[];
}

// 写作工作坊接口
export interface WritingWorkshop {
  id: string;
  title: string;
  description: string;
  instructor: GuideAuthor;
  category: GuideCategory;
  difficulty: LearningDifficulty;
  format: 'live' | 'recorded' | 'interactive';
  duration: number; // 时长（分钟）
  maxParticipants?: number;
  currentParticipants: number;
  scheduledAt?: Date;
  price: number;
  currency: string;
  materials: Resource[];
  agenda: WorkshopAgenda[];
  requirements: string[];
  outcomes: string[];
  rating: number;
  ratingCount: number;
  isRecorded: boolean;
  recordingUrl?: string;
}

// 工作坊议程接口
export interface WorkshopAgenda {
  id: string;
  title: string;
  description: string;
  startTime: number; // 开始时间（分钟）
  duration: number; // 持续时间（分钟）
  type: 'lecture' | 'exercise' | 'discussion' | 'break' | 'q&a';
  materials?: string[];
}

// 内容搜索接口
export interface ContentSearch {
  query: string;
  filters: SearchFilters;
  sortBy: 'relevance' | 'date' | 'rating' | 'popularity';
  sortOrder: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

// 搜索过滤器接口
export interface SearchFilters {
  categories?: GuideCategory[];
  types?: GuideType[];
  difficulties?: LearningDifficulty[];
  authors?: string[];
  tags?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  readTimeRange?: {
    min: number;
    max: number;
  };
  ratingRange?: {
    min: number;
    max: number;
  };
}

// 搜索结果接口
export interface SearchResult {
  items: SearchResultItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  facets: SearchFacet[];
}

// 搜索结果项接口
export interface SearchResultItem {
  id: string;
  type: 'article' | 'path' | 'workshop' | 'tip' | 'challenge';
  title: string;
  description: string;
  category: GuideCategory;
  difficulty: LearningDifficulty;
  rating: number;
  author: string;
  publishedAt: Date;
  estimatedTime: number;
  tags: string[];
  relevanceScore: number;
  highlights: string[];
}

// 搜索分面接口
export interface SearchFacet {
  name: string;
  values: SearchFacetValue[];
}

// 搜索分面值接口
export interface SearchFacetValue {
  value: string;
  count: number;
  selected: boolean;
}
