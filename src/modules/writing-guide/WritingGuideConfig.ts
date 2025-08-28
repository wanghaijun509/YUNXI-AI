/**
 * 云夕AI平台 - 创作指南模块配置
 * 定义创作指南模块的配置信息和内容数据
 */

import { ModulePriority } from '@/types/module';
import { GuideCategory, GuideType, LearningDifficulty, GuideArticle, LearningPath, WritingTip } from './types';

// 创作指南模块配置
export const writingGuideModuleConfig = {
  id: 'writing-guide',
  name: '创作指南',
  version: '1.0.0',
  description: '写作教程和技巧指导系统，提供从新手到专家的全方位写作指导',
  priority: ModulePriority.HIGH,
  dependencies: ['theme-service', 'event-bus'],
  optionalDependencies: ['user-service', 'search-service'],
  lazy: false,
  enabled: true,
  metadata: {
    category: 'education',
    tags: ['guide', 'tutorial', 'writing', 'education'],
    author: '云夕AI团队',
    license: 'MIT',
    homepage: '/writing-guide',
    documentation: '/docs/writing-guide',
  },
};

// 指南分类配置
export const GUIDE_CATEGORIES = [
  {
    id: GuideCategory.BASICS,
    name: '写作基础',
    description: '写作的基本概念和技巧',
    icon: 'book-open',
    color: 'blue',
    order: 1,
  },
  {
    id: GuideCategory.PLOT,
    name: '情节构建',
    description: '故事情节的设计和发展',
    icon: 'map',
    color: 'green',
    order: 2,
  },
  {
    id: GuideCategory.CHARACTER,
    name: '角色塑造',
    description: '创造生动立体的角色',
    icon: 'users',
    color: 'purple',
    order: 3,
  },
  {
    id: GuideCategory.DIALOGUE,
    name: '对话写作',
    description: '自然流畅的对话技巧',
    icon: 'message-square',
    color: 'orange',
    order: 4,
  },
  {
    id: GuideCategory.DESCRIPTION,
    name: '描写技巧',
    description: '生动的场景和环境描写',
    icon: 'image',
    color: 'pink',
    order: 5,
  },
  {
    id: GuideCategory.STYLE,
    name: '文风技巧',
    description: '个人写作风格的培养',
    icon: 'feather',
    color: 'indigo',
    order: 6,
  },
  {
    id: GuideCategory.GENRE,
    name: '题材指导',
    description: '不同题材的写作要点',
    icon: 'layers',
    color: 'red',
    order: 7,
  },
  {
    id: GuideCategory.PUBLISHING,
    name: '发布指南',
    description: '作品发布和推广技巧',
    icon: 'upload',
    color: 'yellow',
    order: 8,
  },
  {
    id: GuideCategory.AI_WRITING,
    name: 'AI写作',
    description: 'AI辅助写作的技巧和方法',
    icon: 'cpu',
    color: 'cyan',
    order: 9,
  },
];

// 学习路径配置
export const LEARNING_PATHS = [
  {
    id: 'beginner-novelist',
    title: '新手小说家入门',
    description: '从零开始学习小说写作的完整路径',
    category: GuideCategory.BASICS,
    difficulty: LearningDifficulty.EASY,
    estimatedDuration: '4-6周',
    moduleCount: 8,
    articleCount: 24,
    exerciseCount: 16,
    enrollmentCount: 1250,
    completionRate: 78,
    rating: 4.6,
    objectives: [
      '掌握小说写作的基本概念',
      '学会构建简单的故事情节',
      '创造基本的角色形象',
      '完成第一篇短篇小说',
    ],
  },
  {
    id: 'character-mastery',
    title: '角色塑造大师班',
    description: '深入学习角色创造和发展的高级技巧',
    category: GuideCategory.CHARACTER,
    difficulty: LearningDifficulty.MEDIUM,
    estimatedDuration: '3-4周',
    moduleCount: 6,
    articleCount: 18,
    exerciseCount: 12,
    enrollmentCount: 890,
    completionRate: 65,
    rating: 4.8,
    objectives: [
      '创造复杂立体的角色',
      '设计角色发展弧线',
      '掌握角色关系网络',
      '写出独特的角色声音',
    ],
  },
  {
    id: 'plot-architecture',
    title: '情节架构师',
    description: '学习复杂情节的设计和构建技巧',
    category: GuideCategory.PLOT,
    difficulty: LearningDifficulty.HARD,
    estimatedDuration: '5-7周',
    moduleCount: 10,
    articleCount: 30,
    exerciseCount: 20,
    enrollmentCount: 567,
    completionRate: 52,
    rating: 4.7,
    objectives: [
      '掌握多线程情节设计',
      '学会节奏控制技巧',
      '创造引人入胜的冲突',
      '设计完美的情节转折',
    ],
  },
  {
    id: 'ai-assisted-writing',
    title: 'AI辅助写作专家',
    description: '掌握AI工具在创作中的应用技巧',
    category: GuideCategory.AI_WRITING,
    difficulty: LearningDifficulty.MEDIUM,
    estimatedDuration: '2-3周',
    moduleCount: 5,
    articleCount: 15,
    exerciseCount: 10,
    enrollmentCount: 1456,
    completionRate: 71,
    rating: 4.5,
    objectives: [
      '了解AI写作工具的能力',
      '学会与AI协作创作',
      '掌握AI生成内容的优化',
      '建立高效的AI写作流程',
    ],
  },
];

