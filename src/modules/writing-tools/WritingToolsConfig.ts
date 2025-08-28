/**
 * 云夕AI平台 - 创作工具模块配置
 * 定义创作工具模块的配置信息和初始化逻辑
 */

import { ModulePriority } from '@/types/module';
import { AIToolType, WritingStage, TextType, AIToolConfig } from './types';

// 创作工具模块配置
export const writingToolsModuleConfig = {
  id: 'writing-tools',
  name: '创作工具',
  version: '1.0.0',
  description: 'AI辅助创作功能集，提供从构思到完稿的全流程创作支持',
  priority: ModulePriority.HIGH,
  dependencies: ['theme-service', 'event-bus'],
  optionalDependencies: ['user-service', 'analytics-service'],
  lazy: false,
  enabled: true,
  metadata: {
    category: 'core',
    tags: ['ai', 'writing', 'tools', 'creation'],
    author: '云夕AI团队',
    license: 'MIT',
    homepage: '/writing-tools',
    documentation: '/docs/writing-tools',
  },
};

// AI工具配置列表
export const AI_TOOLS_CONFIG: AIToolConfig[] = [
  {
    id: 'outline-generator',
    name: '智能大纲生成器',
    description: '基于您的创意和设定，AI自动生成完整的小说大纲，包括情节结构、章节安排和关键转折点',
    type: AIToolType.OUTLINE_GENERATOR,
    stage: WritingStage.PLANNING,
    supportedTextTypes: [TextType.NOVEL, TextType.SHORT_STORY, TextType.SCRIPT],
    features: [
      '三幕式结构生成',
      '情节点智能安排',
      '章节数量建议',
      '字数预估',
      '节奏控制',
      '冲突设计',
      '主题深化',
    ],
    isPremium: false,
    estimatedTime: 30,
  },
  {
    id: 'character-creator',
    name: '角色设定助手',
    description: '创建立体丰满的角色形象，包括性格特征、背景故事、人物关系和发展弧线',
    type: AIToolType.CHARACTER_CREATOR,
    stage: WritingStage.PLANNING,
    supportedTextTypes: [TextType.NOVEL, TextType.SHORT_STORY, TextType.SCRIPT],
    features: [
      '性格特征生成',
      '背景故事构建',
      '人物关系网络',
      '角色发展弧线',
      '外貌描述',
      '对话风格',
      '行为模式',
    ],
    isPremium: false,
    estimatedTime: 20,
  },
  {
    id: 'plot-developer',
    name: '情节推进工具',
    description: '帮助您发展和完善故事情节，提供情节转折建议和冲突解决方案',
    type: AIToolType.PLOT_DEVELOPER,
    stage: WritingStage.DRAFTING,
    supportedTextTypes: [TextType.NOVEL, TextType.SHORT_STORY, TextType.SCRIPT],
    features: [
      '情节转折建议',
      '冲突升级方案',
      '悬念设置',
      '伏笔安排',
      '高潮设计',
      '结局选择',
      '支线情节',
    ],
    isPremium: true,
    estimatedTime: 25,
  },
  {
    id: 'text-optimizer',
    name: '文本优化器',
    description: '分析和优化您的文本，提供语言表达、句式结构和文风改进建议',
    type: AIToolType.TEXT_OPTIMIZER,
    stage: WritingStage.REVISING,
    supportedTextTypes: [TextType.NOVEL, TextType.SHORT_STORY, TextType.ESSAY, TextType.POETRY],
    features: [
      '语言表达优化',
      '句式多样化',
      '词汇丰富度',
      '语法检查',
      '文风统一',
      '节奏调整',
      '可读性提升',
    ],
    isPremium: true,
    estimatedTime: 15,
  },
  {
    id: 'dialogue-enhancer',
    name: '对话增强器',
    description: '改善角色对话的自然度和表现力，让每个角色都有独特的说话方式',
    type: AIToolType.DIALOGUE_ENHANCER,
    stage: WritingStage.REVISING,
    supportedTextTypes: [TextType.NOVEL, TextType.SHORT_STORY, TextType.SCRIPT],
    features: [
      '对话自然度',
      '角色声音',
      '情感表达',
      '潜台词挖掘',
      '对话标签',
      '语言特色',
      '冲突对话',
    ],
    isPremium: true,
    estimatedTime: 18,
  },
  {
    id: 'scene-builder',
    name: '场景构建器',
    description: '创建生动的场景描述，包括环境设定、氛围营造和感官细节',
    type: AIToolType.SCENE_BUILDER,
    stage: WritingStage.DRAFTING,
    supportedTextTypes: [TextType.NOVEL, TextType.SHORT_STORY, TextType.SCRIPT],
    features: [
      '环境描述',
      '氛围营造',
      '感官细节',
      '空间布局',
      '时间设定',
      '天气氛围',
      '象征意义',
    ],
    isPremium: false,
    estimatedTime: 22,
  },
];

