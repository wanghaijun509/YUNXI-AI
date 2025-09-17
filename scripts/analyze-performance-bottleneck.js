/**
 * 性能瓶颈分析工具
 * 深入分析AI服务调用链路的每个环节
 */

const https = require('https');
const http = require('http');

// 测试配置
const TEST_CONFIG = {
  baseUrl: 'http://localhost:3000',
  deepseekApiKey: 'sk-a4cdcbb2b4fb42edbbdfad0fddbbfb60',
  testMessage: '你好',
  iterations: 3,
};

/**
 * 测试前端到API的网络延迟
 */
async function testFrontendToAPI() {
  console.log('📡 测试前端到API的网络延迟...');
  
  const times = [];
  
  for (let i = 0; i < TEST_CONFIG.iterations; i++) {
    const startTime = Date.now();
    
    try {
      const response = await fetch(`${TEST_CONFIG.baseUrl}/api/ai/status`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      times.push(responseTime);
      
      console.log(`   第${i + 1}次: ${responseTime}ms`);
    } catch (error) {
      console.log(`   第${i + 1}次: 失败 - ${error.message}`);
    }
    
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  if (times.length > 0) {
    const avgTime = times.reduce((sum, time) => sum + time, 0) / times.length;
    console.log(`   平均网络延迟: ${avgTime.toFixed(0)}ms`);
    return avgTime;
  }
  
  return 0;
}

/**
 * 测试API路由处理时间
 */
async function testAPIRouteProcessing() {
  console.log('⚙️ 测试API路由处理时间...');
  
  const times = [];
  
  for (let i = 0; i < TEST_CONFIG.iterations; i++) {
    const startTime = Date.now();
    
    try {
      const response = await fetch(`${TEST_CONFIG.baseUrl}/api/ai/unified`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: TEST_CONFIG.testMessage,
          model: 'deepseek-chat',
          fastMode: false,
          enableAutoModelSelection: false,
        }),
      });
      
      const result = await response.json();
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      times.push({
        totalTime,
        reportedResponseTime: result.responseTime || 0,
        overhead: totalTime - (result.responseTime || 0),
      });
      
      console.log(`   第${i + 1}次:`);
      console.log(`     总时间: ${totalTime}ms`);
      console.log(`     API报告时间: ${result.responseTime || 0}ms`);
      console.log(`     路由开销: ${totalTime - (result.responseTime || 0)}ms`);
      
    } catch (error) {
      console.log(`   第${i + 1}次: 失败 - ${error.message}`);
    }
    
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  if (times.length > 0) {
    const avgTotal = times.reduce((sum, t) => sum + t.totalTime, 0) / times.length;
    const avgReported = times.reduce((sum, t) => sum + t.reportedResponseTime, 0) / times.length;
    const avgOverhead = times.reduce((sum, t) => sum + t.overhead, 0) / times.length;
    
    console.log(`   平均总时间: ${avgTotal.toFixed(0)}ms`);
    console.log(`   平均API时间: ${avgReported.toFixed(0)}ms`);
    console.log(`   平均路由开销: ${avgOverhead.toFixed(0)}ms`);
    
    return { avgTotal, avgReported, avgOverhead };
  }
  
  return { avgTotal: 0, avgReported: 0, avgOverhead: 0 };
}

/**
 * 测试DeepSeek API直接调用
 */
async function testDeepSeekDirectCall() {
  console.log('🔥 测试DeepSeek API直接调用...');
  
  const times = [];
  
  for (let i = 0; i < TEST_CONFIG.iterations; i++) {
    const startTime = Date.now();
    
    try {
      const data = JSON.stringify({
        model: 'deepseek-chat',
        messages: [{ role: 'user', content: TEST_CONFIG.testMessage }],
        max_tokens: 100,
        temperature: 0.7,
        stream: false
      });

      const options = {
        hostname: 'api.deepseek.com',
        port: 443,
        path: '/chat/completions',
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TEST_CONFIG.deepseekApiKey}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
        },
        timeout: 10000
      };

      const result = await new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
          let responseData = '';
          
          res.on('data', (chunk) => {
            responseData += chunk;
          });
          
          res.on('end', () => {
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            try {
              const result = JSON.parse(responseData);
              resolve({
                success: res.statusCode === 200,
                responseTime,
                data: result,
                statusCode: res.statusCode
              });
            } catch (error) {
              resolve({
                success: false,
                responseTime,
                error: `解析失败: ${error.message}`
              });
            }
          });
        });

        req.on('error', (error) => {
          const endTime = Date.now();
          resolve({
            success: false,
            responseTime: endTime - startTime,
            error: error.message
          });
        });

        req.on('timeout', () => {
          req.destroy();
          const endTime = Date.now();
          resolve({
            success: false,
            responseTime: endTime - startTime,
            error: '超时'
          });
        });

        req.write(data);
        req.end();
      });
      
      times.push(result.responseTime);
      console.log(`   第${i + 1}次: ${result.responseTime}ms ${result.success ? '✅' : '❌'}`);
      
    } catch (error) {
      console.log(`   第${i + 1}次: 失败 - ${error.message}`);
    }
    
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  if (times.length > 0) {
    const avgTime = times.reduce((sum, time) => sum + time, 0) / times.length;
    console.log(`   平均DeepSeek API时间: ${avgTime.toFixed(0)}ms`);
    return avgTime;
  }
  
  return 0;
}

