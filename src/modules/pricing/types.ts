/**
 * 云夕AI平台 - 定价方案模块类型定义
 * 定义会员服务和付费功能的所有类型接口
 */

// 订阅计划类型
export enum PlanType {
  FREE = 'free',
  BASIC = 'basic',
  PRO = 'pro',
  PREMIUM = 'premium',
  ENTERPRISE = 'enterprise',
}

// 计费周期
export enum BillingCycle {
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
  LIFETIME = 'lifetime',
}

// 功能类别
export enum FeatureCategory {
  AI_TOOLS = 'ai-tools',
  STORAGE = 'storage',
  COLLABORATION = 'collaboration',
  ANALYTICS = 'analytics',
  SUPPORT = 'support',
  PUBLISHING = 'publishing',
  COMMUNITY = 'community',
  CUSTOMIZATION = 'customization',
}

// 订阅计划接口
export interface SubscriptionPlan {
  id: string;
  type: PlanType;
  name: string;
  description: string;
  tagline?: string;
  isPopular: boolean;
  isRecommended: boolean;
  pricing: PlanPricing[];
  features: PlanFeature[];
  limitations: PlanLimitation[];
  benefits: string[];
  targetAudience: string[];
  useCases: string[];
  metadata: PlanMetadata;
}

// 计划定价接口
export interface PlanPricing {
  cycle: BillingCycle;
  price: number;
  originalPrice?: number;
  currency: string;
  discount?: number;
  discountLabel?: string;
  pricePerMonth?: number;
  savings?: number;
  savingsPercentage?: number;
  isPromotion: boolean;
  promotionEndDate?: Date;
}

// 计划功能接口
export interface PlanFeature {
  id: string;
  category: FeatureCategory;
  name: string;
  description: string;
  value: string | number | boolean;
  unit?: string;
  isUnlimited: boolean;
  isHighlight: boolean;
  tooltip?: string;
  comparisonValue?: string;
  icon?: string;
}

// 计划限制接口
export interface PlanLimitation {
  feature: string;
  limit: number | string;
  unit?: string;
  description: string;
  upgradeRequired: boolean;
}

// 计划元数据接口
export interface PlanMetadata {
  order: number;
  color: string;
  icon: string;
  badge?: string;
  trialDays?: number;
  setupFee?: number;
  cancellationPolicy: string;
  refundPolicy: string;
  supportLevel: 'community' | 'email' | 'priority' | 'dedicated';
  slaUptime?: number;
  customBranding: boolean;
  apiAccess: boolean;
  whiteLabel: boolean;
  onboarding: boolean;
  training: boolean;
  migration: boolean;
}

// 功能对比接口
export interface FeatureComparison {
  feature: string;
  category: FeatureCategory;
  description: string;
  plans: Record<PlanType, FeatureValue>;
  isImportant: boolean;
  helpText?: string;
}

// 功能值接口
export interface FeatureValue {
  value: string | number | boolean;
  display: string;
  isAvailable: boolean;
  isLimited: boolean;
  limit?: number;
  unit?: string;
  tooltip?: string;
}

// 定价常见问题接口
export interface PricingFAQ {
  id: string;
  question: string;
  answer: string;
  category: 'billing' | 'features' | 'support' | 'technical' | 'general';
  isPopular: boolean;
  relatedPlans?: PlanType[];
  lastUpdated: Date;
}

// 客户评价接口
export interface CustomerTestimonial {
  id: string;
  name: string;
  title: string;
  company: string;
  avatar?: string;
  content: string;
  rating: number;
  plan: PlanType;
  useCase: string;
  results: string[];
  isVerified: boolean;
  createdAt: Date;
  featured: boolean;
}

// 使用案例接口
export interface UseCase {
  id: string;
  title: string;
  description: string;
  targetAudience: string;
  recommendedPlan: PlanType;
  features: string[];
  benefits: string[];
  example: string;
  icon: string;
  color: string;
}

// 定价计算器接口
export interface PricingCalculator {
  userCount: number;
  storageGB: number;
  aiRequestsPerMonth: number;
  collaborationProjects: number;
  customFeatures: string[];
  billingCycle: BillingCycle;
  region: string;
  currency: string;
}

// 计算结果接口
export interface CalculationResult {
  recommendedPlan: PlanType;
  monthlyPrice: number;
  yearlyPrice: number;
  savings: number;
  breakdown: PriceBreakdown[];
  alternatives: AlternativePlan[];
  customQuoteRequired: boolean;
}

// 价格明细接口
export interface PriceBreakdown {
  item: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  isIncluded: boolean;
  isAddon: boolean;
}

// 替代方案接口
export interface AlternativePlan {
  plan: PlanType;
  price: number;
  savings: number;
  tradeoffs: string[];
  benefits: string[];
}

// 付费功能接口
export interface PremiumFeature {
  id: string;
  name: string;
  description: string;
  category: FeatureCategory;
  icon: string;
  benefits: string[];
  useCases: string[];
  availableIn: PlanType[];
  demoUrl?: string;
  videoUrl?: string;
  screenshots: string[];
  isNew: boolean;
  isBeta: boolean;
  popularity: number;
}

// 企业方案接口
export interface EnterprisePlan {
  id: string;
  name: string;
  description: string;
  minUsers: number;
  maxUsers?: number;
  basePrice: number;
  pricePerUser: number;
  currency: string;
  features: EnterpriseFeature[];
  addons: EnterpriseAddon[];
  support: EnterpriseSupportLevel;
  sla: ServiceLevelAgreement;
  security: SecurityFeature[];
  compliance: ComplianceFeature[];
  customization: CustomizationOption[];
  onboarding: OnboardingPackage;
  training: TrainingPackage;
  migration: MigrationService;
}

