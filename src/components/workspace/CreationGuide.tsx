/**
 * 云夕AI平台 - 创作指引组件
 * 简化版本，确保React 19兼容性
 */

'use client';

import React from 'react';
import {
  BookOpen,
  Lightbulb,
  Target,
  TrendingUp,
  Award,
  Clock,
  Star,
  CheckCircle,
  Zap,
  Heart,
  Eye,
  Layers
} from 'lucide-react';
import { WorkspaceModuleWrapper, WorkspaceModuleContent } from './WorkspaceModuleWrapper';

const CreationGuide: React.FC = () => {
  const creationSteps = [
    {
      id: 1,
      title: '确定创作方向',
      description: '选择您感兴趣的小说类型和主题',
      icon: Target,
      tips: ['分析市场热点', '结合个人兴趣', '考虑读者需求'],
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 2,
      title: '构建故事框架',
      description: '设计主要情节线和人物关系',
      icon: Layers,
      tips: ['设定世界观', '塑造主要角色', '规划情节发展'],
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 3,
      title: 'AI辅助创作',
      description: '利用AI工具提升创作效率',
      icon: Zap,
      tips: ['智能续写', '情节建议', '人物对话'],
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 4,
      title: '完善与发布',
      description: '修改完善作品并发布分享',
      icon: CheckCircle,
      tips: ['内容审核', '格式调整', '封面设计'],
      color: 'from-orange-500 to-red-500'
    }
  ];

  const popularGenres = [
    { name: '都市言情', count: '12.5万', trend: '+15%', icon: Heart },
    { name: '玄幻修仙', count: '8.3万', trend: '+22%', icon: Star },
    { name: '科幻未来', count: '6.7万', trend: '+8%', icon: Zap },
    { name: '历史穿越', count: '5.9万', trend: '+12%', icon: Clock },
    { name: '悬疑推理', count: '4.2万', trend: '+18%', icon: Eye },
    { name: '青春校园', count: '3.8万', trend: '+5%', icon: BookOpen }
  ];

  return (
    <WorkspaceModuleWrapper moduleId="creation-guide">
      <WorkspaceModuleContent>
        <div className="container mx-auto px-6 py-12">
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-4xl font-bold text-white mb-4">创作指引</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            从零开始，掌握AI辅助创作的核心技巧，让您的创作之路更加高效
          </p>
        </div>

        {/* 创作步骤指南 */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
            <Lightbulb className="text-yellow-400" />
            创作步骤指南
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {creationSteps.map((step, index) => {
              const IconComponent = step.icon;
              return (
                <div
                  key={step.id}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300"
                >
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${step.color} flex items-center justify-center mb-4`}>
                    <IconComponent className="text-white" size={24} />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-blue-400">步骤 {step.id}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                  <p className="text-white/70 text-sm mb-4">{step.description}</p>
                  <div className="space-y-1">
                    {step.tips.map((tip, tipIndex) => (
                      <div key={tipIndex} className="flex items-center gap-2 text-xs text-white/60">
                        <CheckCircle size={12} className="text-green-400" />
                        {tip}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 热门创作类型 */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
            <TrendingUp className="text-green-400" />
            热门创作类型
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularGenres.map((genre, index) => {
              const IconComponent = genre.icon;
              return (
                <div
                  key={index}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <IconComponent className="text-purple-400" size={24} />
                      <h3 className="text-lg font-semibold text-white">{genre.name}</h3>
                    </div>
                    <span className="text-green-400 text-sm font-medium">{genre.trend}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">作品数量</span>
                    <span className="text-xl font-bold text-white">{genre.count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 创作技巧 */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
            <Award className="text-yellow-400" />
            创作技巧分享
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4">角色塑造技巧</h3>
              <ul className="space-y-3 text-white/80">
                <li className="flex items-start gap-3">
                  <CheckCircle className="text-green-400 mt-1" size={16} />
                  <span>给角色设定明确的目标和动机</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="text-green-400 mt-1" size={16} />
                  <span>通过对话和行动展现性格特点</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="text-green-400 mt-1" size={16} />
                  <span>设计角色成长弧线和转变过程</span>
                </li>
              </ul>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4">情节构建要点</h3>
              <ul className="space-y-3 text-white/80">
                <li className="flex items-start gap-3">
                  <CheckCircle className="text-green-400 mt-1" size={16} />
                  <span>建立清晰的起承转合结构</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="text-green-400 mt-1" size={16} />
                  <span>设置适当的冲突和悬念</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="text-green-400 mt-1" size={16} />
                  <span>保持情节的逻辑性和连贯性</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
        </div>
      </WorkspaceModuleContent>
    </WorkspaceModuleWrapper>
  );
};

export default CreationGuide;