// 创作阶段配置
export const WRITING_STAGES_CONFIG = [
  {
    stage: WritingStage.PLANNING,
    name: '策划阶段',
    description: '构思创意、设定角色、规划大纲',
    color: 'bg-blue-500',
    icon: 'lightbulb',
    tools: [AIToolType.OUTLINE_GENERATOR, AIToolType.CHARACTER_CREATOR],
    estimatedDuration: '1-2周',
    keyActivities: [
      '确定故事主题和类型',
      '创建主要角色',
      '设计故事大纲',
      '建立世界观设定',
    ],
  },
  {
    stage: WritingStage.DRAFTING,
    name: '初稿阶段',
    description: '按照大纲进行创作，完成故事初稿',
    color: 'bg-green-500',
    icon: 'pen-tool',
    tools: [AIToolType.PLOT_DEVELOPER, AIToolType.SCENE_BUILDER],
    estimatedDuration: '4-8周',
    keyActivities: [
      '按章节写作',
      '发展情节线',
      '丰富场景描述',
      '完善角色对话',
    ],
  },
  {
    stage: WritingStage.REVISING,
    name: '修改阶段',
    description: '完善故事结构，优化文本表达',
    color: 'bg-yellow-500',
    icon: 'edit',
    tools: [AIToolType.TEXT_OPTIMIZER, AIToolType.DIALOGUE_ENHANCER],
    estimatedDuration: '2-4周',
    keyActivities: [
      '结构调整',
      '情节完善',
      '角色深化',
      '语言优化',
    ],
  },
  {
    stage: WritingStage.EDITING,
    name: '编辑阶段',
    description: '语法检查、格式规范、细节完善',
    color: 'bg-purple-500',
    icon: 'check-circle',
    tools: [],
    estimatedDuration: '1-2周',
    keyActivities: [
      '语法检查',
      '格式统一',
      '错别字修正',
      '标点符号',
    ],
  },
  {
    stage: WritingStage.PUBLISHING,
    name: '发布阶段',
    description: '准备发布材料，选择发布平台',
    color: 'bg-red-500',
    icon: 'upload',
    tools: [],
    estimatedDuration: '1周',
    keyActivities: [
      '封面设计',
      '简介撰写',
      '标签设置',
      '平台发布',
    ],
  },
];

