/**
 * 云夕AI平台 - 定价方案模块
 * 会员服务和付费功能展示，提供功能对比、价格计算等功能
 */

'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CreditCard,
  Check,
  X,
  Star,
  Zap,
  HardDrive,
  Folder,
  Users,
  BarChart,
  Headphones,
  Code,
  Tag,
  UserCheck,
  Shield,
  Crown,
  Gift,
  Edit,
  ArrowRight,
  HelpCircle,
  MessageCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

import { 
  pricingModuleConfig, 
  SUBSCRIPTION_PLANS, 
  FEATURE_COMPARISON,
  PRICING_FAQS,
  CUSTOMER_TESTIMONIALS 
} from './PricingConfig';
import { PlanType, BillingCycle, SubscriptionPlan } from './types';
import { UnifiedBackground } from '@/components/UnifiedBackground';
import { withStrictIsolation } from '@/core/isolation/ModuleIsolationDecorators';

// 计费周期切换组件
const BillingToggle: React.FC<{
  cycle: BillingCycle;
  onChange: (cycle: BillingCycle) => void;
}> = ({ cycle, onChange }) => (
  <div className="flex items-center justify-center mb-8">
    <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
      <button
        onClick={() => onChange(BillingCycle.MONTHLY)}
        className={`px-4 py-2 rounded-md font-medium transition-all duration-300 ${
          cycle === BillingCycle.MONTHLY
            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
            : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
        }`}
      >
        月付
      </button>
      <button
        onClick={() => onChange(BillingCycle.YEARLY)}
        className={`px-4 py-2 rounded-md font-medium transition-all duration-300 relative ${
          cycle === BillingCycle.YEARLY
            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
            : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
        }`}
      >
        年付
        <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-1.5 py-0.5 rounded-full">
          省17%
        </span>
      </button>
    </div>
  </div>
);

// 价格卡片组件
const PricingCard: React.FC<{
  plan: SubscriptionPlan;
  billingCycle: BillingCycle;
  onSelect: (planId: string) => void;
}> = ({ plan, billingCycle, onSelect }) => {
  const pricing = plan.pricing.find(p => p.cycle === billingCycle) || plan.pricing[0];
  
  const getIcon = (iconName: string) => {
    const icons: Record<string, React.ElementType> = {
      'gift': Gift,
      'edit': Edit,
      'star': Star,
      'crown': Crown,
    };
    return icons[iconName] || Star;
  };

  const Icon = getIcon(plan.metadata.icon);

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -5 }}
      className={`
        relative p-6 rounded-2xl border transition-all duration-300 glass-morphism-strong backdrop-blur-xl
        ${plan.isRecommended
          ? 'border-purple-400/50 bg-purple-500/20 shadow-lg shadow-purple-500/25'
          : plan.isPopular
          ? 'border-blue-400/50 bg-blue-500/20 shadow-lg shadow-blue-500/25'
          : 'border-white/20 bg-white/10 hover:border-white/30 hover:bg-white/15'
        }
      `}
    >
      {/* 推荐标签 */}
      {(plan.isRecommended || plan.isPopular) && (
        <div className={`
          absolute -top-3 left-1/2 transform -translate-x-1/2 px-4 py-1 rounded-full text-sm font-medium text-white
          ${plan.isRecommended ? 'bg-purple-500' : 'bg-blue-500'}
        `}>
          {plan.metadata.badge || (plan.isRecommended ? '推荐' : '热门')}
        </div>
      )}

      {/* 计划头部 */}
      <div className="text-center mb-6">
        <div className={`w-12 h-12 mx-auto mb-4 rounded-lg flex items-center justify-center bg-${plan.metadata.color}-100 dark:bg-${plan.metadata.color}-900/30`}>
          <Icon className={`w-6 h-6 text-${plan.metadata.color}-600 dark:text-${plan.metadata.color}-400`} />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">
          {plan.name}
        </h3>
        <p className="text-white/80 text-sm">
          {plan.description}
        </p>
      </div>

      {/* 价格 */}
      <div className="text-center mb-6">
        <div className="flex items-baseline justify-center">
          <span className="text-3xl font-bold text-white">
            ¥{pricing.price}
          </span>
          {pricing.price > 0 && (
            <span className="text-white/70 ml-1">
              /{billingCycle === BillingCycle.YEARLY ? '年' : '月'}
            </span>
          )}
        </div>
        {pricing.originalPrice && pricing.originalPrice > pricing.price && (
          <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            <span className="line-through">¥{pricing.originalPrice}</span>
            <span className="text-green-600 dark:text-green-400 ml-2">
              省¥{pricing.savings}
            </span>
          </div>
        )}
        {billingCycle === BillingCycle.YEARLY && pricing.pricePerMonth && (
          <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            相当于 ¥{pricing.pricePerMonth}/月
          </div>
        )}
      </div>

      {/* 核心功能 */}
      <div className="mb-6">
        <ul className="space-y-3">
          {plan.features.filter(f => f.isHighlight).slice(0, 4).map((feature, index) => (
            <li key={index} className="flex items-center text-sm">
              <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
              <span className="text-gray-700 dark:text-gray-300">
                {feature.name}: {
                  feature.isUnlimited 
                    ? '无限制' 
                    : typeof feature.value === 'boolean' 
                    ? (feature.value ? '支持' : '不支持')
                    : `${feature.value}${feature.unit || ''}`
                }
              </span>
            </li>
          ))}
          {plan.limitations.slice(0, 2).map((limitation, index) => (
            <li key={`limit-${index}`} className="flex items-center text-sm">
              <X className="w-4 h-4 text-red-500 mr-3 flex-shrink-0" />
              <span className="text-gray-500 dark:text-gray-400">
                {limitation.feature}: {limitation.limit}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* 选择按钮 */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onSelect(plan.id)}
        className={`
          w-full py-3 px-4 rounded-lg font-medium transition-all duration-300
          ${plan.isRecommended || plan.isPopular
            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg'
            : 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100'
          }
        `}
      >
        {plan.type === PlanType.FREE ? '免费开始' : '选择此方案'}
      </motion.button>

      {/* 试用信息 */}
      {plan.metadata.trialDays && plan.metadata.trialDays > 0 && (
        <div className="text-center mt-3 text-sm text-gray-500 dark:text-gray-400">
          {plan.metadata.trialDays}天免费试用
        </div>
      )}
    </motion.div>
  );
};

