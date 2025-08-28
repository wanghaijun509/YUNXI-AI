/**
 * 测试页面 - 验证路由是否正常工作
 */

'use client';

import React from 'react';

export default function TestPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">测试页面</h1>
        <p className="text-xl">如果你能看到这个页面，说明路由正常工作</p>
        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-4">粒子效果检查</h2>
          <p className="text-lg">这里应该只有匀速移动的粒子效果</p>
          <p className="text-lg">不应该有快速闪烁的粒子效果</p>
        </div>
      </div>
    </div>
  );
}
