/**
 * 云夕AI平台 - 组件接口版本控制系统
 * 确保向后兼容性和平滑升级
 */

import React from 'react';

export type ComponentVersion = '1.0' | '2.0' | '3.0';

export interface VersionedComponentProps {
  version?: ComponentVersion;
  __internal_version_check?: boolean;
}

export interface ComponentMigration<TFrom = any, TTo = any> {
  fromVersion: ComponentVersion;
  toVersion: ComponentVersion;
  migrate: (oldProps: TFrom) => TTo;
  description: string;
}

export interface VersionRegistry {
  [componentName: string]: {
    currentVersion: ComponentVersion;
    supportedVersions: ComponentVersion[];
    migrations: ComponentMigration[];
    deprecationWarnings: { [version: string]: string };
  };
}

/**
 * 组件版本管理器
 */
export class ComponentVersionManager {
  private registry: VersionRegistry = {};
  private warningsShown = new Set<string>();

  /**
   * 注册组件版本信息
   */
  registerComponent(
    componentName: string,
    currentVersion: ComponentVersion,
    supportedVersions: ComponentVersion[],
    migrations: ComponentMigration[] = [],
    deprecationWarnings: { [version: string]: string } = {}
  ): void {
    this.registry[componentName] = {
      currentVersion,
      supportedVersions,
      migrations,
      deprecationWarnings,
    };
  }

  /**
   * 迁移props到最新版本
   */
  migrateProps<T>(componentName: string, props: any): T {
    const componentInfo = this.registry[componentName];
    if (!componentInfo) {
      console.warn(`Component ${componentName} not registered in version manager`);
      return props;
    }

    const inputVersion = props.version || '1.0';
    const targetVersion = componentInfo.currentVersion;

    // 如果已经是最新版本，直接返回
    if (inputVersion === targetVersion) {
      return props;
    }

    // 检查版本是否支持
    if (!componentInfo.supportedVersions.includes(inputVersion)) {
      console.error(`Unsupported version ${inputVersion} for component ${componentName}`);
      return props;
    }

    // 显示弃用警告
    this.showDeprecationWarning(componentName, inputVersion, componentInfo.deprecationWarnings);

    // 执行迁移链
    return this.executeMigrationChain(componentName, props, inputVersion, targetVersion);
  }

  /**
   * 执行迁移链
   */
  private executeMigrationChain<T>(
    componentName: string,
    props: any,
    fromVersion: ComponentVersion,
    toVersion: ComponentVersion
  ): T {
    const componentInfo = this.registry[componentName];
    let currentProps = { ...props };
    const _currentVersion = fromVersion;

    // 构建迁移路径
    const migrationPath = this.buildMigrationPath(componentInfo.migrations, fromVersion, toVersion);

    if (migrationPath.length === 0) {
      console.warn(
        `No migration path found from ${fromVersion} to ${toVersion} for ${componentName}`
      );
      return currentProps;
    }

    // 执行迁移
    for (const migration of migrationPath) {
      try {
        currentProps = migration.migrate(currentProps);
        const _currentVersion = migration.toVersion;

        if (process.env.NODE_ENV === 'development') {
          console.log(
            `Migrated ${componentName} from ${migration.fromVersion} to ${migration.toVersion}: ${migration.description}`
          );
        }
      } catch (error) {
        console.error(
          `Migration failed for ${componentName} from ${migration.fromVersion} to ${migration.toVersion}:`,
          error
        );
        break;
      }
    }

    return currentProps;
  }

  /**
   * 构建迁移路径
   */
  private buildMigrationPath(
    migrations: ComponentMigration[],
    fromVersion: ComponentVersion,
    toVersion: ComponentVersion
  ): ComponentMigration[] {
    // 简单的直接路径查找
    const directMigration = migrations.find(
      m => m.fromVersion === fromVersion && m.toVersion === toVersion
    );
    if (directMigration) {
      return [directMigration];
    }

    // 多步迁移路径（简化版本，实际可以用图算法）
    const path: ComponentMigration[] = [];
    let currentVersion = fromVersion;

    while (currentVersion !== toVersion) {
      const nextMigration = migrations.find(m => m.fromVersion === currentVersion);
      if (!nextMigration) {
        break;
      }
      path.push(nextMigration);
      currentVersion = nextMigration.toVersion;
    }

    return path;
  }

