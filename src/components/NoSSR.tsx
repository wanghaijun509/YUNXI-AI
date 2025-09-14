/**
 * NoSSR组件 - 防止服务端渲染导致的Hydration错误
 * 确保组件只在客户端渲染
 */

'use client';

import React, { useEffect, useState, ReactNode } from 'react';

interface NoSSRProps {
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * NoSSR组件 - 只在客户端渲染子组件
 */
export const NoSSR: React.FC<NoSSRProps> = ({ 
  children, 
  fallback = null 
}) => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default NoSSR;
