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
  Copy,
  RefreshCw,
  Undo2,
  CheckCheck,
} from 'lucide-react';
import { AIProvider, DeepSeekModel } from '@/services/AIService';

/**
 * 云夕AI平台 - AI助手悬浮组件
 * 集成DeepSeek V3/R1模型，提供智能对话功能
 */

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant' | 'system';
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
    description: '通用对话模型（默认）',
    icon: Sparkles,
    color: 'blue',
    features: ['快速响应', '通用对话', '创意写作', '多语言支持'],
    responseTime: '< 2s',
    isDefault: true,
  },
  [DeepSeekModel.R1]: {
    name: 'DeepSeek R1',
    description: '推理专用模型（可选）',
    icon: Zap,
    color: 'purple',
    features: ['深度推理', '逻辑分析', '复杂问题', '思维链条'],
    responseTime: '< 3s',
    isDefault: false,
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
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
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
      const response = await fetch('/api/ai/unified', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputValue.trim(), // 直接使用用户输入，不添加任何提示词
          model: currentModel,
          useR1ForComplexQueries: false, // 禁用复杂查询自动切换
          context: messages.slice(-1).map(m => m.content), // 最少上下文
          priority: 'high', // 设置高优先级
          enableAutoModelSelection: false, // 禁用自动选择
          fastMode: false, // 禁用快速模式，强制使用DeepSeek API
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
      content: `已切换到 ${config.name}`,
      role: 'system',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, switchMessage]);
  };

  /**
   * 复制消息内容
   */
  const copyMessage = async (content: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (error) {
      console.error('复制失败:', error);
    }
  };

  /**
   * 重新生成回复
   */
  const regenerateResponse = async (messageIndex: number) => {
    if (isLoading) return;

    // 找到用户消息
    const userMessage = messages[messageIndex - 1];
    if (!userMessage || userMessage.role !== 'user') return;

    // 移除当前AI回复
    setMessages(prev => prev.slice(0, messageIndex));

    // 重新发送请求
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/unified', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.content,
          model: currentModel,
          useR1ForComplexQueries: false,
          context: messages.slice(0, messageIndex - 1).slice(-1).map(m => m.content),
          priority: 'high',
          enableAutoModelSelection: false,
          fastMode: false,
        }),
      });

      if (!response.ok) {
        throw new Error(`请求失败: ${response.status}`);
      }

      const result = await response.json();

      const newAssistantMessage: Message = {
        id: Date.now().toString(),
        content: result.content,
        role: 'assistant',
        timestamp: new Date(),
        model: result.model,
        responseTime: result.responseTime,
      };

      setMessages(prev => [...prev, newAssistantMessage]);
    } catch (error) {
      console.error('重新生成失败:', error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        content: '抱歉，重新生成失败，请稍后重试。',
        role: 'assistant',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 撤销最后一条消息
   */
  const undoLastMessage = () => {
    if (messages.length <= 1) return; // 保留欢迎消息
    setMessages(prev => prev.slice(0, -1));
  };

  return (
    <div className={`fixed right-6 top-1/2 -translate-y-1/2 z-50 ${className}`}>
      <AnimatePresence>
        {isOpen && (
          <div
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
                      <div className="absolute top-full right-0 mt-2 w-64 bg-gray-900 border border-gray-600 rounded-lg shadow-2xl z-50 backdrop-blur-sm">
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
                      </div>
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
                  {messages.map((message, index) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${
                        message.role === 'user'
                          ? 'justify-end'
                          : message.role === 'system'
                          ? 'justify-center'
                          : 'justify-start'
                      }`}
                    >
                      {message.role === 'assistant' && (
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                      )}

                      {message.role === 'system' && (
                        <div className="w-6 h-6 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <Sparkles className="w-3 h-3 text-gray-300" />
                        </div>
                      )}

                      <div className="flex flex-col gap-2 max-w-[80%]">
                        <div
                          className={`
                            p-3 rounded-2xl
                            ${
                              message.role === 'user'
                                ? 'bg-blue-500 text-white'
                                : message.role === 'system'
                                ? 'bg-gray-600/50 text-gray-300 text-center text-xs'
                                : 'bg-white/10 text-white border border-white/10'
                            }
                          `}
                        >
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">
                            {message.content}
                          </p>

                          {/* AI回复的响应时间显示 */}
                          {message.role === 'assistant' && message.responseTime && (
                            <div className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              响应时间: {message.responseTime}ms
                              {message.model && ` • ${message.model === 'deepseek-chat' ? 'V3' : 'R1'}`}
                            </div>
                          )}
                        </div>

                        {/* AI回复的操作按钮 */}
                        {message.role === 'assistant' && index > 0 && (
                          <div className="flex items-center gap-1 ml-2">
                            <button
                              onClick={() => copyMessage(message.content, message.id)}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group"
                              title="复制回复"
                            >
                              {copiedMessageId === message.id ? (
                                <CheckCheck className="w-3 h-3 text-green-400" />
                              ) : (
                                <Copy className="w-3 h-3 text-gray-400 group-hover:text-white" />
                              )}
                            </button>

                            <button
                              onClick={() => regenerateResponse(index)}
                              disabled={isLoading}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group disabled:opacity-50"
                              title="重新生成"
                            >
                              <RefreshCw className={`w-3 h-3 text-gray-400 group-hover:text-white ${isLoading ? 'animate-spin' : ''}`} />
                            </button>

                            {index === messages.length - 1 && (
                              <button
                                onClick={undoLastMessage}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group"
                                title="撤销回复"
                              >
                                <Undo2 className="w-3 h-3 text-gray-400 group-hover:text-white" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {message.role === 'user' && (
                        <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                  ))}

                  {isLoading && (
                    <div className="flex gap-3 justify-start">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                        <Loader2 className="w-4 h-4 text-white animate-spin" />
                      </div>
                      <div className="bg-white/10 border border-white/10 rounded-2xl p-3">
                        <div className="flex items-center gap-2">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                            <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                          </div>
                          <p className="text-sm text-gray-300">正在为您生成回复...</p>
                        </div>
                      </div>
                    </div>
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
          </div>
        )}
      </AnimatePresence>

      {/* AI助手触发按钮 - 符合平台风格 */}
      <button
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

      >
        {/* 背景光环效果 */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 opacity-20 blur-lg animate-pulse" />

        <AnimatePresence mode="wait">
          {isOpen ? (
            <div className="relative z-10">
              <MessageCircle className="w-7 h-7 drop-shadow-lg" />
            </div>
          ) : (
            <div className="relative z-10">
              <Sparkles className="w-7 h-7 drop-shadow-lg" />
              {/* 在线状态指示器 */}
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white shadow-lg" />
              {/* 小光点效果 */}
              <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-white rounded-full opacity-80 animate-ping" />
            </div>
          )}
        </AnimatePresence>

        {/* AI标识文字 */}
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2
                     bg-black/80 text-white text-xs px-2 py-1 rounded-md
                     opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          云夕AI助手
        </div>
      </button>
    </div>
  );
};

export default AIAssistantWidget;
