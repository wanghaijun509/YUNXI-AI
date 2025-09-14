/**
 * 云夕AI平台 - 企业级应用启动器
 * 负责整个应用的初始化和模块加载
 */

'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import { initializeModuleSystem, getModuleSystemStatus } from '@/core/architecture/ModuleRegistry';
import { EnterpriseErrorBoundary } from '@/core/components/EnterpriseErrorBoundary';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, CheckCircle, AlertCircle, Zap } from 'lucide-react';

interface ApplicationState {
  isInitialized: boolean;
  isLoading: boolean;
  error: Error | null;
  moduleStatus: {
    totalModules: number;
    readyModules: number;
    errorModules: number;
    isHealthy: boolean;
    readinessPercentage: number;
  } | null;
}

interface ApplicationContextType {
  state: ApplicationState;
  retry: () => void;
}

const ApplicationContext = createContext<ApplicationContextType | null>(null);

export const useApplication = () => {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error('useApplication must be used within ApplicationBootstrap');
  }
  return context;
};

interface ApplicationBootstrapProps {
  children: ReactNode;
  enableSplashScreen?: boolean;
  splashMinDuration?: number;
  onInitialized?: () => void;
  onError?: (error: Error) => void;
}

export const ApplicationBootstrap: React.FC<ApplicationBootstrapProps> = ({
  children,
  enableSplashScreen = true,
  splashMinDuration = 2000,
  onInitialized,
  onError,
}) => {
  const [state, setState] = useState<ApplicationState>({
    isInitialized: false,
    isLoading: true,
    error: null,
    moduleStatus: null,
  });

  const [showSplash, setShowSplash] = useState(enableSplashScreen);
  const [isClient, setIsClient] = useState(false);

  // 确保只在客户端渲染
  useEffect(() => {
    setIsClient(true);
  }, []);

  const initialize = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      if (process.env.NODE_ENV === 'development') {
        console.log('🚀 开始初始化模块系统...');
      }

      // 初始化模块系统 - 添加超时保护
      const initPromise = initializeModuleSystem();
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('模块初始化超时')), 10000);
      });

      try {
        await Promise.race([initPromise, timeoutPromise]);
        if (process.env.NODE_ENV === 'development') {
          console.log('✅ 模块系统初始化成功');
        }
      } catch (moduleError) {
        console.warn('⚠️ 模块系统初始化失败，使用降级模式:', moduleError);
        // 降级模式：不阻止应用启动
      }

      // 获取模块状态
      let moduleStatus;
      try {
        moduleStatus = getModuleSystemStatus();
      } catch (statusError) {
        console.warn('⚠️ 获取模块状态失败，使用默认状态:', statusError);
        moduleStatus = {
          totalModules: 0,
          readyModules: 0,
          errorModules: 0,
          isHealthy: true,
          readinessPercentage: 100,
        };
      }

      setState(prev => ({
        ...prev,
        isInitialized: true,
        isLoading: false,
        moduleStatus,
      }));

      if (process.env.NODE_ENV === 'development') {
        console.log('🎯 应用初始化完成，准备显示页面');
      }

      // 确保启动画面显示最小时长
      if (enableSplashScreen) {
        setTimeout(() => {
          setShowSplash(false);
          onInitialized?.();
          if (process.env.NODE_ENV === 'development') {
            console.log('🎨 启动画面已隐藏，页面内容已显示');
          }
        }, splashMinDuration);
      } else {
        setShowSplash(false);
        onInitialized?.();
        if (process.env.NODE_ENV === 'development') {
          console.log('🎨 直接显示页面内容');
        }
      }
    } catch (error) {
      const err = error as Error;
      console.error('❌ 应用初始化失败:', err);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err,
      }));
      onError?.(err);
    }
  }, [enableSplashScreen, splashMinDuration, onInitialized, onError]);

  const retry = useCallback(() => {
    setState(prev => ({
      ...prev,
      error: null,
      isInitialized: false,
    }));
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (isClient) {
      initialize();
    }
  }, [initialize, isClient]);

  const contextValue: ApplicationContextType = {
    state,
    retry,
  };

  // 错误状态
  if (state.error) {
    return (
      <EnterpriseErrorBoundary
        componentName="ApplicationBootstrap"
        isolationLevel="page"
        enableRecovery={true}
        maxRetries={3}
        fallback={
          <div
            className={`min-h-screen flex items-center justify-center bg-gradient-to-br
            from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20`}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md w-full mx-4 p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl text-center"
            >
              <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                应用初始化失败
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">{state.error.message}</p>
              <button
                onClick={retry}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                重试初始化
              </button>
            </motion.div>
          </div>
        }
      >
        <div>应用初始化错误</div>
      </EnterpriseErrorBoundary>
    );
  }

  // 启动画面 - 只有在明确启用启动画面且正在加载时才显示
  if (enableSplashScreen && (showSplash || state.isLoading)) {
    return (
      <div
        className={`fixed inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900
        flex items-center justify-center z-50`}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          {/* Logo */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="w-24 h-24 mx-auto bg-gradient-to-r from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center mb-4">
              <Zap className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">云夕AI</h1>
            <p className="text-blue-200">智能创作平台</p>
          </motion.div>

          {/* 加载状态 */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="space-y-4"
          >
            {state.isLoading ? (
              <>
                <div className="flex items-center justify-center space-x-2 text-white">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>正在初始化模块系统...</span>
                </div>

                {state.moduleStatus && (
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 max-w-sm mx-auto">
                    <div className="flex items-center justify-between text-sm text-white mb-2">
                      <span>模块加载进度</span>
                      <span>{state.moduleStatus.readinessPercentage}%</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-2">
                      <motion.div
                        className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${state.moduleStatus.readinessPercentage}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-blue-200 mt-2">
                      <span>
                        {state.moduleStatus.readyModules}/{state.moduleStatus.totalModules} 模块
                      </span>
                      {state.moduleStatus.errorModules > 0 && (
                        <span className="text-red-300">{state.moduleStatus.errorModules} 错误</span>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center justify-center space-x-2 text-green-400"
              >
                <CheckCircle className="w-5 h-5" />
                <span>初始化完成</span>
              </motion.div>
            )}
          </motion.div>

          {/* 版本信息 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-blue-300 text-sm"
          >
            企业级模块化架构 v1.0.0
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // 服务端渲染时直接显示页面内容
  if (!isClient) {
    return <div suppressHydrationWarning>{children}</div>;
  }

  // 应用主体
  return (
    <ApplicationContext.Provider value={contextValue}>
      <EnterpriseErrorBoundary
        componentName="Application"
        isolationLevel="page"
        enableRecovery={true}
        maxRetries={5}
      >
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </EnterpriseErrorBoundary>
    </ApplicationContext.Provider>
  );
};

/**
 * 开发模式状态面板
 */
export const DeveloperStatusPanel: React.FC = () => {
  const { state } = useApplication();

  if (process.env.NODE_ENV !== 'development' || !state.moduleStatus) {
    return null;
  }

  return (
    <motion.div
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="fixed top-4 right-4 bg-black/80 text-white text-xs p-4 rounded-lg font-mono z-50 max-w-xs"
    >
      <h3 className="font-bold mb-2 text-green-400">模块系统状态</h3>
      <div className="space-y-1">
        <div>总模块: {state.moduleStatus.totalModules}</div>
        <div>就绪: {state.moduleStatus.readyModules}</div>
        <div>错误: {state.moduleStatus.errorModules}</div>
        <div>健康度: {state.moduleStatus.isHealthy ? '✅' : '❌'}</div>
        <div>完成度: {state.moduleStatus.readinessPercentage}%</div>
      </div>
    </motion.div>
  );
};

export default ApplicationBootstrap;
