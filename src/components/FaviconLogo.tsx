/**
 * 云夕AI智能创作平台 - Favicon LOGO组件
 * 16x16像素简化版本，用于浏览器标签页图标
 */

'use client';

import React from 'react';

export const FaviconLogo: React.FC = () => {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* 简化的Y-X字母轮廓 */}

      {/* Y字母 - 云 */}
      <path
        d="M2 2 L5 6 L8 2"
        stroke="#165DFF"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M5 6 L5 10" stroke="#165DFF" strokeWidth="1.2" strokeLinecap="round" fill="none" />

      {/* X字母 - 夕 */}
      <path
        d="M9 4 L12 7 M9 7 L12 4"
        stroke="#165DFF"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* 简化的AI标识 */}
      <path
        d="M13 3 L14 6 L15 3"
        stroke="#FFD700"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* 核心光点 - 白色确保可见性 */}
      <circle cx="8" cy="6" r="1" fill="white" />

      {/* 数据流简化 */}
      <path
        d="M2 12 Q5 13 8 12 Q11 11 14 12"
        stroke="#165DFF"
        strokeWidth="0.8"
        fill="none"
        strokeDasharray="1,1"
        opacity="0.6"
      />
    </svg>
  );
};

export default FaviconLogo;