// FAQ组件
const FAQItem: React.FC<{
  faq: typeof PRICING_FAQS[0];
}> = ({ faq }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={false}
      className="border border-gray-200 dark:border-gray-700 rounded-lg"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
      >
        <span className="font-medium text-gray-900 dark:text-white">
          {faq.question}
        </span>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-gray-500" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-500" />
        )}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-4 text-gray-600 dark:text-gray-300">
              {faq.answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// 客户评价卡片组件
const TestimonialCard: React.FC<{
  testimonial: typeof CUSTOMER_TESTIMONIALS[0];
}> = ({ testimonial }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm"
  >
    <div className="flex items-center mb-4">
      <div className="w-12 h-12 bg-gray-300 dark:bg-gray-600 rounded-full overflow-hidden mr-4">
        {testimonial.avatar ? (
          <img src={testimonial.avatar} alt={testimonial.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-500">
            {testimonial.name.charAt(0)}
          </div>
        )}
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-white">
          {testimonial.name}
        </h4>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          {testimonial.title} · {testimonial.company}
        </p>
      </div>
    </div>
    
    <div className="flex items-center mb-3">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i < testimonial.rating
              ? 'text-yellow-400 fill-current'
              : 'text-gray-300 dark:text-gray-600'
          }`}
        />
      ))}
    </div>
    
    <p className="text-gray-700 dark:text-gray-300 mb-4">
      "{testimonial.content}"
    </p>
    
    <div className="flex flex-wrap gap-2">
      {testimonial.results.slice(0, 2).map((result, index) => (
        <span
          key={index}
          className="text-xs px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full"
        >
          {result}
        </span>
      ))}
    </div>
  </motion.div>
);

// 主定价模块组件
export const PricingModule: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(BillingCycle.YEARLY);

  // 处理方案选择
  const handlePlanSelect = (planId: string) => {
    console.log('选择方案:', planId);
  };

  return (
    <section id="pricing" className="relative py-20 overflow-hidden">
      {/* 统一背景 */}
      <UnifiedBackground />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 模块标题 */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-300 bg-clip-text text-transparent">
              定价方案
            </span>
          </h2>
          <p className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            选择最适合您的方案，从免费版开始，随时升级到更高级的功能
          </p>
        </motion.div>

        {/* 计费周期切换 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <BillingToggle cycle={billingCycle} onChange={setBillingCycle} />
        </motion.div>

        {/* 价格卡片 */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16"
        >
          {SUBSCRIPTION_PLANS.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <PricingCard
                plan={plan}
                billingCycle={billingCycle}
                onSelect={handlePlanSelect}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* 客户评价 */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-8">
            客户评价
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CUSTOMER_TESTIMONIALS.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <TestimonialCard testimonial={testimonial} />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 常见问题 */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-8">
            常见问题
          </h3>
          <div className="max-w-3xl mx-auto space-y-4">
            {PRICING_FAQS.map((faq, index) => (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <FAQItem faq={faq} />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 联系销售 */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              需要企业定制方案？
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              我们为大型团队和企业提供定制化解决方案，包括专属功能、技术支持和培训服务
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-lg font-medium hover:shadow-lg transition-all duration-300"
            >
              <MessageCircle className="w-5 h-5" />
              <span>联系销售</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// 模块接口实现
export const pricingModule = {
  config: pricingModuleConfig,
  component: PricingModule,
  initialize: async () => {
    console.log('定价方案模块初始化完成');
  },
  destroy: async () => {
    console.log('定价方案模块销毁完成');
  },
};

// 应用严格隔离装饰器
export default withStrictIsolation(
  PricingModule,
  'pricing',
  '定价方案模块'
);
