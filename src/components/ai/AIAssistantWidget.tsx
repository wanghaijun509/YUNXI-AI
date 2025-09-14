'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircle,
  Send,
  Minimize2,
  Maximize2,
  Bot,
  User,
  Loader2,
  Sparkles,
  Zap,
  ChevronDown,
  Check,
} from 'lucide-react';
import { AIProvider, DeepSeekModel } from '@/services/AIService';

/**
 * 云夕AI平台 - AI助手悬浮组件
 * 集成DeepSeek V3/R1模型，提供智能对话功能
 */

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  model?: string;
  responseTime?: number;
}

interface AIAssistantWidgetProps {
  className?: string;
}

// 模型配置信息
const modelConfigs = {
  [DeepSeekModel.V3]: {
    name: 'DeepSeek V3',
    description: '通用对话模型',
    icon: Sparkles,
    color: 'blue',
    features: ['快速响应', '通用对话', '创意写作'],
  },
  [DeepSeekModel.R1]: {
    name: 'DeepSeek R1',
    description: '推理专用模型',
    icon: Zap,
    color: 'purple',
    features: ['深度推理', '逻辑分析', '复杂问题'],
  },
};

export const AIAssistantWidget: React.FC<AIAssistantWidgetProps> = ({ className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  // 调试信息
  console.log('🔍 AI助手组件渲染，isOpen:', isOpen);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content:
        '你好！我是云夕AI助手，我可以帮助您进行小说创作、文本编辑、创意写作等。有什么可以帮助您的吗？',
      role: 'assistant',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentModel, setCurrentModel] = useState<DeepSeekModel>(DeepSeekModel.V3);
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 自动滚动到最新消息
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 点击外部关闭下拉菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showModelDropdown) {
        setShowModelDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showModelDropdown]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  /**
   * 发送消息到AI
   */
  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      role: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputValue.trim(), // 直接使用用户输入，不添加任何提示词
          model: currentModel,
          provider: AIProvider.DEEPSEEK,
          maxTokens: 2000, // 保持足够的token数以确保原生回复质量
          temperature: 0.7,
          // 移除timeout参数，让DeepSeek API有足够时间响应
        }),
      });

      if (!response.ok) {
        throw new Error(`请求失败: ${response.status}`);
      }

      const result = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: result.content,
        role: 'assistant',
        timestamp: new Date(),
        model: result.model,
        responseTime: result.responseTime,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('AI助手错误:', error);

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: '抱歉，我遇到了一些问题。请稍后再试。',
        role: 'assistant',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 处理键盘事件
   */
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  /**
   * 鼠标悬停处理
   */
  const handleMouseEnter = () => {
    setIsHovering(true);
    // 清除任何现有的关闭定时器
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    // 如果对话框未打开，则打开它
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    // 清除任何现有的定时器
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    // 设置延时关闭
    hoverTimeoutRef.current = setTimeout(() => {
      setIsOpen(false);
      setShowModelDropdown(false);
    }, 1200); // 1.2秒延时，给用户足够时间
  };

  /**
   * 切换模型
   */
  const switchModel = (model: DeepSeekModel) => {
    if (model === currentModel) return;

    setCurrentModel(model);
    setShowModelDropdown(false);

    const config = modelConfigs[model];
    const switchMessage: Message = {
      id: Date.now().toString(),
      content: `已切换到 ${config.name} (${config.description})`,
      role: 'assistant',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, switchMessage]);
  };

  return (
    <div className={`fixed right-6 top-1/2 -translate-y-1/2 z-50 ${className}`}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 20 }}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={`
              bg-black/80 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl
              ${isMinimized ? 'w-80 h-16' : 'w-96 h-[600px]'}
              transition-all duration-300 mr-4
            `}
          >
            {/* 头部 */}
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Bot className="w-6 h-6 text-blue-400" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">AI助手</h3>
                  <p className="text-xs text-gray-300">
                    {modelConfigs[currentModel].name} - {modelConfigs[currentModel].description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* 模型选择下拉菜单 */}
                <div className="relative">
                  <button
                    onClick={() => setShowModelDropdown(!showModelDropdown)}
                    className="flex items-center gap-2 bg-white/5 hover:bg-white/10 rounded-lg px-3 py-1.5 text-xs transition-colors"
                  >
                    <div
                      className={`w-2 h-2 rounded-full ${
                        modelConfigs[currentModel].color === 'blue'
                          ? 'bg-blue-400'
                          : 'bg-purple-400'
                      }`}
                    />
                    <span className="text-white">{modelConfigs[currentModel].name}</span>
                    <ChevronDown
                      className={`w-3 h-3 text-gray-300 transition-transform ${
                        showModelDropdown ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* 下拉菜单 */}
                  <AnimatePresence>
                    {showModelDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full right-0 mt-2 w-64 bg-gray-900 border border-gray-600 rounded-lg shadow-2xl z-50 backdrop-blur-sm"
                      >
                        {Object.entries(modelConfigs).map(([modelKey, config]) => {
                          const model = modelKey as DeepSeekModel;
                          const IconComponent = config.icon;
                          const isSelected = model === currentModel;

                          return (
                            <button
                              key={model}
                              onClick={() => switchModel(model)}
                              className={`w-full p-3 text-left hover:bg-gray-600 transition-colors first:rounded-t-lg last:rounded-b-lg ${
                                isSelected ? 'bg-gray-600' : ''
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div
                                  className={`p-1.5 rounded-lg ${
                                    config.color === 'blue' ? 'bg-blue-500/20' : 'bg-purple-500/20'
                                  }`}
                                >
                                  <IconComponent
                                    className={`w-4 h-4 ${
                                      config.color === 'blue' ? 'text-blue-400' : 'text-purple-400'
                                    }`}
                                  />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-white font-medium text-sm">
                                      {config.name}
                                    </h4>
                                    {isSelected && <Check className="w-3 h-3 text-green-400" />}
                                  </div>
                                  <p className="text-gray-400 text-xs mt-0.5">
                                    {config.description}
                                  </p>
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {config.features.map((feature, index) => (
                                      <span
                                        key={index}
                                        className={`px-1.5 py-0.5 text-xs rounded ${
                                          config.color === 'blue'
                                            ? 'bg-blue-500/10 text-blue-300'
                                            : 'bg-purple-500/10 text-purple-300'
                                        }`}
                                      >
                                        {feature}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1 text-gray-400 hover:text-white transition-colors"
                >
                  {isMinimized ? (
                    <Maximize2 className="w-4 h-4" />
                  ) : (
                    <Minimize2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* 消息区域 */}
            {!isMinimized && (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 h-[440px]">
                  {messages.map(message => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {message.role === 'assistant' && (
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                      )}

                      <div
                        className={`
                          max-w-[80%] p-3 rounded-2xl
                          ${
                            message.role === 'user'
                              ? 'bg-blue-500 text-white'
                              : 'bg-white/10 text-white border border-white/10'
                          }
                        `}
                      >
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                          {message.content}
                        </p>
                      </div>

                      {message.role === 'user' && (
                        <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </motion.div>
                  ))}

                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex gap-3 justify-start"
                    >
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <Loader2 className="w-4 h-4 text-white animate-spin" />
                      </div>
                      <div className="bg-white/10 border border-white/10 rounded-2xl p-3">
                        <p className="text-sm text-gray-300">正在思考...</p>
                      </div>
                    </motion.div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* 输入区域 */}
                <div className="p-4 border-t border-white/10">
                  <div className="flex gap-2">
                    <textarea
                      value={inputValue}
                      onChange={e => setInputValue(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="输入您的问题..."
                      className="
                        flex-1 bg-white/5 border border-white/20 rounded-xl px-4 py-2
                        text-white placeholder-gray-400 resize-none h-10
                        focus:outline-none focus:ring-2 focus:ring-blue-500
                      "
                      disabled={isLoading}
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!inputValue.trim() || isLoading}
                      className="
                        px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600
                        text-white rounded-xl transition-colors flex items-center gap-2
                      "
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI助手触发按钮 - 符合平台风格 */}
      <motion.button
        onClick={e => {
          e.preventDefault();
          e.stopPropagation();
          console.log('🔥 AI助手按钮被点击，当前状态:', isOpen);
          const newState = !isOpen;
          console.log('🔄 设置新状态:', newState);
          setIsOpen(newState);
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="
          relative w-16 h-16 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500
          rounded-full shadow-xl hover:shadow-2xl
          flex items-center justify-center text-white
          transition-all duration-300 hover:scale-110
          border-2 border-white/20 backdrop-blur-sm
          cursor-pointer z-50
        "
        style={{
          position: 'relative',
          zIndex: 9999,
          pointerEvents: 'auto',
          userSelect: 'none',
        }}
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* 背景光环效果 */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 opacity-20 blur-lg animate-pulse" />

        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0, scale: 0.8 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3, type: 'spring' }}
              className="relative z-10"
            >
              <MessageCircle className="w-7 h-7 drop-shadow-lg" />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ rotate: 90, opacity: 0, scale: 0.8 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: -90, opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3, type: 'spring' }}
              className="relative z-10"
            >
              <Sparkles className="w-7 h-7 drop-shadow-lg" />
              {/* 在线状态指示器 */}
              <motion.div
                className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white shadow-lg"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              {/* 小光点效果 */}
              <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-white rounded-full opacity-80 animate-ping" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* AI标识文字 */}
        <motion.div
          className="absolute -bottom-8 left-1/2 transform -translate-x-1/2
                     bg-black/80 text-white text-xs px-2 py-1 rounded-md
                     opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
          initial={{ opacity: 0, y: 5 }}
          whileHover={{ opacity: 1, y: 0 }}
        >
          云夕AI助手
        </motion.div>
      </motion.button>
    </div>
  );
};

export default AIAssistantWidget;
