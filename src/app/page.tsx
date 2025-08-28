/**
 * 云夕AI平台 - 主页面
 * 智能网络小说创作平台
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';

// 布局和基础组件
import { ModernLayout, ContentZone } from '@/components/ModernLayout';
import { EnhancedBackground } from '@/components/EnhancedBackground';
import { ModularNavigation } from '@/components/navigation/ModularNavigation';
import { ParallaxScrolling, ParallaxContainer } from '@/components/ParallaxScrolling';

// 主要功能组件
import { SimpleTitle } from '@/components/SimpleTitle';
import { EnhancedSubtitle } from '@/components/EnhancedSubtitle';
import EnhancedDataLabels from '@/components/EnhancedDataLabels';
import StartCreatingButton from '@/components/StartCreatingButton';
import EnhancedFeatureCards from '@/components/EnhancedFeatureCards';
import ThemeSpecificElements from '@/components/ThemeSpecificElements';
import { UpgradedReaderBarrage } from '@/components/UpgradedReaderBarrage';

// 模块隔离监控
import { ModuleMonitorDashboard } from '@/core/isolation/ModuleMonitor';

// 新增功能模块
import { WritingToolsModule } from '@/modules/writing-tools';
import { WritingGuideModule } from '@/modules/writing-guide';
import { WorksShowcaseModule } from '@/modules/works-showcase';
import { CommunityModule } from '@/modules/community';
import { PricingModule } from '@/modules/pricing';

// 布局组件
import { Section, GridContainer } from '@/components/LayoutComponents';

// Hooks
import { useTheme } from '@/hooks/useTheme';

/**
 * 主页面组件
 */
