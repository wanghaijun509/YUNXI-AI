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
  Zap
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

export const AIAssistantWidget: React.FC<AIAssistantWidgetProps> = ({
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: '你好！我是云夕AI助手，基于DeepSeek V3模型。我可以帮助您进行小说创作、文本编辑、创意写作等。有什么可以帮助您的吗？',
      role: 'assistant',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentModel, setCurrentModel] = useState<DeepSeekModel>(DeepSeekModel.V3);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 自动滚动到最新消息
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /**
   * 发送消息到AI
   */
  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      role: 'user',
      timestamp: new Date()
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
          message: inputValue.trim(),
          model: currentModel,
          provider: AIProvider.DEEPSEEK,
          maxTokens: 2000,
          temperature: 0.7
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
        responseTime: result.responseTime
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('AI助手错误:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: '抱歉，我遇到了一些问题。请稍后再试。',
        role: 'assistant',
        timestamp: new Date()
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
   * 切换模型
   */
  const switchModel = (model: DeepSeekModel) => {
    setCurrentModel(model);
    
    const switchMessage: Message = {
      id: Date.now().toString(),
      content: `已切换到 ${model === DeepSeekModel.V3 ? 'DeepSeek V3' : 'DeepSeek R1'} 模型`,
      role: 'assistant',
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, switchMessage]);
  };

  return (
    <div className={`fixed right-6 top-1/2 -translate-y-1/2 z-45 ${className}`}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 20 }}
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
                    {currentModel === DeepSeekModel.V3 ? 'DeepSeek V3' : 'DeepSeek R1'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {/* 模型切换 */}
                <div className="flex bg-white/5 rounded-lg p-1">
                  <button
                    onClick={() => switchModel(DeepSeekModel.V3)}
                    className={`
                      px-2 py-1 text-xs rounded transition-colors
                      ${currentModel === DeepSeekModel.V3 
                        ? 'bg-blue-500 text-white' 
                        : 'text-gray-300 hover:text-white'
                      }
                    `}
                  >
                    V3
                  </button>
                  <button
                    onClick={() => switchModel(DeepSeekModel.R1)}
                    className={`
                      px-2 py-1 text-xs rounded transition-colors
                      ${currentModel === DeepSeekModel.R1 
                        ? 'bg-purple-500 text-white' 
                        : 'text-gray-300 hover:text-white'
                      }
                    `}
                  >
                    R1
                  </button>
                </div>
                
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1 text-gray-400 hover:text-white transition-colors"
                >
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* 消息区域 */}
            {!isMinimized && (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 h-[440px]">
                  {messages.map((message) => (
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
                          ${message.role === 'user'
                            ? 'bg-blue-500 text-white'
                            : 'bg-white/10 text-white border border-white/10'
                          }
                        `}
                      >
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                          {message.content}
                        </p>
                        
                        {message.responseTime && (
                          <p className="text-xs text-gray-300 mt-2">
                            响应时间: {message.responseTime}ms
                          </p>
                        )}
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
                      onChange={(e) => setInputValue(e.target.value)}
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

      {/* 触发按钮 */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="
          w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 
          rounded-full shadow-lg hover:shadow-xl
          flex items-center justify-center text-white
          transition-all duration-300 hover:scale-110
        "
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <MessageCircle className="w-6 h-6" />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              <Sparkles className="w-6 h-6" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
};

export default AIAssistantWidget;