// 企业功能接口
export interface EnterpriseFeature {
  name: string;
  description: string;
  isIncluded: boolean;
  additionalCost?: number;
  setupTime?: string;
}

// 企业插件接口
export interface EnterpriseAddon {
  id: string;
  name: string;
  description: string;
  price: number;
  billingModel: 'per-user' | 'per-project' | 'flat-rate';
  category: string;
  isPopular: boolean;
}

// 企业支持级别接口
export interface EnterpriseSupportLevel {
  level: 'standard' | 'premium' | 'platinum';
  responseTime: string;
  availability: string;
  channels: string[];
  dedicatedManager: boolean;
  onSiteSupport: boolean;
  phoneSupport: boolean;
  priorityQueue: boolean;
}

// 服务级别协议接口
export interface ServiceLevelAgreement {
  uptime: number;
  responseTime: number;
  resolutionTime: number;
  penalties: SLAPenalty[];
  credits: SLACredit[];
  monitoring: string[];
  reporting: string[];
}

// SLA 惩罚接口
export interface SLAPenalty {
  condition: string;
  penalty: string;
  creditPercentage: number;
}

// SLA 信用接口
export interface SLACredit {
  downtimeThreshold: number;
  creditPercentage: number;
  maxCredit: number;
}

// 安全功能接口
export interface SecurityFeature {
  name: string;
  description: string;
  isStandard: boolean;
  certification?: string;
  auditFrequency?: string;
}

// 合规功能接口
export interface ComplianceFeature {
  standard: string;
  description: string;
  isIncluded: boolean;
  certificationRequired: boolean;
  auditCost?: number;
}

// 定制选项接口
export interface CustomizationOption {
  type: 'ui' | 'workflow' | 'integration' | 'feature';
  name: string;
  description: string;
  estimatedCost: number;
  developmentTime: string;
  maintenanceCost?: number;
}

// 入职包接口
export interface OnboardingPackage {
  duration: string;
  sessions: number;
  participants: number;
  materials: string[];
  deliverables: string[];
  cost: number;
  isIncluded: boolean;
}

// 培训包接口
export interface TrainingPackage {
  type: 'basic' | 'advanced' | 'custom';
  duration: string;
  format: 'online' | 'onsite' | 'hybrid';
  participants: number;
  materials: string[];
  certification: boolean;
  cost: number;
  isIncluded: boolean;
}

// 迁移服务接口
export interface MigrationService {
  dataVolume: string;
  complexity: 'simple' | 'moderate' | 'complex';
  timeline: string;
  support: string[];
  testing: string[];
  rollback: boolean;
  cost: number;
  isIncluded: boolean;
}

// 促销活动接口
export interface Promotion {
  id: string;
  name: string;
  description: string;
  type: 'discount' | 'trial' | 'bonus' | 'upgrade';
  value: number;
  unit: 'percentage' | 'amount' | 'days' | 'features';
  applicablePlans: PlanType[];
  conditions: PromotionCondition[];
  startDate: Date;
  endDate: Date;
  maxUses?: number;
  currentUses: number;
  isActive: boolean;
  code?: string;
  autoApply: boolean;
  stackable: boolean;
}

// 促销条件接口
export interface PromotionCondition {
  type: 'new-user' | 'upgrade' | 'annual' | 'referral' | 'volume';
  description: string;
  value?: number;
  required: boolean;
}

// 支付方式接口
export interface PaymentMethod {
  id: string;
  name: string;
  type: 'credit-card' | 'debit-card' | 'paypal' | 'bank-transfer' | 'crypto' | 'invoice';
  icon: string;
  isAvailable: boolean;
  supportedCurrencies: string[];
  processingFee?: number;
  processingTime: string;
  refundPolicy: string;
  securityFeatures: string[];
  regions: string[];
}

// 货币支持接口
export interface CurrencySupport {
  code: string;
  name: string;
  symbol: string;
  isDefault: boolean;
  exchangeRate: number;
  lastUpdated: Date;
  supportedRegions: string[];
  paymentMethods: string[];
}

// 地区定价接口
export interface RegionalPricing {
  region: string;
  currency: string;
  priceAdjustment: number;
  taxRate: number;
  localPaymentMethods: string[];
  supportLevel: string;
  complianceRequirements: string[];
}

// 订阅管理接口
export interface SubscriptionManagement {
  currentPlan: PlanType;
  billingCycle: BillingCycle;
  nextBillingDate: Date;
  autoRenewal: boolean;
  paymentMethod: string;
  usageStats: UsageStatistics;
  upgradeOptions: UpgradeOption[];
  downgradeOptions: DowngradeOption[];
  cancellationOptions: CancellationOption[];
}

// 使用统计接口
export interface UsageStatistics {
  period: string;
  aiRequests: number;
  storageUsed: number;
  collaborators: number;
  projectsCreated: number;
  featuresUsed: string[];
  overageCharges: number;
  utilizationRate: number;
}

// 升级选项接口
export interface UpgradeOption {
  targetPlan: PlanType;
  immediateUpgrade: boolean;
  prorationCredit: number;
  additionalCost: number;
  benefits: string[];
  effectiveDate: Date;
}

// 降级选项接口
export interface DowngradeOption {
  targetPlan: PlanType;
  effectiveDate: Date;
  refundAmount: number;
  dataRetention: string;
  featureLoss: string[];
  confirmationRequired: boolean;
}

// 取消选项接口
export interface CancellationOption {
  type: 'immediate' | 'end-of-period' | 'scheduled';
  effectiveDate: Date;
  refundAmount: number;
  dataRetention: string;
  reactivationPeriod: string;
  exitSurvey: boolean;
}
