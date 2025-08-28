/**
 * 云夕AI平台 - 运行隔离分析脚本
 * 执行深度隔离检查并生成报告
 */

import { isolationAnalyzer } from './deep-isolation-analyzer';

async function runIsolationAnalysis() {
  try {
    // 执行完整分析
    const analysis = await isolationAnalyzer.performFullAnalysis();

    // 生成详细报告
    const _report = isolationAnalyzer.generateDetailedReport(analysis);

    // 输出报告

    // 输出结论

    if (analysis.overallIsolationScore >= 95) {
    } else if (analysis.overallIsolationScore >= 85) {
    } else {
    }
  } catch (error) {
    console.error('❌ 隔离分析失败:', error);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  runIsolationAnalysis();
}

export { runIsolationAnalysis };
