/**
 * 云夕AI平台 - 创作社区模块类型定义
 * 定义作者交流互动空间的所有类型接口
 */

// 社区板块类型
export enum CommunitySection {
  GENERAL = 'general',
  WRITING_TIPS = 'writing-tips',
  GENRE_DISCUSSION = 'genre-discussion',
  FEEDBACK = 'feedback',
  COLLABORATION = 'collaboration',
  CHALLENGES = 'challenges',
  SHOWCASE = 'showcase',
  TECHNICAL = 'technical',
  MARKETPLACE = 'marketplace',
  ANNOUNCEMENTS = 'announcements',
}

// 帖子类型
export enum PostType {
  DISCUSSION = 'discussion',
  QUESTION = 'question',
  SHOWCASE = 'showcase',
  FEEDBACK_REQUEST = 'feedback-request',
  COLLABORATION = 'collaboration',
  CHALLENGE = 'challenge',
  ANNOUNCEMENT = 'announcement',
  POLL = 'poll',
  TUTORIAL = 'tutorial',
  REVIEW = 'review',
}

// 帖子状态
export enum PostStatus {
  ACTIVE = 'active',
  CLOSED = 'closed',
  PINNED = 'pinned',
  LOCKED = 'locked',
  ARCHIVED = 'archived',
  DELETED = 'deleted',
}

// 用户角色
export enum UserRole {
  MEMBER = 'member',
  MODERATOR = 'moderator',
  ADMIN = 'admin',
  EXPERT = 'expert',
  MENTOR = 'mentor',
  VERIFIED_AUTHOR = 'verified-author',
}

// 社区帖子接口
export interface CommunityPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  type: PostType;
  status: PostStatus;
  section: CommunitySection;
  author: CommunityUser;
  tags: string[];
  attachments: PostAttachment[];
  createdAt: Date;
  updatedAt: Date;
  lastActivityAt: Date;
  viewCount: number;
  likeCount: number;
  dislikeCount: number;
  replyCount: number;
  bookmarkCount: number;
  shareCount: number;
  isSticky: boolean;
  isLocked: boolean;
  isResolved: boolean;
  bestAnswerId?: string;
  poll?: PostPoll;
  metadata: PostMetadata;
  replies: PostReply[];
  reactions: PostReaction[];
  reports: PostReport[];
}

// 社区用户接口
export interface CommunityUser {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  role: UserRole;
  badges: UserBadge[];
  reputation: number;
  level: number;
  joinedAt: Date;
  lastActiveAt: Date;
  postCount: number;
  replyCount: number;
  likeCount: number;
  followerCount: number;
  followingCount: number;
  isOnline: boolean;
  isVerified: boolean;
  isMuted: boolean;
  isBanned: boolean;
  socialLinks: SocialLink[];
  preferences: UserPreferences;
  statistics: UserStatistics;
  achievements: UserAchievement[];
}

// 用户徽章接口
export interface UserBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  earnedAt: Date;
  category: 'participation' | 'contribution' | 'achievement' | 'special';
}

// 社交链接接口
export interface SocialLink {
  platform: string;
  url: string;
  username: string;
  isVerified: boolean;
}

// 用户偏好接口
export interface UserPreferences {
  emailNotifications: boolean;
  pushNotifications: boolean;
  showOnlineStatus: boolean;
  allowDirectMessages: boolean;
  autoFollowReplies: boolean;
  defaultSortOrder: 'newest' | 'oldest' | 'popular' | 'trending';
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  contentFilters: string[];
  blockedUsers: string[];
  mutedKeywords: string[];
}

// 用户统计接口
export interface UserStatistics {
  totalPosts: number;
  totalReplies: number;
  totalLikes: number;
  totalViews: number;
  averageRating: number;
  bestPostId?: string;
  mostPopularTag: string;
  joinedChallenges: number;
  completedChallenges: number;
  mentorshipSessions: number;
  helpfulAnswers: number;
  weeklyActivity: WeeklyActivity[];
  monthlyActivity: MonthlyActivity[];
}

