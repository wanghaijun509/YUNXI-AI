# UnifiedPageBackground 规范文档

## 📋 规范概述

云夕AI平台采用统一背景规范，确保所有模块和页面使用一致的背景效果，提供统一的用户体验。

## 🎯 核心原则

### 1. 统一背景原则
- **必须使用**: `UnifiedBackground` 组件作为唯一背景
- **禁止使用**: 任何模块独立的背景组件
- **统一体验**: 所有页面保持一致的视觉效果

### 2. 无独立背景规范
- **模块背景**: 禁止在模块内部定义独立背景
- **页面背景**: 禁止在页面级别覆盖统一背景
- **组件背景**: 禁止在组件中使用独立的背景样式

## 🛠️ 技术实现

### UnifiedBackground 组件特性

```typescript
// 位置: src/components/UnifiedBackground.tsx
export const UnifiedBackground: React.FC<UnifiedBackgroundProps> = ({ 
  className = '' 
}) => {
  // 统一的四色星空背景效果
  // 红、金、蓝、紫四色融合
  // 动态星云和光效
  // 响应式鼠标交互
}
```

### 核心特性
1. **四色融合**: 红(#DC143C)、金(#FFD700)、蓝(#1E90FF)、紫(#8A2BE2)
2. **动态效果**: 星云流动、光环旋转、粒子动画
3. **响应式**: 鼠标交互、屏幕适配
4. **性能优化**: GPU加速、内存管理

## 📐 使用规范

### ✅ 正确使用方式

#### 1. 页面级别使用
```typescript
import { UnifiedBackground } from '@/components/UnifiedBackground';

export default function MyPage() {
  return (
    <div className="relative min-h-screen">
      <UnifiedBackground />
      <div className="relative z-10">
        {/* 页面内容 */}
      </div>
    </div>
  );
}
```

#### 2. 模块级别使用
```typescript
import { UnifiedBackground } from '@/components/UnifiedBackground';

export const MyModule = () => {
  return (
    <section className="relative">
      {/* 不需要背景，继承页面的UnifiedBackground */}
      <div className="relative z-10">
        {/* 模块内容 */}
      </div>
    </section>
  );
}
```

### ❌ 禁止的使用方式

#### 1. 独立背景组件
```typescript
// ❌ 禁止：创建独立背景
const MyModuleBackground = () => {
  return <div className="custom-background">...</div>;
}

// ❌ 禁止：使用其他背景组件
import { EnhancedBackground } from '@/components/EnhancedBackground';
```

#### 2. 内联背景样式
```typescript
// ❌ 禁止：内联背景样式
<div style={{ 
  background: 'linear-gradient(...)',
  backgroundImage: 'url(...)'
}}>

// ❌ 禁止：CSS背景类
<div className="bg-gradient-to-r from-blue-500 to-purple-600">
```

#### 3. 覆盖统一背景
```typescript
// ❌ 禁止：覆盖z-index
<div className="absolute inset-0 z-20 bg-black">

// ❌ 禁止：固定定位背景
<div className="fixed inset-0 bg-custom">
```

## 🔧 开发指南

### 新模块开发流程

1. **创建模块组件**
   ```typescript
   export const NewModule = () => {
     return (
       <section className="relative py-16">
         {/* 模块内容，无需背景 */}
       </section>
     );
   }
   ```

2. **添加到导航栏**
   ```typescript
   // 在 ModularNavigation 中添加导航项
   const navigationItems = [
     { name: '新模块', href: '/new-module' }
   ];
   ```

3. **创建独立页面**
   ```typescript
   // src/app/new-module/page.tsx
   import { UnifiedBackground } from '@/components/UnifiedBackground';
   import { NewModule } from '@/modules/new-module';

   export default function NewModulePage() {
     return (
       <div className="relative min-h-screen">
         <UnifiedBackground />
         <div className="relative z-10">
           <NewModule />
         </div>
       </div>
     );
   }
   ```

### 样式指南

#### 内容层级
```css
/* 背景层 */
.unified-background { z-index: -10; }

/* 内容层 */
.content-layer { z-index: 10; }

/* 导航层 */
.navigation-layer { z-index: 50; }

/* 模态层 */
.modal-layer { z-index: 100; }
```

#### 透明度处理
```css
/* 内容区域使用半透明背景 */
.content-section {
  background: rgba(15, 23, 42, 0.8);
  backdrop-filter: blur(10px);
}

/* 卡片组件使用玻璃态效果 */
.glass-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
```

## 🚫 违规检查

### 自动检查脚本
```bash
# 检查独立背景使用
npm run check:background-violations

# 检查模块隔离
npm run isolation:check
```

### 常见违规模式
1. **直接背景样式**: `background-*` CSS属性
2. **独立背景组件**: 非UnifiedBackground的背景组件
3. **固定定位背景**: `position: fixed` 背景元素
4. **z-index覆盖**: 高于内容层的背景z-index

## 📊 性能优化

### UnifiedBackground 优化特性
1. **GPU加速**: 使用transform和opacity动画
2. **内存管理**: 自动清理事件监听器
3. **渲染优化**: 使用will-change属性
4. **响应式**: 基于视口大小调整效果强度

### 最佳实践
1. **避免重复渲染**: 每个页面只使用一个UnifiedBackground
2. **合理层级**: 保持正确的z-index层级
3. **性能监控**: 监控背景动画的性能影响
4. **渐进增强**: 在低性能设备上降级效果

## 🔄 迁移指南

### 从独立背景迁移
1. **移除独立背景组件**
2. **添加UnifiedBackground到页面根部**
3. **调整内容层z-index**
4. **测试视觉效果一致性**

### 验证清单
- [ ] 移除所有独立背景组件
- [ ] 页面使用UnifiedBackground
- [ ] 内容层级正确
- [ ] 视觉效果一致
- [ ] 性能表现良好
- [ ] 响应式正常

## 📝 更新日志

### v1.0.0 (2025-01-02)
- 建立UnifiedPageBackground规范
- 移除首页模块定位区域
- 统一所有页面背景效果
- 完善开发指南和检查机制

---

**遵循此规范，确保云夕AI平台的视觉一致性和用户体验统一性。**