/**
 * 分析服务层处理时间
 */
async function analyzeServiceLayerOverhead(apiTime, deepseekTime) {
  console.log('🔧 分析服务层处理开销...');
  
  const serviceOverhead = apiTime - deepseekTime;
  const overheadPercentage = deepseekTime > 0 ? (serviceOverhead / deepseekTime) * 100 : 0;
  
  console.log(`   DeepSeek API时间: ${deepseekTime.toFixed(0)}ms`);
  console.log(`   总API时间: ${apiTime.toFixed(0)}ms`);
  console.log(`   服务层开销: ${serviceOverhead.toFixed(0)}ms (${overheadPercentage.toFixed(1)}%)`);
  
  // 分析开销来源
  if (serviceOverhead > 500) {
    console.log('   ⚠️ 服务层开销过大，可能原因:');
    console.log('     - JSON解析和序列化');
    console.log('     - 服务初始化');
    console.log('     - 缓存查询');
    console.log('     - 日志记录');
    console.log('     - 错误处理');
  }
  
  return serviceOverhead;
}

/**
 * 生成性能优化建议
 */
function generateOptimizationSuggestions(results) {
  console.log('\n💡 性能优化建议:');
  
  const { networkLatency, apiResults, deepseekTime, serviceOverhead } = results;
  
  // 网络延迟优化
  if (networkLatency > 100) {
    console.log('📡 网络延迟优化:');
    console.log('   - 使用CDN加速');
    console.log('   - 启用HTTP/2');
    console.log('   - 压缩响应数据');
  }
  
  // DeepSeek API优化
  if (deepseekTime > 3000) {
    console.log('🔥 DeepSeek API优化:');
    console.log('   - 减少max_tokens参数');
    console.log('   - 使用更快的模型');
    console.log('   - 考虑地理位置影响');
    console.log('   - 实现请求缓存');
  }
  
  // 服务层优化
  if (serviceOverhead > 500) {
    console.log('⚙️ 服务层优化:');
    console.log('   - 优化JSON处理');
    console.log('   - 减少日志记录');
    console.log('   - 简化错误处理');
    console.log('   - 移除不必要的中间件');
  }
  
  // 总体建议
  const totalTime = apiResults.avgTotal;
  if (totalTime > 5000) {
    console.log('🎯 总体优化策略:');
    console.log('   - 实现响应缓存');
    console.log('   - 添加加载状态优化');
    console.log('   - 考虑异步处理');
    console.log('   - 实现请求队列管理');
  }
}

/**
 * 主分析函数
 */
async function runPerformanceAnalysis() {
  console.log('🔍 开始性能瓶颈分析...\n');
  
  try {
    // 1. 测试网络延迟
    const networkLatency = await testFrontendToAPI();
    console.log('');
    
    // 2. 测试API路由处理
    const apiResults = await testAPIRouteProcessing();
    console.log('');
    
    // 3. 测试DeepSeek直接调用
    const deepseekTime = await testDeepSeekDirectCall();
    console.log('');
    
    // 4. 分析服务层开销
    const serviceOverhead = await analyzeServiceLayerOverhead(apiResults.avgReported, deepseekTime);
    console.log('');
    
    // 5. 生成优化建议
    generateOptimizationSuggestions({
      networkLatency,
      apiResults,
      deepseekTime,
      serviceOverhead
    });
    
    // 6. 总结报告
    console.log('\n📊 性能分析总结:');
    console.log(`   网络延迟: ${networkLatency.toFixed(0)}ms`);
    console.log(`   API总时间: ${apiResults.avgTotal.toFixed(0)}ms`);
    console.log(`   DeepSeek时间: ${deepseekTime.toFixed(0)}ms`);
    console.log(`   服务开销: ${serviceOverhead.toFixed(0)}ms`);
    console.log(`   路由开销: ${apiResults.avgOverhead.toFixed(0)}ms`);
    
  } catch (error) {
    console.error('❌ 性能分析失败:', error);
  }
}

// 运行分析
if (require.main === module) {
  runPerformanceAnalysis();
}

module.exports = { runPerformanceAnalysis };