// 文本类型配置
export const TEXT_TYPES_CONFIG = [
  {
    type: TextType.NOVEL,
    name: '长篇小说',
    description: '完整的长篇故事作品',
    minWordCount: 50000,
    maxWordCount: 200000,
    typicalChapters: 20,
    estimatedTime: '3-6个月',
    complexity: 'high',
    supportedGenres: [
      '玄幻', '都市', '历史', '科幻', '悬疑', '言情', '武侠', '仙侠',
      '军事', '游戏', '竞技', '灵异', '同人', '轻小说'
    ],
  },
  {
    type: TextType.SHORT_STORY,
    name: '短篇小说',
    description: '简洁完整的短篇故事',
    minWordCount: 1000,
    maxWordCount: 15000,
    typicalChapters: 1,
    estimatedTime: '1-2周',
    complexity: 'medium',
    supportedGenres: [
      '都市', '悬疑', '科幻', '言情', '灵异', '生活', '情感'
    ],
  },
  {
    type: TextType.SCRIPT,
    name: '剧本',
    description: '影视或舞台剧本',
    minWordCount: 5000,
    maxWordCount: 50000,
    typicalChapters: 5,
    estimatedTime: '2-4周',
    complexity: 'high',
    supportedGenres: [
      '剧情', '喜剧', '悬疑', '动作', '爱情', '科幻', '恐怖'
    ],
  },
  {
    type: TextType.POETRY,
    name: '诗歌',
    description: '诗歌作品集',
    minWordCount: 100,
    maxWordCount: 5000,
    typicalChapters: 1,
    estimatedTime: '几天到几周',
    complexity: 'medium',
    supportedGenres: [
      '现代诗', '古体诗', '自由诗', '散文诗', '歌词'
    ],
  },
  {
    type: TextType.ESSAY,
    name: '散文',
    description: '散文和随笔作品',
    minWordCount: 500,
    maxWordCount: 10000,
    typicalChapters: 1,
    estimatedTime: '几天到一周',
    complexity: 'low',
    supportedGenres: [
      '生活随笔', '游记', '读书笔记', '情感散文', '哲理散文'
    ],
  },
];

// 默认AI生成选项
export const DEFAULT_AI_OPTIONS = {
  creativity: 0.7,
  length: 'medium' as const,
  style: '现代文学',
  tone: '中性',
  perspective: 'third' as const,
  genre: ['通用'],
  constraints: [],
  references: [],
};

// 工具分类配置
export const TOOL_CATEGORIES = [
  {
    id: 'planning',
    name: '策划工具',
    description: '帮助您规划和构思故事',
    icon: 'lightbulb',
    color: 'blue',
    tools: [AIToolType.OUTLINE_GENERATOR, AIToolType.CHARACTER_CREATOR],
  },
  {
    id: 'writing',
    name: '写作工具',
    description: '辅助您进行创作和写作',
    icon: 'pen-tool',
    color: 'green',
    tools: [AIToolType.PLOT_DEVELOPER, AIToolType.SCENE_BUILDER],
  },
  {
    id: 'optimization',
    name: '优化工具',
    description: '改善和完善您的文本',
    icon: 'settings',
    color: 'yellow',
    tools: [AIToolType.TEXT_OPTIMIZER, AIToolType.DIALOGUE_ENHANCER],
  },
];

// 快速开始模板
export const QUICK_START_TEMPLATES = [
  {
    id: 'fantasy-novel',
    name: '玄幻小说',
    description: '创建一部玄幻题材的长篇小说',
    type: TextType.NOVEL,
    genre: ['玄幻'],
    estimatedWordCount: 100000,
    suggestedTools: [
      AIToolType.OUTLINE_GENERATOR,
      AIToolType.CHARACTER_CREATOR,
      AIToolType.SCENE_BUILDER,
    ],
    template: {
      outline: '经典升级流玄幻小说结构',
      characters: ['主角', '师父', '反派', '红颜知己'],
      worldSetting: '修真世界观',
    },
  },
  {
    id: 'urban-romance',
    name: '都市言情',
    description: '创建一部现代都市言情小说',
    type: TextType.NOVEL,
    genre: ['都市', '言情'],
    estimatedWordCount: 80000,
    suggestedTools: [
      AIToolType.CHARACTER_CREATOR,
      AIToolType.DIALOGUE_ENHANCER,
      AIToolType.PLOT_DEVELOPER,
    ],
    template: {
      outline: '都市言情经典结构',
      characters: ['男主', '女主', '配角'],
      worldSetting: '现代都市背景',
    },
  },
  {
    id: 'mystery-short',
    name: '悬疑短篇',
    description: '创建一个悬疑推理短篇故事',
    type: TextType.SHORT_STORY,
    genre: ['悬疑', '推理'],
    estimatedWordCount: 8000,
    suggestedTools: [
      AIToolType.PLOT_DEVELOPER,
      AIToolType.SCENE_BUILDER,
      AIToolType.TEXT_OPTIMIZER,
    ],
    template: {
      outline: '悬疑推理短篇结构',
      characters: ['侦探', '嫌疑人', '受害者'],
      worldSetting: '现实背景',
    },
  },
];
