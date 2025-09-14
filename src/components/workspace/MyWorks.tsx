/**
 * 云夕AI平台 - 我的作品模块
 * 管理和编辑用户的创作作品
 */

'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Plus,
  Edit3,
  Trash2,
  Eye,
  Calendar,
  BarChart3,
  Search,
  Filter,
  Download,
} from 'lucide-react';

// 作品数据类型
interface Work {
  id: string;
  title: string;
  type: string;
  status: 'draft' | 'published' | 'reviewing';
  wordCount: number;
  lastModified: string;
  views: number;
  likes: number;
  cover?: string;
}

// 模拟作品数据
const mockWorks: Work[] = [
  {
    id: '1',
    title: '星际穿越之恋',
    type: '科幻言情',
    status: 'published',
    wordCount: 125000,
    lastModified: '2024-01-15',
    views: 2340,
    likes: 156,
  },
  {
    id: '2',
    title: '都市修仙传说',
    type: '都市修仙',
    status: 'draft',
    wordCount: 68000,
    lastModified: '2024-01-14',
    views: 0,
    likes: 0,
  },
  {
    id: '3',
    title: '校园青春记忆',
    type: '青春校园',
    status: 'reviewing',
    wordCount: 89000,
    lastModified: '2024-01-13',
    views: 1200,
    likes: 89,
  },
];

export const MyWorks: React.FC = () => {
  const [works, setWorks] = useState<Work[]>(mockWorks);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'draft' | 'published' | 'reviewing'>(
    'all'
  );

  // 过滤作品
  const filteredWorks = works.filter(work => {
    const matchesSearch = work.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || work.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // 状态标签样式
  const getStatusStyle = (status: Work['status']) => {
    switch (status) {
      case 'published':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'draft':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'reviewing':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  // 状态文本
  const getStatusText = (status: Work['status']) => {
    switch (status) {
      case 'published':
        return '已发布';
      case 'draft':
        return '草稿';
      case 'reviewing':
        return '审核中';
      default:
        return '未知';
    }
  };

  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        {/* 页面标题和操作栏 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">我的作品</h1>
            <p className="text-white/70">管理您的创作作品，追踪创作进度</p>
          </div>

          <motion.button
            className="mt-4 lg:mt-0 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 transition-all duration-300 flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Plus size={20} />
            新建作品
          </motion.button>
        </motion.div>

        {/* 搜索和筛选栏 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 mb-8"
        >
          <div className="flex flex-col lg:flex-row gap-4">
            {/* 搜索框 */}
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50"
                size={20}
              />
              <input
                type="text"
                placeholder="搜索作品标题..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-blue-400"
              />
            </div>

            {/* 状态筛选 */}
            <div className="flex items-center gap-2">
              <Filter className="text-white/50" size={20} />
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value as any)}
                className="px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400"
              >
                <option value="all">全部状态</option>
                <option value="draft">草稿</option>
                <option value="published">已发布</option>
                <option value="reviewing">审核中</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* 作品列表 */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
        >
          {filteredWorks.map((work, index) => (
            <motion.div
              key={work.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 + index * 0.1 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300 group"
            >
              {/* 作品头部 */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">
                    {work.title}
                  </h3>
                  <p className="text-white/60 text-sm">{work.type}</p>
                </div>

                <div
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusStyle(work.status)}`}
                >
                  {getStatusText(work.status)}
                </div>
              </div>

              {/* 作品统计 */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">
                    {(work.wordCount / 1000).toFixed(1)}k
                  </div>
                  <div className="text-white/60 text-xs">字数</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{work.views}</div>
                  <div className="text-white/60 text-xs">阅读</div>
                </div>
              </div>

              {/* 最后修改时间 */}
              <div className="flex items-center gap-2 text-white/50 text-sm mb-4">
                <Calendar size={14} />
                <span>最后修改：{work.lastModified}</span>
              </div>

              {/* 操作按钮 */}
              <div className="flex items-center gap-2">
                <motion.button
                  className="flex-1 px-3 py-2 bg-blue-500/20 text-blue-400 rounded-lg text-sm font-medium hover:bg-blue-500/30 transition-all duration-300 flex items-center justify-center gap-1"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Edit3 size={14} />
                  编辑
                </motion.button>

                <motion.button
                  className="px-3 py-2 bg-white/10 text-white/70 rounded-lg text-sm hover:bg-white/20 transition-all duration-300"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Eye size={14} />
                </motion.button>

                <motion.button
                  className="px-3 py-2 bg-white/10 text-white/70 rounded-lg text-sm hover:bg-white/20 transition-all duration-300"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Download size={14} />
                </motion.button>

                <motion.button
                  className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg text-sm hover:bg-red-500/30 transition-all duration-300"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Trash2 size={14} />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* 空状态 */}
        {filteredWorks.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-center py-16"
          >
            <FileText className="text-white/30 mx-auto mb-4" size={64} />
            <h3 className="text-xl font-bold text-white/70 mb-2">暂无作品</h3>
            <p className="text-white/50 mb-6">开始您的第一部作品创作吧</p>
            <motion.button
              className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 transition-all duration-300 flex items-center gap-2 mx-auto"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Plus size={20} />
              创建新作品
            </motion.button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default MyWorks;
