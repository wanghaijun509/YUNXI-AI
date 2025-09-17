import React, { useState } from 'react';

interface ProfessionalLogoProps {
  size?: 'nav' | 'poster' | 'compact';
  showText?: boolean;
  className?: string;
  isDarkMode?: boolean;
}

const ProfessionalLogo: React.FC<ProfessionalLogoProps> = ({
  size = 'nav',
  showText = true,
  className = '',
  isDarkMode = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // 配置对象
  const config = {
    nav: {
      logoSize: 48,
      textSize: 'text-2xl',
      spacing: 'gap-3',
    },
    poster: {
      logoSize: 64,
      textSize: 'text-3xl',
      spacing: 'gap-4',
    },
    compact: {
      logoSize: 32,
      textSize: 'text-lg',
      spacing: 'gap-2',
    },
  }[size];

  // 颜色配置
  const colors = {
    primary: isDarkMode ? '#E0E0E0' : '#165DFF',
    accent: isDarkMode ? '#FFD700' : '#FFD700',
    dataFlow: isDarkMode ? '#999' : '#165DFF',
  };

  // 如果是紧凑模式，只显示图标
  if (size === 'compact') {
    return (
      <div className={`flex items-center ${className}`}>
        <div
          className="relative"
          style={{
            width: config.logoSize,
            height: config.logoSize,
          }}
        >
          <svg
            width={config.logoSize}
            height={config.logoSize}
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Y字母主体 */}
            <path
              d="M12 8 L18 20 L24 8 M18 20 L18 32"
              stroke={colors.primary}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            
            {/* 智能笔触装饰 */}
            <path
              d="M28 12 L36 12 M28 16 L34 16 M28 20 L32 20"
              stroke={colors.accent}
              strokeWidth="2"
              strokeLinecap="round"
            />
            
            {/* 光点 */}
            <circle
              cx="24"
              cy="17"
              r="1.2"
              fill={colors.accent}
            />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center ${config.spacing} ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        transform: isHovered ? 'translateY(-3px)' : 'translateY(0)',
        filter: isHovered
          ? 'drop-shadow(0 10px 30px rgba(22, 93, 255, 0.3))'
          : 'drop-shadow(0 2px 8px rgba(0, 0, 0, 0.1))',
        transition: 'transform 0.4s ease-out, filter 0.4s ease-out',
      }}
    >
      {/* LOGO图标主体 */}
      <div
        className="relative"
        style={{
          width: config.logoSize,
          height: config.logoSize,
          zIndex: 1,
        }}
      >
        <svg
          width={config.logoSize}
          height={config.logoSize}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Y字母主体 - 更加现代化的设计 */}
          <path
            d="M12 8 L18 20 L24 8 M18 20 L18 32"
            stroke={colors.primary}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          
          {/* 智能笔触装饰 */}
          <path
            d="M28 12 L36 12 M28 16 L34 16 M28 20 L32 20"
            stroke={colors.accent}
            strokeWidth="2"
            strokeLinecap="round"
          />
          
          {/* 光点 */}
          <circle
            cx="24"
            cy="17"
            r="1.2"
            fill={colors.accent}
          />
          
          {/* 数据流线条 */}
          <path
            d="M12 32 Q16 34 20 32 Q24 30 28 32"
            stroke={colors.dataFlow}
            strokeWidth="1"
            fill="none"
            strokeDasharray="2,2"
            opacity="0.6"
          />
        </svg>
      </div>

      {/* 文字部分 */}
      {showText && (
        <div className="flex flex-col justify-center items-start">
          {/* 主品牌名称 */}
          <div className="relative">
            <span
              className={`font-black ${config.textSize} leading-none tracking-wide block text-left`}
              style={{
                background: isDarkMode
                  ? 'linear-gradient(135deg, #E0E0E0 0%, #B0B0B0 50%, #E0E0E0 100%)'
                  : 'linear-gradient(135deg, #165DFF 0%, #FFD700 50%, #165DFF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              云夕AI
            </span>
          </div>

          {/* 副标题 */}
          <div className="relative mt-1">
            <span
              className="text-sm font-semibold tracking-[0.15em] uppercase block text-left"
              style={{
                background: isDarkMode
                  ? 'linear-gradient(90deg, #999 0%, #CCC 50%, #999 100%)'
                  : 'linear-gradient(90deg, #666 0%, #165DFF 30%, #FFD700 50%, #165DFF 70%, #666 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              智能创作平台
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfessionalLogo;
