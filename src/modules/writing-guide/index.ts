/**
 * 云夕AI平台 - 创作指南模块导出
 * 统一导出创作指南模块的所有组件和配置
 */

// 导出主模块
export { WritingGuideModule, writingGuideModule } from './WritingGuideModule';
export { default } from './WritingGuideModule';

// 导出配置
export { 
  writingGuideModuleConfig, 
  GUIDE_CATEGORIES, 
  LEARNING_PATHS, 
  FEATURED_ARTICLES, 
  WRITING_TIPS,
  DIFFICULTY_LEVELS,
  EXPERT_AUTHORS 
} from './WritingGuideConfig';

// 导出类型
export * from './types';


