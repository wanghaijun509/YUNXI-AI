/**
 * 云夕AI平台 - 简化版定价模块
 * 移除复杂动画，确保React 19兼容性
 */

'use client';

import React, { useState } from 'react';
import { 
  Check, 
  Star, 
  ChevronDown, 
  ChevronUp, 
  MessageCircle, 
  ArrowRight 
} from 'lucide-react';
import {
  SUBSCRIPTION_PLANS,
  PRICING_FAQS,
  CUSTOMER_TESTIMONIALS,
} from './PricingConfig';
import { PlanType, BillingCycle, SubscriptionPlan } from './types';
import UnifiedBackground from '@/components/UnifiedBackground';
import { withStrictIsolation } from '@/core/isolation/ModuleIsolationDecorators';

// 计费周期切换组件
const BillingToggle: React.FC<{
  cycle: BillingCycle;
  onChange: (cycle: BillingCycle) => void;
}> = ({ cycle, onChange }) => (
  <div className="flex items-center justify-center mb-12">
    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1 border border-white/20">
      <button
        onClick={() => onChange(BillingCycle.MONTHLY)}
        className={`px-6 py-2 rounded-md font-medium transition-all duration-300 ${
          cycle === BillingCycle.MONTHLY
            ? 'bg-white text-gray-900 shadow-lg'
            : 'text-white hover:bg-white/10'
        }`}
      >
        月付
      </button>
      <button
        onClick={() => onChange(BillingCycle.YEARLY)}
        className={`px-6 py-2 rounded-md font-medium transition-all duration-300 ${
          cycle === BillingCycle.YEARLY
            ? 'bg-white text-gray-900 shadow-lg'
            : 'text-white hover:bg-white/10'
        }`}
      >
        年付
        <span className="ml-2 text-xs bg-green-500 text-white px-2 py-1 rounded-full">
          省20%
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
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'star':
        return Star;
      default:
        return Star;
    }
  };

  const Icon = getIcon(plan.metadata.icon);

  return (
    <div
      className={`
        relative p-6 rounded-2xl border transition-all duration-300 glass-morphism-strong backdrop-blur-xl hover:scale-105 hover:-translate-y-1
        ${
          plan.isRecommended
            ? 'border-purple-400/50 bg-purple-500/20 shadow-lg shadow-purple-500/25'
            : plan.isPopular
              ? 'border-blue-400/50 bg-blue-500/20 shadow-lg shadow-blue-500/25'
              : 'border-white/20 bg-white/10 hover:border-white/30 hover:bg-white/15'
        }
      `}
    >
      {/* 推荐标签 */}
      {(plan.isRecommended || plan.isPopular) && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <span className={`px-4 py-1 rounded-full text-xs font-medium ${
            plan.isRecommended 
              ? 'bg-purple-500 text-white' 
              : 'bg-blue-500 text-white'
          }`}>
            {plan.isRecommended ? '推荐' : '热门'}
          </span>
        </div>
      )}

      {/* 图标和标题 */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 rounded-lg mb-4">
          <Icon className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
        <p className="text-white/70 text-sm">{plan.description}</p>
      </div>

      {/* 价格 */}
      <div className="text-center mb-6">
        <div className="text-3xl font-bold text-white mb-1">
          {plan.type === PlanType.FREE ? (
            '免费'
          ) : (
            <>
              ¥{(() => {
                const pricing = plan.pricing.find(p => p.cycle === billingCycle);
                return pricing ? pricing.price : 0;
              })()}
              <span className="text-lg font-normal text-white/70">
                /{billingCycle === BillingCycle.YEARLY ? '年' : '月'}
              </span>
            </>
          )}
        </div>
        {plan.type !== PlanType.FREE && billingCycle === BillingCycle.YEARLY && (
          <div className="text-sm text-white/60">
            月均 ¥{(() => {
              const pricing = plan.pricing.find(p => p.cycle === BillingCycle.YEARLY);
              return pricing ? Math.round(pricing.price / 12) : 0;
            })()}
          </div>
        )}
      </div>

      {/* 功能列表 */}
      <div className="mb-6">
        <ul className="space-y-3">
          {plan.benefits.map((feature, index) => (
            <li key={index} className="flex items-start space-x-3">
              <Check className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
              <span className="text-white/90 text-sm">{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 选择按钮 */}
      <button
        onClick={() => onSelect(plan.id)}
        className={`
          w-full py-3 px-4 rounded-lg font-medium transition-all duration-300 hover:scale-105 active:scale-95
          ${
            plan.isRecommended || plan.isPopular
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg'
              : 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100'
          }
        `}
      >
        {plan.type === PlanType.FREE ? '免费开始' : '选择此方案'}
      </button>

      {/* 试用信息 */}
      {plan.metadata.trialDays && plan.metadata.trialDays > 0 && (
        <div className="text-center mt-3 text-sm text-gray-500 dark:text-gray-400">
          {plan.metadata.trialDays}天免费试用
        </div>
      )}
    </div>
  );
};

// FAQ组件
const FAQItem: React.FC<{
  faq: (typeof PRICING_FAQS)[0];
}> = ({ faq }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
      >
        <span className="font-medium text-gray-900 dark:text-white">{faq.question}</span>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-gray-500" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-500" />
        )}
      </button>
      {isOpen && (
        <div className="px-6 pb-4 text-gray-600 dark:text-gray-300 animate-fade-in">
          {faq.answer}
        </div>
      )}
    </div>
  );
};

