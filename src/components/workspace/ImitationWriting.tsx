/**
 * 云夕AI平台 - 仿写一键成篇模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Copy, FileText, Wand2 } from 'lucide-react';

export const ImitationWriting: React.FC = () => {
  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <Copy className="text-blue-400 mx-auto mb-4" size={64} />
          <h1 className="text-4xl font-bold text-white mb-4">仿写一键成篇</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
            基于范文的智能仿写，快速生成高质量内容
          </p>
          <motion.button
            className="px-8 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg font-medium"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            开始仿写创作
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default ImitationWriting;
