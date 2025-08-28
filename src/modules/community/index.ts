/**
 * 云夕AI平台 - 创作社区模块导出
 * 统一导出创作社区模块的所有组件和配置
 */

// 导出主模块
export { CommunityModule, communityModule } from './CommunityModule';
export { default } from './CommunityModule';

// 导出配置
export { 
  communityModuleConfig, 
  COMMUNITY_SECTIONS, 
  FEATURED_POSTS, 
  ACTIVE_CHALLENGES,
  FEATURED_MENTORS,
  UPCOMING_EVENTS,
  COMMUNITY_STATS 
} from './CommunityConfig';

// 导出类型
export * from './types';


