/**
 * 云夕AI平台 - 热榜扫榜模块
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, BarChart3, Award } from 'lucide-react';

export const HotRankings: React.FC = () => {
  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <TrendingUp className="text-red-400 mx-auto mb-4" size={64} />
          <h1 className="text-4xl font-bold text-white mb-4">热榜扫榜</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
            热门作品和趋势分析，把握创作风向
          </p>
          <motion.button
            className="px-8 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg font-medium"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            查看热榜
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default HotRankings;
