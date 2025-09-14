/**
 * 云夕AI平台 - 模块监控和可视化工具
 * 提供实时的模块状态监控、依赖关系可视化和性能分析
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  ModuleId,
  ModuleStatus,
  ModuleHealth,
  IsolationViolation,
  EnterpriseModuleIsolationManager,
} from './ModuleIsolationArchitecture';
import { moduleEventBus } from '../communication/ModuleEventBus';
import { smartErrorManager } from '../error/SmartErrorManager';

// 监控数据接口
interface MonitorData {
  modules: Map<ModuleId, ModuleHealth>;
  violations: IsolationViolation[];
  eventStats: any;
  systemHealth: {
    healthyModules: number;
    errorModules: number;
    warningModules: number;
    totalModules: number;
  };
}

/**
 * 模块状态指示器组件
 */
const ModuleStatusIndicator: React.FC<{ status: ModuleStatus }> = ({ status }) => {
  const getStatusColor = (status: ModuleStatus) => {
    switch (status) {
      case ModuleStatus.HEALTHY:
        return '#4CAF50';
      case ModuleStatus.WARNING:
        return '#FF9800';
      case ModuleStatus.ERROR:
        return '#F44336';
      case ModuleStatus.DEGRADED:
        return '#FF5722';
      case ModuleStatus.OFFLINE:
        return '#9E9E9E';
      case ModuleStatus.INITIALIZING:
        return '#2196F3';
      default:
        return '#9E9E9E';
    }
  };

  const getStatusText = (status: ModuleStatus) => {
    switch (status) {
      case ModuleStatus.HEALTHY:
        return '健康';
      case ModuleStatus.WARNING:
        return '警告';
      case ModuleStatus.ERROR:
        return '错误';
      case ModuleStatus.DEGRADED:
        return '降级';
      case ModuleStatus.OFFLINE:
        return '离线';
      case ModuleStatus.INITIALIZING:
        return '初始化';
      default:
        return '未知';
    }
  };

  return (
    <div className="status-indicator">
      <div className="status-dot" style={{ backgroundColor: getStatusColor(status) }} />
      <span className="status-text">{getStatusText(status)}</span>

      <style jsx>{`
        .status-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .status-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        .status-text {
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.9);
        }

        @keyframes pulse {
          0% {
            opacity: 1;
          }
          50% {
            opacity: 0.7;
          }
          100% {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

/**
 * 模块性能图表组件
 */
const ModulePerformanceChart: React.FC<{ health: ModuleHealth }> = ({ health }) => {
  const { performance } = health;

  return (
    <div className="performance-chart">
      <h4>性能指标</h4>

      <div className="metric">
        <span className="metric-label">加载时间:</span>
        <div className="metric-bar">
          <div
            className="metric-fill"
            style={{
              width: `${Math.min(performance.loadTime / 50, 100)}%`,
              backgroundColor:
                performance.loadTime > 2000
                  ? '#F44336'
                  : performance.loadTime > 1000
                    ? '#FF9800'
                    : '#4CAF50',
            }}
          />
        </div>
        <span className="metric-value">{performance.loadTime.toFixed(0)}ms</span>
      </div>

      <div className="metric">
        <span className="metric-label">渲染时间:</span>
        <div className="metric-bar">
          <div
            className="metric-fill"
            style={{
              width: `${Math.min(performance.renderTime / 20, 100)}%`,
              backgroundColor:
                performance.renderTime > 100
                  ? '#F44336'
                  : performance.renderTime > 50
                    ? '#FF9800'
                    : '#4CAF50',
            }}
          />
        </div>
        <span className="metric-value">{performance.renderTime.toFixed(0)}ms</span>
      </div>

      <div className="metric">
        <span className="metric-label">内存使用:</span>
        <div className="metric-bar">
          <div
            className="metric-fill"
            style={{
              width: `${Math.min(performance.memoryUsage / 10, 100)}%`,
              backgroundColor:
                performance.memoryUsage > 5
                  ? '#F44336'
                  : performance.memoryUsage > 2
                    ? '#FF9800'
                    : '#4CAF50',
            }}
          />
        </div>
        <span className="metric-value">{performance.memoryUsage.toFixed(1)}MB</span>
      </div>

      <style jsx>{`
        .performance-chart {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          padding: 1rem;
          margin-top: 1rem;
        }

        .performance-chart h4 {
          margin: 0 0 1rem 0;
          color: white;
          font-size: 1rem;
        }

        .metric {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .metric-label {
          min-width: 80px;
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.8);
        }

        .metric-bar {
          flex: 1;
          height: 8px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
          overflow: hidden;
        }

        .metric-fill {
          height: 100%;
          transition: width 0.3s ease;
        }

        .metric-value {
          min-width: 60px;
          text-align: right;
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.9);
        }
      `}</style>
    </div>
  );
};

/**
 * 违规列表组件
 */
const ViolationsList: React.FC<{ violations: IsolationViolation[] }> = ({ violations }) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return '#F44336';
      case 'high':
        return '#FF5722';
      case 'medium':
        return '#FF9800';
      case 'low':
        return '#FFC107';
      default:
        return '#9E9E9E';
    }
  };

  return (
    <div className="violations-list">
      <h3>隔离违规 ({violations.length})</h3>

      {violations.length === 0 ? (
        <div className="no-violations">
          <span>✅ 暂无违规记录</span>
        </div>
      ) : (
        <div className="violations">
          {violations.slice(0, 10).map(violation => (
            <div key={violation.id} className="violation-item">
              <div className="violation-header">
                <span
                  className="severity-badge"
                  style={{ backgroundColor: getSeverityColor(violation.severity) }}
                >
                  {violation.severity}
                </span>
                <span className="module-id">{violation.moduleId}</span>
                <span className="violation-type">{violation.violationType}</span>
                <span className="timestamp">{violation.timestamp.toLocaleTimeString()}</span>
              </div>
              <div className="violation-description">{violation.description}</div>
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .violations-list {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 1.5rem;
          margin-top: 1rem;
        }

        .violations-list h3 {
          margin: 0 0 1rem 0;
          color: white;
          font-size: 1.2rem;
        }

        .no-violations {
          text-align: center;
          padding: 2rem;
          color: rgba(255, 255, 255, 0.6);
        }

        .violations {
          max-height: 400px;
          overflow-y: auto;
        }

        .violation-item {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          padding: 1rem;
          margin-bottom: 0.5rem;
          border-left: 4px solid transparent;
        }

        .violation-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .severity-badge {
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          font-size: 0.7rem;
          font-weight: bold;
          color: white;
          text-transform: uppercase;
        }

        .module-id {
          font-weight: bold;
          color: #2196f3;
          font-size: 0.9rem;
        }

        .violation-type {
          background: rgba(255, 255, 255, 0.1);
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.8);
        }

        .timestamp {
          margin-left: auto;
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.6);
        }

        .violation-description {
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.8);
          line-height: 1.4;
        }
      `}</style>
    </div>
  );
};

