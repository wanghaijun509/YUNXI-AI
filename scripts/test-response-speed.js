/**
 * 快速响应测试脚本
 * 测试AI助手的响应速度优化效果
 */

const https = require('http');

async function testAPIResponse(mode = 'fast') {
  const data = JSON.stringify({
    message: '你好',
    fastMode: mode === 'fast',
    enableAutoModelSelection: mode !== 'fast',
    priority: mode === 'fast' ? 'high' : 'normal'
  });

  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/ai/unified',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data)
    }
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
          resolve({
            success: true,
            responseTime,
            data: result,
            statusCode: res.statusCode
          });
        } catch (error) {
          resolve({
            success: false,
            responseTime,
            error: error.message,
            statusCode: res.statusCode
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
        error: error.message
      });
    });

    req.write(data);
    req.end();
  });
}

async function runSpeedTest() {
  console.log('🚀 开始AI响应速度测试...\n');
  
  try {
    // 测试快速模式
    console.log('⚡ 测试快速模式...');
    const fastResult = await testAPIResponse('fast');
    
    if (fastResult.success) {
      console.log(`✅ 快速模式成功`);
      console.log(`   响应时间: ${fastResult.responseTime}ms`);
      console.log(`   使用模型: ${fastResult.data.model || 'unknown'}`);
      console.log(`   内容长度: ${fastResult.data.content?.length || 0} 字符`);
    } else {
      console.log(`❌ 快速模式失败: ${fastResult.error}`);
      console.log(`   响应时间: ${fastResult.responseTime}ms`);
    }
    
    console.log('');
    
    // 等待1秒
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 测试普通模式
    console.log('🔄 测试普通模式...');
    const normalResult = await testAPIResponse('normal');
    
    if (normalResult.success) {
      console.log(`✅ 普通模式成功`);
      console.log(`   响应时间: ${normalResult.responseTime}ms`);
      console.log(`   使用模型: ${normalResult.data.model || 'unknown'}`);
      console.log(`   内容长度: ${normalResult.data.content?.length || 0} 字符`);
    } else {
      console.log(`❌ 普通模式失败: ${normalResult.error}`);
      console.log(`   响应时间: ${normalResult.responseTime}ms`);
    }
    
    console.log('');
    
    // 性能对比
    if (fastResult.success && normalResult.success) {
      const speedImprovement = ((normalResult.responseTime - fastResult.responseTime) / normalResult.responseTime * 100).toFixed(1);
      
      console.log('📊 性能对比结果:');
      console.log(`   快速模式: ${fastResult.responseTime}ms`);
      console.log(`   普通模式: ${normalResult.responseTime}ms`);
      console.log(`   速度提升: ${speedImprovement}%`);
      
      if (fastResult.responseTime < 2000) {
        console.log('🎉 快速模式响应时间优秀 (< 2秒)');
      } else if (fastResult.responseTime < 3000) {
        console.log('✅ 快速模式响应时间良好 (< 3秒)');
      } else {
        console.log('⚠️ 快速模式响应时间需要优化 (> 3秒)');
      }
    }
    
  } catch (error) {
    console.error('❌ 测试过程中发生错误:', error.message);
  }
}

// 运行测试
if (require.main === module) {
  runSpeedTest();
}

module.exports = { testAPIResponse, runSpeedTest };