// 精选文章配置
export const FEATURED_ARTICLES = [
  {
    id: 'story-structure-basics',
    title: '故事结构基础：三幕式结构详解',
    description: '深入了解经典的三幕式故事结构，学会如何构建引人入胜的故事框架',
    category: GuideCategory.PLOT,
    difficulty: LearningDifficulty.EASY,
    estimatedReadTime: 15,
    author: '张文豪',
    rating: 4.7,
    viewCount: 12450,
    tags: ['故事结构', '三幕式', '情节', '基础'],
  },
  {
    id: 'character-development-arc',
    title: '角色发展弧线：让角色活起来的秘密',
    description: '学习如何设计角色的成长轨迹，创造读者难忘的角色形象',
    category: GuideCategory.CHARACTER,
    difficulty: LearningDifficulty.MEDIUM,
    estimatedReadTime: 20,
    author: '李小说',
    rating: 4.8,
    viewCount: 9876,
    tags: ['角色发展', '角色弧线', '人物塑造'],
  },
  {
    id: 'dialogue-writing-mastery',
    title: '对话写作精通：让每个角色都有独特声音',
    description: '掌握自然流畅的对话写作技巧，让角色通过对话展现个性',
    category: GuideCategory.DIALOGUE,
    difficulty: LearningDifficulty.MEDIUM,
    estimatedReadTime: 18,
    author: '王对话',
    rating: 4.6,
    viewCount: 8234,
    tags: ['对话', '角色声音', '写作技巧'],
  },
  {
    id: 'ai-writing-collaboration',
    title: 'AI写作协作：人机结合的创作新模式',
    description: '探索AI辅助写作的最佳实践，学会与AI工具高效协作',
    category: GuideCategory.AI_WRITING,
    difficulty: LearningDifficulty.EASY,
    estimatedReadTime: 12,
    author: 'AI专家组',
    rating: 4.5,
    viewCount: 15678,
    tags: ['AI写作', '协作', '工具', '效率'],
  },
  {
    id: 'scene-description-techniques',
    title: '场景描写技巧：营造身临其境的阅读体验',
    description: '学习生动的场景描写方法，让读者仿佛置身故事现场',
    category: GuideCategory.DESCRIPTION,
    difficulty: LearningDifficulty.MEDIUM,
    estimatedReadTime: 16,
    author: '陈描写',
    rating: 4.7,
    viewCount: 7890,
    tags: ['场景描写', '环境', '感官', '沉浸感'],
  },
  {
    id: 'genre-writing-fantasy',
    title: '玄幻小说写作指南：构建奇幻世界的艺术',
    description: '专门针对玄幻题材的写作指导，从世界观到修炼体系',
    category: GuideCategory.GENRE,
    difficulty: LearningDifficulty.HARD,
    estimatedReadTime: 25,
    author: '玄幻大师',
    rating: 4.9,
    viewCount: 18765,
    tags: ['玄幻', '世界观', '修炼体系', '题材'],
  },
];

// 写作技巧配置
export const WRITING_TIPS = [
  {
    id: 'show-dont-tell',
    title: '展示而非叙述',
    content: '通过具体的行动、对话和细节来展示信息，而不是直接告诉读者',
    category: GuideCategory.BASICS,
    difficulty: LearningDifficulty.EASY,
    examples: [
      '展示：她的手在颤抖，眼中含着泪水',
      '叙述：她很紧张很伤心',
    ],
  },
  {
    id: 'active-voice',
    title: '使用主动语态',
    content: '主动语态比被动语态更直接、更有力，能让文字更生动',
    category: GuideCategory.STYLE,
    difficulty: LearningDifficulty.EASY,
    examples: [
      '主动：约翰打开了门',
      '被动：门被约翰打开了',
    ],
  },
  {
    id: 'conflict-in-every-scene',
    title: '每个场景都要有冲突',
    content: '冲突是推动故事前进的动力，即使是小冲突也能增加张力',
    category: GuideCategory.PLOT,
    difficulty: LearningDifficulty.MEDIUM,
    examples: [
      '内心冲突：角色的内心挣扎',
      '人际冲突：角色间的分歧',
      '环境冲突：角色与环境的对抗',
    ],
  },
  {
    id: 'unique-character-voice',
    title: '给每个角色独特的声音',
    content: '不同的角色应该有不同的说话方式、词汇选择和表达习惯',
    category: GuideCategory.CHARACTER,
    difficulty: LearningDifficulty.MEDIUM,
    examples: [
      '学者：用词准确，逻辑清晰',
      '孩子：语言简单，充满好奇',
      '老人：经验丰富，语重心长',
    ],
  },
];