// 客户评价卡片组件
const TestimonialCard: React.FC<{
  testimonial: (typeof CUSTOMER_TESTIMONIALS)[0];
}> = ({ testimonial }) => (
  <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:scale-105 transition-transform">
    <div className="flex items-center mb-4">
      <div className="w-12 h-12 bg-gray-300 dark:bg-gray-600 rounded-full overflow-hidden mr-4">
        <img
          src={testimonial.avatar}
          alt={testimonial.name}
          className="w-full h-full object-cover"
        />
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-white">{testimonial.name}</h4>
        <p className="text-sm text-gray-600 dark:text-gray-400">{testimonial.title}</p>
      </div>
    </div>
    <p className="text-gray-700 dark:text-gray-300 mb-4">"{testimonial.content}"</p>
    <div className="flex items-center">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i < testimonial.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
          }`}
        />
      ))}
      <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
        {testimonial.rating}/5
      </span>
    </div>
  </div>
);

// 主定价模块组件
export const PricingModule: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(BillingCycle.YEARLY);

  const handlePlanSelect = (planId: string) => {
    console.log('Selected plan:', planId);
    // 这里可以添加实际的订阅逻辑
  };

  return (
    <section className="relative py-20 overflow-hidden">
      {/* 统一背景 */}
      <UnifiedBackground />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 模块标题 */}
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            选择您的
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              创作方案
            </span>
          </h2>
          <p className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            选择最适合您的方案，从免费版开始，随时升级到更高级的功能
          </p>
        </div>

        {/* 计费周期切换 */}
        <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <BillingToggle cycle={billingCycle} onChange={setBillingCycle} />
        </div>

        {/* 价格卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16 animate-fade-in" style={{ animationDelay: '0.4s' }}>
          {SUBSCRIPTION_PLANS.map((plan, index) => (
            <div key={plan.id} className="animate-fade-in" style={{ animationDelay: `${0.6 + index * 0.1}s` }}>
              <PricingCard plan={plan} billingCycle={billingCycle} onSelect={handlePlanSelect} />
            </div>
          ))}
        </div>

        {/* 客户评价 */}
        <div className="mb-16 animate-fade-in" style={{ animationDelay: '0.8s' }}>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-8">
            客户评价
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CUSTOMER_TESTIMONIALS.map((testimonial, index) => (
              <div key={testimonial.id} className="animate-fade-in" style={{ animationDelay: `${1.0 + index * 0.1}s` }}>
                <TestimonialCard testimonial={testimonial} />
              </div>
            ))}
          </div>
        </div>

        {/* 常见问题 */}
        <div className="animate-fade-in" style={{ animationDelay: '1.2s' }}>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-8">
            常见问题
          </h3>
          <div className="max-w-3xl mx-auto space-y-4">
            {PRICING_FAQS.map((faq, index) => (
              <div key={faq.id} className="animate-fade-in" style={{ animationDelay: `${1.4 + index * 0.1}s` }}>
                <FAQItem faq={faq} />
              </div>
            ))}
          </div>
        </div>

        {/* 联系销售 */}
        <div className="text-center mt-16 animate-fade-in" style={{ animationDelay: '1.6s' }}>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
            <h3 className="text-2xl font-bold text-white mb-4">
              需要企业定制方案？
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              我们为大型团队和企业提供定制化解决方案，包括专属功能、技术支持和培训服务
            </p>
            <button className="inline-flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-lg font-medium hover:shadow-lg transition-all duration-300 hover:scale-105 active:scale-95">
              <MessageCircle className="w-5 h-5" />
              <span>联系销售</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

// 应用严格隔离装饰器
const IsolatedPricingModule = withStrictIsolation(PricingModule, 'pricing', '定价方案模块');

export default IsolatedPricingModule;
