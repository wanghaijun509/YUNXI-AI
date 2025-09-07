/**
 * 云夕AI平台 - 主页面
 * 智能网络小说创作平台
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';

// 布局和基础组件
import { ModernLayout, ContentZone } from '@/components/ModernLayout';
import { UnifiedBackground } from '@/components/UnifiedBackground';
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
import { BackToTopButton } from '@/components/BackToTopButton';

// AI助手组件
import { AIAssistantWidget } from '@/components/ai/AIAssistantWidget';
import { SimpleAIButton } from '@/components/ai/SimpleAIButton';

// 模块隔离监控
import { ModuleMonitorDashboard } from '@/core/isolation/ModuleMonitor';

// 注意：模块导入已移除，遵循UnifiedPageBackground规范
// 模块功能通过导航栏访问，不在首页直接展示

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
      {/* 统一背景 - 遵循UnifiedPageBackground规范 */}
      <UnifiedBackground />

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
            </div>
          </ParallaxScrolling>
        </ContentZone>
      </ParallaxContainer>

      {/* 模块监控面板 - 仅在开发环境显示 */}
      <ModuleMonitorDashboard />

      {/* AI助手悬浮组件 - 右下角智能助手 */}
      <AIAssistantWidget />

      {/* 简化测试按钮 - 用于诊断 */}
      <SimpleAIButton />

      {/* 返回顶部按钮 - 位于评论按钮下方，阈值50px */}
      <BackToTopButton threshold={50} />
    </ModernLayout>
  );
}