// 难度级别配置
export const DIFFICULTY_LEVELS = [
  {
    level: LearningDifficulty.EASY,
    name: '入门',
    description: '适合写作新手',
    color: 'green',
    icon: 'smile',
    estimatedTime: '5-15分钟',
  },
  {
    level: LearningDifficulty.MEDIUM,
    name: '进阶',
    description: '需要一定写作基础',
    color: 'yellow',
    icon: 'trending-up',
    estimatedTime: '15-30分钟',
  },
  {
    level: LearningDifficulty.HARD,
    name: '高级',
    description: '适合有经验的作者',
    color: 'orange',
    icon: 'zap',
    estimatedTime: '30-60分钟',
  },
  {
    level: LearningDifficulty.EXPERT,
    name: '专家',
    description: '专业级别的深度内容',
    color: 'red',
    icon: 'award',
    estimatedTime: '60分钟以上',
  },
];

// 指南类型配置
export const GUIDE_TYPES = [
  {
    type: GuideType.BEGINNER,
    name: '新手指南',
    description: '零基础入门教程',
    color: 'blue',
    targetAudience: '写作新手',
  },
  {
    type: GuideType.INTERMEDIATE,
    name: '进阶教程',
    description: '提升写作技能',
    color: 'purple',
    targetAudience: '有一定基础的作者',
  },
  {
    type: GuideType.ADVANCED,
    name: '高级技巧',
    description: '专业写作技巧',
    color: 'indigo',
    targetAudience: '经验丰富的作者',
  },
  {
    type: GuideType.MASTERCLASS,
    name: '大师班',
    description: '顶级写作秘籍',
    color: 'gold',
    targetAudience: '专业作家',
  },
];

// 热门搜索关键词
export const POPULAR_KEYWORDS = [
  '故事结构',
  '角色塑造',
  '对话写作',
  '情节设计',
  '玄幻写作',
  '都市小说',
  'AI写作',
  '发布技巧',
  '写作灵感',
  '文风培养',
];

// 推荐标签
export const RECOMMENDED_TAGS = [
  { name: '新手必读', count: 156, color: 'blue' },
  { name: '实用技巧', count: 234, color: 'green' },
  { name: '经典理论', count: 89, color: 'purple' },
  { name: '案例分析', count: 167, color: 'orange' },
  { name: '练习题', count: 123, color: 'pink' },
  { name: '专家建议', count: 78, color: 'indigo' },
  { name: '常见问题', count: 145, color: 'red' },
  { name: '进阶技巧', count: 98, color: 'yellow' },
];

// 专家作者配置
export const EXPERT_AUTHORS = [
  {
    id: 'zhang-wenhao',
    name: '张文豪',
    avatar: '/avatars/zhang-wenhao.jpg',
    bio: '资深小说家，擅长情节构建和故事结构设计',
    expertise: ['情节设计', '故事结构', '悬疑写作'],
    credentials: ['中国作家协会会员', '畅销书作家'],
    articlesCount: 45,
    followersCount: 12500,
    isVerified: true,
  },
  {
    id: 'li-xiaoshuo',
    name: '李小说',
    avatar: '/avatars/li-xiaoshuo.jpg',
    bio: '角色塑造专家，致力于角色心理学研究',
    expertise: ['角色塑造', '心理描写', '人物关系'],
    credentials: ['心理学博士', '编剧协会理事'],
    articlesCount: 38,
    followersCount: 9800,
    isVerified: true,
  },
  {
    id: 'ai-expert-team',
    name: 'AI专家组',
    avatar: '/avatars/ai-team.jpg',
    bio: '云夕AI平台专家团队，专注AI写作技术研究',
    expertise: ['AI写作', '技术应用', '工具使用'],
    credentials: ['AI技术专家', '写作工具开发者'],
    articlesCount: 52,
    followersCount: 15600,
    isVerified: true,
  },
];
