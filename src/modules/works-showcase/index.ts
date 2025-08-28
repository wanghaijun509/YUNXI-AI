/**
 * 云夕AI平台 - 作品展示模块导出
 * 统一导出作品展示模块的所有组件和配置
 */

// 导出主模块
export { WorksShowcaseModule, worksShowcaseModule } from './WorksShowcaseModule';
export { default } from './WorksShowcaseModule';

// 导出配置
export { 
  worksShowcaseModuleConfig, 
  WORK_TYPES_CONFIG, 
  POPULAR_GENRES, 
  FEATURED_WORKS, 
  FEATURED_COLLECTIONS,
  DISPLAY_MODES,
  SORT_OPTIONS,
  PLATFORM_STATISTICS 
} from './WorksShowcaseConfig';

// 导出类型
export * from './types';


