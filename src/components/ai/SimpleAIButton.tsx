'use client';

import React, { useState } from 'react';

/**
 * 简化的AI按钮组件 - 用于诊断点击问题
 */
export const SimpleAIButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  const handleClick = () => {
    console.log('🔥 简化AI按钮被点击');
    setClickCount(prev => prev + 1);
    setIsOpen(!isOpen);
  };

  return (
    <div className="fixed right-6 top-1/3 z-50">
      <button
        onClick={handleClick}
        className="w-16 h-16 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg cursor-pointer"
        style={{
          position: 'fixed',
          right: '24px',
          top: '33%',
          zIndex: 9999,
          width: '64px',
          height: '64px',
          backgroundColor: '#ef4444',
          color: 'white',
          borderRadius: '50%',
          border: 'none',
          cursor: 'pointer',
          fontSize: '12px',
        }}
      >
        Test
        <br />
        {clickCount}
        <br />
        {isOpen ? 'ON' : 'OFF'}
      </button>

      {isOpen && (
        <div
          className="fixed right-20 top-1/3 bg-white text-black p-4 rounded shadow-lg"
          style={{
            position: 'fixed',
            right: '100px',
            top: '33%',
            zIndex: 9999,
            backgroundColor: 'white',
            color: 'black',
            padding: '16px',
            borderRadius: '8px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          }}
        >
          测试面板打开了！点击次数: {clickCount}
        </div>
      )}
    </div>
  );
};
