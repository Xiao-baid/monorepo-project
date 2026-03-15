// 简单的调试脚本，用于执行编译后的代码并捕获异常
try {
  console.log('正在执行A项目代码...');
  const compiledCode = require('../dist/index.js');
  console.log('执行成功，A项目代码已加载');
} catch (error) {
  console.error('执行A项目代码时出错:');
  console.error(error);
}

