/**
 * 直接测试DeepSeek API性能
 * 绕过所有中间层，直接调用DeepSeek API
 */

const https = require('https');

const DEEPSEEK_API_KEY = 'sk-a4cdcbb2b4fb42edbbdfad0fddbbfb60';
const DEEPSEEK_BASE_URL = 'https://api.deepseek.com';

async function testDeepSeekDirect(message = '你好', maxTokens = 100) {
  const data = JSON.stringify({
    model: 'deepseek-chat',
    messages: [
      { role: 'user', content: message }
    ],
    max_tokens: maxTokens,
    temperature: 0.7,
    stream: false
  });

  const options = {
    hostname: 'api.deepseek.com',
    port: 443,
    path: '/chat/completions',
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data),
      'Accept': 'application/json',
      'User-Agent': 'Yunxi-AI-Platform/1.0'
    },
    timeout: 5000 // 5秒超时
  };

  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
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
          
          if (res.statusCode === 200) {
            resolve({
              success: true,
              responseTime,
              data: result,
              statusCode: res.statusCode,
              content: result.choices?.[0]?.message?.content || '',
              usage: result.usage
            });
          } else {
            resolve({
              success: false,
              responseTime,
              error: result.error?.message || `HTTP ${res.statusCode}`,
              statusCode: res.statusCode,
              data: result
            });
          }
        } catch (error) {
          resolve({
            success: false,
            responseTime,
            error: `解析响应失败: ${error.message}`,
            statusCode: res.statusCode,
            rawData: responseData
          });
        }
      });
    });

    req.on('error', (error) => {
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      resolve({
        success: false,
        responseTime,
        error: `网络错误: ${error.message}`
      });
    });

    req.on('timeout', () => {
      req.destroy();
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      resolve({
        success: false,
        responseTime,
        error: '请求超时 (5秒)'
      });
    });

    req.write(data);
    req.end();
  });
}

async function runDirectTest() {
  console.log('🔥 直接测试DeepSeek API性能...\n');
  
  const tests = [
    { name: '简单问候', message: '你好', maxTokens: 50 },
    { name: '短回答', message: '请简单介绍一下你自己', maxTokens: 100 },
    { name: '中等回答', message: '什么是人工智能？', maxTokens: 200 },
  ];
  
  for (const test of tests) {
    console.log(`📋 测试: ${test.name}`);
    console.log(`   消息: ${test.message}`);
    console.log(`   最大Token: ${test.maxTokens}`);
    
    const result = await testDeepSeekDirect(test.message, test.maxTokens);
    
    if (result.success) {
      console.log(`✅ 成功`);
      console.log(`   响应时间: ${result.responseTime}ms`);
      console.log(`   内容长度: ${result.content.length} 字符`);
      console.log(`   Token使用: ${result.usage?.total_tokens || 'N/A'}`);
      console.log(`   内容预览: ${result.content.substring(0, 50)}...`);
    } else {
      console.log(`❌ 失败`);
      console.log(`   响应时间: ${result.responseTime}ms`);
      console.log(`   错误: ${result.error}`);
      console.log(`   状态码: ${result.statusCode || 'N/A'}`);
    }
    
    console.log('');
    
    // 等待1秒避免频率限制
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // 性能基准测试
  console.log('🚀 性能基准测试 (连续5次简单请求)...\n');
  
  const times = [];
  for (let i = 0; i < 5; i++) {
    console.log(`   第${i + 1}次测试...`);
    const result = await testDeepSeekDirect('hi', 10);
    
    if (result.success) {
      times.push(result.responseTime);
      console.log(`   ✅ ${result.responseTime}ms`);
    } else {
      console.log(`   ❌ ${result.error}`);
    }
    
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  if (times.length > 0) {
    const avgTime = times.reduce((sum, time) => sum + time, 0) / times.length;
    const minTime = Math.min(...times);
    const maxTime = Math.max(...times);
    
    console.log('\n📊 性能统计:');
    console.log(`   平均响应时间: ${avgTime.toFixed(0)}ms`);
    console.log(`   最快响应时间: ${minTime}ms`);
    console.log(`   最慢响应时间: ${maxTime}ms`);
    console.log(`   成功率: ${(times.length / 5 * 100).toFixed(1)}%`);
    
    if (avgTime < 2000) {
      console.log('🎉 DeepSeek API性能优秀 (< 2秒)');
    } else if (avgTime < 3000) {
      console.log('✅ DeepSeek API性能良好 (< 3秒)');
    } else {
      console.log('⚠️ DeepSeek API响应较慢 (> 3秒)');
      console.log('   可能原因: 网络延迟、服务器负载、地理位置');
    }
  }
}

// 运行测试
if (require.main === module) {
  runDirectTest().catch(error => {
    console.error('❌ 测试过程中发生错误:', error);
  });
}

module.exports = { testDeepSeekDirect, runDirectTest };
