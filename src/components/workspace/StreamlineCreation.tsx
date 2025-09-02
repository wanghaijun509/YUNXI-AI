/**
 * 云夕AI平台 - 流水式创作小说模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, Clock, Target } from 'lucide-react';

export const StreamlineCreation: React.FC = () => {
  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <Zap className="text-yellow-400 mx-auto mb-4" size={64} />
          <h1 className="text-4xl font-bold text-white mb-4">流水式创作小说</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
            高效的流水式创作流程，让您的创作更加顺畅
          </p>
          <motion.button
            className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg font-medium"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            开始流水式创作
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default StreamlineCreation;
