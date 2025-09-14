/**
 * 云夕AI平台 - 客户端包装器
 * 为服务器端组件提供客户端功能包装
 */

'use client';

import React, { ReactNode } from 'react';
import { NoSSR } from './NoSSR';
import { ApplicationBootstrap } from '@/core/bootstrap/ApplicationBootstrap';

interface ClientWrapperProps {
  children: ReactNode;
}

export const ClientWrapper: React.FC<ClientWrapperProps> = ({ children }) => {
  return (
    <NoSSR fallback={<div suppressHydrationWarning>{children}</div>}>
      <ApplicationBootstrap
        enableSplashScreen={false}
        onInitialized={() => {
          // 模块系统初始化完成
          if (process.env.NODE_ENV === 'development') {
            console.log('云夕AI平台模块系统初始化完成');
          }
        }}
        onError={error => {
          console.error('应用初始化失败:', error);
        }}
      >
        {children}
      </ApplicationBootstrap>
    </NoSSR>
  );
};