// 周活动接口
export interface WeeklyActivity {
  week: Date;
  posts: number;
  replies: number;
  likes: number;
  views: number;
}

// 月活动接口
export interface MonthlyActivity {
  month: Date;
  posts: number;
  replies: number;
  likes: number;
  reputation: number;
}

// 用户成就接口
export interface UserAchievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  points: number;
  earnedAt: Date;
  progress: number;
  maxProgress: number;
  isUnlocked: boolean;
}

// 帖子附件接口
export interface PostAttachment {
  id: string;
  type: 'image' | 'document' | 'audio' | 'video' | 'link' | 'code';
  name: string;
  url: string;
  size: number;
  mimeType: string;
  thumbnail?: string;
  description?: string;
  uploadedAt: Date;
}

// 帖子投票接口
export interface PostPoll {
  id: string;
  question: string;
  options: PollOption[];
  allowMultiple: boolean;
  allowAddOptions: boolean;
  expiresAt?: Date;
  totalVotes: number;
  isAnonymous: boolean;
  results: PollResult[];
}

// 投票选项接口
export interface PollOption {
  id: string;
  text: string;
  voteCount: number;
  percentage: number;
}

// 投票结果接口
export interface PollResult {
  optionId: string;
  userId: string;
  votedAt: Date;
}

// 帖子元数据接口
export interface PostMetadata {
  readingTime: number;
  wordCount: number;
  language: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  keywords: string[];
  relatedPosts: string[];
  featuredUntil?: Date;
  lastEditedBy?: string;
  editHistory: EditHistory[];
  moderationNotes?: string;
  qualityScore: number;
  engagementScore: number;
}

// 编辑历史接口
export interface EditHistory {
  editedBy: string;
  editedAt: Date;
  reason?: string;
  changes: string[];
}

// 帖子回复接口
export interface PostReply {
  id: string;
  postId: string;
  parentId?: string;
  content: string;
  author: CommunityUser;
  createdAt: Date;
  updatedAt: Date;
  likeCount: number;
  dislikeCount: number;
  isEdited: boolean;
  isBestAnswer: boolean;
  isModeratorReply: boolean;
  attachments: PostAttachment[];
  reactions: PostReaction[];
  reports: PostReport[];
  children: PostReply[];
  depth: number;
}

// 帖子反应接口
export interface PostReaction {
  id: string;
  userId: string;
  type: 'like' | 'dislike' | 'love' | 'laugh' | 'wow' | 'sad' | 'angry';
  createdAt: Date;
}

// 帖子举报接口
export interface PostReport {
  id: string;
  reporterId: string;
  reason: 'spam' | 'harassment' | 'inappropriate' | 'copyright' | 'misinformation' | 'other';
  description: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  createdAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  action?: 'none' | 'warning' | 'edit' | 'delete' | 'ban';
}

// 创作挑战接口
export interface WritingChallenge {
  id: string;
  title: string;
  description: string;
  prompt: string;
  type: 'daily' | 'weekly' | 'monthly' | 'special' | 'community';
  category: CommunitySection;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  rules: ChallengeRule[];
  constraints: ChallengeConstraint[];
  rewards: ChallengeReward[];
  startDate: Date;
  endDate: Date;
  submissionDeadline: Date;
  maxParticipants?: number;
  currentParticipants: number;
  submissions: ChallengeSubmission[];
  judges: CommunityUser[];
  winners: ChallengeWinner[];
  status: 'upcoming' | 'active' | 'judging' | 'completed' | 'cancelled';
  isPublic: boolean;
  requiresApproval: boolean;
  entryFee?: number;
  prizePool?: number;
  sponsoredBy?: string;
  tags: string[];
  metadata: ChallengeMetadata;
}