export default function HomePage() {
  const { displayMode } = useTheme();

  // 评论点击处理
  const handleCommentClick = () => {
    // 评论交互处理器 - 待实现
  };

  // 功能卡片点击处理
  const handleFeatureCardClick = () => {
    // 功能卡片交互处理器 - 待实现
  };

  return (
    <ModernLayout className={`font-sans ${displayMode === 'dark' ? 'dark' : ''}`}>
      {/* 全局背景 - 最高优先级 */}
      <EnhancedBackground />

      {/* 导航栏 */}
      <ContentZone zone="MODAL">
        <ModularNavigation />
      </ContentZone>

      {/* 视差滚动容器 */}
      <ParallaxContainer>
        {/* 主题特定装饰元素 */}
        <ContentZone zone="BACKGROUND">
          <ParallaxScrolling layer="background">
            <ThemeSpecificElements />
          </ParallaxScrolling>
        </ContentZone>

        {/* 注意：粒子动画已移除，避免显示小说词汇 */}

        {/* 右侧用户评论区 */}
        <ContentZone zone="BARRAGE">
          <UpgradedReaderBarrage onCommentClick={handleCommentClick} />
        </ContentZone>

        {/* 主要内容区域 */}
        <ContentZone zone="CONTENT">
          <ParallaxScrolling layer="foreground">
            <div className="min-h-screen flex flex-col pt-16">
              {/* Hero区域 */}
              <Section spacing="3xl">
                <GridContainer maxWidth="screen">
                  <div className="text-center px-4 sm:px-6 lg:px-8 w-full space-y-12">
                    {/* 简洁可靠的主标题 */}
                    <motion.div
                      initial={{ opacity: 0, y: 50 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className="w-full"
                    >
                      <SimpleTitle />
                    </motion.div>

                    {/* 副标题 */}
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, delay: 1.2 }}
                      className="relative"
                    >
                      <EnhancedSubtitle delay={0} />
                    </motion.div>

                    {/* 增强数据标签 */}
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, delay: 1.8 }}
                      className="mb-12"
                    >
                      <EnhancedDataLabels />
                    </motion.div>

                    {/* 独立的开始创作按钮 */}
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 1, delay: 2.2 }}
                      className="flex justify-center mb-20"
                    >
                      <StartCreatingButton />
                    </motion.div>
                  </div>
                </GridContainer>
              </Section>

              {/* 功能展示区域 */}
              <Section spacing="3xl">
                <ParallaxScrolling layer="middle">
                  <GridContainer maxWidth="screen">
                    {/* 区域标题 */}
                    <motion.div
                      initial={{ opacity: 0, y: 50 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8 }}
                      viewport={{ once: true }}
                      className="text-center mb-16"
                    >
                      <h2
                        className={`text-4xl md:text-5xl font-bold mb-6 ${
                          displayMode === 'dark' ? 'text-white' : 'text-white'
                        }`}
                      >
                        <span className={`bg-gradient-to-r from-blue-400 via-purple-500
                          to-blue-600 bg-clip-text text-transparent`}>
                          强大功能，一眼看懂
                        </span>
                      </h2>
                      <p
                        className={`text-xl max-w-2xl mx-auto leading-relaxed ${
                          displayMode === 'dark' ? 'text-gray-300' : 'text-white/80'
                        }`}
                      >
                        从构思到成文，AI全程辅助，让创作变得简单高效
                      </p>

                      {/* 装饰线 */}
                      <motion.div
                        className="w-24 h-1 bg-gradient-to-r from-transparent via-white to-transparent mx-auto mt-6"
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        transition={{ duration: 1, delay: 0.5 }}
                        viewport={{ once: true }}
                      />
                    </motion.div>

                    {/* 增强功能卡片 */}
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, delay: 0.3 }}
                      viewport={{ once: true }}
                    >
                      <EnhancedFeatureCards onCardClick={handleFeatureCardClick} />
                    </motion.div>
                  </GridContainer>
                </ParallaxScrolling>
              </Section>

              {/* 核心功能模块区域 */}

              {/* 创作工具模块 */}
              <WritingToolsModule />

              {/* 创作指南模块 */}
              <WritingGuideModule />

              {/* 作品展示模块 */}
              <WorksShowcaseModule />

              {/* 创作社区模块 */}
              <CommunityModule />

              {/* 定价方案模块 */}
              <PricingModule />

              {/* 底部装饰区域 */}
              <Section spacing="xl">
                <GridContainer maxWidth="xl">
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 1 }}
                    viewport={{ once: true }}
                    className="text-center"
                  >
                    <div className={`glass-morphism-strong rounded-3xl p-8 shadow-luxury
                      bg-slate-900/30 backdrop-blur-xl border border-slate-700/30`}>
                      <h3 className="text-3xl font-bold mb-4 text-white">
                        🚀 AI 赋能创作 - 让创作更简单
                      </h3>
                      <p className="text-lg leading-relaxed max-w-3xl mx-auto text-white/90">
                        融合起点专业性、番茄简洁性、息壤科技感的全新创作体验
                        <br />
                        <span className="text-gradient font-semibold">
                          AI赋能创作，让每个人都能成为优秀的小说家
                        </span>
                      </p>

                      {/* 特色标签 */}
                      <div className="flex flex-wrap justify-center gap-3 mt-6">
                        {['智能构思', 'AI辅助', '高效创作', '专业品质'].map((tag, index) => (
                          <motion.span
                            key={tag}
                            className={`px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm
                              border bg-slate-800/40 text-white border-slate-600/40`}
                            initial={{ opacity: 0, scale: 0.8 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            whileHover={{
                              scale: 1.05,
                              backgroundColor:
                                displayMode === 'dark'
                                  ? 'rgba(55, 65, 81, 0.7)'
                                  : 'rgba(255,255,255,0.3)',
                            }}
                            viewport={{ once: true }}
                          >
                            {tag}
                          </motion.span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </GridContainer>
              </Section>
            </div>
          </ParallaxScrolling>
        </ContentZone>
      </ParallaxContainer>

      {/* 模块监控面板 - 仅在开发环境显示 */}
      <ModuleMonitorDashboard />
    </ModernLayout>
  );
}
