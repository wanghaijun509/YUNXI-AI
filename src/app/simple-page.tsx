/**
 * 简化版主页面 - 用于调试
 */

'use client';

import React from 'react';

export default function SimplePage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0f1c 0%, #000510 100%)',
        color: 'white',
        padding: '20px',
      }}
    >
      <header style={{ textAlign: 'center', padding: '2rem 0' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 'bold' }}>云夕AI</h1>
        <p style={{ fontSize: '1.5rem', opacity: 0.9 }}>智能网络小说创作平台</p>
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 0' }}>
        <section
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            padding: '2rem',
            borderRadius: '15px',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            marginBottom: '2rem',
          }}
        >
          <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>AI 赋能创作</h2>
          <p style={{ fontSize: '1.2rem', lineHeight: '1.6' }}>让灵感无限延伸，让创作更加简单</p>
        </section>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2rem',
            marginBottom: '2rem',
          }}
        >
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              padding: '1.5rem',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>🛠️ 创作工具</h3>
            <p>AI辅助创作功能集，提供从构思到完稿的全流程创作支持</p>
          </div>

          <div
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              padding: '1.5rem',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>📚 创作指南</h3>
            <p>从新手到专家的全方位写作指导，系统化学习路径助您快速提升创作技能</p>
          </div>

          <div
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              padding: '1.5rem',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>🎨 作品展示</h3>
            <p>发现优秀作品，展示创作才华。智能推荐算法为您推荐最适合的阅读内容</p>
          </div>

          <div
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              padding: '1.5rem',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>👥 创作社区</h3>
            <p>与志同道合的创作者交流互动，分享经验、寻求帮助、参与挑战，共同成长</p>
          </div>

          <div
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              padding: '1.5rem',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>💰 定价方案</h3>
            <p>选择最适合您的方案，从免费版开始，随时升级到更高级的功能</p>
          </div>
        </div>

        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
          <button
            style={{
              padding: '15px 30px',
              fontSize: '1.2rem',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            开始创作
          </button>
        </div>
      </main>
    </div>
  );
}