// 挑战规则接口
export interface ChallengeRule {
  id: string;
  title: string;
  description: string;
  isMandatory: boolean;
  penalty?: string;
}

// 挑战约束接口
export interface ChallengeConstraint {
  type: 'word-count' | 'time-limit' | 'genre' | 'character' | 'setting' | 'theme' | 'format';
  value: string | number;
  description: string;
  isFlexible: boolean;
}

// 挑战奖励接口
export interface ChallengeReward {
  rank: number;
  title: string;
  description: string;
  type: 'badge' | 'points' | 'money' | 'feature' | 'mentorship' | 'publication';
  value?: number;
  badge?: UserBadge;
  isGuaranteed: boolean;
}

// 挑战提交接口
export interface ChallengeSubmission {
  id: string;
  challengeId: string;
  participantId: string;
  title: string;
  content: string;
  wordCount: number;
  submittedAt: Date;
  isLate: boolean;
  scores: SubmissionScore[];
  averageScore: number;
  rank?: number;
  feedback: SubmissionFeedback[];
  isPublic: boolean;
  isDisqualified: boolean;
  disqualificationReason?: string;
}

// 提交评分接口
export interface SubmissionScore {
  judgeId: string;
  criteria: string;
  score: number;
  maxScore: number;
  comment?: string;
  scoredAt: Date;
}

// 提交反馈接口
export interface SubmissionFeedback {
  id: string;
  fromUserId: string;
  content: string;
  type: 'judge' | 'peer' | 'public';
  isAnonymous: boolean;
  createdAt: Date;
  helpfulCount: number;
}

// 挑战获胜者接口
export interface ChallengeWinner {
  rank: number;
  participantId: string;
  submissionId: string;
  score: number;
  reward: ChallengeReward;
  announcedAt: Date;
}

// 挑战元数据接口
export interface ChallengeMetadata {
  createdBy: string;
  approvedBy?: string;
  featuredUntil?: Date;
  totalViews: number;
  totalLikes: number;
  averageRating: number;
  completionRate: number;
  difficultyRating: number;
  qualityScore: number;
  tags: string[];
  relatedChallenges: string[];
}

// 专家问答接口
export interface ExpertQA {
  id: string;
  question: string;
  description: string;
  category: CommunitySection;
  tags: string[];
  askedBy: CommunityUser;
  askedAt: Date;
  answers: ExpertAnswer[];
  bestAnswerId?: string;
  isResolved: boolean;
  bounty?: number;
  expiresAt?: Date;
  viewCount: number;
  upvoteCount: number;
  bookmarkCount: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  urgency: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'answered' | 'resolved' | 'closed';
}

// 专家回答接口
export interface ExpertAnswer {
  id: string;
  questionId: string;
  content: string;
  expert: CommunityUser;
  answeredAt: Date;
  updatedAt: Date;
  upvoteCount: number;
  downvoteCount: number;
  isBestAnswer: boolean;
  isVerified: boolean;
  verifiedBy?: string;
  attachments: PostAttachment[];
  comments: AnswerComment[];
  helpfulCount: number;
  qualityScore: number;
}

// 回答评论接口
export interface AnswerComment {
  id: string;
  answerId: string;
  content: string;
  author: CommunityUser;
  createdAt: Date;
  likeCount: number;
  isExpertReply: boolean;
}

// 导师制度接口
export interface MentorshipProgram {
  id: string;
  title: string;
  description: string;
  mentor: CommunityUser;
  category: string;
  maxMentees: number;
  currentMentees: number;
  duration: number; // 周数
  sessionCount: number;
  sessionDuration: number; // 分钟
  price?: number;
  currency?: string;
  requirements: string[];
  benefits: string[];
  schedule: MentorshipSchedule[];
  applications: MentorshipApplication[];
  reviews: MentorshipReview[];
  status: 'active' | 'full' | 'paused' | 'completed';
  startDate: Date;
  endDate?: Date;
  rating: number;
  reviewCount: number;
  successRate: number;
}

