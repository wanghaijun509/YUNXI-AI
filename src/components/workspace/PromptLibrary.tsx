/**
 * 云夕AI平台 - 提示词库模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Library, BookOpen, Search } from 'lucide-react';

export const PromptLibrary: React.FC = () => {
  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <Library className="text-indigo-400 mx-auto mb-4" size={64} />
          <h1 className="text-4xl font-bold text-white mb-4">提示词库</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
            丰富的创作提示词，激发无限创作灵感
          </p>
          <motion.button
            className="px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-lg font-medium"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            浏览提示词库
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default PromptLibrary;