  /**
   * 显示弃用警告
   */
  private showDeprecationWarning(
    componentName: string,
    version: ComponentVersion,
    warnings: { [version: string]: string }
  ): void {
    const warningKey = `${componentName}:${version}`;

    if (this.warningsShown.has(warningKey)) {
      return;
    }

    const warning = warnings[version];
    if (warning) {
      console.warn(`[DEPRECATION] ${componentName} v${version}: ${warning}`);
      this.warningsShown.add(warningKey);
    }
  }

  /**
   * 检查组件版本兼容性
   */
  isVersionSupported(componentName: string, version: ComponentVersion): boolean {
    const componentInfo = this.registry[componentName];
    return componentInfo ? componentInfo.supportedVersions.includes(version) : false;
  }

  /**
   * 获取组件当前版本
   */
  getCurrentVersion(componentName: string): ComponentVersion | null {
    return this.registry[componentName]?.currentVersion || null;
  }

  /**
   * 获取支持的版本列表
   */
  getSupportedVersions(componentName: string): ComponentVersion[] {
    return this.registry[componentName]?.supportedVersions || [];
  }
}

// 全局版本管理器实例
export const versionManager = new ComponentVersionManager();

// 预定义的组件版本信息
export const COMPONENT_VERSIONS = {
  PARTICLE_ANIMATION: {
    CURRENT: '2.0' as ComponentVersion,
    SUPPORTED: ['1.0', '2.0'] as ComponentVersion[],
    MIGRATIONS: [
      {
        fromVersion: '1.0' as ComponentVersion,
        toVersion: '2.0' as ComponentVersion,
        migrate: (oldProps: any) => ({
          version: '2.0',
          particleCount: 25,
          speed: 1,
          autoPlay: oldProps.isTriggered || false,
          // 移除旧的props
          // isTriggered: undefined,
          // onComplete: undefined,
        }),
        description: 'Migrate from trigger-based to auto-play particle system',
      },
    ] as ComponentMigration[],
    DEPRECATION_WARNINGS: {
      '1.0':
        'Version 1.0 is deprecated. Please upgrade to 2.0 for better performance and features.',
    },
  },

  READER_BARRAGE: {
    CURRENT: '2.0' as ComponentVersion,
    SUPPORTED: ['1.0', '2.0'] as ComponentVersion[],
    MIGRATIONS: [
      {
        fromVersion: '1.0' as ComponentVersion,
        toVersion: '2.0' as ComponentVersion,
        migrate: (oldProps: any) => ({
          version: '2.0',
          autoPlay: !oldProps.isPaused,
          onCommentClick: oldProps.onCommentClick,
          className: oldProps.className,
          maxItems: 8,
          spawnRate: 2000,
          // 移除旧的props
          // isPaused: undefined,
        }),
        description: 'Migrate from external pause control to internal state management',
      },
    ] as ComponentMigration[],
    DEPRECATION_WARNINGS: {
      '1.0':
        'Version 1.0 with external pause control is deprecated. Please use version 2.0 with internal state management.',
    },
  },
} as const;

// 注意：ParticleGatherAnimation组件已移除，避免显示小说词汇

versionManager.registerComponent(
  'ReaderBarrage',
  COMPONENT_VERSIONS.READER_BARRAGE.CURRENT,
  COMPONENT_VERSIONS.READER_BARRAGE.SUPPORTED,
  COMPONENT_VERSIONS.READER_BARRAGE.MIGRATIONS,
  COMPONENT_VERSIONS.READER_BARRAGE.DEPRECATION_WARNINGS
);

/**
 * 高阶组件：自动版本迁移
 */
export function withVersionMigration<T extends VersionedComponentProps>(
  componentName: string,
  WrappedComponent: React.ComponentType<T>
) {
  return function VersionMigratedComponent(props: T) {
    const migratedProps = versionManager.migrateProps<T>(componentName, props);
    return React.createElement(WrappedComponent, migratedProps);
  };
}

/**
 * 版本检查工具函数
 */
export function checkVersion(componentName: string, version?: ComponentVersion) {
  const currentVersion = version || '1.0';
  const isSupported = versionManager.isVersionSupported(componentName, currentVersion);
  const latestVersion = versionManager.getCurrentVersion(componentName);

  if (!isSupported) {
    console.error(`Unsupported version ${currentVersion} for component ${componentName}`);
  }

  return {
    isSupported,
    currentVersion,
    latestVersion,
    needsUpgrade: currentVersion !== latestVersion,
  };
}
