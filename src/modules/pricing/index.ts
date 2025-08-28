/**
 * 云夕AI平台 - 定价方案模块导出
 * 统一导出定价方案模块的所有组件和配置
 */

// 导出主模块
export { PricingModule, pricingModule } from './PricingModule';
export { default } from './PricingModule';

// 导出配置
export { 
  pricingModuleConfig, 
  SUBSCRIPTION_PLANS, 
  FEATURE_COMPARISON,
  PRICING_FAQS,
  CUSTOMER_TESTIMONIALS 
} from './PricingConfig';

// 导出类型
export * from './types';


