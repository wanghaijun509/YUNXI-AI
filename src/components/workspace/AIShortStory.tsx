/**
 * 云夕AI平台 - AI写短篇模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { PenTool, Sparkles, BookOpen } from 'lucide-react';

export const AIShortStory: React.FC = () => {
  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <PenTool className="text-purple-400 mx-auto mb-4" size={64} />
          <h1 className="text-4xl font-bold text-white mb-4">AI写短篇</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
            AI辅助短篇小说创作，激发您的创作灵感
          </p>
          <motion.button
            className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            开始AI创作
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default AIShortStory;
