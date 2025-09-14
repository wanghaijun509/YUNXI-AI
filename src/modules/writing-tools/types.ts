/**
 * 云夕AI平台 - 创作工具模块类型定义
 * 定义AI辅助创作功能的所有类型接口
 */

// AI创作工具类型
export enum AIToolType {
  OUTLINE_GENERATOR = 'outline-generator',
  CHARACTER_CREATOR = 'character-creator',
  PLOT_DEVELOPER = 'plot-developer',
  TEXT_OPTIMIZER = 'text-optimizer',
  DIALOGUE_ENHANCER = 'dialogue-enhancer',
  SCENE_BUILDER = 'scene-builder',
}

// 创作阶段
export enum WritingStage {
  PLANNING = 'planning',
  DRAFTING = 'drafting',
  REVISING = 'revising',
  EDITING = 'editing',
  PUBLISHING = 'publishing',
}

// 文本类型
export enum TextType {
  NOVEL = 'novel',
  SHORT_STORY = 'short-story',
  SCRIPT = 'script',
  POETRY = 'poetry',
  ESSAY = 'essay',
}

// AI工具配置接口
export interface AIToolConfig {
  id: string;
  name: string;
  description: string;
  type: AIToolType;
  stage: WritingStage;
  supportedTextTypes: TextType[];
  features: string[];
  isPremium: boolean;
  estimatedTime: number; // 预估处理时间（秒）
}

