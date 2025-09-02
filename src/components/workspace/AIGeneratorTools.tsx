/**
 * 云夕AI平台 - AI生成器工具集模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Settings, Cpu, Zap } from 'lucide-react';

export const AIGeneratorTools: React.FC = () => {
  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <Settings className="text-green-400 mx-auto mb-4" size={64} />
          <h1 className="text-4xl font-bold text-white mb-4">AI生成器工具集</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
            多种AI创作工具，满足不同创作需求
          </p>
          <motion.button
            className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            探索AI工具
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default AIGeneratorTools;
