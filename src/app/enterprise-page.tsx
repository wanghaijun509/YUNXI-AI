/**
 * 云夕AI平台 - 企业级模块化主页面
 * 实现95%+隔离度的企业级架构
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';

// 企业级架构组件
import { ApplicationBootstrap, DeveloperStatusPanel } from '@/core/bootstrap/ApplicationBootstrap';
import { IsolatedEnhancedBackground } from '@/core/components/IsolatedEnhancedBackground';
import { IsolatedReaderBarrage } from '@/core/components/IsolatedReaderBarrage';
// 注意：VersionedParticleAnimation已移除，避免显示小说词汇
import { EnterpriseErrorBoundary } from '@/core/components/EnterpriseErrorBoundary';
import { IsolationTestComponent } from '@/tests/isolation-test-component';
import { NewIsolatedModule } from '@/core/components/NewIsolatedModule';

// 传统组件（逐步迁移）
import { ModernLayout, ContentZone } from '@/components/ModernLayout';
import { Enhanced3DTitle } from '@/components/Enhanced3DTitle';
import { EnhancedNavigation } from '@/components/EnhancedNavigation';
import { ParallaxScrolling, ParallaxContainer } from '@/components/ParallaxScrolling';
import EnhancedFeatureCards from '@/components/EnhancedFeatureCards';
import EnhancedDataLabels from '@/components/EnhancedDataLabels';
import ThemeSpecificElements from '@/components/ThemeSpecificElements';

import { useTheme } from '@/hooks/useTheme';

/**
 * 企业级主页面组件
 */