// 创作项目接口
export interface WritingProject {
  id: string;
  title: string;
  type: TextType;
  stage: WritingStage;
  wordCount: number;
  targetWordCount?: number;
  genre: string[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  outline?: ProjectOutline;
  characters?: Character[];
  chapters?: Chapter[];
  metadata: ProjectMetadata;
}

// 项目大纲接口
export interface ProjectOutline {
  id: string;
  title: string;
  summary: string;
  themes: string[];
  plotPoints: PlotPoint[];
  structure: OutlineStructure;
  generatedBy?: 'ai' | 'user' | 'hybrid';
  confidence?: number; // AI生成的置信度
}

// 情节点接口
export interface PlotPoint {
  id: string;
  title: string;
  description: string;
  type:
    | 'setup'
    | 'inciting-incident'
    | 'plot-point-1'
    | 'midpoint'
    | 'plot-point-2'
    | 'climax'
    | 'resolution';
  order: number;
  estimatedWordCount: number;
  status: 'planned' | 'in-progress' | 'completed';
}

// 大纲结构接口
export interface OutlineStructure {
  acts: Act[];
  totalChapters: number;
  estimatedWordCount: number;
  pacing: PacingInfo;
}

// 幕结构接口
export interface Act {
  id: string;
  name: string;
  description: string;
  chapters: number[];
  wordCount: number;
  purpose: string;
}

// 节奏信息接口
export interface PacingInfo {
  slow: number; // 慢节奏章节百分比
  medium: number; // 中等节奏章节百分比
  fast: number; // 快节奏章节百分比
  climaxPoints: number[]; // 高潮点位置
}

// 角色接口
export interface Character {
  id: string;
  name: string;
  role: 'protagonist' | 'antagonist' | 'supporting' | 'minor';
  description: string;
  personality: PersonalityTraits;
  background: CharacterBackground;
  relationships: CharacterRelationship[];
  development: CharacterDevelopment;
  appearance: CharacterAppearance;
  generatedBy?: 'ai' | 'user' | 'hybrid';
}

// 性格特征接口
export interface PersonalityTraits {
  core: string[]; // 核心性格特征
  strengths: string[]; // 优点
  weaknesses: string[]; // 缺点
  fears: string[]; // 恐惧
  desires: string[]; // 欲望
  quirks: string[]; // 怪癖
}

// 角色背景接口
export interface CharacterBackground {
  age: number;
  occupation: string;
  education: string;
  family: string;
  hometown: string;
  significantEvents: string[];
  secrets: string[];
}

// 角色关系接口
export interface CharacterRelationship {
  characterId: string;
  relationshipType: string;
  description: string;
  strength: number; // 1-10
  dynamic: 'positive' | 'negative' | 'complex';
}

// 角色发展接口
export interface CharacterDevelopment {
  arc: string; // 角色弧线描述
  startingPoint: string; // 起始状态
  endingPoint: string; // 结束状态
  keyMoments: string[]; // 关键转折点
  growth: string[]; // 成长方面
}

// 角色外貌接口
export interface CharacterAppearance {
  height: string;
  build: string;
  hairColor: string;
  eyeColor: string;
  distinctiveFeatures: string[];
  style: string;
}

// 章节接口
export interface Chapter {
  id: string;
  number: number;
  title: string;
  summary: string;
  content: string;
  wordCount: number;
  status: 'planned' | 'in-progress' | 'completed' | 'reviewed';
  scenes: Scene[];
  notes: string[];
  createdAt: Date;
  updatedAt: Date;
}

// 场景接口
export interface Scene {
  id: string;
  title: string;
  description: string;
  setting: SceneSetting;
  characters: string[]; // 角色ID列表
  purpose: string; // 场景目的
  conflict: string; // 冲突
  outcome: string; // 结果
  mood: string; // 情绪氛围
  pacing: 'slow' | 'medium' | 'fast';
  wordCount: number;
}

// 场景设定接口
export interface SceneSetting {
  location: string;
  time: string;
  weather?: string;
  atmosphere: string;
  sensoryDetails: SensoryDetails;
}

// 感官细节接口
export interface SensoryDetails {
  visual: string[]; // 视觉
  auditory: string[]; // 听觉
  olfactory: string[]; // 嗅觉
  tactile: string[]; // 触觉
  gustatory: string[]; // 味觉
}

// 项目元数据接口
export interface ProjectMetadata {
  author: string;
  collaborators: string[];
  version: string;
  language: string;
  targetAudience: string;
  contentRating: string;
  keywords: string[];
  inspiration: string[];
  notes: string[];
}

// AI生成请求接口
export interface AIGenerationRequest {
  toolType: AIToolType;
  projectId: string;
  input: Record<string, unknown>;
  options: AIGenerationOptions;
}

// AI生成选项接口
export interface AIGenerationOptions {
  creativity: number; // 创造性级别 0-1
  length: 'short' | 'medium' | 'long';
  style: string; // 写作风格
  tone: string; // 语调
  perspective: 'first' | 'second' | 'third';
  genre: string[];
  constraints: string[]; // 约束条件
  references: string[]; // 参考材料
}

// AI生成结果接口
export interface AIGenerationResult {
  id: string;
  requestId: string;
  toolType: AIToolType;
  result: Record<string, unknown>;
  confidence: number; // 置信度
  alternatives: Record<string, unknown>[]; // 备选方案
  metadata: AIResultMetadata;
  createdAt: Date;
}

// AI结果元数据接口
export interface AIResultMetadata {
  processingTime: number; // 处理时间（毫秒）
  modelVersion: string;
  parameters: Record<string, unknown>;
  quality: number; // 质量评分
  suggestions: string[]; // 改进建议
}

// 工具使用统计接口
export interface ToolUsageStats {
  toolType: AIToolType;
  usageCount: number;
  totalTime: number;
  averageRating: number;
  successRate: number;
  lastUsed: Date;
}

// 创作进度接口
export interface WritingProgress {
  projectId: string;
  currentStage: WritingStage;
  completedStages: WritingStage[];
  wordCountProgress: number; // 0-1
  chapterProgress: number; // 0-1
  overallProgress: number; // 0-1
  milestones: Milestone[];
  estimatedCompletion: Date;
}

// 里程碑接口
export interface Milestone {
  id: string;
  title: string;
  description: string;
  targetDate: Date;
  completed: boolean;
  completedDate?: Date;
  type: 'word-count' | 'chapter' | 'stage' | 'custom';
}

// 创作建议接口
export interface WritingSuggestion {
  id: string;
  type: 'plot' | 'character' | 'dialogue' | 'description' | 'pacing' | 'structure';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  context: string; // 建议的上下文
  implementation: string; // 实施方法
  examples: string[]; // 示例
  source: 'ai' | 'template' | 'community';
}
