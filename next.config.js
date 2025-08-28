/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  images: {
    domains: ['localhost'],
    unoptimized: true,
  },
  webpack: (config, { buildId, dev, isServer, defaultLoaders, webpack }) => {
    // 优化模块解析
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': './src',
    };
    
    // 代码分割优化
    if (!isServer) {
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            chunks: 'all',
          },
          modules: {
            test: /[\\/]src[\\/]modules[\\/]/,
            name: 'modules',
            chunks: 'all',
            enforce: true,
          },
        },
      };
    }
    
    return config;
  },
  // 环境变量配置
  env: {
    CUSTOM_KEY: 'yunxi-ai-platform',
  },
  // 重定向配置（已禁用，直接访问根页面）
  // async redirects() {
  //   return [
  //     {
  //       source: '/',
  //       destination: '/home',
  //       permanent: false,
  //     },
  //   ];
  // },
  // 头部配置
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