/**
 * 主监控面板组件
 */
export const ModuleMonitorDashboard: React.FC = () => {
  const [monitorData, setMonitorData] = useState<MonitorData>({
    modules: new Map(),
    violations: [],
    eventStats: {},
    systemHealth: {
      healthyModules: 0,
      errorModules: 0,
      warningModules: 0,
      totalModules: 0,
    },
  });

  const [isVisible, setIsVisible] = useState(false);

  const updateMonitorData = useCallback(() => {
    const moduleIsolationManager = EnterpriseModuleIsolationManager.getInstance();
    const modules = moduleIsolationManager.getAllModuleHealth();
    const violations = moduleIsolationManager.getUnresolvedViolations();
    const eventStats = moduleEventBus.getStatistics();

    const systemHealth = {
      healthyModules: Array.from(modules.values()).filter(h => h.status === ModuleStatus.HEALTHY)
        .length,
      errorModules: Array.from(modules.values()).filter(h => h.status === ModuleStatus.ERROR)
        .length,
      warningModules: Array.from(modules.values()).filter(h => h.status === ModuleStatus.WARNING)
        .length,
      totalModules: modules.size,
    };

    setMonitorData({
      modules,
      violations,
      eventStats,
      systemHealth,
    });
  }, []);

  useEffect(() => {
    // 初始加载数据
    updateMonitorData();

    // 设置定时更新
    const interval = setInterval(updateMonitorData, 5000);

    // 监听模块事件
    const handleModuleEvent = () => {
      updateMonitorData();
    };

    const moduleIsolationManager = EnterpriseModuleIsolationManager.getInstance();
    moduleIsolationManager.on('module:health:update', handleModuleEvent);
    moduleIsolationManager.on('isolation:violation', handleModuleEvent);

    return () => {
      clearInterval(interval);
      moduleIsolationManager.off('module:health:update', handleModuleEvent);
      moduleIsolationManager.off('isolation:violation', handleModuleEvent);
    };
  }, [updateMonitorData]);

  // 只在开发环境且有实际错误时显示监控面板
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  // 获取智能错误管理器的统计信息
  const errorStats = smartErrorManager.getErrorStats();

  // 如果没有真正的错误或违规，不显示监控面板
  const hasRealIssues =
    monitorData.systemHealth.errorModules > 0 ||
    monitorData.violations.length > 0 ||
    errorStats.unresolved > 0;

  // 可以通过环境变量强制显示
  const forceShow = process.env.FORCE_SHOW_MONITOR === 'true';

  if (!hasRealIssues && !forceShow) {
    return null;
  }

  return (
    <>
      {/* 监控面板切换按钮 */}
      <button
        className="monitor-toggle"
        onClick={() => setIsVisible(!isVisible)}
        title="模块监控面板"
      >
        📊
      </button>

      {/* 监控面板 */}
      {isVisible && (
        <div className="monitor-dashboard">
          <div className="monitor-header">
            <h2>模块监控面板</h2>
            <button className="close-button" onClick={() => setIsVisible(false)}>
              ✕
            </button>
          </div>

          <div className="monitor-content">
            {/* 系统健康概览 */}
            <div className="system-health">
              <h3>系统健康状态</h3>
              <div className="health-stats">
                <div className="health-stat">
                  <span className="stat-value" style={{ color: '#4CAF50' }}>
                    {monitorData.systemHealth.healthyModules}
                  </span>
                  <span className="stat-label">健康</span>
                </div>
                <div className="health-stat">
                  <span className="stat-value" style={{ color: '#FF9800' }}>
                    {monitorData.systemHealth.warningModules}
                  </span>
                  <span className="stat-label">警告</span>
                </div>
                <div className="health-stat">
                  <span className="stat-value" style={{ color: '#F44336' }}>
                    {monitorData.systemHealth.errorModules}
                  </span>
                  <span className="stat-label">错误</span>
                </div>
                <div className="health-stat">
                  <span className="stat-value" style={{ color: '#2196F3' }}>
                    {monitorData.systemHealth.totalModules}
                  </span>
                  <span className="stat-label">总计</span>
                </div>
              </div>
            </div>

            {/* 模块列表 */}
            <div className="modules-list">
              <h3>模块状态</h3>
              {Array.from(monitorData.modules.entries()).map(([moduleId, health]) => (
                <div key={moduleId} className="module-item">
                  <div className="module-header">
                    <span className="module-name">{moduleId}</span>
                    <ModuleStatusIndicator status={health.status} />
                  </div>

                  <div className="module-stats">
                    <span>错误: {health.errorCount}</span>
                    <span>警告: {health.warningCount}</span>
                    <span>最后检查: {health.lastCheck.toLocaleTimeString()}</span>
                  </div>

                  <ModulePerformanceChart health={health} />
                </div>
              ))}
            </div>

            {/* 违规列表 */}
            <ViolationsList violations={monitorData.violations} />
          </div>

          <style jsx>{`
            .monitor-toggle {
              position: fixed;
              top: 20px;
              right: 20px;
              width: 50px;
              height: 50px;
              border-radius: 50%;
              background: rgba(33, 150, 243, 0.9);
              border: none;
              color: white;
              font-size: 1.5rem;
              cursor: pointer;
              z-index: 9999;
              transition: all 0.3s ease;
              backdrop-filter: blur(10px);
            }

            .monitor-toggle:hover {
              background: rgba(33, 150, 243, 1);
              transform: scale(1.1);
            }

            .monitor-dashboard {
              position: fixed;
              top: 80px;
              right: 20px;
              width: 400px;
              max-height: 80vh;
              background: rgba(0, 0, 0, 0.9);
              border: 1px solid rgba(255, 255, 255, 0.2);
              border-radius: 12px;
              backdrop-filter: blur(20px);
              z-index: 9998;
              overflow: hidden;
              box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            }

            .monitor-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 1rem;
              background: rgba(255, 255, 255, 0.1);
              border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            }

            .monitor-header h2 {
              margin: 0;
              color: white;
              font-size: 1.2rem;
            }

            .close-button {
              background: none;
              border: none;
              color: white;
              font-size: 1.2rem;
              cursor: pointer;
              padding: 0.5rem;
              border-radius: 4px;
              transition: background 0.2s;
            }

            .close-button:hover {
              background: rgba(255, 255, 255, 0.1);
            }

            .monitor-content {
              max-height: calc(80vh - 80px);
              overflow-y: auto;
              padding: 1rem;
            }

            .system-health {
              margin-bottom: 1.5rem;
            }

            .system-health h3 {
              margin: 0 0 1rem 0;
              color: white;
              font-size: 1.1rem;
            }

            .health-stats {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 1rem;
            }

            .health-stat {
              text-align: center;
              background: rgba(255, 255, 255, 0.05);
              padding: 1rem;
              border-radius: 8px;
            }

            .stat-value {
              display: block;
              font-size: 1.5rem;
              font-weight: bold;
              margin-bottom: 0.5rem;
            }

            .stat-label {
              font-size: 0.8rem;
              color: rgba(255, 255, 255, 0.8);
            }

            .modules-list h3 {
              margin: 0 0 1rem 0;
              color: white;
              font-size: 1.1rem;
            }

            .module-item {
              background: rgba(255, 255, 255, 0.05);
              border-radius: 8px;
              padding: 1rem;
              margin-bottom: 1rem;
            }

            .module-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 0.5rem;
            }

            .module-name {
              font-weight: bold;
              color: white;
              font-size: 1rem;
            }

            .module-stats {
              display: flex;
              gap: 1rem;
              font-size: 0.8rem;
              color: rgba(255, 255, 255, 0.7);
            }
          `}</style>
        </div>
      )}
    </>
  );
};

export default ModuleMonitorDashboard;