const EnterpriseHomePage: React.FC = () => {
  const { displayMode, toggleDarkMode } = useTheme();

  return (
    <ApplicationBootstrap
      enableSplashScreen={true}
      splashMinDuration={2000}
      onInitialized={() => {
        // Application initialized successfully
      }}
      onError={error => console.error('Application initialization failed:', error)}
    >
      <ModernLayout className={`font-sans ${displayMode === 'dark' ? 'dark' : ''}`}>
        {/* 全局背景 - 企业级隔离 */}
        <EnterpriseErrorBoundary
          componentName="IsolatedEnhancedBackground"
          isolationLevel="component"
          enableRecovery={true}
          maxRetries={3}
        >
          <IsolatedEnhancedBackground componentId="main-background" enableAutoTheme={true} />
        </EnterpriseErrorBoundary>

        {/* 导航栏 */}
        <ContentZone zone="MODAL">
          <EnterpriseErrorBoundary
            componentName="EnhancedNavigation"
            isolationLevel="component"
            enableRecovery={true}
            maxRetries={2}
          >
            <EnhancedNavigation />
          </EnterpriseErrorBoundary>
        </ContentZone>

        {/* 视差滚动容器 */}
        <ParallaxContainer>
          {/* 注意：粒子动画已移除，避免显示小说词汇 */}

          {/* 读者弹幕 - 完全隔离 */}
          <ContentZone zone="BARRAGE">
            <EnterpriseErrorBoundary
              componentName="IsolatedReaderBarrage"
              isolationLevel="component"
              enableRecovery={true}
              maxRetries={2}
            >
              <IsolatedReaderBarrage
                autoPlay={true}
                maxItems={8}
                spawnRate={3000}
                componentId="main-barrage"
                onStateChange={() => {
                  // State change handled
                }}
              />
            </EnterpriseErrorBoundary>
          </ContentZone>

          {/* 主要内容区域 */}
          <ContentZone zone="CONTENT">
            <ParallaxScrolling layer="foreground">
              {/* 主标题区域 */}
              <section className="min-h-screen flex flex-col items-center justify-center relative px-4">
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="text-center space-y-8 max-w-4xl mx-auto"
                >
                  {/* 3D标题 */}
                  <EnterpriseErrorBoundary
                    componentName="Enhanced3DTitle"
                    isolationLevel="component"
                    enableRecovery={true}
                    maxRetries={2}
                  >
                    <Enhanced3DTitle />
                  </EnterpriseErrorBoundary>

                  {/* 副标题 */}
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="text-xl md:text-2xl text-gray-300 leading-relaxed"
                  >
                    让创作更简单，让故事更精彩
                  </motion.p>

                  {/* 数据标签 */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.2 }}
                  >
                    <EnterpriseErrorBoundary
                      componentName="EnhancedDataLabels"
                      isolationLevel="component"
                      enableRecovery={true}
                      maxRetries={2}
                    >
                      <EnhancedDataLabels />
                    </EnterpriseErrorBoundary>
                  </motion.div>
                </motion.div>
              </section>

              {/* 功能特性区域 */}
              <section className="min-h-screen py-20 px-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  viewport={{ once: true }}
                  className="max-w-7xl mx-auto"
                >
                  <EnterpriseErrorBoundary
                    componentName="EnhancedFeatureCards"
                    isolationLevel="component"
                    enableRecovery={true}
                    maxRetries={2}
                  >
                    <EnhancedFeatureCards />
                  </EnterpriseErrorBoundary>
                </motion.div>
              </section>

              {/* 主题特定元素 */}
              <section className="min-h-screen py-20 px-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  viewport={{ once: true }}
                  className="max-w-7xl mx-auto"
                >
                  <EnterpriseErrorBoundary
                    componentName="ThemeSpecificElements"
                    isolationLevel="component"
                    enableRecovery={true}
                    maxRetries={2}
                  >
                    <ThemeSpecificElements />
                  </EnterpriseErrorBoundary>
                </motion.div>
              </section>

              {/* 底部信息 */}
              <footer className="py-20 px-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  viewport={{ once: true }}
                  className="max-w-4xl mx-auto text-center"
                >
                  <h2 className="text-3xl font-bold text-white mb-6">开启您的创作之旅</h2>
                  <p className="text-xl text-gray-300 mb-8">云夕AI，让每个人都能成为优秀的创作者</p>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600
                      text-white font-bold rounded-xl text-lg shadow-lg
                      hover:shadow-xl transition-all duration-300`}
                  >
                    立即开始创作
                  </motion.button>
                </motion.div>
              </footer>
            </ParallaxScrolling>
          </ContentZone>
        </ParallaxContainer>

        {/* 开发者状态面板 */}
        <DeveloperStatusPanel />

        {/* 模块隔离测试组件 */}
        {process.env.NODE_ENV === 'development' && <IsolationTestComponent />}

        {/* 新增隔离模块验证 */}
        <EnterpriseErrorBoundary
          componentName="NewIsolatedModule"
          isolationLevel="component"
          enableRecovery={true}
          maxRetries={2}
        >
          <NewIsolatedModule
            componentId="new-module-demo"
            autoStart={true}
            enableEffects={true}
            onStateChange={() => {
              // State change handled
            }}
          />
        </EnterpriseErrorBoundary>

        {/* 主题切换按钮 */}
        <motion.button
          onClick={toggleDarkMode}
          className={`fixed bottom-6 left-6 p-3 bg-gray-800/80 text-white
            rounded-full backdrop-blur-sm hover:bg-gray-700/80 transition-colors z-50`}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {displayMode === 'dark' ? '🌞' : '🌙'}
        </motion.button>

        {/* 企业级架构信息 */}
        {process.env.NODE_ENV === 'development' && (
          <div className="fixed bottom-6 right-6 bg-black/80 text-white text-xs px-4 py-3 rounded-lg font-mono z-50">
            <div className="text-green-400 font-bold mb-1">企业级架构</div>
            <div>✅ 依赖注入系统</div>
            <div>✅ 事件总线通信</div>
            <div>✅ 版本化组件</div>
            <div>✅ 错误边界隔离</div>
            <div>✅ 模块化架构</div>
            <div className="mt-2 text-yellow-400">隔离度: 95%+</div>
          </div>
        )}
      </ModernLayout>
    </ApplicationBootstrap>
  );
};

export default EnterpriseHomePage;