// 导师时间表接口
export interface MentorshipSchedule {
  dayOfWeek: number; // 0-6
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  timezone: string;
  isAvailable: boolean;
}

// 导师申请接口
export interface MentorshipApplication {
  id: string;
  programId: string;
  applicantId: string;
  message: string;
  experience: string;
  goals: string[];
  appliedAt: Date;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  reviewedAt?: Date;
  reviewMessage?: string;
}

// 导师评价接口
export interface MentorshipReview {
  id: string;
  programId: string;
  menteeId: string;
  rating: number;
  content: string;
  pros: string[];
  cons: string[];
  wouldRecommend: boolean;
  createdAt: Date;
  isVerified: boolean;
  helpfulCount: number;
}

// 社区活动接口
export interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  type: 'workshop' | 'webinar' | 'contest' | 'meetup' | 'reading' | 'discussion';
  category: CommunitySection;
  organizer: CommunityUser;
  speakers: CommunityUser[];
  startDate: Date;
  endDate: Date;
  timezone: string;
  location?: string;
  isOnline: boolean;
  maxAttendees?: number;
  currentAttendees: number;
  registrationDeadline?: Date;
  price?: number;
  currency?: string;
  requirements: string[];
  agenda: EventAgenda[];
  materials: EventMaterial[];
  attendees: EventAttendee[];
  feedback: EventFeedback[];
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  isRecorded: boolean;
  recordingUrl?: string;
  tags: string[];
  rating: number;
  reviewCount: number;
}

// 活动议程接口
export interface EventAgenda {
  id: string;
  title: string;
  description: string;
  speaker?: string;
  startTime: Date;
  endTime: Date;
  type: 'presentation' | 'discussion' | 'workshop' | 'break' | 'q&a';
}

// 活动材料接口
export interface EventMaterial {
  id: string;
  title: string;
  description: string;
  type: 'slides' | 'document' | 'video' | 'audio' | 'link';
  url: string;
  isPublic: boolean;
  uploadedAt: Date;
}

// 活动参与者接口
export interface EventAttendee {
  userId: string;
  registeredAt: Date;
  attendedAt?: Date;
  status: 'registered' | 'attended' | 'no-show' | 'cancelled';
  feedback?: string;
  rating?: number;
}

// 活动反馈接口
export interface EventFeedback {
  id: string;
  eventId: string;
  attendeeId: string;
  rating: number;
  content: string;
  suggestions: string[];
  wouldAttendAgain: boolean;
  createdAt: Date;
  isAnonymous: boolean;
}

// 社区统计接口
export interface CommunityStatistics {
  totalUsers: number;
  activeUsers: number;
  totalPosts: number;
  totalReplies: number;
  totalChallenges: number;
  activeChallenges: number;
  totalEvents: number;
  upcomingEvents: number;
  totalMentors: number;
  activeMentorships: number;
  averageResponseTime: number; // 小时
  userRetentionRate: number;
  contentQualityScore: number;
  communityHealthScore: number;
  topContributors: CommunityUser[];
  trendingTopics: string[];
  popularSections: SectionStatistic[];
  dailyActivity: DailyActivity[];
  weeklyGrowth: WeeklyGrowth[];
}

// 板块统计接口
export interface SectionStatistic {
  section: CommunitySection;
  postCount: number;
  replyCount: number;
  activeUsers: number;
  averageRating: number;
  growthRate: number;
}

// 日活动接口
export interface DailyActivity {
  date: Date;
  newUsers: number;
  activeUsers: number;
  newPosts: number;
  newReplies: number;
  totalViews: number;
}

// 周增长接口
export interface WeeklyGrowth {
  week: Date;
  userGrowth: number;
  contentGrowth: number;
  engagementGrowth: number;
  qualityScore: number;
}
